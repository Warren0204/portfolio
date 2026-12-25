/* Interactive Live Surface Preview Stage for the TranspiraFund flagship card.
   Switches intentionally via click/keyboard (no hover misfires), delegates
   bespoke surface framing to projectsPreviewFrames.js, and deep-links directly
   into the matching surface tab inside the full case-study dialog. */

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
  let mounted = false;

  const panel = el('div', {
    class: 'project-preview__panel',
    attrs: { id: panelId, role: 'tabpanel', tabindex: '0' },
  });

  function renderSurface(surfaceId) {
    const surface = project.surfaces.find((entry) => entry.id === surfaceId);
    if (!surface) return;

    const inspectLabel = `${projectsCopy.inspectSurfacePrefix}${surface.tabLabel}${projectsCopy.inspectSurfaceSuffix}`;
    const inspectButton = el(
      'button',
      {
        class: 'project-preview__cta target',
        attrs: {
          type: 'button',
          'aria-haspopup': 'dialog',
          'aria-controls': dialog.id,
        },
        on: { click: () => dialog.open({ trigger: inspectButton, surfaceId: surface.id }) },
      },
      [
        el('span', { text: inspectLabel }),
        el('span', {
          class: 'project-preview__cta-arrow',
          text: '→',
          attrs: { 'aria-hidden': 'true' },
        }),
      ]
    );

    replaceChildren(panel, [createSurfaceFrame(surface), inspectButton]);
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

  const element = el('div', { class: 'project-spotlight__stage' }, [
    createSectionEyebrow({ text: projectsCopy.architectureEyebrow, tone: 'accent' }),
    tabs.element,
    panel,
  ]);

  return { element, destroy: tabs.destroy };
}
