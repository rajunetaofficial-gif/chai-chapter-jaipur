import { useCallback, useEffect, useRef, useState } from 'react';
import { m } from 'framer-motion';
import { ArrowLeft, ArrowRight, Camera, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GALLERY_PHOTOS } from '../data/cafeData';
import { ResponsivePhoto, photoAspect } from './ResponsivePhoto';

const MOBILE_AUTOPLAY_MS = 2_500;
const GALLERY_DISPLAY_PHOTOS = [
  GALLERY_PHOTOS[11],
  GALLERY_PHOTOS[5],
  GALLERY_PHOTOS[2],
  GALLERY_PHOTOS[3],
  GALLERY_PHOTOS[4],
  GALLERY_PHOTOS[1],
  GALLERY_PHOTOS[6],
  GALLERY_PHOTOS[7],
  GALLERY_PHOTOS[8],
  GALLERY_PHOTOS[9],
  GALLERY_PHOTOS[10],
  GALLERY_PHOTOS[0],
];

function gallerySizes(src: string, index: number, mobile: boolean) {
  const ratio = photoAspect(src);
  if (mobile) {
    return `max(min(82vw, 400px), clamp(${Math.ceil(464 * ratio)}px, ${Math.ceil(124 * ratio)}vw, ${Math.ceil(624 * ratio)}px))`;
  }
  const columns = [7, 5, 4, 8, 4, 8, 4, 4, 4, 4, 4, 4][index];
  const rows = [5, 6, 6, 5, 6, 5, 6, 6, 6, 5, 5, 5][index];
  return `(min-width: 1280px) max(${Math.ceil(1128 * columns / 12)}px, ${Math.ceil((rows * 76 + (rows - 1) * 15) * ratio)}px), max(${Math.ceil(100 * columns / 12)}vw, ${Math.ceil((rows * 66 + (rows - 1) * 15) * ratio)}px)`;
}

export function GallerySection() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [mobileIndex, setMobileIndex] = useState(0);
  const [mobilePaused, setMobilePaused] = useState(false);
  const [isMobile, setIsMobile] = useState(() => window.matchMedia('(max-width: 767px)').matches);
  const [galleryVisible, setGalleryVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const sectionRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);
  const scrollFrameRef = useRef<number | null>(null);

  useEffect(() => {
    const query = window.matchMedia('(max-width: 767px)');
    const onResize = () => setIsMobile(query.matches);
    const onVisibility = () => setPageVisible(!document.hidden);
    const section = sectionRef.current;
    const observer = new IntersectionObserver(([entry]) => setGalleryVisible(entry.isIntersecting), { threshold: 0.12 });
    if (section) observer.observe(section);
    query.addEventListener('change', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      query.removeEventListener('change', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
    };
  }, []);

  const openPhoto = useCallback((index: number) => {
    setActiveIndex(index);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const closeDialog = useCallback(() => {
    if (dialogRef.current?.open) dialogRef.current.close();
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((current) => current === null ? null : (current - 1 + GALLERY_DISPLAY_PHOTOS.length) % GALLERY_DISPLAY_PHOTOS.length);
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((current) => current === null ? null : (current + 1) % GALLERY_DISPLAY_PHOTOS.length);
  }, []);

  const goToMobilePhoto = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    const normalizedIndex = (index + GALLERY_DISPLAY_PHOTOS.length) % GALLERY_DISPLAY_PHOTOS.length;
    const track = mobileTrackRef.current;
    const card = track?.children.item(normalizedIndex) as HTMLElement | null;
    if (track && card) {
      const centeredLeft = card.offsetLeft - (track.clientWidth - card.clientWidth) / 2;
      track.scrollTo({ left: centeredLeft, behavior });
    }
    setMobileIndex(normalizedIndex);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => setActiveIndex(null);
    const handleBackdropClick = (event: MouseEvent) => {
      if (event.target === dialog) dialog.close();
    };
    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('click', handleBackdropClick);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('click', handleBackdropClick);
    };
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') showPrev();
      if (event.key === 'ArrowRight') showNext();
      if (event.key === 'Escape') closeDialog();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, closeDialog, showNext, showPrev]);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!isMobile || !galleryVisible || !pageVisible || reducedMotion || mobilePaused || activeIndex !== null) return;
    const timer = window.setTimeout(() => goToMobilePhoto(mobileIndex + 1), MOBILE_AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [goToMobilePhoto, mobileIndex, mobilePaused, isMobile, galleryVisible, pageVisible, activeIndex]);

  const handleMobileScroll = () => {
    if (scrollFrameRef.current !== null) cancelAnimationFrame(scrollFrameRef.current);
    scrollFrameRef.current = requestAnimationFrame(() => {
      scrollFrameRef.current = null;
      const track = mobileTrackRef.current;
      if (!track) return;
      const viewportCenter = track.scrollLeft + track.clientWidth / 2;
      let nearestIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;
      Array.from(track.children).forEach((child, index) => {
        const card = child as HTMLElement;
        const cardCenter = card.offsetLeft + card.clientWidth / 2;
        const distance = Math.abs(cardCenter - viewportCenter);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });
      setMobileIndex(nearestIndex);
    });
  };

  const activePhoto = activeIndex === null ? null : GALLERY_DISPLAY_PHOTOS[activeIndex];

  return (
    <section ref={sectionRef} id="gallery" className="gallery-showcase scroll-mt-24 py-20 sm:py-24">
      <div className="rail-container">
        <header className="gallery-showcase-header">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.26em] text-[var(--accent)] uppercase">
              <Camera className="h-3.5 w-3.5" aria-hidden="true" /> Visual Chronicles
            </span>
            <h2 className="font-display mt-2.5 text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Every Corner Has A Chapter
            </h2>
          </div>
          <p className="gallery-showcase-intro">
            From the amber courtyard to Jaipur-blue rooftop evenings—step inside the spaces that make Chai Chapter memorable.
          </p>
        </header>

        {isMobile ? <div className="gallery-mobile-stage">
          <div
            ref={mobileTrackRef}
            className="gallery-mobile-track"
            onScroll={handleMobileScroll}
            onPointerDown={() => setMobilePaused(true)}
            onPointerUp={(event) => { if (event.pointerType !== 'mouse') setMobilePaused(false); }}
            onPointerCancel={() => setMobilePaused(false)}
            onPointerEnter={(event) => { if (event.pointerType === 'mouse') setMobilePaused(true); }}
            onPointerLeave={() => setMobilePaused(false)}
            aria-label="Swipe through Chai Chapter gallery"
          >
            {GALLERY_DISPLAY_PHOTOS.map((photo, index) => (
              <article key={photo.id} className="gallery-mobile-slide" data-active={index === mobileIndex ? 'true' : 'false'}>
                <button type="button" onClick={() => openPhoto(index)} aria-label={`Open ${photo.title}`}>
                  <ResponsivePhoto
                    src={photo.src}
                    sizes={gallerySizes(photo.src, index, true)}
                    alt={photo.caption}
                    className="gallery-mobile-image"
                  />
                  <span className="gallery-mobile-shade" aria-hidden="true" />
                  <span className="gallery-mobile-copy">
                    <span>{photo.category}</span>
                    <strong>{photo.title}</strong>
                    <small>{photo.caption}</small>
                  </span>
                  <span className="gallery-mobile-expand"><Expand className="h-4 w-4" aria-hidden="true" /></span>
                </button>
              </article>
            ))}
          </div>

          <div className="gallery-mobile-controls">
            <button type="button" onClick={() => goToMobilePhoto(mobileIndex - 1)} aria-label="Previous gallery photo">
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="gallery-mobile-progress" aria-hidden="true">
              <span style={{ width: `${((mobileIndex + 1) / GALLERY_DISPLAY_PHOTOS.length) * 100}%` }} />
            </div>
            <button type="button" onClick={() => goToMobilePhoto(mobileIndex + 1)} aria-label="Next gallery photo">
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div> : <div className="gallery-desktop-grid">
          {GALLERY_DISPLAY_PHOTOS.map((photo, index) => (
            <m.button
              key={photo.id}
              type="button"
              onClick={() => openPhoto(index)}
              className="gallery-editorial-card"
              initial={{ opacity: 0, y: 26, scale: 0.985 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.6, delay: (index % 4) * 0.055, ease: [0.22, 1, 0.36, 1] }}
              aria-label={`Open ${photo.title}`}
            >
              <ResponsivePhoto src={photo.src} sizes={gallerySizes(photo.src, index, false)} alt={photo.caption} />
              <span className="gallery-editorial-shade" aria-hidden="true" />
              <span className="gallery-editorial-expand"><Expand className="h-4 w-4" aria-hidden="true" /></span>
              <span className="gallery-editorial-copy">
                <span>{photo.category}</span>
                <strong>{photo.title}</strong>
                <small>{photo.caption}</small>
              </span>
            </m.button>
          ))}
        </div>}
      </div>

      <dialog ref={dialogRef} closedby="any" aria-labelledby="gallery-lightbox-title" className="luxury-dialog gallery-lightbox w-full rounded-3xl">
        {activePhoto && (
          <div className="gallery-lightbox-shell">
            <div className="gallery-lightbox-topbar">
              <div>
                <p>{activePhoto.category}</p>
                <h3 id="gallery-lightbox-title">{activePhoto.title}</h3>
              </div>
              <button type="button" onClick={closeDialog} aria-label="Close photo viewer"><X className="h-5 w-5" /></button>
            </div>

            <div className="gallery-lightbox-media">
              <img src={activePhoto.src} alt={activePhoto.caption} />
              <button type="button" onClick={showPrev} aria-label="Previous photo" className="gallery-lightbox-prev"><ChevronLeft className="h-5 w-5" /></button>
              <button type="button" onClick={showNext} aria-label="Next photo" className="gallery-lightbox-next"><ChevronRight className="h-5 w-5" /></button>
            </div>
            <p className="gallery-lightbox-caption">{activePhoto.caption}</p>
          </div>
        )}
      </dialog>
    </section>
  );
}
