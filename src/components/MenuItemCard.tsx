import { useRef } from 'react';
import { m, useInView, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { categoryHref, formatMenuPrice, MENU_CATEGORY_BY_ID, PRODUCT_ASSET_BY_ID, type MenuItem } from '../data/menuData';
import { ProductFoodImage } from './MenuVisual';

interface MenuItemCardProps {
  item: MenuItem;
  featured?: boolean;
  showCategory?: boolean;
  index?: number;
}

export function MenuItemCard({ item, featured = false, showCategory = false, index = 0 }: MenuItemCardProps) {
  const reduced = useReducedMotion();
  const asset = PRODUCT_ASSET_BY_ID.get(item.id);
  const featuredRef = useRef<HTMLDivElement>(null);
  const featuredInView = useInView(featuredRef, { amount: 0.25 });
  const animation = reduced ? {} : {
    initial: { opacity: 0, y: 12 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.12 },
    transition: { duration: 0.32, delay: Math.min(index, 5) * 0.035 },
  };
  const content = (
    <>
      <div className="menu-item-media" ref={featured ? featuredRef : undefined}>
        {asset && <ProductFoodImage key={item.id} asset={asset} eager={index < 4 && !featured} sizes={featured ? '(max-width: 767px) 45vw, 33vw' : '(max-width: 359px) 120px, (max-width: 1023px) 45vw, 260px'} />}
        {featured && (
          <span aria-hidden="true" className="menu-item-arrow"><ArrowUpRight size={16} /></span>
        )}
      </div>
      <div className="menu-item-copy">
        {showCategory && <p className="menu-item-category">{MENU_CATEGORY_BY_ID.get(item.categoryId)?.name}</p>}
        <h3 className="menu-item-name">{item.name}</h3>
        <p className={`menu-item-price${item.price === null ? ' menu-item-price--request' : ''}`}>
          {formatMenuPrice(item.price)}
        </p>
      </div>
    </>
  );

  if (featured) {
    return (
      <m.a
        {...animation}
        href={categoryHref(item.categoryId)}
        className="menu-item-card menu-item-card--featured"
        data-inview={featuredInView}
        aria-label={`${item.name}, ${formatMenuPrice(item.price)}. Explore ${MENU_CATEGORY_BY_ID.get(item.categoryId)?.name}`}
      >
        {content}
      </m.a>
    );
  }

  return <m.article {...animation} className="menu-item-card">{content}</m.article>;
}
