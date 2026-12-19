import { execFile } from 'node:child_process';
import { mkdir, readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { join, basename, extname } from 'node:path';

// Full-quality originals are retained. Only smaller, display-sized copies are generated.
const run = promisify(execFile);
const root = 'public/images';
const destination = join(root, 'responsive');
await mkdir(destination, { recursive: true });

async function dimensions(path) {
  const { stdout } = await run('ffprobe.exe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'json', path]);
  const { width, height } = JSON.parse(stdout).streams[0];
  return { width, height };
}

async function encode(source, output, width) {
  const args = ['-y', '-v', 'error', '-threads', '1', '-i', source, '-map_metadata', '-1'];
  if (width) args.push('-vf', `scale=${width}:-2:flags=lanczos`, '-filter_threads', '1');
  args.push('-c:v', 'libwebp', '-pix_fmt', 'bgra', '-lossless', '1', '-compression_level', '6');
  args.push(output);
  await run('ffmpeg.exe', args);
}

const logoPng = join(root, 'raju-neta-gold.png');
const logoWebp = join(root, 'raju-neta-gold.webp');
await encode(logoPng, logoWebp);
const directories = [root, join(root, 'gallery')];
const sources = (await Promise.all(directories.map(async directory =>
  (await readdir(directory, { withFileTypes: true })).filter(entry => entry.isFile() && entry.name.endsWith('.webp')).map(entry => join(directory, entry.name)),
))).flat().sort();

const manifest = {};
async function prepare(source) {
  const { width, height } = await dimensions(source);
  const logo = source === logoWebp;
  const widths = logo ? [96, 192, 384] : basename(source) === 'kiosk-emblem.webp' ? [96, 192, 384, 640] : [384, 640, 960, 1280];
  const originalBytes = (await stat(source)).size;
  const candidates = [];
  for (const size of widths.filter(size => size < width * .87)) {
    const name = `${basename(source, extname(source))}-${size}.webp`;
    const output = join(destination, name);
    await encode(source, output, size);
    const bytes = (await stat(output)).size;
    if (bytes < originalBytes) candidates.push({ src: `/images/responsive/${name}`, width: size });
    else await unlink(output);
  }
  const src = '/' + source.replaceAll('\\', '/').replace(/^public\//, '');
  candidates.push({ src, width });
  return [src, { width, height, candidates }];
}

// Limit concurrent encoders to avoid overwhelming a development machine.
for (let index = 0; index < sources.length; index += 3) {
  const group = await Promise.all(sources.slice(index, index + 3).map(prepare));
  for (const [src, metadata] of group) manifest[src] = metadata;
  console.log(`Prepared ${Object.keys(manifest).length}/${sources.length} source photos`);
}

await encode('public/video/hero-poster.jpg', 'public/video/hero-poster-768.webp', 768);
await writeFile('src/data/photoAssets.json', JSON.stringify(manifest, null, 2) + '\n');
console.log('Responsive photo manifest written. Full-size originals preserved.');
