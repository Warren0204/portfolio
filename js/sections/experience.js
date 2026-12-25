/* Experience section: Benchmark365 role card with compact 2-zone header,
   View certificate action button, inline NDA notice, full-width gliding
   3-system switcher, SVG blueprint cockpit, row-unified 2x2 reading grid, and
   bottom pager. */

import { el, replaceChildren } from '../core/dom.js';
import { padCount } from '../core/format.js';
import { crossfadePanel } from '../core/motion.js';
import { scrollToElement } from '../core/scroll.js';
import { refreshTriggers, revealOnScroll } from '../core/animate.js';
import { createIdentityLine } from '../components/identityLine.js';
import { createSectionHead } from '../components/sectionHead.js';
import { createTabs } from '../components/tabs.js';
import { experienceCopy, roles } from '../data/experience.js';
import { createCertButton, createNdaNotice } from './experienceCert.js';
import { createCertDialog } from './experienceCertDialog.js';
import { createRoleOverview, createSystemPanel } from './experiencePanel.js';

const PANEL_ID = 'experience-system';

function createRoleCard(role, tokensWrap, panel, onOpenCert) {
  const certAction = role.certificate
    ? el(
        'div',
        { class: 'experience__role-actions' },
        createCertButton(role.certificate, onOpenCert)
      )
    : null;
  return el('div', { class: 'experience__role' }, [
    createIdentityLine({ kind: role.kind, period: role.period }),
    el('div', { class: 'experience__role-head' }, [
      el('div', { class: 'experience__role-meta' }, [
        el('h3', { class: 'experience__role-title', text: role.title }),
        el('p', { class: 'experience__role-org', text: role.organisation }),
      ]),
      certAction,
    ]),
    createRoleOverview(role),
    role.ndaNotice ? createNdaNotice(role.ndaNotice) : null,
    tokensWrap,
    panel,
  ]);
}

function buildSystemPosition(systems, idx) {
  const total = systems.length;
  const safeIdx = idx >= 0 ? idx : 0;
  const prevIdx = (safeIdx - 1 + total) % total;
  const nextIdx = (safeIdx + 1) % total;
  const prevSys = systems[prevIdx];
  const nextSys = systems[nextIdx];
  return {
    index: padCount(safeIdx + 1),
    total: padCount(total),
    prev: { id: prevSys.id, index: padCount(prevIdx + 1), label: prevSys.tokenLabel },
    next: { id: nextSys.id, index: padCount(nextIdx + 1), label: nextSys.tokenLabel },
  };
}

export function createExperienceSection() {
  const role = roles[0];
  const certDialog = role.certificate ? createCertDialog(role.certificate) : null;
  const openCert = (trigger) => certDialog?.open(trigger);
  const panel = el('div', {
    class: 'experience__panel',
    attrs: { id: PANEL_ID, role: 'tabpanel' },
  });

  let current = null;
  let mounted = false;
  let cancelPagerScroll = null;
  let tabs = null;
  let tokensWrap = null;

  function navigateSystem(targetId) {
    tabs.select(targetId);
    tabs.focusTab(targetId, { preventScroll: true });
    cancelPagerScroll = scrollToElement(tokensWrap, { offset: 12 });
  }

  function show(id) {
    current?.destroy();
    const idx = role.systems.findIndex((s) => s.id === id);
    const system = role.systems[idx >= 0 ? idx : 0];
    const pos = buildSystemPosition(role.systems, idx);
    current = createSystemPanel(system, pos, {
      animateEntry: mounted,
      onNavigate: navigateSystem,
    });
    replaceChildren(panel, current.element);
    panel.setAttribute('aria-labelledby', `tab-${PANEL_ID}-${system.id}`);
    if (mounted) crossfadePanel(panel);
    refreshTriggers();
  }

  tabs = createTabs({
    items: role.systems.map((system, i) => ({
      id: system.id,
      label: `${padCount(i + 1)} · ${system.tokenLabel}`,
    })),
    selectedId: role.systems[0].id,
    onSelect: show,
    label: experienceCopy.systemsTabsLabel,
    panelId: PANEL_ID,
    variant: 'segmented',
  });
  tokensWrap = el('div', { class: 'experience__tokens' }, [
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
    tabs.element,
  ]);
  show(role.systems[0].id);
  mounted = true;

  const head = createSectionHead({
    eyebrow: experienceCopy.eyebrow,
    heading: experienceCopy.heading,
    lead: experienceCopy.lead,
    headingId: 'experience-heading',
  });
  const roleCard = createRoleCard(role, tokensWrap, panel, openCert);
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
      cancelPagerScroll?.();
      tabs.destroy();
      certDialog?.destroy();
      current?.destroy();
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
