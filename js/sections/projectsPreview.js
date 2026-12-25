/* Interactive Live Surface Preview Stage for the TranspiraFund flagship card.
   Switches intentionally via click/keyboard (no hover misfires), delegates
   bespoke surface framing to projectsPreviewFrames.js, and exposes the active
   surface id so the single footer CTA opens the matching case-study tab. */

import { el, on, replaceChildren } from '../core/dom.js';
import { crossfadePanel } from '../core/motion.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createTabs } from '../components/tabs.js';
import { projectsCopy } from '../data/projects.js';
import { createSurfaceFrame } from './projectsPreviewFrames.js';

/**
 * @param {object} project
 * @returns {{ element: HTMLElement, getActiveSurfaceId: () => string, destroy: () => void }}
 */
export function createSurfacePreview(project) {
  const panelId = `preview-${project.id}`;
  let activeSurface = project.surfaces[0];
  let mounted = false;

  const panel = el('div', {
    class: 'project-preview__panel',
    attrs: { id: panelId, role: 'tabpanel', tabindex: '0' },
  });

  let pointerFocused = false;
  const clearPointerFocus = () => {
    if (!pointerFocused) return;
    pointerFocused = false;
    queueMicrotask(() => {
      if (document.activeElement === panel) panel.blur();
    });
  };
  const stops = [
    on(panel, 'pointerdown', () => {
      pointerFocused = true;
    }),
    on(window, 'pointerup', clearPointerFocus, { passive: true }),
    on(window, 'pointercancel', clearPointerFocus, { passive: true }),
  ];

  function renderSurface(surfaceId) {
    const surface = project.surfaces.find((entry) => entry.id === surfaceId);
    if (!surface) return;
    activeSurface = surface;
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

  const element = el('div', { class: 'project-spotlight__stage' }, [
    createSectionEyebrow({ text: projectsCopy.architectureEyebrow, tone: 'accent' }),
    tabs.element,
    panel,
  ]);

  return {
    element,
    getActiveSurfaceId: () => activeSurface.id,
    destroy() {
      stops.forEach((stop) => stop());
      tabs.destroy();
    },
  };
}
