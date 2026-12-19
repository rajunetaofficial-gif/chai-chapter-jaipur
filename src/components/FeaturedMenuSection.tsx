import { ArrowRight, Coffee } from 'lucide-react';
import { FEATURED_ITEMS } from '../data/menuData';
import { PAGE_PATHS } from '../sitePages';
import { MenuItemCard } from './MenuItemCard';

export function FeaturedMenuSection() {
  return (
    <section id="menu" className="menu-featured-section scroll-mt-24 border-y border-[var(--border-subtle)] py-20 sm:py-24">
      <div className="rail-container">
        <header className="menu-featured-header">
          <div>
            <p className="menu-eyebrow"><Coffee size={15} aria-hidden="true" /> From our menu</p>
            <h2 className="font-display mt-3 text-[clamp(2.1rem,5vw,3.65rem)] leading-[1.08] font-extrabold text-[var(--text-primary)]">
              Every Sip. Every Bite.<br className="hidden sm:block" /> A New Chapter.
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
            Discover your favourites, freshly brewed and deliciously crafted.
          </p>
        </header>
        <div className="menu-featured-grid">
          {FEATURED_ITEMS.map((item, index) => <MenuItemCard key={item.id} item={item} featured index={index} />)}
        </div>
        <div className="menu-featured-bottom">
          <p className="menu-visual-note">Food visuals are illustrative references. Actual presentation may vary.</p>
          <a href={PAGE_PATHS.menu} className="menu-primary-cta">
            Explore Full Menu <ArrowRight size={19} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
