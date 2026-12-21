import { m } from 'framer-motion';
import { Heart } from 'lucide-react';
import { MEMORIES } from '../data/cafeData';
import { LuxuryCard } from './LuxuryCard';
import { ResponsivePhoto, photoAspect } from './ResponsivePhoto';
import { ReviewsSection } from './ReviewsSection';

export function MemoriesAndReviewsSection() {
  return (
    <>
      {/* 1. Curated Moments Wall */}
      <section
        id="memories"
        style={{ backgroundColor: 'var(--bg-section-alt)' }}
        className="relative scroll-mt-24 overflow-hidden border-y border-[var(--border-subtle)] py-14 transition-colors duration-500 sm:py-20"
      >
        <div className="rail-container">
          <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-12">
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.26em] text-[var(--accent)] uppercase">
              <Heart className="h-3.5 w-3.5" aria-hidden="true" />
              Captured Evenings
            </span>
            <h2 className="font-display mt-2.5 text-4xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              A Place to Create Memories
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
              From a quiet sip at the chai counter to golden-hour evenings on the rooftop, these are the
              little moments that make Chai Chapter feel like home.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-12 lg:gap-6">
            {MEMORIES.map((mem, idx) => (
              <m.article
                key={mem.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.45, delay: (idx % 3) * 0.06 }}
                className={`memory-card h-full ${mem.format === 'landscape' ? 'lg:col-span-6' : 'lg:col-span-3'}`}
                data-format={mem.format}
              >
                <LuxuryCard className="h-full rounded-2xl">
                  <div className="glass-luxury flex h-full flex-col rounded-2xl p-4">
                    <div className="memory-photo overflow-hidden rounded-xl bg-[#070605]">
                      <ResponsivePhoto
                        src={mem.image}
                        sizes={`(max-width: 639px) ${Math.ceil(85 * Math.max(1, photoAspect(mem.image) / (mem.format === 'portrait' ? .8 : 4 / 3)))}vw, (max-width: 1023px) ${Math.ceil(48 * Math.max(1, photoAspect(mem.image) / (mem.format === 'portrait' ? .8 : 4 / 3)))}vw, max(${mem.format === 'portrait' ? 280 : 570}px, ${Math.ceil(336 * photoAspect(mem.image))}px)`}
                        alt={`${mem.title} at Chai Chapter Jaipur, ${mem.locationTag}`}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: mem.position }}
                        className="h-full w-full object-cover transition duration-700 motion-safe:group-hover/card:scale-105"
                      />
                    </div>

                    <div className="px-1 pt-4 pb-1">
                      <p className="text-[10px] font-bold tracking-[0.12em] text-[var(--accent)] uppercase">
                        {mem.locationTag}
                      </p>
                      <h3 className="font-display mt-2 text-xl leading-tight font-bold text-[var(--text-primary)] sm:text-2xl">
                        {mem.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {mem.note}
                      </p>
                    </div>
                  </div>
                </LuxuryCard>
              </m.article>
            ))}
          </div>
        </div>
      </section>

      <ReviewsSection />
    </>
  );
}
