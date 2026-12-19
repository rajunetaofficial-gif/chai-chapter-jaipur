import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion';
import { OpeningCurtain } from './components/OpeningCurtain';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { SiteFooter } from './components/LocationAndFooter';
import { getSitePage } from './sitePages';
import { FloatingWhatsAppPill } from './components/FloatingWhatsAppPill';
import { OPENING_SEEN_KEY, shouldPlayOpening } from './theme/devicePerformance';
import {
  getThemePhaseForDate,
  THEME_PHASES,
  type ThemeMode,
} from './theme/timeTheme';

const MenuPage = lazy(() => import('./components/MenuPage').then(module => ({ default: module.MenuPage })));
const GuestInfoPage = lazy(() => import('./components/GuestInfoPage').then(module => ({ default: module.GuestInfoPage })));
const ScrollChaiPourRail = lazy(() => import('./components/ScrollChaiPourRail').then(module => ({ default: module.ScrollChaiPourRail })));
const HomeBelowHero = lazy(() => import('./components/HomeBelowHero').then(module => ({ default: module.HomeBelowHero })));

export function App() {
  const page = getSitePage(window.location.pathname);
  const isHome = page === 'home';
  const initiallyReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [showOpening] = useState(() => isHome && !window.location.hash && !initiallyReducedMotion() && shouldPlayOpening());
  const [introDone, setIntroDone] = useState(!showOpening);
  const [pastHero, setPastHero] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(initiallyReducedMotion);

  // Circadian 4-shift live theme engine ('auto' follows real clock; manual lets user preview any phase)
  const [themeMode, setThemeMode] = useState<ThemeMode>('auto');
  const [clockPhase, setClockPhase] = useState(() => getThemePhaseForDate());

  useEffect(() => {
    if (!isHome) return;
    const hero = document.getElementById('top');
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => {
      setPastHero(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    });
    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome]);

  useEffect(() => {
    const syncClock = () => setClockPhase(getThemePhaseForDate());
    const timer = window.setInterval(syncClock, 15_000);
    window.addEventListener('focus', syncClock);
    document.addEventListener('visibilitychange', syncClock);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncClock);
      document.removeEventListener('visibilitychange', syncClock);
    };
  }, []);

  // Direct links from guest-information pages should reach the requested
  // section immediately, without replaying the cinematic opening.
  useEffect(() => {
    if (!isHome || !window.location.hash) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: 'instant', block: 'start' }));
    return () => cancelAnimationFrame(frame);
  }, [isHome]);

  const activePhase = themeMode === 'auto' ? clockPhase : themeMode;

  // A manual preview ends when the real time enters a new atmosphere.
  useEffect(() => {
    setThemeMode('auto');
  }, [clockPhase]);

  // Apply data-theme attribute & browser theme-color seamlessly
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', activePhase);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', THEME_PHASES[activePhase].swatchPrimary);
    }
  }, [activePhase]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) {
      setReducedMotion(true);
      setIntroDone(true);
    }
    const handleChange = (e: MediaQueryListEvent) => {
      setReducedMotion(e.matches);
    };
    mq.addEventListener('change', handleChange);
    return () => mq.removeEventListener('change', handleChange);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
    try { sessionStorage.setItem(OPENING_SEEN_KEY, '1'); } catch { /* Optional session preference. */ }
  }, []);

  const handleThemeChange = useCallback((mode: ThemeMode) => {
    const currentPhase = getThemePhaseForDate();
    setClockPhase(currentPhase);
    setThemeMode(mode === currentPhase ? 'auto' : mode);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation}>
      <div className="relative min-h-screen bg-[var(--bg-page)] text-[var(--text-primary)] transition-colors duration-500">
        {/* Skip to main content for keyboard accessibility */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded-full focus:bg-[var(--accent)] focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-[var(--accent-contrast)]"
        >
          Skip to main content
        </a>

        {/* Luxury Website Opening Curtain & Crest Reveal */}
        {showOpening && <OpeningCurtain onComplete={handleIntroComplete} />}

        {/* Floating Glass Navbar with Live Circadian Theme Switcher */}
        <Navbar
          page={page}
          activePhase={activePhase}
          onChangeThemeMode={handleThemeChange}
        />

        {/* Fixed Left-Side Scroll-Linked Chai Kettle & Raju Neta Glass */}
        {isHome && introDone && pastHero && <Suspense fallback={null}><ScrollChaiPourRail visible activePhase={activePhase} /></Suspense>}

        {/* Main Content */}
        {page === 'home' ? (
          <main id="main-content">
            <HeroSection
              ready={introDone}
              motionPaused={reducedMotion}
            />
            <Suspense fallback={<div className="min-h-[100svh]" role="status" aria-label="Loading the café experiences" />}>
              <HomeBelowHero activePhase={activePhase} />
            </Suspense>
          </main>
        ) : (
          <Suspense fallback={<main id="main-content" className="min-h-[65svh] pt-28" role="status" aria-label="Loading page" />}>
            {page === 'menu' ? <MenuPage /> : <GuestInfoPage page={page} />}
          </Suspense>
        )}

        <SiteFooter page={page} />

        {isHome && <FloatingWhatsAppPill hideOnMobile={!pastHero} />}
      </div>
      </LazyMotion>
    </MotionConfig>
  );
}

export default App;
