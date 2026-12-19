import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react';
import photoManifest from '../data/photoAssets.json';
import { constrainedDevice } from '../theme/devicePerformance';

type PhotoAsset = {
  width: number;
  height: number;
  candidates: Array<{ src: string; width: number }>;
};

const assets: Record<string, PhotoAsset> = photoManifest;
const placeholder = 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=';
const pendingImages = new Map<HTMLImageElement, () => void>();
let photoObserver: IntersectionObserver | undefined;

function observePhoto(image: HTMLImageElement, reveal: () => void) {
  if (!('IntersectionObserver' in window)) {
    reveal();
    return () => {};
  }
  photoObserver ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const target = entry.target as HTMLImageElement;
      const callback = pendingImages.get(target);
      photoObserver?.unobserve(target);
      pendingImages.delete(target);
      callback?.();
    }
  }, { rootMargin: constrainedDevice() ? '260px' : '650px' });
  pendingImages.set(image, reveal);
  photoObserver.observe(image);
  return () => {
    pendingImages.delete(image);
    photoObserver?.unobserve(image);
  };
}

export function photoAspect(src: string) {
  const asset = assets[src];
  return asset ? asset.width / asset.height : 1;
}

export function photoSource(src: string, sizes: string) {
  const asset = assets[src];
  return asset ? {
    src,
    srcSet: asset.candidates.map(candidate => `${candidate.src} ${candidate.width}w`).join(', '),
    sizes,
    width: asset.width,
    height: asset.height,
  } : { src, sizes };
}

type ResponsivePhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'srcSet' | 'src' | 'sizes'> & {
  src: string;
  sizes?: string;
  fullResolution?: boolean;
  fallback?: string;
};

// The full-size source is always included. The browser selects a smaller copy only when its display size allows it.
export function ResponsivePhoto({ src, sizes = '100vw', fullResolution = false, fallback, loading = 'lazy', decoding = 'async', ...props }: ResponsivePhotoProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [nearViewport, setNearViewport] = useState(loading === 'eager');
  const [failed, setFailed] = useState(false);
  const source = photoSource(src, sizes);
  const ready = nearViewport || loading === 'eager';

  useEffect(() => {
    if (ready || !ref.current) return;
    return observePhoto(ref.current, () => setNearViewport(true));
  }, [ready]);

  return <img
    ref={ref}
    {...props}
    width={props.width ?? source.width}
    height={props.height ?? source.height}
    src={ready ? (failed && fallback ? fallback : source.src) : placeholder}
    srcSet={ready && !failed && !fullResolution ? source.srcSet : undefined}
    sizes={ready && !fullResolution ? source.sizes : undefined}
    loading={ready ? 'eager' : 'lazy'}
    decoding={decoding}
    onError={(event) => { if (ready && fallback && !failed) setFailed(true); props.onError?.(event); }}
  />;
}
