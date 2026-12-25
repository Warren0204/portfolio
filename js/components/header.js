/* Sticky section header. Wordmark, section nav, Linear-style availability
   pill, theme toggle, and full-bleed scroll progress hairline. Inner row
   aligns cleanly onto the shared .well axis. */

import { el, isModifiedClick, on } from '../core/dom.js';
import { SCROLL_THRESHOLDS } from '../core/constants.js';
import { createThemeToggle } from './themeToggle.js';
import { onScrollProgress } from '../core/animate.js';
import { chapters, navigationCopy } from '../data/navigation.js';
import { profile } from '../data/profile.js';

/**
 * @param {object} options
 * @param {HTMLElement} options.mount The <header> element in index.html.
 * @param {ReturnType<import('../core/store.js').createStore>} options.store
 * @param {(index: number) => void} options.onNavigate
 * @returns {{ destroy: () => void }}
 */
export function createHeader({ mount, store, onNavigate }) {
  const wordmark = el(
    'a',
    {
      class: 'header__wordmark target',
      attrs: { href: chapters[0].route, 'aria-label': profile.homeLabel },
      on: {
        click: (event) => {
          if (isModifiedClick(event)) return;
          event.preventDefault();
          onNavigate(0);
        },
      },
    },
    [
      el('img', {
        class: 'header__mark',
        attrs: { src: '/assets/favicon/favicon.svg', alt: '', width: 26, height: 26 },
      }),
      el('span', { class: 'header__name header__name--full', text: profile.name }),
      el('span', { class: 'header__name header__name--short', text: profile.shortName }),
    ]
  );

  const links = chapters.map((chapter, index) =>
    el('a', {
      class: 'header__link',
      text: chapter.label,
      attrs: { href: chapter.route },
      dataset: { chapter: chapter.id },
      on: {
        click: (event) => {
          if (isModifiedClick(event)) return;
          event.preventDefault();
          onNavigate(index);
        },
      },
    })
  );

  const nav = el(
    'nav',
    { class: 'header__nav', attrs: { 'aria-label': navigationCopy.sectionsLabel } },
    links
  );

  const contactIndex = chapters.findIndex((chapter) => chapter.id === 'contact');
  const availability = el(
    'a',
    {
      class: 'header__availability',
      attrs: {
        href: chapters[contactIndex].route,
        'aria-label': profile.availability.shortAria,
      },
      on: {
        click: (event) => {
          if (isModifiedClick(event)) return;
          event.preventDefault();
          onNavigate(contactIndex);
        },
      },
    },
    el('span', { class: 'header__availability-pill', text: profile.availability.short })
  );

  const themeToggle = createThemeToggle({ store });
  const controls = el('div', { class: 'header__controls' }, [
    nav,
    availability,
    themeToggle.element,
  ]);

  const inner = el('div', { class: 'well header__inner' }, [wordmark, controls]);

  const progressBar = el('span', { class: 'header__progress-bar' });
  const progress = el(
    'span',
    { class: 'header__progress', attrs: { 'aria-hidden': 'true' } },
    progressBar
  );

  mount.replaceChildren(inner, progress);

  function markCurrent(index) {
    links.forEach((link, linkIndex) => {
      const isCurrent = linkIndex === index;
      link.classList.toggle('header__link--current', isCurrent);
      if (isCurrent) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
  }

  markCurrent(store.get().chapterIndex);
  const unsubscribe = store.subscribe((state, changedKeys) => {
    if (changedKeys.includes('chapterIndex')) markCurrent(state.chapterIndex);
  });

  const scroll = onScrollProgress((value) => {
    progressBar.style.setProperty('transform', `scaleX(${value})`);
  });

  let isScrolled = false;
  function syncScrolled() {
    const next = window.scrollY > SCROLL_THRESHOLDS.headerElevate;
    if (next === isScrolled) return;
    isScrolled = next;
    mount.classList.toggle('header--scrolled', next);
  }

  syncScrolled();
  const stopScroll = on(window, 'scroll', syncScrolled, { passive: true });
  const stopPageShow = on(window, 'pageshow', syncScrolled);

  return {
    destroy() {
      unsubscribe();
      scroll.destroy();
      stopScroll();
      stopPageShow();
      mount.classList.remove('header--scrolled');
      themeToggle.destroy();
      mount.replaceChildren();
    },
  };
}
