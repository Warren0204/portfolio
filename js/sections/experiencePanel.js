/* Experience detail panels: compact persistent role overview, 2-zone system
   header with production/handover status, SVG blueprint cockpit, 2x2
   architectural reading grid, and bottom Prev/Next system pager. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createBulletList } from '../components/bulletList.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { diagrams, experienceCopy } from '../data/experience.js';
import { createCockpitAction, createSystemPager } from './experienceControls.js';
import { createDiagram } from './experienceDiagram.js';
import { createExperienceStack } from './experienceStack.js';

const { eyebrows } = experienceCopy;

export function createRoleOverview(role) {
  return el('div', { class: 'experience__role-overview' }, [
    el('p', { class: 'prose experience__role-summary', text: role.summary }),
    el('div', { class: 'experience__role-tags' }, [
      createSectionEyebrow({ text: eyebrows.role, tone: 'accent' }),
      el(
        'div',
        { class: 'chip-row' },
        role.roles.map((name) => el('span', { class: 'chip chip--role', text: name }))
      ),
    ]),
  ]);
}

function createDetailCell(modifier, eyebrowProps, body) {
  return el('div', { class: `system-detail__cell system-detail__cell--${modifier}` }, [
    createSectionEyebrow(eyebrowProps),
    body,
  ]);
}

export function createSystemPanel(system, position, { animateEntry = false, onNavigate } = {}) {
  const diagram = system.diagram
    ? createDiagram(diagrams[system.diagram], system.diagramCaption, { immediate: animateEntry })
    : null;
  const action = diagram ? createCockpitAction() : null;
  const stack = system.stack?.length
    ? createExperienceStack({ tools: system.stack, diagram, action, animateEntry })
    : null;

  const header = el('div', { class: 'system-detail__head' }, [
    el('div', { class: 'system-detail__intro' }, [
      el('h4', { class: 'system-detail__title', text: system.title }),
      system.impactHeadline
        ? el('p', { class: 'system-detail__headline', text: system.impactHeadline })
        : null,
      el('p', { class: 'system-detail__role', text: system.role }),
    ]),
    el('div', { class: 'system-detail__meta' }, [
      createBadge({ text: experienceCopy.inProduction, tone: 'ok' }),
      el('p', { class: 'system-detail__status-text', text: system.status }),
    ]),
  ]);

  const children = [header];
  if (diagram && stack) diagram.mountToolbar(stack.element);
  if (diagram) children.push(diagram.element);
  else if (stack) children.push(stack.element);

  const cells = [
    createDetailCell(
      'problem',
      { text: eyebrows.problem },
      el('p', { class: 'prose', text: system.problem })
    ),
    createDetailCell(
      'solution',
      { text: eyebrows.solution, tone: 'accent' },
      el('p', { class: 'prose', text: system.impact })
    ),
    createDetailCell('built', { text: eyebrows.built }, createBulletList({ items: system.built })),
  ];
  if (system.notes) {
    cells.push(
      createDetailCell(
        'notes',
        { text: eyebrows.notes },
        el('p', { class: 'prose', text: system.notes })
      )
    );
  }
  children.push(el('div', { class: 'system-detail__grid' }, cells));
  children.push(createSystemPager(position, onNavigate));

  return {
    element: el('div', { class: 'system-detail' }, children),
    destroy() {
      stack?.destroy();
      diagram?.destroy();
    },
  };
}
