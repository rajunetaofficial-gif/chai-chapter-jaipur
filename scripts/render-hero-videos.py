"""Render short, seamless café background clips from the existing full-size photos."""

from pathlib import Path
import argparse
import math
import subprocess

import cv2
import numpy as np


ROOT = Path(__file__).resolve().parent.parent
FPS = 24
SECONDS = 10
FRAMES = FPS * SECONDS
OUTPUTS = {
    "landscape": (1600, 900),
    "portrait": (720, 1440),
    "landscape-compact": (1152, 648),
    "portrait-compact": (576, 1152),
}

# Camera coordinates are fractions of the available crop travel. The portrait
# and landscape versions have independent framing to keep the café in view.
SCENES = {
    "courtyard": {
        "photo": "courtyard-after-dark.webp",
        "landscape": ((0.48, 0.82), (0.65, 0.36)),
        "portrait": ((0.28, 0.72), (0.82, 0.42)),
        "foliage": [(0.13, 0.10, 0.18, 0.13), (0.80, 0.51, 0.13, 0.10)],
        "lamps": [(0.34, 0.145, 0.035), (0.443, 0.223, 0.027), (0.525, 0.305, 0.024), (0.58, 0.351, 0.023), (0.655, 0.413, 0.02), (0.86, 0.65, 0.065)],
        "cool": [],
    },
    "rooftop": {
        "photo": "rooftop-garden.webp",
        "landscape": ((0.50, 0.65), (0.60, 0.33)),
        "portrait": ((0.38, 0.50), (0.65, 0.45)),
        "foliage": [(0.40, 0.26, 0.075, 0.10), (0.70, 0.34, 0.08, 0.08), (0.08, 0.65, 0.11, 0.09)],
        "lamps": [(0.555, 0.265, 0.042), (0.825, 0.304, 0.035), (0.423, 0.33, 0.025), (0.335, 0.36, 0.025), (0.625, 0.357, 0.026), (0.508, 0.377, 0.02)],
        "cool": [],
    },
    "signboard": {
        "photo": "roadside-kiosk.webp",
        "portrait": ((0.08, 0.00), (0.25, 0.12)),
        "foliage": [(0.68, 0.41, 0.23, 0.15), (0.85, 0.64, 0.10, 0.09), (0.94, 0.12, 0.10, 0.12)],
        "lamps": [(0.724, 0.14, 0.033), (0.774, 0.21, 0.028), (0.77, 0.29, 0.025), (0.79, 0.43, 0.028), (0.807, 0.53, 0.023), (0.817, 0.61, 0.028), (0.30, 0.145, 0.033)],
        "cool": [],
    },
}


def light_map(shape, points, color):
    height, width = shape[:2]
    mask = np.zeros((height, width), dtype=np.float32)
    for px, py, radius in points:
        cx, cy = px * width, py * height
        rx, ry = radius * width, radius * width
        left = max(0, int(cx - 3 * rx))
        right = min(width, int(cx + 3 * rx))
        top = max(0, int(cy - 3 * ry))
        bottom = min(height, int(cy + 3 * ry))
        ys, xs = np.ogrid[top:bottom, left:right]
        mask[top:bottom, left:right] += np.exp(
            -2.2 * (((xs - cx) / rx) ** 2 + ((ys - cy) / ry) ** 2)
        )
    return np.uint8(np.clip(mask[..., None] * np.array(color, dtype=np.float32), 0, 255))


def foliage_regions(shape, points):
    height, width = shape[:2]
    regions = []
    for px, py, rx, ry in points:
        cx, cy = px * width, py * height
        rx, ry = rx * width, ry * height
        left = max(0, int(cx - rx))
        right = min(width, int(cx + rx + 1))
        top = max(0, int(cy - ry))
        bottom = min(height, int(cy + ry + 1))
        ys, xs = np.mgrid[0:bottom - top, 0:right - left].astype(np.float32)
        distance = ((xs + left - cx) / rx) ** 2 + ((ys + top - cy) / ry) ** 2
        falloff = np.maximum(0, 1 - distance) ** 2
        regions.append((left, top, right, bottom, xs, ys, falloff.astype(np.float32)))
    return regions


def camera_frame(frame, resolution, position, phase):
    width, height = resolution
    source_height, source_width = frame.shape[:2]
    aspect = width / height
    base_width = min(source_width, source_height * aspect)
    base_height = base_width / aspect
    progress = (1 - math.cos(phase)) / 2
    zoom = 1 + 0.065 * progress
    crop_width, crop_height = base_width / zoom, base_height / zoom
    start, end = position
    x = (source_width - crop_width) * (start[0] + (end[0] - start[0]) * progress)
    y = (source_height - crop_height) * (start[1] + (end[1] - start[1]) * progress)
    transform = np.float64([[crop_width / width, 0, x], [0, crop_height / height, y]])
    return cv2.warpAffine(
        frame, transform, (width, height),
        flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP,
        borderMode=cv2.BORDER_REPLICATE,
    )


def signboard_landscape_frame(frame, resolution, phase):
    # Preserve the tall sign and pole together on wide screens. The dark sky
    # at the left edge fades into the space behind the headline.
    width, height = resolution
    source_height, source_width = frame.shape[:2]
    progress = (1 - math.cos(phase)) / 2
    crop_height = source_height * 0.92 / (1 + 0.035 * progress)
    crop_width = crop_height * width / height
    x = source_width - crop_width
    y = source_height * (0.007 + 0.013 * progress)
    transform = np.float64([[crop_width / width, 0, x], [0, crop_height / height, y]])
    result = cv2.warpAffine(
        frame, transform, (width, height),
        flags=cv2.INTER_CUBIC | cv2.WARP_INVERSE_MAP,
        borderMode=cv2.BORDER_REPLICATE,
    )
    extension = max(1, round(-x * width / crop_width))
    fade = np.linspace(0, 1, extension, dtype=np.float32) ** 2
    result[:, :extension] = (result[:, :extension] * fade[None, :, None]).astype(np.uint8)
    return result


def encoder(path, resolution, orientation):
    width, height = resolution
    compact = orientation.endswith("-compact")
    portrait = orientation.startswith("portrait")
    quality = "22" if compact else "20" if portrait else "19"
    maxrate = "1100k" if compact else "2200k" if portrait else "3500k"
    bufsize = "2200k" if compact else "4400k" if portrait else "7000k"
    return subprocess.Popen([
        "ffmpeg.exe", "-hide_banner", "-loglevel", "error", "-y",
        "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{width}x{height}",
        "-r", str(FPS), "-i", "-", "-an",
        "-c:v", "libx264", "-preset", "fast", "-threads", "2",
        "-crf", quality,
        "-maxrate", maxrate,
        "-bufsize", bufsize,
        "-pix_fmt", "yuv420p", "-g", str(FPS * 2), "-movflags", "+faststart",
        str(path),
    ], stdin=subprocess.PIPE)


def render(name, scene, destination, outputs):
    source = cv2.imread(str(ROOT / "public" / "images" / "gallery" / scene["photo"]))
    if source is None:
        raise RuntimeError(f"Could not load {scene['photo']}")
    if name == "signboard" and "landscape" in outputs:
        poster = signboard_landscape_frame(source, OUTPUTS["landscape"], 0)
        if not cv2.imwrite(str(destination / "signboard-landscape.webp"), poster, [cv2.IMWRITE_WEBP_QUALITY, 101]):
            raise RuntimeError("Could not write signboard landscape poster")
    warm = light_map(source.shape, scene["lamps"], (19, 51, 81))
    cool = light_map(source.shape, scene["cool"], (42, 28, 16))
    regions = foliage_regions(source.shape, scene["foliage"])
    processes = {
        orientation: encoder(destination / f"{name}-{orientation}.mp4", resolution, orientation)
        for orientation, resolution in outputs.items()
    }
    try:
        for index in range(FRAMES):
            phase = 2 * math.pi * index / FRAMES
            frame = source.copy()
            for region_index, (left, top, right, bottom, xs, ys, falloff) in enumerate(regions):
                breeze = math.sin(phase * 2 + region_index * 0.8)
                dx = np.float32(source.shape[1] * 0.006 * breeze)
                dy = np.float32(source.shape[0] * 0.002 * math.sin(phase * 2 + region_index))
                patch = source[top:bottom, left:right]
                frame[top:bottom, left:right] = cv2.remap(
                    patch, xs - falloff * dx, ys - falloff * dy,
                    cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT_101,
                )
            cv2.addWeighted(frame, 1, warm, 0.45 + 0.34 * math.sin(phase * 3), 0, dst=frame)
            cv2.addWeighted(frame, 1, cool, 0.40 + 0.23 * math.sin(phase * 2 + 0.8), 0, dst=frame)
            for orientation, resolution in outputs.items():
                camera_orientation = orientation.removesuffix("-compact")
                if name == "signboard" and camera_orientation == "landscape":
                    output = signboard_landscape_frame(frame, resolution, phase)
                else:
                    output = camera_frame(frame, resolution, scene[camera_orientation], phase)
                processes[orientation].stdin.write(output.tobytes())
        for process in processes.values():
            process.stdin.close()
        for orientation, process in processes.items():
            if process.wait() != 0:
                raise RuntimeError(f"Encoding failed for {name}-{orientation}")
    finally:
        for process in processes.values():
            if process.poll() is None:
                process.terminate()
                process.wait()
    print(f"Rendered {name}: {', '.join(outputs)}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--orientation", choices=OUTPUTS, action="append")
    parser.add_argument("--scene", choices=SCENES, action="append")
    arguments = parser.parse_args()
    outputs = {name: OUTPUTS[name] for name in arguments.orientation or OUTPUTS}
    cv2.setNumThreads(2)
    destination = ROOT / "public" / "video" / "hero"
    destination.mkdir(parents=True, exist_ok=True)
    for name in arguments.scene or SCENES:
        render(name, SCENES[name], destination, outputs)
