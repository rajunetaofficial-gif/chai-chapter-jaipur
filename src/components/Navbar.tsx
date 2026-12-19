import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import type { ThemeMode, ThemePhase } from '../theme/timeTheme';
import { ThemeSwitcher } from './ThemeSwitcher';
import { PAGE_PATHS, type SitePage } from '../sitePages';
import { ResponsivePhoto } from './ResponsivePhoto';

const NAV_LINKS = [
  { href: '#experience', label: 'Spaces' },
  { href: PAGE_PATHS.menu, label: 'Menu' },
  { href: '#gallery', label: 'Gallery' },
  { href: '#memories', label: 'Memories' },
  { href: '#reviews', label: 'Reviews' },
  { href: '#location', label: 'Location' },
];

interface NavbarProps {
  page: SitePage;
  activePhase: ThemePhase;
  onChangeThemeMode: (mode: ThemeMode) => void;
}

export function Navbar({
  page,
  activePhase,
  onChangeThemeMode,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const homePrefix = page === 'home' ? '' : PAGE_PATHS.home;
  const solid = scrolled || page !== 'home';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false);
    };
    const closeOnDesktop = () => {
      if (window.innerWidth >= 1280) setMobileOpen(false);
    };

    window.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeOnDesktop);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeOnDesktop);
    };
  }, [mobileOpen]);

  return (
    <header
      data-site-navbar
      style={{
        backgroundColor: 'var(--bg-nav)',
      }}
      className={`fixed inset-x-0 top-0 z-50 border-b border-[var(--border-subtle)] backdrop-blur-xl transition-all duration-300 ${solid ? 'shadow-lg' : ''}`}
    >
      {/* Scroll-Driven Progress Indicator */}
      <div
        aria-hidden="true"
        className="scroll-progress-bar h-[2px] w-full bg-gradient-to-r from-[var(--accent)] via-[var(--accent-bright)] to-[var(--accent)]"
      />

      <div data-navbar-row className="navbar-row mx-auto flex max-w-7xl items-center justify-between gap-2.5 px-3 py-2.5 sm:px-6 sm:py-3.5 lg:px-8">
        {/* Brand Emblem */}
        <a
          href={`${homePrefix}#top`}
          className="navbar-brand group focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <div className="navbar-brand-emblem">
            <ResponsivePhoto
              src="/images/raju-neta-gold.webp"
              sizes="46px"
              loading="eager"
              alt=""
              className="h-full w-full object-contain"
            />
          </div>
          <div className="navbar-brand-wordmark">
            <span className="navbar-brand-title font-royal">
              <span>Chai Chapter</span>
              <span className="navbar-brand-city">Jaipur</span>
            </span>
            <span className="navbar-brand-byline">
              Sirsi Road • By Raju Neta
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary Navigation" className="navbar-desktop-links hidden items-center xl:flex">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href.startsWith('#') ? homePrefix + item.href : item.href}
              aria-current={page === 'menu' && item.href === PAGE_PATHS.menu ? 'page' : undefined}
              className="text-xs font-semibold tracking-[0.18em] text-[var(--text-secondary)] uppercase transition hover:text-[var(--accent)]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Actions: Live Circadian Theme Switcher + Book Table */}
        <div className="navbar-actions flex shrink-0 items-center gap-2 sm:gap-2.5">
          <ThemeSwitcher
            activePhase={activePhase}
            onChangeMode={onChangeThemeMode}
          />

          <a
            href={`${homePrefix}#reserve`}
            className="hidden min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-bright)] px-5 py-2 text-xs font-bold tracking-[0.14em] text-[var(--accent-contrast)] uppercase shadow-md transition hover:scale-[1.03] sm:inline-flex"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Book Table
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-primary)] transition hover:border-[var(--accent)] focus-visible:outline-2 focus-visible:outline-[var(--accent)] xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Mobile Navigation"
          style={{ backgroundColor: 'var(--bg-surface-strong)' }}
          className="max-h-[calc(100dvh-4.5rem)] overflow-y-auto overscroll-contain border-t border-[var(--border-subtle)] px-5 py-5 backdrop-blur-xl sm:px-6 sm:py-6 xl:hidden"
        >
          <div className="flex flex-col gap-4">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href.startsWith('#') ? homePrefix + item.href : item.href}
                aria-current={page === 'menu' && item.href === PAGE_PATHS.menu ? 'page' : undefined}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[var(--border-subtle)] pb-2 text-sm font-semibold tracking-[0.2em] text-[var(--text-primary)] uppercase"
              >
                {item.label}
              </a>
            ))}
            <a
              href={PAGE_PATHS.faq}
              aria-current={page === 'faq' ? 'page' : undefined}
              onClick={() => setMobileOpen(false)}
              className="border-b border-[var(--border-subtle)] pb-2 text-sm font-semibold tracking-[0.2em] text-[var(--text-primary)] uppercase transition hover:text-[var(--accent)]"
            >
              FAQs
            </a>
            <a
              href={PAGE_PATHS.privacy}
              aria-current={page === 'privacy' ? 'page' : undefined}
              onClick={() => setMobileOpen(false)}
              className="border-b border-[var(--border-subtle)] pb-2 text-sm font-semibold tracking-[0.2em] text-[var(--text-primary)] uppercase transition hover:text-[var(--accent)]"
            >
              Privacy Policy
            </a>
            <a
              href={`${homePrefix}#reserve`}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--accent-bright)] px-6 text-xs font-bold tracking-[0.16em] text-[var(--accent-contrast)] uppercase"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Book Table on WhatsApp ({CAFE_INFO.phoneDisplay})
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
