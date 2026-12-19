export const INTRO_WORDS = ['CHAI', 'CHAPTER', 'JAIPUR'];
export const SHATTER_AT = 1150;
export const INTRO_DURATION = 1950;

export interface IntroViewport {
  width: number;
  height: number;
  pixelRatio: number;
  slot: { left: number; top: number; width: number; height: number };
}

export type IntroWorkerMessage =
  | { type: 'init'; canvas: OffscreenCanvas; viewport: IntroViewport }
  | { type: 'capture'; elapsed: number };
