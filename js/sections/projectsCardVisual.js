/* Data-driven visual proof plates for secondary Bento project cards:
   precision telemetry instrument plate vs. editorial-publication study plate. */

import { el } from '../core/dom.js';

function createTelemetryVisual(visual) {
  const { compression } = visual;

  const masthead = el('div', { class: 'project-visual__head' }, [
    el('p', { class: 'eyebrow eyebrow--accent', text: visual.eyebrow }),
    visual.statusCue
      ? el('span', { class: 'project-visual__status-cue', text: visual.statusCue })
      : null,
  ]);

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
    masthead,
    metrics,
    bars,
    el('p', { class: 'project-visual__finding', text: visual.finding }),
  ]);
}

function createEditorialVisual(visual) {
  const masthead = el('div', { class: 'project-visual__editorial-bar' }, [
    el('p', { class: 'eyebrow eyebrow--muted', text: visual.eyebrow }),
    visual.edition ? el('span', { class: 'project-visual__edition', text: visual.edition }) : null,
  ]);

  return el('div', { class: 'project-bento-visual project-bento-visual--editorial' }, [
    masthead,
    el('div', { class: 'project-visual__editorial-head' }, [
      el('span', { class: 'project-visual__figure', text: visual.figure }),
      el('div', { class: 'project-visual__editorial-copy' }, [
        el('span', { class: 'project-visual__figure-label', text: visual.figureLabel }),
        el('p', { class: 'project-visual__question', text: visual.question }),
      ]),
    ]),
    el(
      'ul',
      { class: 'project-visual__bands' },
      visual.steps.map((step) => el('li', { class: 'project-visual__band', text: step }))
    ),
  ]);
}

/**
 * @param {object|null|undefined} visual
 * @returns {HTMLElement|null}
 */
export function createProjectVisual(visual) {
  if (!visual) return null;
  if (visual.kind === 'telemetry') return createTelemetryVisual(visual);
  if (visual.kind === 'editorial') return createEditorialVisual(visual);
  return null;
}
