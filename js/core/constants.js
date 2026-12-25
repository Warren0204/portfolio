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
  /* Width where Credentials switches between desktop connector tree and mobile accordion. */
  trackTree: 920,
});

/* Scroll thresholds in pixels mirrored by shell elevation styles. */
export const SCROLL_THRESHOLDS = Object.freeze({
  headerElevate: 8,
});

/* Shared scroll-hover guard settings for suppressing synthetic hover strobing. */
export const SCROLL_HOVER = Object.freeze({
  rootClass: 'is-scrolling',
  unlockPx: 4,
  settleMs: 140,
});

/* Milliseconds timed by JavaScript (scroll motion in animate.js uses seconds). */
export const DURATIONS = Object.freeze({
  exit: 140,
  micro: 150,
  fast: 150,
  crossfade: 160,
  ui: 220,
  base: 220,
  introCount: 1600,
  introExit: 920,
});

export const TYPEWRITER = Object.freeze({
  typeMinMs: 46,
  typeJitterMs: 46,
});
