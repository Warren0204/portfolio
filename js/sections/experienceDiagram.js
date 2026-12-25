/* Process diagram container: dot-grid blueprint viewport, edge-fade masks,
   centered mobile spine, one-shot ~1.0s execution-order draw-in, and Replay
   flow button. Cross-highlighting is bound by experienceStack.js. */

import { el, on } from '../core/dom.js';
import { prefersReducedMotion } from '../core/motion.js';
import { createIcon } from '../components/icon.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { playTimelineOnScroll, refreshTriggers } from '../core/animate.js';
import { experienceCopy } from '../data/experience.js';
import { createDiagramSvg } from './experienceDiagramSvg.js';

const NOOP = Object.freeze({ play() {}, replay() {}, finish() {}, destroy() {} });

function clearStyles(nodes, props) {
  for (const node of nodes) for (const prop of props) node.style.removeProperty(prop);
}

function animateDiagram(figure, parts, immediate) {
  const { connectors, arrows, nodes, labels } = parts;
  const settle = () => {
    clearStyles([...nodes, ...arrows, ...labels], ['opacity', 'transform']);
    clearStyles(connectors, ['stroke-dasharray', 'stroke-dashoffset', 'opacity']);
  };
  return playTimelineOnScroll(
    figure,
    (tl) => {
      tl.from(
        nodes,
        {
          opacity: 0,
          scale: 0.94,
          transformOrigin: 'center center',
          stagger: 0.075,
          duration: 0.24,
          ease: 'power2.out',
        },
        0
      );
      connectors.forEach((c, i) => {
        const len = c.getTotalLength();
        const at = 0.08 + i * 0.08;
        tl.fromTo(
          c,
          { strokeDasharray: len, strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 0.26, ease: 'power2.out' },
          at
        );
        tl.from(arrows[i], { opacity: 0, duration: 0.12, ease: 'power1.out' }, at + 0.18);
      });
      tl.from(labels, { opacity: 0, stagger: 0.075, duration: 0.18, ease: 'power1.out' }, 0.14);
    },
    { start: 'top 88%', immediate, onComplete: settle }
  );
}

export function createDiagram(spec, caption, { immediate = false } = {}) {
  const parts = createDiagramSvg(spec);
  let replayHandler = null;
  let animation = NOOP;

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

  const replayBtn = el(
    'button',
    {
      class: 'diagram__replay target',
      attrs: { type: 'button', 'aria-label': experienceCopy.replayDiagramAria },
      on: { click: () => (replayHandler?.(), animation.replay()) },
    },
    [createIcon('replay', 13), el('span', { text: experienceCopy.replayDiagramLabel })]
  );

  const element = el('div', { class: 'diagram' }, [
    el('div', { class: 'diagram__head' }, [
      el('div', { class: 'diagram__head-row' }, [
        createSectionEyebrow({ text: experienceCopy.eyebrows.diagram }),
        replayBtn,
      ]),
      el('p', { class: 'diagram__caption', text: caption }),
    ]),
    figure,
  ]);

  const syncFades = () => {
    const max = scroller.scrollWidth - scroller.clientWidth;
    viewport.classList.toggle('diagram__viewport--left', max > 2 && scroller.scrollLeft > 4);
    viewport.classList.toggle('diagram__viewport--right', max > 2 && scroller.scrollLeft < max - 4);
  };

  const stopScroll = on(scroller, 'scroll', syncFades, { passive: true });
  const ro = window.ResizeObserver ? new window.ResizeObserver(syncFades) : null;
  if (ro) ro.observe(scroller);
  const stopResize = ro ? null : on(window, 'resize', syncFades, { passive: true });

  const armed = window.requestAnimationFrame(() => {
    const max = scroller.scrollWidth - scroller.clientWidth;
    if (max > 2) scroller.scrollLeft = Math.round(max / 2);
    syncFades();
    animation = animateDiagram(figure, parts, immediate);
    refreshTriggers();
  });

  return {
    element,
    parts,
    panToNode(nodeEl) {
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (!nodeEl || max <= 2) return;
      const { left: sLeft } = scroller.getBoundingClientRect();
      const { left: nLeft, width: nWidth } = nodeEl.getBoundingClientRect();
      const center = scroller.scrollLeft + (nLeft - sLeft) + nWidth / 2;
      const left = Math.max(0, Math.min(max, Math.round(center - scroller.clientWidth / 2)));
      scroller.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    finishAnimation: () => animation.finish(),
    onReplay: (fn) => (replayHandler = fn),
    destroy() {
      window.cancelAnimationFrame(armed);
      stopScroll();
      stopResize?.();
      ro?.disconnect();
      animation.destroy();
    },
  };
}
