import { m } from 'framer-motion';
import { ArrowRight, Check, Layers, Users } from 'lucide-react';
import type { CSSProperties, SyntheticEvent } from 'react';
import { FLOOR_SPACES } from '../data/cafeData';
import { LuxuryCard } from './LuxuryCard';
import { FeaturedMenuSection } from './FeaturedMenuSection';
import { photoAspect, ResponsivePhoto } from './ResponsivePhoto';

interface FloorsAndMenuSectionProps {
  onSelectFloorToReserve?: (bookingOption: string) => void;
}

function syncFloorPhoto(event: SyntheticEvent<HTMLImageElement>) {
  const image = event.currentTarget;
  const source = image.currentSrc || image.src;
  if (!source.startsWith('data:')) {
    image.closest<HTMLElement>('.floor-photo-stage')?.style.setProperty('--floor-photo-url', `url("${source}")`);
  }
}

export function FloorsAndMenuSection({ onSelectFloorToReserve }: FloorsAndMenuSectionProps) {
  return (
    <>
      {/* 1. Three-Level Architecture & Spaces */}
      <section id="experience" className="rail-container relative scroll-mt-24 py-24">
        <div className="mb-14 flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.26em] text-[var(--accent)] uppercase">
              <Layers className="h-3.5 w-3.5" aria-hidden="true" />
              Three Curated Levels
            </span>
            <h2 className="font-display mt-2.5 text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              Crafted for Every Mood &amp; Hour
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
            From morning kulhad pours in our courtyard to private celebrations on the first floor and breezy
            starlight evenings on the rooftop.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {FLOOR_SPACES.map((space, idx) => (
            <m.article
              key={space.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ delay: idx * 0.08, duration: 0.5 }}
              className="h-full"
            >
              <LuxuryCard className="h-full rounded-3xl">
                <div className="glass-luxury flex h-full flex-col overflow-hidden rounded-3xl">
                  <div className="floor-card-meta">
                    <span className="floor-card-level">{space.floor}</span>
                    <span className="floor-card-capacity">
                      <Users className="h-3.5 w-3.5" aria-hidden="true" />
                      {space.capacity}
                    </span>
                  </div>
                  <div className="floor-photo-stage" style={{ '--floor-photo-aspect': photoAspect(space.image) } as CSSProperties}>
                    <div className="floor-photo-ambient" aria-hidden="true" />
                    <ResponsivePhoto
                      src={space.image}
                      fullResolution
                      alt={`${space.floor} — ${space.title}`}
                      loading="lazy"
                      decoding="async"
                      onLoad={syncFloorPhoto}
                      className="floor-photo-image"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-7">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-[var(--accent)] uppercase">
                      {space.subtitle}
                    </p>
                    <h3 className="font-display mt-2 text-2xl font-bold text-[var(--text-primary)]">
                      {space.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {space.description}
                    </p>

                    <ul className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-primary)]">
                      {space.highlights.map((h) => (
                        <li key={h} className="flex items-center gap-2.5">
                          <Check className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>

                    <a
                      href="#reserve"
                      onClick={() => onSelectFloorToReserve?.(space.bookingOption)}
                      className="mt-auto inline-flex items-center gap-2 pt-6 text-xs font-bold tracking-[0.18em] text-[var(--accent)] uppercase transition hover:gap-3"
                    >
                      <span>Reserve This Space</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </LuxuryCard>
            </m.article>
          ))}
        </div>
      </section>

      <FeaturedMenuSection />
    </>
  );
}
