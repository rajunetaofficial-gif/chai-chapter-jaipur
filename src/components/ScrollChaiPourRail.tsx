import { useEffect, useRef, useState } from 'react';
import { THEME_PHASES, type ThemePhase } from '../theme/timeTheme';
import { constrainedDevice } from '../theme/devicePerformance';

interface ScrollChaiPourRailProps {
  visible: boolean;
  activePhase: ThemePhase;
}

interface PourFrame {
  progress: number;
  flow: number;
  time: number;
}

const SCENE_WIDTH = 120;
const GLASS_X = 82;
const KETTLE_PIVOT = { x: 48, y: 57 };
const SPOUT = { x: 101.5, y: 50.5 };
const KETTLE_OFFSET = { x: -8, y: 5 };

// The outlet and kettle use exactly the same rotation and translation.
function getSpoutPosition(angle: number) {
  const radians = angle * Math.PI / 180;
  const x = SPOUT.x - KETTLE_PIVOT.x;
  const y = SPOUT.y - KETTLE_PIVOT.y;
  return {
    x: KETTLE_OFFSET.x + KETTLE_PIVOT.x + x * Math.cos(radians) - y * Math.sin(radians),
    y: KETTLE_OFFSET.y + KETTLE_PIVOT.y + x * Math.sin(radians) + y * Math.cos(radians),
  };
}

// A falling liquid accelerates vertically and becomes narrower as it falls.
// Both sides of the ribbon share a continuous ballistic curve.
function getLiquidRibbon(
  start: { x: number; y: number },
  endY: number,
  flow: number,
  time: number,
) {
  const left: string[] = [];
  const right: string[] = [];
  const highlightsLeft: string[] = [];
  const highlightsRight: string[] = [];
  const length = Math.max(1, endY - start.y);

  for (let index = 0; index <= 48; index++) {
    const t = index / 48;
    const centerX = start.x + (GLASS_X - start.x) * t;
    const y = start.y + length * (0.28 * t + 0.72 * t * t);
    const thickness = (3.5 + 2.7 * flow) / Math.sqrt(1 + 3.6 * t);
    const variation = 1 + 0.055 * Math.sin(t * 22 - time * 0.015) * Math.sin(Math.PI * t);
    const half = thickness * variation / 2;
    const point = (offset: number) => `${(centerX + offset).toFixed(2)} ${y.toFixed(2)}`;

    left.push(point(-half));
    right.push(point(half));
    highlightsLeft.push(point(-half * 0.65));
    highlightsRight.push(point(-half * 0.12));
  }

  return {
    body: `M ${left.join(' L ')} L ${right.reverse().join(' L ')} Z`,
    highlight: `M ${highlightsLeft.join(' L ')} L ${highlightsRight.reverse().join(' L ')} Z`,
  };
}

export function ScrollChaiPourRail({ visible, activePhase }: ScrollChaiPourRailProps) {
  const railRef = useRef<HTMLElement>(null);
  const [sceneHeight, setSceneHeight] = useState(550);
  const [frame, setFrame] = useState<PourFrame>({ progress: 0, flow: 0, time: 0 });

  useEffect(() => {
    if (!visible || !railRef.current) return;

    const rail = railRef.current;
    const visualViewport = window.visualViewport;
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const frameInterval = constrainedDevice() ? 32 : 0;
    let target = 0;
    let progress = 0;
    let flow = 0;
    let animationFrame = 0;
    let previousTime = 0;

    const readProgress = () => {
      const root = document.documentElement;
      const scrollRange = root.scrollHeight - root.clientHeight;
      return scrollRange > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollRange)) : 0;
    };

    const measure = () => {
      const { width, height } = rail.getBoundingClientRect();
      if (width > 0 && height > 0) {
        setSceneHeight(Math.max(240, height / width * SCENE_WIDTH));
      }
    };

    const syncViewportHeight = () => {
      if (visualViewport) {
        rail.style.setProperty('--chai-rail-viewport-height', `${Math.floor(visualViewport.height)}px`);
      }
    };

    const tick = (now: number) => {
      animationFrame = 0;
      if (previousTime && now - previousTime < frameInterval) {
        animationFrame = requestAnimationFrame(tick);
        return;
      }
      const elapsed = previousTime ? Math.min(now - previousTime, 50) : 16.7;
      previousTime = now;
      const difference = target - progress;
      // Only a downward change in page progress produces a pour.
      const desiredFlow = Math.min(1, Math.max(0, difference * 125));
      progress += difference * (1 - Math.exp(-elapsed / 165));
      flow += (desiredFlow - flow) * (1 - Math.exp(-elapsed / 115));

      if (Math.abs(target - progress) < 0.0003) progress = target;
      if (desiredFlow < 0.01 && flow < 0.015) flow = 0;

      setFrame({ progress, flow, time: now });
      if (progress !== target || flow > 0) {
        animationFrame = requestAnimationFrame(tick);
      } else {
        previousTime = 0;
      }
    };

    const update = () => {
      target = readProgress();
      if (motionPreference.matches) {
        cancelAnimationFrame(animationFrame);
        animationFrame = 0;
        previousTime = 0;
        progress = target;
        flow = 0;
        setFrame({ progress, flow, time: 0 });
      } else if (!animationFrame && (target !== progress || flow > 0)) {
        animationFrame = requestAnimationFrame(tick);
      }
    };

    // On a restored scroll position the glass starts at the correct level.
    progress = target = readProgress();
    setFrame({ progress, flow: 0, time: 0 });
    syncViewportHeight();
    measure();

    const observer = new ResizeObserver(() => {
      measure();
      update();
    });
    observer.observe(rail);
    observer.observe(document.documentElement);
    observer.observe(document.body);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    visualViewport?.addEventListener('resize', syncViewportHeight, { passive: true });
    motionPreference.addEventListener('change', update);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      visualViewport?.removeEventListener('resize', syncViewportHeight);
      motionPreference.removeEventListener('change', update);
    };
  }, [visible]);

  if (!visible) return null;

  const { progress, flow, time } = frame;
  const isDark = THEME_PHASES[activePhase].isDark;
  const glassTop = sceneHeight - 111;
  const liquidY = glassTop + 91 - progress * 80;
  const surfaceRadius = 32 - 9 * (liquidY - glassTop) / 94;
  const kettleAngle = 4 + flow * 29;
  const spout = getSpoutPosition(kettleAngle);
  const pouring = flow > 0.015;
  const ribbon = pouring ? getLiquidRibbon(spout, liquidY, flow, time) : null;
  const edge = isDark ? '#bcb3a2' : '#857361';
  const reflection = isDark ? '#f6eee1' : '#fffdf8';

  return (
    <aside ref={railRef} aria-hidden="true" className="scroll-chai-rail">
      <svg
        viewBox={`0 0 ${SCENE_WIDTH} ${sceneHeight}`}
        className="chai-pour-scene"
        focusable="false"
      >
        <defs>
          <linearGradient id="pour-brass" x1="0" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor="#4d321a" />
            <stop offset=".19" stopColor="#d8b477" />
            <stop offset=".32" stopColor="#fff0c2" />
            <stop offset=".44" stopColor="#a77b39" />
            <stop offset=".68" stopColor="#65431d" />
            <stop offset=".85" stopColor="#c39a58" />
            <stop offset="1" stopColor="#513415" />
          </linearGradient>
          <radialGradient id="pour-kettle-body" cx=".30" cy=".24" r=".87">
            <stop offset="0" stopColor="#f8dea3" />
            <stop offset=".17" stopColor="#d8b16d" />
            <stop offset=".38" stopColor="#a47a40" />
            <stop offset=".65" stopColor="#735022" />
            <stop offset=".86" stopColor="#4c3117" />
            <stop offset="1" stopColor="#25190e" />
          </radialGradient>
          <linearGradient id="pour-metal-reflection" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#f5db9c" stopOpacity="0" />
            <stop offset=".31" stopColor="#fff2d6" stopOpacity=".36" />
            <stop offset=".62" stopColor="#d6b67c" stopOpacity=".1" />
            <stop offset="1" stopColor="#f5db9c" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="pour-tea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d9a16a" />
            <stop offset=".28" stopColor="#b77b4b" />
            <stop offset="1" stopColor="#91552e" />
          </linearGradient>
          <linearGradient id="pour-tea-in-glass" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#d5a176" />
            <stop offset=".16" stopColor="#bd8053" />
            <stop offset=".75" stopColor="#a36339" />
            <stop offset="1" stopColor="#754322" />
          </linearGradient>
          <linearGradient id="pour-glass-reflection" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={reflection} stopOpacity=".34" />
            <stop offset=".11" stopColor={reflection} stopOpacity=".08" />
            <stop offset=".22" stopColor={reflection} stopOpacity=".19" />
            <stop offset=".45" stopColor={reflection} stopOpacity="0" />
            <stop offset=".79" stopColor={reflection} stopOpacity=".04" />
            <stop offset=".92" stopColor={reflection} stopOpacity=".22" />
            <stop offset="1" stopColor={reflection} stopOpacity=".1" />
          </linearGradient>
          <clipPath id="pour-glass-interior">
            <path d="M50 4 H114 L105 94 Q104 98 99 98 H65 Q60 98 59 94 Z" />
          </clipPath>
        </defs>

        {/* Back wall of the glass and the opaque milk tea inside it. */}
        <g transform={`translate(0 ${glassTop})`}>
          <path
            d="M47 0 H117 L107 96 Q106 102 100 102 H64 Q58 102 57 96 Z"
            fill={isDark ? '#ebd6bd' : '#ffffff'}
            fillOpacity={isDark ? '.045' : '.22'}
            stroke={edge}
            strokeOpacity=".48"
            strokeWidth="1.2"
          />
          <ellipse cx={GLASS_X} cy="0" rx="35" ry="5" fill={isDark ? '#dbc6ad' : '#fff'} fillOpacity=".065" stroke={edge} strokeOpacity=".65" strokeWidth="1.2" />
          <g clipPath="url(#pour-glass-interior)">
            {progress > 0.001 && (
              <>
                <rect x="47" y={liquidY - glassTop} width="70" height={glassTop + 100 - liquidY} fill="url(#pour-tea-in-glass)" />
                <ellipse cx={GLASS_X} cy={liquidY - glassTop} rx={surfaceRadius} ry="3.3" fill="#dba67a" />
                <path d={`M${GLASS_X - surfaceRadius} ${liquidY - glassTop} Q${GLASS_X} ${liquidY - glassTop + 6} ${GLASS_X + surfaceRadius} ${liquidY - glassTop}`} fill="none" stroke="#e8bc95" strokeWidth=".8" opacity=".75" />
              </>
            )}
          </g>
        </g>

        {/* The same unscaled scene connects the outlet directly to the moving tea surface. */}
        {ribbon && (
          <g data-chai-stream opacity={Math.min(1, flow * 3.5)}>
            <path d={ribbon.body} fill="url(#pour-tea)" />
            <path d={ribbon.highlight} fill="#f1c49c" opacity=".58" />
          </g>
        )}

        {/* Small expanding rings stay on the liquid plane, inside the glass. */}
        {pouring && progress > 0.001 && (
          <g transform={`translate(0 ${glassTop})`} clipPath="url(#pour-glass-interior)">
            {[0, 0.5].map((offset) => {
              const phase = (time / 540 + offset) % 1;
              return (
                <ellipse
                  key={offset}
                  cx={GLASS_X}
                  cy={liquidY - glassTop}
                  rx={2 + phase * 14}
                  ry={0.7 + phase * 2.2}
                  fill="none"
                  stroke="#f0caa4"
                  strokeWidth=".9"
                  opacity={(1 - phase) * flow * 0.8}
                />
              );
            })}
          </g>
        )}

        {/* Front wall, cut-glass reflections and printed crest. */}
        <g transform={`translate(0 ${glassTop})`}>
          <path d="M47 0 H117 L107 96 Q106 102 100 102 H64 Q58 102 57 96 Z" fill="url(#pour-glass-reflection)" />
          <path d="M53 8 L62 94 M111 8 L102 94" fill="none" stroke={reflection} strokeOpacity=".38" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M60 96 Q82 100 104 96 L103 100 H61 Z" fill={reflection} fillOpacity=".22" />
          <path d="M47 0 Q82 10 117 0" fill="none" stroke={reflection} strokeOpacity=".7" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx={GLASS_X} cy="49" r="14" fill="#221a11" fillOpacity=".38" stroke="#c2a05b" strokeOpacity=".72" strokeWidth=".7" />
          <image href="/images/responsive/raju-neta-gold-96.webp" x="70" y="37" width="24" height="24" opacity=".9" />
        </g>

        {/* The kettle rotates as a rigid object. Its actual outlet is the stream origin. */}
        <g transform={`translate(${KETTLE_OFFSET.x} ${KETTLE_OFFSET.y}) rotate(${kettleAngle} ${KETTLE_PIVOT.x} ${KETTLE_PIVOT.y})`}>
          <path d="M26 43 C10 9 78 3 74 40" fill="none" stroke="#3b2918" strokeWidth="8.6" strokeLinecap="round" />
          <path d="M26 41 C13 10 77 5 74 40" fill="none" stroke="url(#pour-brass)" strokeWidth="6.4" strokeLinecap="round" />
          <path d="M70 48 C81 46 85 34 94 35 C101 35 104 41 105 49 L98 52 C96 44 95 43 92 45 C85 49 86 63 70 68 Z" fill="url(#pour-brass)" stroke="#614322" strokeWidth=".8" />
          <path d="M76 51 C86 48 88 38 95 38" fill="none" stroke="#f5dca9" strokeWidth="1.1" opacity=".47" />
          <ellipse cx={SPOUT.x} cy={SPOUT.y} rx="3.9" ry="1.75" transform="rotate(-24 101.5 50.5)" fill="#342112" stroke="#c5a374" strokeWidth=".65" />
          <path d="M29 39 C19 42 13 57 15 73 C17 86 31 93 48 93 C65 93 80 86 82 73 C84 57 77 43 68 39 Z" fill="url(#pour-kettle-body)" stroke="#6d4d29" strokeWidth=".9" />
          <path d="M20 50 C17 68 23 85 40 89 C33 69 33 52 39 42 C31 43 25 45 20 50Z" fill="url(#pour-metal-reflection)" />
          <path d="M22 83 Q48 96 75 83" fill="none" stroke="#d2ae70" strokeOpacity=".36" strokeWidth="1.1" />
          <ellipse cx="48" cy="40" rx="23" ry="4.5" fill="#4d351e" stroke="#b69155" strokeWidth="1" />
          <path d="M26 39 Q29 29 48 29 Q67 29 70 39 Q48 44 26 39Z" fill="url(#pour-brass)" stroke="#7a542e" strokeWidth=".8" />
          <ellipse cx="48" cy="27" rx="5.6" ry="4" fill="url(#pour-brass)" />
          <circle cx="48" cy="67" r="14.8" fill="#302216" fillOpacity=".57" stroke="#c7a46b" strokeOpacity=".8" strokeWidth=".75" />
          <image href="/images/responsive/raju-neta-gold-96.webp" x="36" y="55" width="24" height="24" opacity=".93" />
          {pouring && <ellipse cx={SPOUT.x} cy={SPOUT.y} rx="2.3" ry="1.2" fill="#d5a071" opacity={Math.min(1, flow * 3.5)} />}
        </g>

        <line x1="65" x2="99" y1={sceneHeight - 3} y2={sceneHeight - 3} stroke="var(--border-subtle)" strokeWidth="1" />
        <line x1="65" x2={65 + 34 * progress} y1={sceneHeight - 3} y2={sceneHeight - 3} stroke="var(--accent)" strokeWidth="1.3" />
      </svg>
    </aside>
  );
}
