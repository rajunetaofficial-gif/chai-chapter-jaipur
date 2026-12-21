import { useState, type ImgHTMLAttributes } from 'react';
import photoManifest from '../data/photoAssets.json';

type PhotoAsset = {
  width: number;
  height: number;
  candidates: Array<{ src: string; width: number }>;
};

const assets: Record<string, PhotoAsset> = photoManifest;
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
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const failed = failedSource === src;
  const source = photoSource(src, sizes);

  // Native lazy loading preserves the real image URLs for search crawlers.
  return <img
    {...props}
    width={props.width ?? source.width}
    height={props.height ?? source.height}
    src={failed && fallback ? fallback : source.src}
    srcSet={!failed && !fullResolution ? source.srcSet : undefined}
    sizes={!failed && !fullResolution ? source.sizes : undefined}
    loading={loading}
    decoding={decoding}
    onError={(event) => { if (fallback && !failed) setFailedSource(src); props.onError?.(event); }}
  />;
}
