/* Compact project card for the 2-column Bento grid beneath TranspiraFund,
   with data-driven telemetry or editorial visual artifact headers that break
   twin-card symmetry while staying modular for future project swaps. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createCard } from '../components/card.js';
import { createChip } from '../components/chip.js';
import { createIcon } from '../components/icon.js';
import { createIdentityLine } from '../components/identityLine.js';

function createTelemetryVisual(visual) {
  const { compression } = visual;
  const metrics = el(
    'div',
    { class: 'project-visual__metrics' },
    visual.metrics.map((metric) =>
      el('div', { class: 'project-visual__metric' }, [
        el('span', { class: 'project-visual__value', text: metric.value }),
        el('span', { class: 'project-visual__label', text: metric.label }),
      ])
    )
  );

  const bars = el('div', { class: 'project-visual__bars' }, [
    el('div', { class: 'project-visual__bar-row' }, [
      el('div', { class: 'project-visual__bar-meta' }, [
        el('span', { text: compression.sourceLabel }),
        el('span', { class: 'project-visual__bar-num', text: compression.sourceValue }),
      ]),
      el(
        'div',
        { class: 'project-visual__track', attrs: { 'aria-hidden': 'true' } },
        el('span', { class: 'project-visual__fill project-visual__fill--source' })
      ),
    ]),
    el('div', { class: 'project-visual__bar-row' }, [
      el('div', { class: 'project-visual__bar-meta' }, [
        el('span', { text: compression.targetLabel }),
        el('span', { class: 'project-visual__bar-num', text: compression.targetValue }),
      ]),
      el(
        'div',
        { class: 'project-visual__track', attrs: { 'aria-hidden': 'true' } },
        el('span', {
          class: 'project-visual__fill project-visual__fill--target',
          style: { width: `${compression.ratioPercent}%` },
        })
      ),
    ]),
  ]);

  return el('div', { class: 'project-bento-visual project-bento-visual--telemetry' }, [
    el('p', { class: 'eyebrow eyebrow--accent', text: visual.eyebrow }),
    metrics,
    bars,
    el('p', { class: 'project-visual__finding', text: visual.finding }),
  ]);
}

function createEditorialVisual(visual) {
  return el('div', { class: 'project-bento-visual project-bento-visual--editorial' }, [
    el('p', { class: 'eyebrow eyebrow--muted', text: visual.eyebrow }),
    el('div', { class: 'project-visual__editorial-head' }, [
      el('span', { class: 'project-visual__figure', text: visual.figure }),
      el('div', { class: 'project-visual__editorial-copy' }, [
        el('span', { class: 'project-visual__figure-label', text: visual.figureLabel }),
        el('p', { class: 'project-visual__question', text: visual.question }),
      ]),
    ]),
    el(
      'ul',
      { class: 'project-visual__steps' },
      visual.steps.map((step) => el('li', { class: 'project-visual__step', text: step }))
    ),
  ]);
}

function createVisualHeader(visual) {
  if (!visual) return null;
  if (visual.kind === 'telemetry') return createTelemetryVisual(visual);
  if (visual.kind === 'editorial') return createEditorialVisual(visual);
  return null;
}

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
      createVisualHeader(project.visual),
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
