/* Interactive Live Surface Preview Stage for the TranspiraFund flagship card.
   Switches intentionally via click/keyboard (no hover misfires), delegates
   bespoke surface framing to projectsPreviewFrames.js, and pairs a subtle
   top-right Deep dive micro-affordance into the active surface tab. */

import { el, replaceChildren } from '../core/dom.js';
import { crossfadePanel } from '../core/motion.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createTabs } from '../components/tabs.js';
import { projectsCopy } from '../data/projects.js';
import { createSurfaceFrame } from './projectsPreviewFrames.js';

/**
 * @param {object} project
 * @param {{ id: string, open: (opts: object) => void }} dialog
 * @returns {{ element: HTMLElement, destroy: () => void }}
 */
export function createSurfacePreview(project, dialog) {
  const panelId = `preview-${project.id}`;
  let activeSurface = project.surfaces[0];
  let mounted = false;

  const deepDive = el(
    'button',
    {
      class: 'project-preview__deep-dive target',
      attrs: {
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-controls': dialog.id,
      },
      on: { click: () => dialog.open({ trigger: deepDive, surfaceId: activeSurface.id }) },
    },
    [
      el('span', { text: projectsCopy.deepDiveLabel }),
      el('span', {
        class: 'project-preview__deep-dive-arrow',
        text: '→',
        attrs: { 'aria-hidden': 'true' },
      }),
    ]
  );

  const panel = el('div', {
    class: 'project-preview__panel',
    attrs: { id: panelId, role: 'tabpanel', tabindex: '0' },
  });

  function renderSurface(surfaceId) {
    const surface = project.surfaces.find((entry) => entry.id === surfaceId);
    if (!surface) return;
    activeSurface = surface;
    const label = surface.tabLabel || surface.label;
    deepDive.setAttribute(
      'aria-label',
      `${projectsCopy.deepDiveAriaPrefix}${label}${projectsCopy.deepDiveAriaSuffix}`
    );
    replaceChildren(panel, createSurfaceFrame(surface));
    panel.setAttribute('aria-labelledby', `tab-${panelId}-${surfaceId}`);
    if (mounted) crossfadePanel(panel);
  }

  const tabs = createTabs({
    items: project.surfaces.map((surface) => ({
      id: surface.id,
      label: surface.tabLabel || surface.label,
    })),
    selectedId: project.surfaces[0].id,
    onSelect: renderSurface,
    label: projectsCopy.previewTabsLabel,
    panelId,
    variant: 'segmented',
  });

  renderSurface(project.surfaces[0].id);
  mounted = true;

  const stageHead = el('div', { class: 'project-spotlight__stage-head' }, [
    createSectionEyebrow({ text: projectsCopy.architectureEyebrow, tone: 'accent' }),
    deepDive,
  ]);

  const element = el('div', { class: 'project-spotlight__stage' }, [
    stageHead,
    tabs.element,
    panel,
  ]);
  return { element, destroy: tabs.destroy };
}
