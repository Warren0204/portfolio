/* Home hero sub-builders: word-split headline, 2-CTA row, frameless KPI row,
   and quiet 12-tool Core Stack marquee with hover/focus/press pause and
   automatic reduced-motion static fallback. */

import { el, isModifiedClick } from '../core/dom.js';
import { createChip } from '../components/chip.js';
import { createCvViewer } from '../components/cvViewer.js';
import { createIcon } from '../components/icon.js';
import { chapters } from '../data/navigation.js';
import { profile } from '../data/profile.js';
import { heroTools, skillsCopy } from '../data/skills.js';

function splitWords(value, className) {
  const words = value.trim().split(/\s+/);
  return words.flatMap((word, index) => {
    const span = el('span', { class: className, text: word });
    return index === words.length - 1 ? [span] : [span, ' '];
  });
}

export function createHeadline() {
  const lead = splitWords(profile.headline.lead, 'home__word');
  const tail = splitWords(profile.headline.tail, 'home__word');
  const emphasis = el('em', { class: 'display-tail' }, tail);
  const element = el('h1', { class: 'home__headline' }, [...lead, ' ', emphasis]);
  const words = [...lead, ...tail].filter((node) => node instanceof HTMLElement);
  return { element, words };
}

export function createActions({ onNavigate }) {
  const projectsIndex = chapters.findIndex((chapter) => chapter.id === 'projects');

  const viewProjects = el('a', {
    class: 'button button--primary',
    text: profile.ctas.viewProjects,
    attrs: { href: chapters[projectsIndex].route },
    on: {
      click: (event) => {
        if (isModifiedClick(event)) return;
        event.preventDefault();
        onNavigate(projectsIndex);
      },
    },
  });

  const viewer = createCvViewer();
  const viewCv = el(
    'a',
    {
      class: 'button button--outline',
      attrs: {
        href: profile.cv.href,
        'aria-haspopup': 'dialog',
        'aria-controls': viewer.id,
      },
      on: {
        click: (event) => {
          if (isModifiedClick(event)) return;
          event.preventDefault();
          viewer.open(viewCv);
        },
      },
    },
    [profile.ctas.viewCv, createIcon('expand', 16, { inline: true })]
  );

  return {
    element: el('div', { class: 'home__actions' }, [viewProjects, viewCv]),
    destroy: viewer.destroy,
  };
}

export function createStats() {
  const items = profile.heroStats.map((stat) =>
    el('div', { class: 'home__stat' }, [
      el('span', { class: 'home__stat-value', text: stat.value }),
      el('span', { class: 'home__stat-label', text: stat.label }),
      el('span', { class: 'home__stat-detail', text: stat.detail }),
    ])
  );

  return { element: el('div', { class: 'home__stats' }, items), items };
}

function createToolGroup(isClone) {
  return el(
    'div',
    {
      class: isClone ? 'home__tools-group home__tools-group--clone' : 'home__tools-group',
      attrs: isClone ? { 'aria-hidden': 'true' } : null,
    },
    heroTools.map((tool) => createChip({ label: tool, size: 'sm', eager: true }))
  );
}

export function createToolsMarquee() {
  const eyebrow = el('p', {
    class: 'eyebrow eyebrow--muted home__tools-eyebrow',
    text: skillsCopy.coreStackEyebrow,
  });

  const track = el('div', { class: 'home__tools-track' }, [
    createToolGroup(false),
    createToolGroup(true),
  ]);

  const viewport = el('div', { class: 'home__tools-viewport' }, track);
  return el('div', { class: 'home__tools-section' }, [eyebrow, viewport]);
}
