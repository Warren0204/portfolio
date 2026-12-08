/* Experience detail panels: 2-column Overview with recessed "Systems in
   production" quick-jump card, and System detail panels with 1-line impact
   header and blueprint SVG process diagrams. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createBulletList } from '../components/bulletList.js';
import { createChip } from '../components/chip.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { padCount } from '../core/format.js';
import { diagrams, experienceCopy } from '../data/experience.js';
import { createDiagram } from './experienceDiagram.js';

const { eyebrows } = experienceCopy;

export function createOverviewPanel(role, { onSelectSystem }) {
  const narrative = el('div', { class: 'experience-overview__narrative' }, [
    el('p', { class: 'prose', text: role.summary }),
    el('div', { class: 'experience__role-tags' }, [
      createSectionEyebrow({ text: eyebrows.role, tone: 'accent' }),
      el(
        'div',
        { class: 'chip-row' },
        role.roles.map((name) => el('span', { class: 'chip chip--role', text: name }))
      ),
    ]),
  ]);

  const items = role.systems.map((system, index) =>
    el(
      'button',
      {
        class: 'experience-overview__item target',
        attrs: { type: 'button' },
        on: { click: () => onSelectSystem(system.id) },
      },
      [
        el('span', { class: 'experience-overview__index', text: padCount(index + 1) }),
        el('span', { class: 'experience-overview__copy' }, [
          el('span', { class: 'experience-overview__name', text: system.title }),
          el('span', { class: 'experience-overview__impact', text: system.impactHeadline }),
        ]),
        el('span', {
          class: 'experience-overview__arrow',
          text: '→',
          attrs: { 'aria-hidden': 'true' },
        }),
      ]
    )
  );

  const quickCard = el('div', { class: 'experience-overview__systems' }, [
    createSectionEyebrow({ text: experienceCopy.systemsQuickTitle, tone: 'accent' }),
    el('div', { class: 'experience-overview__list' }, items),
    el('p', { class: 'experience-overview__meta', text: experienceCopy.systemsQuickMeta }),
  ]);

  return el('div', { class: 'experience-overview' }, [narrative, quickCard]);
}

export function createSystemPanel(system, position) {
  const diagram = system.diagram
    ? createDiagram(diagrams[system.diagram], system.diagramCaption)
    : null;

  const children = [
    el('div', { class: 'system-detail__head' }, [
      el('div', { class: 'system-detail__identity' }, [
        el('span', { class: 'system__index', text: `${position.index} / ${position.total}` }),
        createBadge({ text: experienceCopy.inProduction, tone: 'ok' }),
      ]),
      el('h4', { class: 'system-detail__title', text: system.title }),
      system.impactHeadline
        ? el('p', { class: 'system-detail__headline', text: system.impactHeadline })
        : null,
      el('p', { class: 'system-detail__role', text: system.role }),
    ]),

    el('div', { class: 'system-detail__grid' }, [
      el('div', { class: 'system-detail__column' }, [
        createSectionEyebrow({ text: eyebrows.problem }),
        el('p', { class: 'prose', text: system.problem }),
        createSectionEyebrow({ text: eyebrows.solution }),
        el('p', { class: 'prose', text: system.impact }),
      ]),
      el('div', { class: 'system-detail__column' }, [
        createSectionEyebrow({ text: eyebrows.built }),
        createBulletList({ items: system.built }),
        createSectionEyebrow({ text: eyebrows.stack }),
        el(
          'div',
          { class: 'chip-row' },
          system.stack.map((tool) => createChip({ label: tool }))
        ),
      ]),
    ]),
  ];

  if (system.notes) {
    children.push(
      el('div', { class: 'system-detail__notes' }, [
        createSectionEyebrow({ text: eyebrows.notes }),
        el('p', { class: 'prose', text: system.notes }),
      ])
    );
  }

  if (diagram) children.push(diagram.element);

  children.push(
    el('div', { class: 'system-detail__status' }, [
      createSectionEyebrow({ text: eyebrows.status }),
      el('p', { class: 'prose', text: system.status }),
    ])
  );

  return { element: el('div', { class: 'system-detail' }, children), diagram };
}
