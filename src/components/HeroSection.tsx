import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { AnimatePresence, m, useIsPresent } from 'framer-motion';
import { MessageCircle, UtensilsCrossed, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { PAGE_PATHS } from '../sitePages';
import { photoAspect, photoSource } from './ResponsivePhoto';

interface HeroSectionProps {
  ready: boolean;
  motionPaused: boolean;
}

const HERO_ROTATION_MS = 60_000;
const HERO_STORAGE_KEY = 'chai-chapter-hero-scene-v2';
const HERO_PORTRAIT_QUERY = '(max-width: 767px), (max-width: 1199px) and (orientation: portrait)';

const HERO_SCENES = [
  {
    id: 'courtyard',
    image: '/images/gallery/courtyard-after-dark.webp',
    label: 'Courtyard & Kulhad Bar',
    alt: 'Chai Chapter courtyard glowing under warm hanging lights',
    landscapePosition: '48% 82%',
    portraitPosition: '28% 72%',
  },
  {
    id: 'rooftop',
    image: '/images/gallery/rooftop-garden.webp',
    label: 'Starlight Rooftop',
    alt: 'Golden rooftop cabana with hanging lanterns and woven lounge seating',
    landscapePosition: '50% 65%',
    portraitPosition: '38% 50%',
  },
  {
    id: 'signboard',
    image: '/images/gallery/roadside-kiosk.webp',
    landscapeImage: '/video/hero/signboard-landscape.webp',
    label: 'Chai Chapter After Dark',
    alt: 'Chai Chapter illuminated roadside sign and its pole beneath the golden café lights',
    landscapePosition: '50% 0%',
    portraitPosition: '8% 0%',
  },
] as const;

function sceneSource(index: number, portrait: boolean) {
  const scene = HERO_SCENES[index];
  const src = !portrait && 'landscapeImage' in scene ? scene.landscapeImage : scene.image;
  const heightCoverage = Math.ceil(photoAspect(src) * 108);
  return photoSource(src, `max(108vw, ${heightCoverage}vh)`);
}

function getReloadScene() {
  try {
    const lastScene = Number.parseInt(window.localStorage.getItem(HERO_STORAGE_KEY) ?? '', 10);
    if (Number.isInteger(lastScene) && lastScene >= 0 && lastScene < HERO_SCENES.length) {
      return (lastScene + 1) % HERO_SCENES.length;
    }
  } catch {
    return Math.floor(Math.random() * HERO_SCENES.length);
  }
  return 0;
}

interface HeroSceneMediaProps {
  scene: typeof HERO_SCENES[number];
  source: ReturnType<typeof sceneSource>;
  videoVariant: string;
  paused: boolean;
  allowVideo: boolean;
}

function HeroSceneMedia({ scene, source, videoVariant, paused, allowVideo }: HeroSceneMediaProps) {
  const isPresent = useIsPresent();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [posterReady, setPosterReady] = useState(false);
  const [videoRequested, setVideoRequested] = useState(false);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const suspended = paused || !isPresent;

  useEffect(() => {
    if (!posterReady || suspended || !allowVideo || videoRequested) return;
    // Give the sharp poster the first paint before starting the motion clip.
    const timer = window.setTimeout(() => setVideoRequested(true), 180);
    return () => window.clearTimeout(timer);
  }, [posterReady, suspended, allowVideo, videoRequested]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (suspended || !allowVideo) video.pause();
    else void video.play().catch(() => setVideoPlaying(false));
  }, [videoRequested, suspended, allowVideo]);

  return (
    <div className="hero-scene-media" data-playing={videoPlaying && allowVideo}>
      <img
        src={source.src}
        srcSet={source.srcSet}
        sizes={source.sizes}
        alt={scene.alt}
        width={source.width}
        height={source.height}
        fetchPriority="high"
        decoding="async"
        onLoad={() => setPosterReady(true)}
        onError={() => setPosterReady(true)}
        className="hero-scene-poster"
      />
      {videoRequested && allowVideo && (
        <video
          ref={videoRef}
          className="hero-scene-video"
          src={`/video/hero/${scene.id}-${videoVariant}.mp4`}
          muted
          playsInline
          loop
          autoPlay={!suspended}
          preload="auto"
          onPlaying={() => setVideoPlaying(true)}
          onError={() => setVideoPlaying(false)}
        />
      )}
    </div>
  );
}

export function HeroSection({ ready, motionPaused }: HeroSectionProps) {
  const heroRef = useRef<HTMLElement>(null);
  const selectionRequest = useRef(0);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const [activeScene, setActiveScene] = useState(getReloadScene);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [portrait, setPortrait] = useState(() => window.matchMedia(HERO_PORTRAIT_QUERY).matches);
  const [connection] = useState(() => {
    const hint = (navigator as Navigator & {
      connection?: { saveData?: boolean; downlink?: number; effectiveType?: string };
    }).connection;
    return { saveData: hint?.saveData, downlink: hint?.downlink, effectiveType: hint?.effectiveType };
  });
  const scene = HERO_SCENES[activeScene];
  const source = sceneSource(activeScene, portrait);
  const paused = motionPaused || !ready || !inView || !pageVisible;
  const allowVideo = !motionPaused && !connection.saveData;
  const compactVideo = ['slow-2g', '2g', '3g'].includes(connection.effectiveType ?? '') ||
    (connection.downlink !== undefined && connection.downlink < (portrait ? 2.8 : 4));
  const videoVariant = `${portrait ? 'portrait' : 'landscape'}${compactVideo ? '-compact' : ''}`;

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(hero);
    const portraitQuery = window.matchMedia(HERO_PORTRAIT_QUERY);
    const syncPortrait = () => setPortrait(portraitQuery.matches);
    const syncVisibility = () => setPageVisible(!document.hidden);
    portraitQuery.addEventListener('change', syncPortrait);
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      observer.disconnect();
      portraitQuery.removeEventListener('change', syncPortrait);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(HERO_STORAGE_KEY, String(activeScene));
    } catch {
      // Rotation works even when storage is unavailable.
    }
  }, [activeScene]);

  useEffect(() => {
    if (paused) return;
    // Let the opening image and visible UI finish first. Only the next shot is prefetched.
    const timer = window.setTimeout(() => {
      const next = sceneSource((activeScene + 1) % HERO_SCENES.length, portrait);
      const image = new Image();
      image.fetchPriority = 'low';
      image.sizes = next.sizes;
      if (next.srcSet) image.srcset = next.srcSet;
      image.src = next.src;
    }, HERO_ROTATION_MS - 15_000);
    return () => window.clearTimeout(timer);
  }, [activeScene, paused, portrait]);

  const selectScene = useCallback(async (index: number) => {
    const request = ++selectionRequest.current;
    const image = new Image();
    const next = sceneSource(index, portrait);
    image.sizes = next.sizes;
    if (next.srcSet) image.srcset = next.srcSet;
    image.src = next.src;
    try {
      await image.decode();
    } catch {
      return;
    }
    if (request === selectionRequest.current) setActiveScene(index);
  }, [portrait]);

  useEffect(() => () => { selectionRequest.current += 1; }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setTimeout(() => {
      void selectScene((activeScene + 1) % HERO_SCENES.length);
    }, HERO_ROTATION_MS);
    return () => window.clearTimeout(timer);
  }, [activeScene, paused, selectScene]);

  const stepScene = useCallback((direction: number) => {
    void selectScene((activeScene + direction + HERO_SCENES.length) % HERO_SCENES.length);
  }, [activeScene, selectScene]);

  const handleSwipeStart = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') swipeStart.current = { x: event.clientX, y: event.clientY };
  };

  const handleSwipeEnd = (event: PointerEvent<HTMLDivElement>) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start || event.pointerType !== 'touch') return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy) * 1.4) stepScene(dx < 0 ? 1 : -1);
  };

  const handleSceneKeys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    stepScene(event.key === 'ArrowRight' ? 1 : -1);
  };

  return (
    <section
      ref={heroRef}
      id="top"
      aria-labelledby="hero-title"
      data-scene={scene.id}
      data-motion-paused={paused ? 'true' : 'false'}
      className="hero-cinema"
    >
      <div
        className="hero-visual"
        role="group"
        tabIndex={0}
        aria-label="Café scenes. Swipe or use the left and right arrow keys to change the view."
        onPointerDown={handleSwipeStart}
        onPointerUp={handleSwipeEnd}
        onPointerCancel={() => { swipeStart.current = null; }}
        onKeyDown={handleSceneKeys}
      >
        <AnimatePresence initial={false} mode="sync">
          <m.div
            key={activeScene}
            className="hero-scene-layer"
            data-scene={scene.id}
            style={{ '--hero-landscape-position': scene.landscapePosition, '--hero-portrait-position': scene.portraitPosition } as CSSProperties}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: motionPaused ? 0.01 : 1.4, ease: 'easeInOut' }}
            aria-hidden="true"
          >
            <HeroSceneMedia key={videoVariant} scene={scene} source={source} videoVariant={videoVariant} paused={paused} allowVideo={allowVideo} />
          </m.div>
        </AnimatePresence>
      </div>
      <div className="hero-cinema-scrim" aria-hidden="true" />

      <div className="hero-layout">
        <div className="hero-content">
          <div className="hero-copy">
            <m.p
              className="hero-signature"
              initial={{ opacity: 0, x: -12 }}
              animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: -12 }}
              transition={{ duration: 0.65, delay: 0.06 }}
            >
              <span className="hero-signature-rule" aria-hidden="true" />
              {CAFE_INFO.taglineSignature}
            </m.p>

            <h1 id="hero-title" className="hero-title font-royal">
              <span className="hero-title-mask">
                <m.span
                  className="hero-title-main text-gold-gradient"
                  initial={{ opacity: 0, y: '95%' }}
                  animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: '95%' }}
                  transition={{ duration: 1, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
                >
                  Chai Chapter
                </m.span>
              </span>
              <span className="hero-title-mask">
                <m.span
                  className="hero-title-city"
                  initial={{ opacity: 0, y: '100%' }}
                  animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: '100%' }}
                  transition={{ duration: 0.85, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
                >
                  Jaipur
                </m.span>
              </span>
            </h1>

            <m.p
              className="hero-descriptor font-display"
              initial={{ opacity: 0, y: 14 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
              transition={{ duration: 0.7, delay: 0.42 }}
            >
              Artisan chai. Café &amp; rooftop.
            </m.p>
          </div>
          <div className="hero-bottom">
            <div className="hero-mobile-scene" aria-label="Explore café views">
              <m.span
                key={activeScene}
                className="hero-mobile-scene-name"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
              >
                {scene.label}
              </m.span>
              <div className="hero-mobile-scene-controls">
                <button type="button" onClick={() => stepScene(-1)} aria-label="Previous café view"><ChevronLeft aria-hidden="true" /></button>
                <button type="button" onClick={() => stepScene(1)} aria-label="Next café view"><ChevronRight aria-hidden="true" /></button>
              </div>
            </div>
            <m.div
              className="hero-actions"
              initial={{ opacity: 0, y: 20 }}
              animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.75, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
            >
              <a href="#reserve" aria-label="Book a table via WhatsApp" className="hero-action hero-action-primary">
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Book Table</span>
                <ArrowUpRight className="hero-action-arrow h-4 w-4" aria-hidden="true" />
              </a>
              <a href={PAGE_PATHS.menu} className="hero-action hero-action-secondary">
                <UtensilsCrossed className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Explore Menu</span>
              </a>
            </m.div>
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">Showing {scene.alt}</p>
    </section>
  );
}
