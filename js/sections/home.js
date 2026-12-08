/* Home section: positioning intro, portrait (with >= 640px parallax guard),
   2 CTAs, frameless KPI row, and 12-tool Core Stack marquee. */

import { el, on } from '../core/dom.js';
import { BREAKPOINTS } from '../core/constants.js';
import { createImageFrame } from '../components/imageFrame.js';
import { parallax, revealNow } from '../core/animate.js';
import { profile } from '../data/profile.js';
import { createActions, createHeadline, createStats, createToolsMarquee } from './homeIntro.js';

/**
 * @param {object} options
 * @param {(index: number) => void} options.onNavigate
 * @returns {{ element: HTMLElement, armReveal: () => void, destroy: () => void }}
 */
export function createHomeSection({ onNavigate }) {
  const roleLine = el('div', { class: 'home__eyebrow' }, [
    el('p', { class: 'eyebrow eyebrow--accent home__role', text: profile.role }),
    el('p', { class: 'eyebrow eyebrow--muted home__location', text: profile.portrait.location }),
  ]);

  const headline = createHeadline();
  const summary = el('p', { class: 'home__summary', text: profile.summary });
  const actions = createActions({ onNavigate });
  const stats = createStats();
  const tools = createToolsMarquee();

  const portrait = createImageFrame({
    src: profile.portrait.src,
    alt: profile.portrait.alt,
    width: profile.portrait.width,
    height: profile.portrait.height,
    caption: profile.portrait.location,
    figureLabel: profile.portrait.figureLabel,
    eager: true,
  });

  const element = el('div', { class: 'well home' }, [
    el('div', { class: 'home__hero' }, [
      el('div', { class: 'home__intro' }, [roleLine, headline.element]),
      el('div', { class: 'home__portrait' }, portrait),
      el('div', { class: 'home__body' }, [summary, actions]),
    ]),
    stats.element,
    tools,
  ]);

  const desktopQuery = window.matchMedia(`(min-width: ${BREAKPOINTS.heroColumns}px)`);
  let parallaxHandle = null;
  let stopQuery = null;
  let reveals = [];
  let armed = false;

  function syncParallax(matches) {
    if (parallaxHandle) {
      parallaxHandle.destroy();
      parallaxHandle = null;
      portrait.style.removeProperty('transform');
    }
    if (armed && matches) {
      parallaxHandle = parallax(portrait, 36);
    }
  }

  return {
    element,

    armReveal() {
      armed = true;
      reveals = [
        revealNow(headline.words, { y: 28, stagger: 0.032, duration: 0.65 }),
        revealNow(roleLine, { delay: 0.08, y: 12 }),
        revealNow([summary, actions], { delay: 0.28, stagger: 0.08 }),
        revealNow(stats.items, { delay: 0.36, y: 18, stagger: 0.07 }),
        revealNow(tools, { delay: 0.44, y: 14 }),
      ];

      syncParallax(desktopQuery.matches);
      stopQuery = on(desktopQuery, 'change', (event) => syncParallax(event.matches));
    },

    destroy() {
      if (stopQuery) stopQuery();
      if (parallaxHandle) parallaxHandle.destroy();
      portrait.style.removeProperty('transform');
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
