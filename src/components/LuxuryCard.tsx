import { type ReactNode, useEffect, useId, useRef, useState } from 'react';

interface LuxuryCardProps {
  children: ReactNode;
  className?: string;
}

/**
 * Rock-solid luxury architectural card with zero wobble/tilt.
 * Adapts to Morning, Day, Evening & Night themes via CSS custom properties.
 */
export function LuxuryCard({ children, className = '' }: LuxuryCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const pulseTimerRef = useRef<number | null>(null);
  const steamId = useId();
  const [hovered, setHovered] = useState(false);
  const [tappedPulse, setTappedPulse] = useState(false);

  const isGlowing = hovered || tappedPulse;

  useEffect(() => {
    return () => {
      if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    };
  }, []);

  const updateSpot = (clientX: number, clientY: number) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((clientX - rect.left) / Math.max(rect.width, 1)) * 100;
    const y = ((clientY - rect.top) / Math.max(rect.height, 1)) * 100;
    el.style.setProperty('--card-spot-x', `${x}%`);
    el.style.setProperty('--card-spot-y', `${y}%`);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    updateSpot(e.clientX, e.clientY);
    setTappedPulse(true);
    if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
    pulseTimerRef.current = window.setTimeout(() => {
      setTappedPulse(false);
    }, 1500);
  };

  return (
    <div
      ref={cardRef}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') {
          setHovered(true);
          updateSpot(e.clientX, e.clientY);
        }
      }}
      onPointerMove={(e) => {
        if (hovered) updateSpot(e.clientX, e.clientY);
      }}
      onPointerLeave={() => setHovered(false)}
      onPointerDown={handlePointerDown}
      style={{
        boxShadow: isGlowing
          ? '0 0 44px -8px var(--glow-aura), 0 20px 48px -15px var(--shadow-card)'
          : '0 18px 42px -18px var(--shadow-card)',
      }}
      className={`group/card relative rounded-3xl transition-all duration-300 ${className}`}
    >
      {/* Crisp Glowing Accent Border Ring */}
      <div
        aria-hidden="true"
        style={{
          opacity: isGlowing ? 1 : 0,
          background: 'radial-gradient(280px circle at var(--card-spot-x, 50%) var(--card-spot-y, 50%), var(--spot-border), var(--border-subtle) 45%, transparent 75%)',
        }}
        className="pointer-events-none absolute -inset-[1px] rounded-[inherit] transition-opacity duration-300"
      />

      {/* Inner Card Surface */}
      <div className="relative h-full w-full overflow-hidden rounded-[inherit] bg-[var(--bg-elevated)]">
        {children}

        {/* Warm Interior Glow on Hover / Tap */}
        <div
          aria-hidden="true"
          style={{
            opacity: isGlowing ? 1 : 0,
            background: 'radial-gradient(320px circle at var(--card-spot-x, 50%) var(--card-spot-y, 50%), var(--spot-inner), transparent 72%)',
          }}
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
        />

        {/* Subtle Rising Chai Steam Wisps on Hover / Tap */}
        {isGlowing && <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-40 overflow-hidden"
        >
          <svg viewBox="0 0 320 140" preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id={`${steamId}-gradient`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="var(--accent-bright)" stopOpacity="0" />
                <stop offset="42%" stopColor="var(--accent-bright)" stopOpacity="0.48" />
                <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
              </linearGradient>
              <filter id={`${steamId}-blur`}>
                <feGaussianBlur stdDeviation="3.5" />
              </filter>
            </defs>

            <path
              d="M72 135 C58 104, 88 76, 70 42 C58 20, 74 6, 68 -8"
              fill="none"
              stroke={`url(#${steamId}-gradient)`}
              strokeWidth="8"
              strokeLinecap="round"
              filter={`url(#${steamId}-blur)`}
              className="steam-plume-a"
            />
            <path
              d="M164 138 C148 102, 182 72, 160 36 C148 16, 166 2, 158 -12"
              fill="none"
              stroke={`url(#${steamId}-gradient)`}
              strokeWidth="10"
              strokeLinecap="round"
              filter={`url(#${steamId}-blur)`}
              className="steam-plume-b"
            />
            <path
              d="M248 134 C236 104, 264 78, 246 44 C236 22, 250 8, 244 -6"
              fill="none"
              stroke={`url(#${steamId}-gradient)`}
              strokeWidth="8"
              strokeLinecap="round"
              filter={`url(#${steamId}-blur)`}
              className="steam-plume-c"
            />
          </svg>
        </div>}
      </div>
    </div>
  );
}
