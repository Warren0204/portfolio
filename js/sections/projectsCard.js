/* Compact project card for the 2-column Bento grid beneath TranspiraFund.
   Visual proof headers are delegated to projectsCardVisual.js so cards stay
   strictly data-driven and modular for future project swaps. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createCard } from '../components/card.js';
import { createChip } from '../components/chip.js';
import { createIcon } from '../components/icon.js';
import { createIdentityLine } from '../components/identityLine.js';
import { createProjectVisual } from './projectsCardVisual.js';

/**
 * @param {object} project
 * @returns {{ element: HTMLElement, blocks: HTMLElement[], destroy: () => void }}
 */
export function createProjectCard(project) {
  const links = el(
    'p',
    { class: 'project__links' },
    project.links.map((link) =>
      el(
        'a',
        {
          class: 'project__link',
          attrs: {
            href: link.href,
            target: link.external ? '_blank' : null,
            rel: link.external ? 'noopener noreferrer' : null,
          },
        },
        [link.label, link.external ? createIcon('external', 14, { inline: true }) : null]
      )
    )
  );

  const card = createCard({
    modifier: 'bento',
    children: [
      createIdentityLine({ kind: project.tag, period: project.period }),
      createProjectVisual(project.visual),
      el('h3', { class: 'project__title project__title--compact', text: project.title }),
      el('p', { class: 'project__summary', text: project.summary }),
      el('p', { class: 'project__context', text: project.context }),
      el(
        'div',
        { class: 'chip-row' },
        project.tags.map((tag) => createChip({ label: tag }))
      ),
      el('div', { class: 'project__footer' }, [
        createBadge({ text: project.status.text, tone: project.status.tone }),
        links,
      ]),
    ],
  });

  const element = el('article', { class: 'project project--compact' }, card);
  return { element, blocks: [element], destroy() {} };
}
