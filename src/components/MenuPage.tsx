import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Search, UtensilsCrossed, X } from 'lucide-react';
import {
  DEFAULT_MENU_CATEGORY,
  MENU_CATEGORIES,
  MENU_CATEGORY_BY_ID,
  MENU_ITEMS,
  categoryHref,
  type MenuCategory,
  type MenuCategoryId,
  type MenuItem,
} from '../data/menuData';
import { PAGE_PATHS } from '../sitePages';
import { AnimatedCategoryIcon } from './MenuVisual';
import { MenuItemCard } from './MenuItemCard';

const DESKTOP_QUERY = '(min-width: 1024px)';

interface MenuRoute {
  categoryId: MenuCategoryId | null;
}

interface MenuHistoryState {
  menuScroll?: number;
  fromCategoryGrid?: boolean;
}

function readRoute(): MenuRoute {
  const id = new URLSearchParams(window.location.search).get('category');
  return { categoryId: id && MENU_CATEGORY_BY_ID.has(id as MenuCategoryId) ? id as MenuCategoryId : null };
}

function useDesktopMenu() {
  const [desktop, setDesktop] = useState(() => window.matchMedia(DESKTOP_QUERY).matches);
  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY);
    const update = () => setDesktop(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  return desktop;
}

function CategoryButton({ category, active, compact, onSelect }: {
  category: MenuCategory;
  active: boolean;
  compact?: boolean;
  onSelect: (id: MenuCategoryId) => void;
}) {
  return (
    <a
      href={categoryHref(category.id)}
      className={`menu-category-button${compact ? ' menu-category-button--sidebar' : ''}`}
      data-category={category.id}
      aria-current={active ? 'page' : undefined}
      onClick={event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        onSelect(category.id);
      }}
    >
      <AnimatedCategoryIcon category={category} active={active} compact={compact} />
      <span className="menu-category-text">
        <span className="menu-category-name">{category.name}</span>
        <span className="menu-category-count">{category.items.length} items</span>
      </span>
      <ArrowUpRight className="menu-category-arrow" size={16} aria-hidden="true" />
    </a>
  );
}

function MenuCategorySidebar({ selected, searching, onSelect }: {
  selected: MenuCategoryId;
  searching: boolean;
  onSelect: (id: MenuCategoryId) => void;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>(`[data-category="${selected}"]`);
    if (!list || !item) return;
    const area = list.getBoundingClientRect();
    const bounds = item.getBoundingClientRect();
    if (bounds.top < area.top) list.scrollTop += bounds.top - area.top;
    else if (bounds.bottom > area.bottom) list.scrollTop += bounds.bottom - area.bottom;
  }, [selected]);

  return (
    <aside className="menu-sidebar" aria-label="Menu categories">
      <div className="menu-sidebar-heading">
        <h2>Categories</h2>
        <span>{MENU_CATEGORIES.length}</span>
      </div>
      <div ref={listRef} className="menu-sidebar-list">
        {MENU_CATEGORIES.map(category => (
          <CategoryButton key={category.id} category={category} compact active={!searching && selected === category.id} onSelect={onSelect} />
        ))}
      </div>
    </aside>
  );
}

function MenuProductGrid({ items, showCategory = false }: { items: MenuItem[]; showCategory?: boolean }) {
  return (
    <div className="menu-product-grid">
      {items.map((item, index) => <MenuItemCard key={item.id} item={item} showCategory={showCategory} index={index} />)}
    </div>
  );
}

export function MenuPage() {
  const desktop = useDesktopMenu();
  const [route, setRoute] = useState(readRoute);
  const [query, setQuery] = useState('');
  const contentRef = useRef<HTMLElement>(null);
  const pageRef = useRef<HTMLElement>(null);
  const navbarHeight = useRef(80);
  const searchRef = useRef<HTMLInputElement>(null);
  const gridScroll = useRef(0);
  const lastGridCategory = useRef<MenuCategoryId | null>(null);
  const pendingScroll = useRef<number | 'detail' | null>(null);
  const selected = MENU_CATEGORY_BY_ID.get(route.categoryId ?? DEFAULT_MENU_CATEGORY.id) ?? DEFAULT_MENU_CATEGORY;
  const searchTerm = query.trim().toLocaleLowerCase();
  const searching = searchTerm.length > 0;
  const showCategories = !desktop && route.categoryId === null && !searching;
  const filteredItems = useMemo(() => {
    if (!searchTerm) return [];
    const words = searchTerm.split(/\s+/);
    return MENU_ITEMS.filter(item => words.every(word => item.name.toLocaleLowerCase().includes(word)));
  }, [searchTerm]);

  useLayoutEffect(() => {
    const navbar = document.querySelector<HTMLElement>('[data-navbar-row]');
    if (!navbar) return;
    const measure = () => {
      navbarHeight.current = Math.ceil(navbar.getBoundingClientRect().bottom) + 1;
      pageRef.current?.style.setProperty('--menu-nav-height', `${navbarHeight.current}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(navbar);
    window.addEventListener('resize', measure);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const scrollToDetail = () => {
    const content = contentRef.current;
    if (!content) return;
    const top = content.getBoundingClientRect().top;
    const offset = navbarHeight.current + 18;
    // Keep a visible desktop showcase in place. When it is above the viewport,
    // align the stable section boundary using the measured fixed navbar.
    if (!desktop || top < offset) {
      window.scrollTo({ top: Math.max(0, window.scrollY + top - offset), behavior: 'instant' });
    }
  };

  useLayoutEffect(() => {
    const action = pendingScroll.current;
    pendingScroll.current = null;
    if (typeof action === 'number') {
      window.scrollTo({ top: action, behavior: 'instant' });
      if (showCategories && lastGridCategory.current) {
        document.querySelector<HTMLAnchorElement>(`.menu-category-grid [data-category="${lastGridCategory.current}"]`)?.focus({ preventScroll: true });
      }
    } else if (action === 'detail') {
      scrollToDetail();
      if (!desktop) contentRef.current?.querySelector('h2')?.focus({ preventScroll: true });
    }
  }, [route, desktop, searching, showCategories]);

  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = 'manual';
    const url = new URL(window.location.href);
    if (url.searchParams.has('category') && readRoute().categoryId === null) {
      url.searchParams.delete('category');
      history.replaceState(history.state, '', url);
    }

    const onPopState = (event: PopStateEvent) => {
      const next = readRoute();
      const state = (event.state ?? {}) as MenuHistoryState;
      pendingScroll.current = typeof state.menuScroll === 'number' ? state.menuScroll : next.categoryId ? 'detail' : 0;
      if (next.categoryId === null && typeof state.menuScroll === 'number') gridScroll.current = state.menuScroll;
      setQuery('');
      setRoute(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      history.scrollRestoration = previousRestoration;
      window.removeEventListener('popstate', onPopState);
    };
  }, []);

  function saveScroll() {
    history.replaceState({ ...history.state, menuScroll: window.scrollY }, '', window.location.href);
  }

  function selectCategory(id: MenuCategoryId) {
    if (route.categoryId === id && !searching) {
      scrollToDetail();
      return;
    }
    if (showCategories) {
      gridScroll.current = window.scrollY;
      lastGridCategory.current = id;
    }
    saveScroll();
    history.pushState({ fromCategoryGrid: showCategories } satisfies MenuHistoryState, '', categoryHref(id));
    pendingScroll.current = 'detail';
    setQuery('');
    setRoute({ categoryId: id });
  }

  function showAllCategories() {
    if ((history.state as MenuHistoryState | null)?.fromCategoryGrid) {
      saveScroll();
      history.back();
      return;
    }
    saveScroll();
    history.pushState({}, '', PAGE_PATHS.menu);
    pendingScroll.current = gridScroll.current;
    setQuery('');
    setRoute({ categoryId: null });
  }

  function clearSearch() {
    setQuery('');
    searchRef.current?.focus();
  }

  return (
    <main ref={pageRef} id="main-content" className="menu-page">
      <div className="menu-shell">
        <header className="menu-page-heading">
          <a className="menu-back-home" href="/#top"><ArrowLeft size={15} aria-hidden="true" /> Back to café</a>
          <div className="menu-page-intro">
            <div>
              <p className="menu-eyebrow"><UtensilsCrossed size={15} aria-hidden="true" /> Chai Chapter Jaipur</p>
              <h1 className="font-display">Explore Our Menu</h1>
              <p>From your first sip to your last bite, there is a chapter for every craving.</p>
            </div>
            <div className="menu-search-block">
              <label htmlFor="menu-search" className="sr-only">Search the entire menu</label>
              <div className="menu-search">
                <Search size={20} aria-hidden="true" />
                <input ref={searchRef} id="menu-search" type="search" maxLength={120} value={query} onChange={event => setQuery(event.target.value.slice(0, 120))} placeholder="Search chai, pizza, momos…" autoComplete="off" />
                {query && <button type="button" onClick={clearSearch} aria-label="Clear menu search"><X size={19} aria-hidden="true" /></button>}
              </div>
              <p className="menu-visual-note">{MENU_CATEGORIES.length} categories · {MENU_ITEMS.length} items · Illustrative food imagery</p>
            </div>
          </div>
        </header>

        <div className="menu-workspace">
          {desktop && <MenuCategorySidebar selected={selected.id} searching={searching} onSelect={selectCategory} />}
          {showCategories ? (
            <section className="menu-mobile-categories" aria-labelledby="mobile-category-heading">
              <div className="menu-section-heading">
                <h2 id="mobile-category-heading" className="font-display">Choose a category</h2>
                <span>{MENU_CATEGORIES.length} categories</span>
              </div>
              <div className="menu-category-grid">
                {MENU_CATEGORIES.map(category => <CategoryButton key={category.id} category={category} active={false} onSelect={selectCategory} />)}
              </div>
            </section>
          ) : (
            <section ref={contentRef} className="menu-content" aria-labelledby="menu-category-heading">
              {!desktop && route.categoryId !== null && (
                <button type="button" className="menu-all-categories" onClick={showAllCategories}>
                  <ArrowLeft size={17} aria-hidden="true" /> All Categories
                </button>
              )}
              {searching ? (
                <>
                  <div className="menu-detail-heading menu-detail-heading--search">
                    <div>
                      <h2 id="menu-category-heading" className="font-display">Search results</h2>
                      <p role="status">{filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'} matching “{query.trim()}”</p>
                    </div>
                  </div>
                  {filteredItems.length ? <MenuProductGrid items={filteredItems} showCategory /> : (
                    <div className="menu-empty">
                      <Search size={36} aria-hidden="true" />
                      <h3 className="font-display">No items found</h3>
                      <p>Try another product name or clear your search to browse the menu.</p>
                      <button type="button" onClick={clearSearch}>Clear search</button>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="menu-detail-heading menu-detail-heading--showcase" key={`${selected.id}-showcase`}>
                    <div>
                      <h2 id="menu-category-heading" tabIndex={-1} className="font-display">{selected.name}</h2>
                      <p role="status"><span className="sr-only">{selected.name}. </span>{selected.items.length} menu items</p>
                    </div>
                    <AnimatedCategoryIcon category={selected} active />
                  </div>
                  <MenuProductGrid items={selected.items} key={`${selected.id}-products`} />
                </>
              )}
            </section>
          )}
        </div>
        <p className="menu-page-disclosure">Food and beverage images are illustrative references. Actual café servings and beverage packaging may vary. For availability and prices on request, please contact our café team.</p>
      </div>
    </main>
  );
}
