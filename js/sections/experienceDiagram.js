/* Process diagram container: dot-grid blueprint viewport with scroll-driven
   edge-fade masks, centered mobile spine on narrow screens, and rAF-deferred
   GSAP scrubTimeline drawing connectors and arrowheads in execution order. */

import { el, on } from '../core/dom.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { scrubTimeline } from '../core/animate.js';
import { experienceCopy } from '../data/experience.js';
import { createDiagramSvg } from './experienceDiagramSvg.js';

function animateDiagram(figure, parts) {
  const { connectors, arrows, nodes, labels } = parts;

  return scrubTimeline(figure, (timeline) => {
    timeline.from(
      nodes,
      {
        opacity: 0,
        scale: 0.9,
        transformOrigin: 'center center',
        stagger: 0.22,
        duration: 0.5,
        ease: 'power2.out',
      },
      0
    );

    connectors.forEach((connector, index) => {
      const length = connector.getTotalLength();
      const at = 0.18 + index * 0.22;

      timeline.fromTo(
        connector,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 0.45, ease: 'none' },
        at
      );

      timeline.from(arrows[index], { opacity: 0, duration: 0.12 }, at + 0.4);
    });

    timeline.from(labels, { opacity: 0, stagger: 0.22, duration: 0.3 }, 0.3);
  });
}

/**
 * @param {object} spec
 * @param {string} caption
 * @returns {{ element: HTMLElement, destroy: () => void }}
 */
export function createDiagram(spec, caption) {
  const parts = createDiagramSvg(spec);

  const scroller = el(
    'div',
    {
      class: 'diagram__scroll',
      attrs: { tabindex: '0', role: 'group', 'aria-label': experienceCopy.diagramScrollLabel },
    },
    parts.element
  );

  const viewport = el('div', { class: 'diagram__viewport' }, scroller);

  const figure = el('figure', { class: 'diagram__figure' }, [
    viewport,
    el('figcaption', { class: 'diagram__hint eyebrow eyebrow--muted', text: spec.scrollHint }),
  ]);

  const element = el('div', { class: 'diagram' }, [
    el('div', { class: 'diagram__head' }, [
      createSectionEyebrow({ text: experienceCopy.eyebrows.diagram }),
      el('p', { class: 'diagram__caption', text: caption }),
    ]),
    figure,
  ]);

  function syncFades() {
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    viewport.classList.toggle('diagram__viewport--left', maxScroll > 2 && scroller.scrollLeft > 4);
    viewport.classList.toggle(
      'diagram__viewport--right',
      maxScroll > 2 && scroller.scrollLeft < maxScroll - 4
    );
  }

  function centerMobileSpine() {
    const maxScroll = scroller.scrollWidth - scroller.clientWidth;
    if (maxScroll > 2) {
      scroller.scrollLeft = Math.round(maxScroll / 2);
    }
    syncFades();
  }

  const stopScroll = on(scroller, 'scroll', syncFades, { passive: true });
  let resizeObserver = null;
  let stopResize = null;

  if (typeof window.ResizeObserver === 'function') {
    resizeObserver = new window.ResizeObserver(syncFades);
    resizeObserver.observe(scroller);
  } else {
    stopResize = on(window, 'resize', syncFades, { passive: true });
  }

  let animation = { destroy() {} };
  const armed = window.requestAnimationFrame(() => {
    centerMobileSpine();
    animation = animateDiagram(figure, parts);
  });

  return {
    element,
    destroy() {
      window.cancelAnimationFrame(armed);
      stopScroll();
      if (resizeObserver) resizeObserver.disconnect();
      if (stopResize) stopResize();
      animation.destroy();
    },
  };
}
