/* Interactive Live Surface Preview Stage for the TranspiraFund flagship card.
   Switches intentionally via click/keyboard (no hover misfires), supports an
   optional previewImage WebP slot per surface, and deep-links directly into
   the matching surface tab inside the full case-study dialog. */

import { el, replaceChildren } from '../core/dom.js';
import { crossfadePanel } from '../core/motion.js';
import { createToolMark } from '../components/chip.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createTabs } from '../components/tabs.js';
import { projectsCopy } from '../data/projects.js';

function createSurfaceStage(surface) {
  if (surface.previewImage) {
    const img = surface.previewImage;
    return el(
      'div',
      { class: 'project-preview__media' },
      el('img', {
        class: 'project-preview__img',
        attrs: {
          src: img.src,
          alt: img.alt,
          width: img.width,
          height: img.height,
          loading: 'lazy',
          decoding: 'async',
        },
      })
    );
  }

  const mark = createToolMark(surface.logoLabel, {
    size: 18,
    className: 'project-preview__mark',
  });

  const highlights = el(
    'ul',
    { class: 'project-preview__list' },
    surface.items
      .slice(0, 3)
      .map((item) =>
        el('li', { class: 'project-preview__item' }, [
          el('span', { class: 'project-preview__dot', attrs: { 'aria-hidden': 'true' } }),
          el('span', { class: 'project-preview__text', text: item }),
        ])
      )
  );

  return el('div', { class: 'project-preview__schematic' }, [
    el('div', { class: 'project-preview__chrome' }, [
      el('div', { class: 'project-preview__identity' }, [
        mark,
        el('span', { class: 'project-preview__name', text: surface.label }),
      ]),
      el('span', { class: 'project-preview__stack', text: surface.stackLabel }),
    ]),
    el('p', { class: 'project-preview__caption', text: surface.caption }),
    highlights,
  ]);
}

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

    replaceChildren(panel, [createSurfaceStage(surface), inspectButton]);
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
