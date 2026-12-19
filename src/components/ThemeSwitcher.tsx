import { THEME_ORDER, THEME_PHASES, type ThemeMode, type ThemePhase } from '../theme/timeTheme';

interface ThemeSwitcherProps {
  activePhase: ThemePhase;
  onChangeMode: (mode: ThemeMode) => void;
}

export function ThemeSwitcher({
  activePhase,
  onChangeMode,
}: ThemeSwitcherProps) {
  const currentMeta = THEME_PHASES[activePhase];
  const nextPhase = THEME_ORDER[(THEME_ORDER.indexOf(activePhase) + 1) % THEME_ORDER.length];
  const nextMeta = THEME_PHASES[nextPhase];

  return (
    <button
      type="button"
      className="theme-cycle"
      data-phase={activePhase}
      onClick={() => onChangeMode(nextPhase)}
      aria-label={`Current theme: ${currentMeta.label}. Switch to ${nextMeta.label}`}
      title={`${currentMeta.label} · Tap for ${nextMeta.label}`}
    >
      <span className="theme-cycle-orb" aria-hidden="true">
        <span className="theme-cycle-scene" key={activePhase}>
          <span className="theme-cycle-celestial" />
          <span className="theme-cycle-horizon" />
          <span className="theme-cycle-atmosphere">
            <span />
            <span />
            <span />
          </span>
        </span>
      </span>
    </button>
  );
}
