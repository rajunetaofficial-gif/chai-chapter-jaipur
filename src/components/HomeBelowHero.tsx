import { useEffect, useRef, useState } from 'react';
import { FloorsAndMenuSection } from './FloorsAndMenuSection';
import { GallerySection } from './GallerySection';
import { MemoriesAndReviewsSection } from './MemoriesAndReviewsSection';
import { WhatsAppBookingSection } from './WhatsAppBookingSection';
import { LocationSection } from './LocationAndFooter';
import type { ThemePhase } from '../theme/timeTheme';

export function HomeBelowHero({ activePhase }: { activePhase: ThemePhase }) {
  const contentRef = useRef<HTMLDivElement>(null);
  const [selectedFloor, setSelectedFloor] = useState('Second Floor — Starlight Rooftop Café');

  // A direct booking/gallery link may arrive while the below-the-fold code is still downloading.
  useEffect(() => {
    if (!window.location.hash) return;
    const target = document.getElementById(window.location.hash.slice(1));
    if (!target || !contentRef.current?.contains(target)) return;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ block: 'start', behavior: 'instant' }));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div ref={contentRef}>
      <FloorsAndMenuSection onSelectFloorToReserve={setSelectedFloor} />
      <GallerySection />
      <MemoriesAndReviewsSection />
      <WhatsAppBookingSection selectedFloor={selectedFloor} onFloorChange={setSelectedFloor} />
      <LocationSection activePhase={activePhase} />
    </div>
  );
}
