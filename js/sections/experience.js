/* Experience section: Benchmark365 role card with persistent compact overview,
   completion certificate pill, collapsible NDA disclosure, gliding 3-system
   switcher defaulting directly to 01 Contract Studio, and live SVG blueprints. */

import { el, replaceChildren } from '../core/dom.js';
import { crossfadePanel } from '../core/motion.js';
import { createIdentityLine } from '../components/identityLine.js';
import { createSectionHead } from '../components/sectionHead.js';
import { createTabs } from '../components/tabs.js';
import { padCount } from '../core/format.js';
import { refreshTriggers, revealOnScroll } from '../core/animate.js';
import { experienceCopy, roles } from '../data/experience.js';
import { createRoleControls } from './experienceCert.js';
import { createCertDialog } from './experienceCertDialog.js';
import { createRoleOverview, createSystemPanel } from './experiencePanel.js';

const PANEL_ID = 'experience-system';

function createRoleCard(role, tokens, panel, onOpenCert) {
  const controls = createRoleControls(role, { onOpenCert, onToggleNda: refreshTriggers });
  return el('div', { class: 'experience__role' }, [
    createIdentityLine({ kind: role.kind, period: role.period }),
    el('div', { class: 'experience__role-head' }, [
      el('div', { class: 'experience__role-meta' }, [
        el('h3', { class: 'experience__role-title', text: role.title }),
        el('p', { class: 'experience__role-org', text: role.organisation }),
      ]),
      controls,
    ]),
    createRoleOverview(role),
    el('div', { class: 'experience__tokens' }, [
      el('div', { class: 'experience__tokens-head' }, [
        el('p', {
          class: 'eyebrow eyebrow--muted experience__tokens-label',
          text: experienceCopy.systemsLine,
        }),
        el('p', {
          class: 'experience__tokens-meta',
          text: experienceCopy.systemsQuickMeta,
        }),
      ]),
      tokens,
    ]),
    panel,
  ]);
}

export function createExperienceSection() {
  const role = roles[0];
  const total = role.systems.length;
  const certDialog = role.certificate ? createCertDialog(role.certificate) : null;
  const openCert = (trigger) => certDialog?.open(trigger);
  const panel = el('div', {
    class: 'experience__panel',
    attrs: { id: PANEL_ID, role: 'tabpanel', tabindex: '-1' },
  });

  let current = null;
  let mounted = false;

  function show(id) {
    current?.destroy();
    const idx = role.systems.findIndex((s) => s.id === id);
    const system = role.systems[idx >= 0 ? idx : 0];
    const pos = { index: padCount((idx >= 0 ? idx : 0) + 1), total: padCount(total) };
    current = createSystemPanel(system, pos, { animateEntry: mounted });
    replaceChildren(panel, current.element);
    panel.setAttribute('aria-labelledby', `tab-${PANEL_ID}-${system.id}`);
    if (mounted) crossfadePanel(panel);
    refreshTriggers();
  }

  const tabs = createTabs({
    items: role.systems.map((system) => ({ id: system.id, label: system.tokenLabel })),
    selectedId: role.systems[0].id,
    onSelect: show,
    label: experienceCopy.systemsTabsLabel,
    panelId: PANEL_ID,
    variant: 'segmented',
  });
  show(role.systems[0].id);
  mounted = true;

  const head = createSectionHead({
    eyebrow: experienceCopy.eyebrow,
    heading: experienceCopy.heading,
    lead: experienceCopy.lead,
    headingId: 'experience-heading',
  });
  const roleCard = createRoleCard(role, tabs.element, panel, openCert);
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
      certDialog?.destroy();
      current?.destroy();
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
