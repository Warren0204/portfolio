/* Routing for a single scrolling page. Keeps hash routes (#/, #/projects,
   #/experience, #/credentials, #/contact) synced with scroll position. */

import { on } from './dom.js';
import { prefersReducedMotion } from './motion.js';

const DESCRIPTION_SELECTOR = 'meta[name="description"]';

function describeChapter(chapter) {
  document.title = chapter.title;
  const description = document.querySelector(DESCRIPTION_SELECTOR);
  if (description) description.setAttribute('content', chapter.description);
}

/**
 * @param {object} options
 * @param {ReturnType<import('./store.js').createStore>} options.store
 * @param {Record<string, HTMLElement>} options.sections
 * @param {readonly { id: string, route: string, title: string, description: string }[]} options.chapters
 * @param {(hash: string) => number} options.indexForRoute
 * @returns {{ navigate: (index: number) => void, syncToScroll: (index: number) => void, restoreInitialPosition: () => void, destroy: () => void }}
 */
export function createRouter({ store, sections, chapters, indexForRoute }) {
  let scrollingTo = -1;
  let settleTimer = 0;

  function elementFor(index) {
    return sections[chapters[index].id];
  }

  function navigate(index) {
    if (index < 0 || index >= chapters.length) return;
    const target = elementFor(index);
    if (!target) return;

    const route = chapters[index].route;
    if (window.location.hash !== route) {
      window.history.pushState(null, '', route);
    }

    scrollTo(index, target);
  }

  function scrollTo(index, target) {
    scrollingTo = index;
    store.set({ chapterIndex: index });
    describeChapter(chapters[index]);

    const behavior = prefersReducedMotion() ? 'auto' : 'smooth';

    /* Route #home straight to top of document; non-Home sections land flush
       beneath the sticky header via html { scroll-padding-top }. */
    if (index === 0) {
      window.scrollTo({ top: 0, behavior });
    } else {
      target.scrollIntoView({ behavior, block: 'start' });
    }

    window.clearTimeout(settleTimer);
    settleTimer = window.setTimeout(() => {
      scrollingTo = -1;
    }, 1000);
  }

  function syncToScroll(index) {
    if (scrollingTo !== -1 && index !== scrollingTo) return;

    store.set({ chapterIndex: index });
    describeChapter(chapters[index]);

    const route = chapters[index].route;
    if (window.location.hash !== route) {
      window.history.replaceState(null, '', route);
    }
  }

  const stopListening = on(window, 'hashchange', () => {
    const index = indexForRoute(window.location.hash);
    const target = elementFor(index);
    if (target) scrollTo(index, target);
  });

  const initialIndex = indexForRoute(window.location.hash);
  if (window.location.hash !== chapters[initialIndex].route) {
    window.history.replaceState(null, '', chapters[initialIndex].route);
  }
  describeChapter(chapters[initialIndex]);

  return {
    navigate,
    syncToScroll,

    restoreInitialPosition() {
      if (initialIndex === 0) return;
      const target = elementFor(initialIndex);
      if (target) scrollTo(initialIndex, target);
    },

    destroy() {
      window.clearTimeout(settleTimer);
      stopListening();
    },
  };
}
