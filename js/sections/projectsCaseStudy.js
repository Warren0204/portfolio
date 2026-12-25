/* Flagship project spotlight card: outcome summary, interactive Live Surface
   Preview Stage, and footer trigger into the native <dialog> case study sheet. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createCard } from '../components/card.js';
import { createIdentityLine } from '../components/identityLine.js';
import { projectsCopy } from '../data/projects.js';
import { createProjectDialog } from './projectsDialog.js';
import { createSurfacePreview } from './projectsPreview.js';

/**
 * @param {object} project
 * @returns {{ element: HTMLElement, blocks: HTMLElement[], destroy: () => void }}
 */
export function createCaseStudy(project) {
  const dialog = createProjectDialog(project);
  const preview = createSurfacePreview(project);

  const specs = project.spotlightSpecs?.length
    ? el(
        'dl',
        { class: 'project-spotlight__specs' },
        project.spotlightSpecs.map((spec) =>
          el('div', { class: 'project-spotlight__spec' }, [
            el('dt', { class: 'project-spotlight__spec-label', text: spec.label }),
            el('dd', { class: 'project-spotlight__spec-value', text: spec.value }),
          ])
        )
      )
    : null;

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
    specs,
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
      on: {
        click: () =>
          dialog.open({ trigger: exploreButton, surfaceId: preview.getActiveSurfaceId() }),
      },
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
    children: [el('div', { class: 'project-spotlight__grid' }, [intro, preview.element]), footer],
  });

  const element = el('article', { class: 'project project--spotlight' }, card);

  return {
    element,
    blocks: [element],
    destroy() {
      preview.destroy();
      dialog.destroy();
    },
  };
}
