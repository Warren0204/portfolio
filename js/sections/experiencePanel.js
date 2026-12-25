/* Experience detail panels: compact persistent role overview band, contextual
   blueprint cockpit action control, and system detail panels docking the
   interactive tech stack strip atop the one-shot SVG blueprint cockpit. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createBulletList } from '../components/bulletList.js';
import { createIcon } from '../components/icon.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { diagrams, experienceCopy } from '../data/experience.js';
import { createDiagram } from './experienceDiagram.js';
import { createExperienceStack } from './experienceStack.js';

const { eyebrows } = experienceCopy;

function createCockpitAction() {
  let handler = null;
  const replayIcon = createIcon('replay', 13);
  const clearIcon = createIcon('close', 13);
  const label = el('span');
  const pill = el('span', { class: 'diagram__action-pill' }, [replayIcon, label]);
  const button = el(
    'button',
    {
      class: 'diagram__action target',
      attrs: { type: 'button' },
      on: { click: () => handler?.() },
    },
    pill
  );

  function setPinned(isPinned) {
    button.classList.toggle('diagram__action--clear', isPinned);
    button.classList.toggle('diagram__action--replay', !isPinned);
    button.setAttribute(
      'aria-label',
      isPinned ? experienceCopy.clearHighlightAria : experienceCopy.replayDiagramAria
    );
    label.textContent = isPinned
      ? experienceCopy.clearHighlightLabel
      : experienceCopy.replayDiagramLabel;
    pill.replaceChildren(isPinned ? clearIcon : replayIcon, label);
  }

  setPinned(false);
  return { button, setPinned, onAction: (fn) => (handler = fn) };
}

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

export function createSystemPanel(system, position, { animateEntry = false } = {}) {
  const diagram = system.diagram
    ? createDiagram(diagrams[system.diagram], system.diagramCaption, { immediate: animateEntry })
    : null;
  const action = diagram ? createCockpitAction() : null;
  const stack = system.stack?.length
    ? createExperienceStack({ tools: system.stack, diagram, action, animateEntry })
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
  ];

  if (diagram && stack) diagram.mountToolbar(stack.element);
  if (diagram) children.push(diagram.element);
  else if (stack) children.push(stack.element);

  children.push(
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
      ]),
    ])
  );

  if (system.notes) {
    children.push(
      el('div', { class: 'system-detail__notes' }, [
        createSectionEyebrow({ text: eyebrows.notes }),
        el('p', { class: 'prose', text: system.notes }),
      ])
    );
  }

  children.push(
    el('div', { class: 'system-detail__status' }, [
      createSectionEyebrow({ text: eyebrows.status }),
      el('p', { class: 'prose', text: system.status }),
    ])
  );

  return {
    element: el('div', { class: 'system-detail' }, children),
    destroy() {
      stack?.destroy();
      diagram?.destroy();
    },
  };
}
