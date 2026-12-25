/* Single-page hash router (#/, #/projects, #/experience, #/credentials, #/contact)
   using a cancellable rAF scroller that yields instantly to user input. */

import { on } from './dom.js';
import { prefersReducedMotion } from './motion.js';

const DESC = 'meta[name="description"]';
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
const describe = (chapter) => {
  document.title = chapter.title;
  document.querySelector(DESC)?.setAttribute('content', chapter.description);
};

export function createRouter({ store, sections, chapters, indexForRoute }) {
  let [scrollingTo, rafId, stopCancel, userScrolledEarly] = [-1, 0, null, false];
  const elementFor = (index) => sections[chapters[index].id];

  function targetTopFor(index, target) {
    if (index === 0) return 0;
    const pad = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    return Math.round(
      Math.min(max, Math.max(0, target.getBoundingClientRect().top + window.scrollY - pad))
    );
  }

  function activeIndexAtMidpoint() {
    const mid = window.innerHeight * 0.5;
    for (let i = 0; i < chapters.length; i += 1) {
      const r = elementFor(i)?.getBoundingClientRect();
      if (r && r.top <= mid && r.bottom > mid) return i;
    }
    return window.scrollY <= 8 ? 0 : chapters.length - 1;
  }

  function clearAnimation() {
    if (rafId) window.cancelAnimationFrame(rafId);
    rafId = 0;
    stopCancel?.();
    stopCancel = null;
    scrollingTo = -1;
  }

  function syncToScroll(index) {
    if (scrollingTo !== -1 && index !== scrollingTo) return;
    store.set({ chapterIndex: index });
    describe(chapters[index]);
    const route = chapters[index].route;
    if (window.location.hash !== route) window.history.replaceState(null, '', route);
  }

  function cancelByUser() {
    if (scrollingTo === -1 && !rafId) return;
    clearAnimation();
    syncToScroll(activeIndexAtMidpoint());
  }

  function armCancelListeners() {
    const onKey = (e) => SCROLL_KEYS.has(e.key) && cancelByUser();
    const stops = [
      ...['wheel', 'touchstart', 'pointerdown'].map((t) =>
        on(window, t, cancelByUser, CAPTURE_PASSIVE)
      ),
      on(window, 'keydown', onKey, CAPTURE_PASSIVE),
    ];
    stopCancel = () => stops.forEach((stop) => stop());
  }

  function scrollTo(index, target, { instant = false } = {}) {
    clearAnimation();
    store.set({ chapterIndex: index });
    describe(chapters[index]);
    const dest = targetTopFor(index, target);
    const start = window.scrollY;
    const distance = dest - start;
    if (instant || prefersReducedMotion() || Math.abs(distance) < 2) {
      window.scrollTo({ top: dest, behavior: 'instant' });
      return;
    }
    scrollingTo = index;
    armCancelListeners();
    const duration = Math.min(620, Math.max(260, Math.round(Math.abs(distance) * 0.22)));
    const startTime = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const top = Math.round(start + distance * (1 - (1 - progress) ** 3));
      window.scrollTo({ top, behavior: 'instant' });
      if (progress < 1) rafId = window.requestAnimationFrame(step);
      else clearAnimation();
    };
    rafId = window.requestAnimationFrame(step);
  }

  function navigate(index) {
    const target = index >= 0 && index < chapters.length ? elementFor(index) : null;
    if (!target) return;
    const route = chapters[index].route;
    if (window.location.hash !== route) window.history.pushState(null, '', route);
    scrollTo(index, target);
  }

  const markEarly = () => (userScrolledEarly = true);
  let earlyStops = ['wheel', 'touchstart'].map((t) => on(window, t, markEarly, CAPTURE_PASSIVE));
  const clearEarly = () => (earlyStops.forEach((stop) => stop()), (earlyStops = []));
  const stopHash = on(window, 'hashchange', () => {
    const index = indexForRoute(window.location.hash);
    const target = elementFor(index);
    if (target) scrollTo(index, target);
  });

  const initialIndex = indexForRoute(window.location.hash);
  if (window.location.hash !== chapters[initialIndex].route) {
    window.history.replaceState(null, '', chapters[initialIndex].route);
  }
  describe(chapters[initialIndex]);

  return {
    navigate,
    syncToScroll,
    restoreInitialPosition() {
      clearEarly();
      if (initialIndex === 0 || userScrolledEarly || window.scrollY > 2) return;
      const target = elementFor(initialIndex);
      if (target) scrollTo(initialIndex, target, { instant: true });
    },
    destroy() {
      clearEarly();
      clearAnimation();
      stopHash();
    },
  };
}
