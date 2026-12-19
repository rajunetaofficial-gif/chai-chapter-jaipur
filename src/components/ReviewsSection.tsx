import { useCallback, useEffect, useRef, useState } from 'react';
import { useInView, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Quote, Star } from 'lucide-react';
import { CAFE_INFO, REVIEWS, type ReviewItem } from '../data/cafeData';

const REVIEW_AUTOPLAY_MS = 8_000;

function ReviewStars({ rating }: { rating: number }) {
  return (
    <div className="review-stars" role="img" aria-label={`${rating} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star key={index} fill={index < rating ? 'currentColor' : 'none'} aria-hidden="true" />
      ))}
    </div>
  );
}

function ReviewCard({ review }: { review: ReviewItem }) {
  const names = review.author.trim().split(/\s+/);
  const initials = `${names[0][0]}${names.length > 1 ? names[names.length - 1][0] : ''}`.toUpperCase();

  return (
    <article className="guest-review-card">
      <div className="guest-review-top">
        <ReviewStars rating={review.rating} />
        <Quote className="guest-review-quote-mark" aria-hidden="true" />
      </div>
      <div className="guest-review-body">
        <blockquote className="font-display">“{review.quote}”</blockquote>
        {review.isExcerpt && <p className="guest-review-excerpt">Review excerpt</p>}
      </div>
      <div className="guest-review-author">
        <span className="guest-review-avatar font-display" aria-hidden="true">{initials}</span>
        <div className="guest-review-person">
          <h3>{review.author}</h3>
          <p>{review.date} · Google Maps</p>
        </div>
      </div>
    </article>
  );
}

export function ReviewsSection() {
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollFrame = useRef<number | null>(null);
  const inView = useInView(trackRef, { amount: 0.2 });
  const reducedMotion = useReducedMotion();
  const [visibleCount, setVisibleCount] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);
  const [interacting, setInteracting] = useState(false);
  const [focused, setFocused] = useState(false);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const lastIndex = Math.max(0, REVIEWS.length - visibleCount);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateColumns = () => {
      const columns = Number(getComputedStyle(track).getPropertyValue('--review-columns')) || 1;
      setVisibleCount(columns);
      setActiveIndex(index => Math.min(index, Math.max(0, REVIEWS.length - columns)));
    };
    const observer = new ResizeObserver(updateColumns);
    const updateVisibility = () => setPageVisible(!document.hidden);
    observer.observe(track);
    updateColumns();
    document.addEventListener('visibilitychange', updateVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
      if (scrollFrame.current !== null) {
        cancelAnimationFrame(scrollFrame.current);
        scrollFrame.current = null;
      }
    };
  }, []);

  const stepReview = useCallback((direction: number) => {
    const track = trackRef.current;
    if (!track || lastIndex === 0) return;
    const nextIndex = activeIndex + direction;
    const wraps = nextIndex < 0 || nextIndex > lastIndex;
    const index = (nextIndex + lastIndex + 1) % (lastIndex + 1);
    const first = track.children.item(0) as HTMLElement;
    const card = track.children.item(index) as HTMLElement;
    track.scrollTo({
      left: card.offsetLeft - first.offsetLeft,
      behavior: reducedMotion || wraps ? 'instant' : 'smooth',
    });
    setActiveIndex(index);
  }, [activeIndex, lastIndex, reducedMotion]);

  useEffect(() => {
    if (!inView || !pageVisible || reducedMotion || interacting || focused || lastIndex === 0) return;
    const timer = window.setTimeout(() => stepReview(1), REVIEW_AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [inView, pageVisible, reducedMotion, interacting, focused, lastIndex, stepReview]);

  const onTrackScroll = () => {
    if (scrollFrame.current !== null) return;
    scrollFrame.current = requestAnimationFrame(() => {
      scrollFrame.current = null;
      const track = trackRef.current;
      if (!track || track.children.length < 2) return;
      const first = track.children.item(0) as HTMLElement;
      const second = track.children.item(1) as HTMLElement;
      const stride = second.offsetLeft - first.offsetLeft;
      if (stride <= 0) return;
      setActiveIndex(Math.min(lastIndex, Math.max(0, Math.round(track.scrollLeft / stride))));
    });
  };

  return (
    <section id="reviews" className="reviews-showcase scroll-mt-24" aria-labelledby="reviews-title">
      <div className="rail-container reviews-inner">
        <header className="reviews-header">
          <div>
            <p className="reviews-eyebrow"><span aria-hidden="true" /> From our guests</p>
            <h2 id="reviews-title" className="font-display reviews-title">Jaipur’s <em>chai stories.</em></h2>
            <p className="reviews-intro">Good chai, warm welcomes and little moments worth sharing on Sirsi Road.</p>
          </div>
          <a href={CAFE_INFO.mapsReviewsUrl} target="_blank" rel="noopener noreferrer" className="reviews-rating" aria-label={`Read all ${CAFE_INFO.googleReviewCount} Google reviews. Rated ${CAFE_INFO.googleRating} out of 5.`}>
            <span className="reviews-rating-score font-display">{CAFE_INFO.googleRating.toFixed(1)}</span>
            <div className="reviews-rating-detail">
              <ReviewStars rating={CAFE_INFO.googleRating} />
              <strong>{CAFE_INFO.googleReviewCount} Google reviews</strong>
            </div>
            <ArrowUpRight className="reviews-rating-arrow" aria-hidden="true" />
          </a>
        </header>

        <div
          className="reviews-carousel"
          onPointerEnter={event => { if (event.pointerType === 'mouse') setInteracting(true); }}
          onPointerLeave={() => setInteracting(false)}
          onPointerDown={event => { if (event.pointerType !== 'mouse') setInteracting(true); }}
          onPointerUp={event => { if (event.pointerType !== 'mouse') setInteracting(false); }}
          onPointerCancel={() => setInteracting(false)}
        >
          <div
            id="review-cards"
            ref={trackRef}
            className="reviews-track"
            role="group"
            aria-label="Guest reviews. Swipe or use the arrow keys to explore."
            tabIndex={0}
            onScroll={onTrackScroll}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={event => {
              if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
              event.preventDefault();
              stepReview(event.key === 'ArrowLeft' ? -1 : 1);
            }}
          >
            {REVIEWS.map(review => <ReviewCard key={review.id} review={review} />)}
          </div>

          <div className="reviews-navigation">
            <a href={CAFE_INFO.mapsReviewsUrl} target="_blank" rel="noopener noreferrer" className="reviews-google-link">
              Read all reviews on Google <ArrowUpRight aria-hidden="true" />
            </a>
            <div className="reviews-nav-buttons">
              <button type="button" onClick={() => stepReview(-1)} aria-label="Previous review" aria-controls="review-cards">
                <ArrowLeft aria-hidden="true" />
              </button>
              <button type="button" onClick={() => stepReview(1)} aria-label="Next review" aria-controls="review-cards">
                <ArrowRight aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
