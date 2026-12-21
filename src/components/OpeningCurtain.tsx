import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { CAFE_INFO } from '../data/cafeData';
import { constrainedDevice } from '../theme/devicePerformance';

interface OpeningCurtainProps {
  onComplete: () => void;
}

const REVEAL_AT = 1_850;
const INTRO_DURATION = 2_330;

export function OpeningCurtain({ onComplete }: OpeningCurtainProps) {
  const [phase, setPhase] = useState<'pouring' | 'revealing' | 'done'>('pouring');
  const [playing, setPlaying] = useState(false);
  const [compact] = useState(() => constrainedDevice() || window.matchMedia('(max-width: 767px)').matches);
  const videoRef = useRef<HTMLVideoElement>(null);
  const startedAt = useRef(performance.now());
  const finishRef = useRef<() => void>(() => {});
  const completed = useRef(false);
  const asset = compact ? 'intro-chai-pour-compact' : 'intro-chai-pour';

  useEffect(() => {
    let finished = false;
    const video = videoRef.current;
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    startedAt.current = performance.now();

    const reveal = () => {
      if (completed.current) return;
      completed.current = true;
      onComplete();
    };
    const finish = () => {
      if (finished) return;
      finished = true;
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      video?.pause();
      reveal();
      setPhase('done');
    };
    finishRef.current = finish;

    const revealTimer = window.setTimeout(() => {
      setPhase('revealing');
      reveal();
    }, REVEAL_AT);
    const finishTimer = window.setTimeout(finish, INTRO_DURATION);

    const onKey = (event: KeyboardEvent) => {
      if (finished) return;
      if (event.key === 'Escape' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        finish();
      }
    };
    const onMotionChange = (event: MediaQueryListEvent) => {
      if (event.matches) finish();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', finish, { passive: true });
    preference.addEventListener('change', onMotionChange);
    if (preference.matches) finish();
    else void video?.play().catch(() => { if (!finished) setPlaying(false); });

    return () => {
      finished = true;
      window.clearTimeout(revealTimer);
      window.clearTimeout(finishTimer);
      video?.pause();
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', finish);
      preference.removeEventListener('change', onMotionChange);
    };
  }, [onComplete]);

  const handlePlaying = () => {
    const video = videoRef.current;
    if (!video) return;
    const elapsed = performance.now() - startedAt.current;
    if (elapsed >= REVEAL_AT - 200) {
      video.pause();
      return;
    }
    // If the clip arrives late, join the current intro beat without delaying the site.
    if (elapsed / 1000 - video.currentTime > .18) {
      video.currentTime = Math.min(elapsed / 1000, video.duration - .1);
    }
    setPlaying(true);
  };

  if (phase === 'done') return null;

  return (
    <div
      className="intro-pour-stage"
      data-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label="Chai Chapter Jaipur opening"
      onClick={() => finishRef.current()}
    >
      <div className="intro-pour-backdrop" aria-hidden="true" />
      <div className="intro-pour-content">
        <div className="intro-pour-art" data-playing={playing} aria-hidden="true">
          <img src={`/video/${asset}.webp?v=2`} alt="" fetchPriority="high" width={compact ? 480 : 720} height={compact ? 480 : 720} />
          <video
            ref={videoRef}
            src={`/video/${asset}.mp4?v=2`}
            muted
            playsInline
            autoPlay
            preload="auto"
            onPlaying={handlePlaying}
            onError={() => setPlaying(false)}
          />
        </div>
        <div className="intro-pour-brand">
          <div className="intro-pour-title" aria-label="Chai Chapter Jaipur">
            Chai Chapter <span>Jaipur</span>
          </div>
          <p className="intro-pour-signature">{CAFE_INFO.taglineSignature}</p>
        </div>
      </div>
      <button
        type="button"
        className="intro-pour-skip"
        onClick={event => {
          event.stopPropagation();
          finishRef.current();
        }}
      >
        Skip intro <ArrowRight size={14} aria-hidden="true" />
      </button>
    </div>
  );
}
