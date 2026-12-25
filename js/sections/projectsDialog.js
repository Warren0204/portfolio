/* Full TranspiraFund case study inside a native <dialog class="modal-sheet">. */

import { el, replaceChildren } from '../core/dom.js';
import { crossfadePanel } from '../core/motion.js';
import { createBadge } from '../components/badge.js';
import { createBulletList } from '../components/bulletList.js';
import { createChip } from '../components/chip.js';
import { createDialogModal } from '../components/modal.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createTabs } from '../components/tabs.js';
import { projectsCopy } from '../data/projects.js';

const { eyebrows, snapshot } = projectsCopy;

const factRow = (label, value) =>
  el('div', { class: 'project-dialog__fact' }, [
    el('dt', { class: 'project-dialog__fact-label', text: label }),
    el('dd', { class: 'project-dialog__fact-value' }, value),
  ]);

function createBriefHeader(project) {
  const badge = project.badge
    ? createBadge({ text: project.badge.text, tone: project.badge.tone })
    : null;
  const facts = [
    project.period ? factRow(snapshot.period, project.period) : null,
    badge ? factRow(snapshot.status, badge) : null,
    factRow(snapshot.team, project.team),
  ];

  const lead = el('div', { class: 'project-dialog__lead' }, [
    el('p', { class: 'prose project-dialog__summary', text: project.summary }),
    project.teamNote
      ? el('p', { class: 'project-dialog__team-note', text: project.teamNote })
      : null,
  ]);

  const roleChips = project.roles.map((r) => el('span', { class: 'chip chip--role', text: r }));
  const card = el('aside', { class: 'project-dialog__snapshot' }, [
    createSectionEyebrow({ text: snapshot.eyebrow, tone: 'accent' }),
    el('dl', { class: 'project-dialog__facts' }, facts),
    el('div', { class: 'project-dialog__snapshot-roles' }, [
      createSectionEyebrow({ text: eyebrows.role }),
      el('div', { class: 'chip-row' }, roleChips),
    ]),
  ]);

  return el('div', { class: 'project-dialog__brief' }, [lead, card]);
}

function createNarrative(project) {
  return el('div', { class: 'project-dialog__narrative' }, [
    el('div', { class: 'project-dialog__inset project-dialog__inset--problem' }, [
      createSectionEyebrow({ text: eyebrows.problem }),
      el('p', { class: 'prose', text: project.problem }),
    ]),
    el('div', { class: 'project-dialog__inset project-dialog__inset--solution' }, [
      createSectionEyebrow({ text: eyebrows.solution, tone: 'accent' }),
      el('p', { class: 'prose', text: project.impact }),
    ]),
  ]);
}

function createSurfacesBlock(project) {
  const panelId = `surfaces-${project.id}`;
  const caption = el('p', { class: 'project__surface-caption' });
  const list = el('div', { class: 'project__surface-list' });
  const attrs = { id: panelId, role: 'tabpanel', tabindex: '0' };
  const panel = el('div', { class: 'project-dialog__surface-panel', attrs }, [caption, list]);
  let mounted = false;

  function show(surfaceId) {
    const surface = project.surfaces.find((entry) => entry.id === surfaceId);
    if (!surface) return;
    panel.setAttribute('aria-labelledby', `tab-${panelId}-${surfaceId}`);
    caption.textContent = surface.caption;
    replaceChildren(list, createBulletList({ items: surface.items }));
    if (mounted) crossfadePanel(panel);
  }

  const tabs = createTabs({
    items: project.surfaces.map((s) => ({ id: s.id, label: s.tabLabel || s.label })),
    selectedId: project.surfaces[0].id,
    onSelect: show,
    label: eyebrows.surfaces,
    panelId,
    variant: 'segmented',
  });

  show(project.surfaces[0].id);
  mounted = true;

  const element = el('div', { class: 'project-dialog__surfaces' }, [
    createSectionEyebrow({ text: eyebrows.built }),
    tabs.element,
    panel,
  ]);
  return { element, tabs, destroy: tabs.destroy };
}

function createStackBlock(project) {
  const groups = project.stackGroups.map((group) =>
    el('div', { class: 'project-dialog__stack-group' }, [
      createSectionEyebrow({ text: group.label, tone: 'accent' }),
      el(
        'div',
        { class: 'chip-row' },
        group.items.map((item) => createChip({ label: item, mark: false }))
      ),
    ])
  );
  return el('div', { class: 'project-dialog__stack' }, [
    createSectionEyebrow({ text: eyebrows.stack }),
    el('div', { class: 'project-dialog__stack-groups' }, groups),
  ]);
}

export function createProjectDialog(project) {
  const surfaces = createSurfacesBlock(project);
  const content = el('div', { class: 'project-dialog' }, [
    createBriefHeader(project),
    createNarrative(project),
    surfaces.element,
    createStackBlock(project),
    el('div', { class: 'project-dialog__status' }, [
      createSectionEyebrow({ text: eyebrows.status }),
      el('p', { class: 'prose', text: project.status }),
    ]),
  ]);

  const sheet = createDialogModal({
    id: `case-study-${project.id}`,
    eyebrow: project.tag,
    title: project.title,
    closeAria: projectsCopy.closeCaseStudyAria,
    variant: 'case-study',
    body: content,
  });

  return {
    id: sheet.id,
    open({ trigger, surfaceId } = {}) {
      surfaces.tabs.select(surfaceId || project.surfaces[0].id);
      sheet.open(trigger);
      surfaces.tabs.syncThumb();
      sheet.body.scrollTop = 0;
    },
    destroy: () => (surfaces.destroy(), sheet.destroy()),
  };
}
