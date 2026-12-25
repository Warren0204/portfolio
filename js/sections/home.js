/* Home section: centered-portrait editorial triptych on desktop (>= 1024px),
   centered-header two-column transition on tablet (640px-1023px), and centered
   phone hero (< 640px), closed by the 12-tool Core Stack marquee. */

import { el, on } from '../core/dom.js';
import { createImageFrame } from '../components/imageFrame.js';
import { revealNow } from '../core/animate.js';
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
    draggable: false,
  });

  const stopContextMenu = on(portrait, 'contextmenu', (event) => event.preventDefault());

  const element = el('div', { class: 'well home' }, [
    el('div', { class: 'home__hero' }, [
      el('div', { class: 'home__intro' }, [roleLine, headline.element]),
      el('div', { class: 'home__body' }, [summary, actions.element]),
      el('div', { class: 'home__portrait' }, portrait),
      stats.element,
    ]),
    tools,
  ]);

  let reveals = [];

  return {
    element,

    armReveal() {
      reveals = [
        revealNow(headline.words, { y: 24, stagger: 0.03, duration: 0.6 }),
        revealNow(roleLine, { delay: 0.06, y: 10 }),
        revealNow([summary, actions.element], { delay: 0.24, stagger: 0.08 }),
        revealNow(stats.items, { delay: 0.32, y: 16, stagger: 0.07 }),
        revealNow(tools, { delay: 0.4, y: 12 }),
      ];
    },

    destroy() {
      stopContextMenu();
      actions.destroy();
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
