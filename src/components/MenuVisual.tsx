import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useInView } from 'framer-motion';
import { ImageOff } from 'lucide-react';
import { MENU_VISUALS, menuImageSrc, type MenuCategory, type MenuVisual as VisualId, type ProductAsset } from '../data/menuData';
import { constrainedDevice } from '../theme/devicePerformance';

export const CATEGORY_TURNTABLES: Partial<Record<MenuCategory['id'], string>> = {
  'chai-specials': '/images/menu/turntables/kulhad.webp',
  momos: '/images/menu/turntables/momos.webp',
  'pizzas-bites': '/images/menu/turntables/pizza.webp',
  'specialty-cakes': '/images/menu/turntables/cake.webp',
};

const hotCategories = new Set<MenuCategory['id']>(['chai-specials', 'momos', 'quick-snacks', 'patties-sandwiches', 'pizzas-bites']);

function ImageUnavailable({ label, product = false }: { label: string; product?: boolean }) {
  return (
    <span className={`menu-image-fallback${product ? ' menu-image-fallback--product' : ''}`} role="img" aria-label={`${label}: image unavailable`}>
      <ImageOff size={25} strokeWidth={1.2} aria-hidden="true" />
      {product && <span aria-hidden="true">Product photo pending</span>}
    </span>
  );
}

export function ProductFoodImage({ asset, eager = false, sizes }: {
  asset: ProductAsset;
  eager?: boolean;
  sizes: string;
}) {
  const [attempt, setAttempt] = useState(0);
  if (!asset.imagePath || !asset.thumbnailPath || attempt > 1) return <ImageUnavailable label={asset.productName} product />;
  return (
    <img
      src={attempt === 0 ? asset.imagePath : asset.thumbnailPath}
      srcSet={attempt === 0 ? `${asset.thumbnailPath} 256w, ${asset.imagePath} 640w` : undefined}
      sizes={sizes}
      alt={`${asset.productName} — illustrative product reference`}
      width={640}
      height={640}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className="menu-food-image"
      onError={() => setAttempt(current => current + 1)}
    />
  );
}

function CategoryFoodImage({ visual, compact, priority }: { visual: VisualId; compact: boolean; priority: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <ImageUnavailable label={MENU_VISUALS[visual]} />;
  return (
    <img
      src={menuImageSrc(visual, 256)}
      srcSet={`${menuImageSrc(visual, 256)} 256w, ${menuImageSrc(visual, 640)} 640w`}
      sizes={compact ? '90px' : priority ? '140px' : '126px'}
      width={256}
      height={256}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      alt=""
      className="menu-food-image"
      onError={() => setFailed(true)}
    />
  );
}

// Atlases contain 96 distinct angles rendered from actual Three.js geometry.
// No live GPU context is necessary on the customer's device.
function CategoryTurntable({ asset, visible, children }: { asset: string; visible: boolean; children: ReactNode }) {
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(preference.matches);
    preference.addEventListener('change', update);
    return () => preference.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (!visible || reduced) return;
    let cancelled = false;
    const image = new Image();
    image.src = asset;
    image.decode().then(() => {
      if (!cancelled) setReady(true);
    }).catch(() => {
      // The illustrative category reference stays visible if decoding fails.
    });
    return () => { cancelled = true; };
  }, [asset, visible, reduced]);

  return ready && !reduced ? (
    <span className="menu-category-turntable" data-turntable="true" style={{ backgroundImage: `url(${asset})` }} />
  ) : <>{children}</>;
}

function SteamEffect() {
  const trails = [
    'M10 74 C4 57 23 48 15 32 S7 14 17 2',
    'M18 74 C28 56 8 43 16 26 S28 9 20 2',
    'M12 74 C20 59 9 45 19 32 S14 12 10 2',
    'M20 74 C12 58 28 47 14 31 S9 12 18 2',
  ];
  return (
    <span className="menu-steam" aria-hidden="true">
      {trails.map((path, index) => (
        <svg key={path} className={`menu-steam-trail menu-steam-trail--${index + 1}`} viewBox="0 0 34 78" fill="none">
          <path d={path} stroke="currentColor" strokeWidth="5.6" strokeLinecap="round" opacity=".65" />
          <path d={path} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" opacity=".5" />
        </svg>
      ))}
    </span>
  );
}

export function AnimatedCategoryIcon({ category, active = false, compact = false }: {
  category: MenuCategory;
  active?: boolean;
  compact?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { amount: 0.15 });
  const atlas = CATEGORY_TURNTABLES[category.id];
  const turntable = constrainedDevice() && !active ? undefined : atlas && (compact || !active) ? atlas.replace('.webp', '-compact.webp') : atlas;
  const visual = <CategoryFoodImage visual={category.iconAsset} compact={compact} priority={active} />;

  return (
    <span
      ref={ref}
      className={`menu-category-visual${compact ? ' menu-category-visual--compact' : ''}`}
      data-category-visual={category.id}
      data-animation={category.animationType}
      data-inview={inView}
      data-active={active}
      data-has-turntable={Boolean(turntable)}
      aria-hidden="true"
    >
      <span className="menu-category-shadow" />
      <span className="menu-category-float">
        <span className="menu-category-motion">
          {turntable ? <CategoryTurntable key={turntable} asset={turntable} visible={inView}>{visual}</CategoryTurntable> : visual}
        </span>
      </span>
      {hotCategories.has(category.id) && <SteamEffect />}
    </span>
  );
}

