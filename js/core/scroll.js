/* Shared cancellable rAF scroller used by the hash router and Experience
   system pager. Yields instantly to user input and overlapping scroll calls. */

import { on } from './dom.js';
import { prefersReducedMotion, setProgrammaticScroll } from './motion.js';

const SCROLL_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  ' ',
  'Spacebar',
]);
const CAPTURE_PASSIVE = { passive: true, capture: true };

let active = null;

/** Cancel any active programmatic scroll, notifying its owner once by default. */
export function cancelActiveScroll({ notify = true } = {}) {
  if (!active) return;
  const prev = active;
  active = null;
  if (prev.rafId) window.cancelAnimationFrame(prev.rafId);
  prev.stopCancel?.();
  setProgrammaticScroll(false);
  if (notify) prev.onCancel?.();
}

function armCancelListeners() {
  const cancel = () => cancelActiveScroll({ notify: true });
  const onKey = (e) => SCROLL_KEYS.has(e.key) && cancel();
  const stops = [
    ...['wheel', 'touchstart', 'pointerdown'].map((t) => on(window, t, cancel, CAPTURE_PASSIVE)),
    on(window, 'keydown', onKey, CAPTURE_PASSIVE),
  ];
  return () => stops.forEach((stop) => stop());
}

/** Smoothly scroll the document to a vertical coordinate, or jump if reduced motion. */
export function scrollToPosition(dest, { instant = false, onCancel, onDone } = {}) {
  cancelActiveScroll({ notify: true });
  const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const target = Math.round(Math.min(max, Math.max(0, dest)));
  const start = window.scrollY;
  const distance = target - start;
  if (instant || prefersReducedMotion() || Math.abs(distance) < 2) {
    if (Math.abs(distance) >= 2) {
      setProgrammaticScroll(true);
      window.scrollTo({ top: target, behavior: 'instant' });
      setProgrammaticScroll(false);
    } else {
      window.scrollTo({ top: target, behavior: 'instant' });
    }
    onDone?.();
    return () => {};
  }

  const token = { rafId: 0, stopCancel: null, onCancel };
  active = token;
  token.stopCancel = armCancelListeners();
  const duration = Math.min(620, Math.max(260, Math.round(Math.abs(distance) * 0.22)));
  const startTime = performance.now();

  const step = (now) => {
    if (active !== token) return;
    const progress = Math.min(1, (now - startTime) / duration);
    const top = Math.round(start + distance * (1 - (1 - progress) ** 3));
    window.scrollTo({ top, behavior: 'instant' });
    if (progress < 1) token.rafId = window.requestAnimationFrame(step);
    else {
      cancelActiveScroll({ notify: false });
      onDone?.();
    }
  };
  setProgrammaticScroll(true);
  token.rafId = window.requestAnimationFrame(step);
  return () => {
    if (active === token) cancelActiveScroll({ notify: false });
  };
}

/** Smoothly scroll an element below the root scroll-padding-top offset. */
export function scrollToElement(element, { offset = 0, instant = false, onCancel, onDone } = {}) {
  if (!element) {
    onDone?.();
    return () => {};
  }
  const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  const dest = Math.round(element.getBoundingClientRect().top + window.scrollY - pad - offset);
  return scrollToPosition(dest, { instant, onCancel, onDone });
}
