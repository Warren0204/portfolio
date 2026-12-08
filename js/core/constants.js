/* Named values shared across modules. Mirrors the CSS breakpoints and motion
   durations declared in css/base/tokens.css. */

export const STORAGE_KEYS = Object.freeze({
  theme: 'nc-theme',
  introSeen: 'nc-intro-v2',
});

export const THEMES = Object.freeze({
  light: 'light',
  dark: 'dark',
});

/* Pixel breakpoints tested by JavaScript via matchMedia. */
export const BREAKPOINTS = Object.freeze({
  /* Width where Home shifts from single-column centered mobile hero to two-column hero. */
  heroColumns: 640,
  /* Width where Credentials switches between desktop connector tree and mobile accordion. */
  trackTree: 920,
});

/* Milliseconds timed by JavaScript (scroll motion in animate.js uses seconds). */
export const DURATIONS = Object.freeze({
  base: 200,
  fast: 160,
  introCount: 1600,
  introExit: 920,
});

export const TYPEWRITER = Object.freeze({
  typeMinMs: 46,
  typeJitterMs: 46,
});
