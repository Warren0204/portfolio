/* Experience section: Benchmark365 role card with collapsible NDA lock pill,
   segmented system switcher, Overview quick-jump, and blueprint SVG panels. */

import { el, replaceChildren } from '../core/dom.js';
import { createIcon } from '../components/icon.js';
import { createIdentityLine } from '../components/identityLine.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createSectionHead } from '../components/sectionHead.js';
import { createTabs } from '../components/tabs.js';
import { padCount } from '../core/format.js';
import { refreshTriggers, revealOnScroll } from '../core/animate.js';
import { experienceCopy, roles } from '../data/experience.js';
import { createOverviewPanel, createSystemPanel } from './experiencePanel.js';

const PANEL_ID = 'experience-system';
const OVERVIEW_ID = 'overview';
const NDA_NOTE_ID = 'experience-nda-note';

function createNdaDisclosure(disclosure) {
  let expanded = false;
  const note = el(
    'aside',
    { class: 'experience__disclosure', attrs: { id: NDA_NOTE_ID, hidden: '' } },
    [
      createSectionEyebrow({ text: disclosure.eyebrow, tone: 'accent' }),
      el('p', { class: 'experience__disclosure-body', text: disclosure.body }),
    ]
  );

  const pill = el(
    'button',
    {
      class: 'nda-pill target',
      attrs: { type: 'button', 'aria-expanded': 'false', 'aria-controls': NDA_NOTE_ID },
      on: {
        click: () => {
          expanded = !expanded;
          pill.setAttribute('aria-expanded', String(expanded));
          note.toggleAttribute('hidden', !expanded);
          refreshTriggers();
        },
      },
    },
    [
      createIcon('lock', 14),
      el('span', { class: 'nda-pill__label', text: disclosure.pillLabel }),
      el('span', { class: 'nda-pill__chevron' }, createIcon('chevron', 14)),
    ]
  );

  return el('div', { class: 'experience__nda' }, [pill, note]);
}

function createRoleCard(role, tokens, panel) {
  const heading = el('p', {
    class: 'eyebrow eyebrow--muted experience__tokens-label',
    text: experienceCopy.systemsLine,
  });
  return el('div', { class: 'experience__role' }, [
    createIdentityLine({ kind: role.kind, period: role.period }),
    el('div', { class: 'experience__role-head' }, [
      el('div', { class: 'experience__role-meta' }, [
        el('h3', { class: 'experience__role-title', text: role.title }),
        el('p', { class: 'experience__role-org', text: role.organisation }),
      ]),
      role.disclosure ? createNdaDisclosure(role.disclosure) : null,
    ]),
    el('div', { class: 'experience__tokens' }, [heading, tokens]),
    panel,
  ]);
}

export function createExperienceSection() {
  const role = roles[0];
  const total = role.systems.length;
  const panel = el('div', {
    class: 'experience__panel',
    attrs: { id: PANEL_ID, role: 'tabpanel', tabindex: '-1' },
  });

  let current = null;
  let tabs = null;

  function jumpToSystem(id) {
    if (!tabs) return;
    tabs.select(id);
    panel.focus({ preventScroll: true });
  }

  function show(id) {
    if (current) current.diagram?.destroy();
    if (id === OVERVIEW_ID) {
      current = {
        element: createOverviewPanel(role, { onSelectSystem: jumpToSystem }),
        diagram: null,
      };
    } else {
      const idx = role.systems.findIndex((s) => s.id === id);
      const pos = { index: padCount(idx + 1), total: padCount(total) };
      current = createSystemPanel(role.systems[idx], pos);
    }
    replaceChildren(panel, current.element);
    panel.setAttribute('aria-labelledby', `tab-${PANEL_ID}-${id}`);
    refreshTriggers();
  }

  tabs = createTabs({
    items: [
      { id: OVERVIEW_ID, label: experienceCopy.overviewLabel },
      ...role.systems.map((system) => ({ id: system.id, label: system.tokenLabel })),
    ],
    selectedId: OVERVIEW_ID,
    onSelect: show,
    label: experienceCopy.systemsTabsLabel,
    panelId: PANEL_ID,
    variant: 'segmented',
  });

  show(OVERVIEW_ID);

  const head = createSectionHead({
    index: experienceCopy.index,
    eyebrow: experienceCopy.eyebrow,
    heading: experienceCopy.heading,
    lead: experienceCopy.lead,
    headingId: 'experience-heading',
  });

  const roleCard = createRoleCard(role, tabs.element, panel);
  const element = el('div', { class: 'well experience' }, [head, roleCard]);
  let reveals = [];

  return {
    element,
    armReveal() {
      reveals = [
        revealOnScroll(Array.from(head.children), { trigger: head }),
        revealOnScroll(roleCard, { y: 26 }),
      ];
    },
    destroy() {
      tabs.destroy();
      if (current) current.diagram?.destroy();
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
