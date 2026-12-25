/* Single-page hash router (#/, #/projects, #/experience, #/credentials, #/contact)
   delegating cancellable smooth scrolling to js/core/scroll.js. */

import { on } from './dom.js';
import { cancelActiveScroll, scrollToElement, scrollToPosition } from './scroll.js';

const DESC = 'meta[name="description"]';
const CAPTURE_PASSIVE = { passive: true, capture: true };
const describe = (chapter) => {
  document.title = chapter.title;
  document.querySelector(DESC)?.setAttribute('content', chapter.description);
};

export function createRouter({ store, sections, chapters, indexForRoute }) {
  let [scrollingTo, cancelScroll, userScrolledEarly] = [-1, null, false];
  const elementFor = (index) => sections[chapters[index].id];

  function activeIndexAtMidpoint() {
    const mid = window.innerHeight * 0.5;
    for (let i = 0; i < chapters.length; i += 1) {
      const r = elementFor(i)?.getBoundingClientRect();
      if (r && r.top <= mid && r.bottom > mid) return i;
    }
    return window.scrollY <= 8 ? 0 : chapters.length - 1;
  }

  function syncToScroll(index) {
    if (scrollingTo !== -1 && index !== scrollingTo) return;
    store.set({ chapterIndex: index });
    describe(chapters[index]);
    const route = chapters[index].route;
    if (window.location.hash !== route) window.history.replaceState(null, '', route);
  }

  function scrollTo(index, target, { instant = false } = {}) {
    cancelActiveScroll({ notify: true });
    store.set({ chapterIndex: index });
    describe(chapters[index]);
    const onCancel = () => {
      scrollingTo = -1;
      syncToScroll(activeIndexAtMidpoint());
    };
    const onDone = () => {
      scrollingTo = -1;
    };
    scrollingTo = index;
    const opts = { instant, onCancel, onDone };
    cancelScroll = index === 0 ? scrollToPosition(0, opts) : scrollToElement(target, opts);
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
      cancelScroll?.();
      scrollingTo = -1;
      stopHash();
    },
  };
}
