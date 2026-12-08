/* Flagship project spotlight card: outcome summary, interactive 4-Surface
   Architecture Snapshot tiles, and footer trigger into the native <dialog>
   case study sheet. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createCard } from '../components/card.js';
import { createToolMark } from '../components/chip.js';
import { createIdentityLine } from '../components/identityLine.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { projectsCopy } from '../data/projects.js';
import { createProjectDialog } from './projectsDialog.js';

function createArchitectureTile(surface, dialog) {
  const mark = createToolMark(surface.logoLabel, {
    size: 20,
    className: 'project-spotlight__tile-mark',
  });

  const tile = el(
    'button',
    {
      class: 'project-spotlight__tile target',
      attrs: {
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-controls': dialog.id,
      },
      on: { click: () => dialog.open({ trigger: tile, surfaceId: surface.id }) },
    },
    [
      el('span', { class: 'project-spotlight__tile-top' }, [
        mark,
        el('span', {
          class: 'project-spotlight__tile-arrow',
          text: '→',
          attrs: { 'aria-hidden': 'true' },
        }),
      ]),
      el('span', { class: 'project-spotlight__tile-title', text: surface.tabLabel }),
      el('span', { class: 'project-spotlight__tile-stack', text: surface.stackLabel }),
    ]
  );

  return tile;
}

/**
 * @param {object} project
 * @returns {{ element: HTMLElement, blocks: HTMLElement[], destroy: () => void }}
 */
export function createCaseStudy(project) {
  const dialog = createProjectDialog(project);

  const intro = el('div', { class: 'project-spotlight__intro' }, [
    createIdentityLine({ kind: project.tag, period: project.period }),
    el('div', { class: 'project-spotlight__title-row' }, [
      el('h3', { class: 'project__title', text: project.title }),
      project.badge ? createBadge({ text: project.badge.text, tone: project.badge.tone }) : null,
    ]),
    el('p', {
      class: 'project-spotlight__summary',
      text: project.spotlightSummary || project.summary,
    }),
  ]);

  const arch = el('div', { class: 'project-spotlight__arch' }, [
    createSectionEyebrow({ text: projectsCopy.architectureEyebrow, tone: 'accent' }),
    el(
      'div',
      { class: 'project-spotlight__tiles' },
      project.surfaces.map((surface) => createArchitectureTile(surface, dialog))
    ),
  ]);

  const exploreButton = el(
    'button',
    {
      class: 'button button--outline project-spotlight__cta',
      attrs: {
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-controls': dialog.id,
      },
      on: { click: () => dialog.open({ trigger: exploreButton }) },
    },
    [
      el('span', { text: projectsCopy.exploreCaseStudy }),
      el('span', {
        class: 'project-spotlight__cta-arrow',
        text: '→',
        attrs: { 'aria-hidden': 'true' },
      }),
    ]
  );

  const metaLine = `${project.team} · ${project.roles.join(' · ')}`;
  const footer = el('div', { class: 'project-spotlight__footer' }, [
    el('p', { class: 'project-spotlight__meta', text: metaLine }),
    exploreButton,
  ]);

  const card = createCard({
    modifier: 'spotlight',
    children: [el('div', { class: 'project-spotlight__grid' }, [intro, arch]), footer],
  });

  const element = el('article', { class: 'project project--spotlight' }, card);

  return {
    element,
    blocks: [element],
    destroy: dialog.destroy,
  };
}
