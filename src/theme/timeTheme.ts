export type ThemePhase = 'morning' | 'day' | 'evening' | 'night';
export type ThemeMode = 'auto' | ThemePhase;

export interface ThemeMeta {
  id: ThemePhase;
  label: string;
  vibe: string;
  shiftRange: string;
  greeting: string;
  swatchPrimary: string;
  swatchAccent: string;
  particleHex: number;
  rimHex: number;
  isDark: boolean;
}

export const THEME_PHASES: Record<ThemePhase, ThemeMeta> = {
  morning: {
    id: 'morning',
    label: 'Morning',
    vibe: 'Dawn Sandstone',
    shiftRange: '05:00 AM – 11:59 AM',
    greeting: 'Sunlit Dawn Brews • Open Now',
    swatchPrimary: '#FAF3E8',
    swatchAccent: '#A66A1A',
    particleHex: 0xc88728,
    rimHex: 0xe69f38,
    isDark: false,
  },
  day: {
    id: 'day',
    label: 'Day',
    vibe: 'Royal Limestone',
    shiftRange: '12:00 PM – 04:59 PM',
    greeting: 'Afternoon Lounge & Bakery',
    swatchPrimary: '#F4ECE0',
    swatchAccent: '#9E4B23',
    particleHex: 0xc76835,
    rimHex: 0xde7a45,
    isDark: false,
  },
  evening: {
    id: 'evening',
    label: 'Evening',
    vibe: 'Amber Twilight',
    shiftRange: '05:00 PM – 08:59 PM',
    greeting: 'Golden Hour Terrace • Sirsi Road',
    swatchPrimary: '#18100C',
    swatchAccent: '#E89242',
    particleHex: 0xf09d4d,
    rimHex: 0xffb366,
    isDark: true,
  },
  night: {
    id: 'night',
    label: 'Night',
    vibe: 'Obsidian Gold',
    shiftRange: '09:00 PM – 04:59 AM',
    greeting: 'Nocturnal Rooftop • Open Till 11:30 PM',
    swatchPrimary: '#070605',
    swatchAccent: '#D4AF37',
    particleHex: 0xf0d37a,
    rimHex: 0xd4af37,
    isDark: true,
  },
};

export const THEME_ORDER: ThemePhase[] = ['morning', 'day', 'evening', 'night'];

/**
 * Determines the current theme phase from a Date object (defaults to live local time).
 * Shifts:
 * - Morning: 05:00 – 11:59
 * - Day:     12:00 – 16:59
 * - Evening: 17:00 – 20:59
 * - Night:   21:00 – 04:59
 */
export function getThemePhaseForDate(date: Date = new Date()): ThemePhase {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'day';
  if (hour >= 17 && hour < 21) return 'evening';
  return 'night';
}

export function formatLiveClock(date: Date = new Date()): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}
