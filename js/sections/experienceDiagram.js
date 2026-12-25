/* Process diagram container: unified blueprint cockpit with docked Built with
   tool bar atop the dot-grid SVG canvas, desktop single-screen fit, one-shot
   ~1.0s execution-order draw-in, and Replay flow action. */

import { el, on } from '../core/dom.js';
import { prefersReducedMotion } from '../core/motion.js';
import { createIcon } from '../components/icon.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { playTimelineOnScroll, refreshTriggers } from '../core/animate.js';
import { experienceCopy } from '../data/experience.js';
import { createDiagramSvg } from './experienceDiagramSvg.js';

const NOOP = Object.freeze({ play() {}, replay() {}, finish() {}, destroy() {} });
const DRAWING = 'diagram__svg--drawing';

function clearStyles(nodes, props) {
  for (const node of nodes) for (const prop of props) node.style.removeProperty(prop);
}

function animateDiagram(figure, parts, immediate) {
  const { element: svgEl, connectors, arrows, nodes, labels } = parts;
  const settle = () => {
    svgEl.classList.remove(DRAWING);
    clearStyles([...nodes, ...arrows, ...labels], ['opacity', 'transform']);
    clearStyles(connectors, ['stroke-dasharray', 'stroke-dashoffset', 'opacity']);
  };
  return playTimelineOnScroll(
    figure,
    (tl) => {
      svgEl.classList.add(DRAWING);
      const fromNode = { opacity: 0, scale: 0.94, transformOrigin: 'center center' };
      const toNode = { opacity: 1, scale: 1, stagger: 0.075, duration: 0.24, ease: 'power2.out' };
      tl.fromTo(nodes, fromNode, toNode, 0);
      connectors.forEach((c, i) => {
        const len = c.getTotalLength();
        const at = 0.08 + i * 0.08;
        const fromEdge = { strokeDasharray: len, strokeDashoffset: len };
        tl.fromTo(c, fromEdge, { strokeDashoffset: 0, duration: 0.26, ease: 'power2.out' }, at);
        tl.fromTo(arrows[i], { opacity: 0 }, { opacity: 1, duration: 0.12 }, at + 0.18);
      });
      tl.fromTo(labels, { opacity: 0 }, { opacity: 1, stagger: 0.075, duration: 0.18 }, 0.14);
    },
    { start: 'top 88%', immediate, onComplete: settle }
  );
}

export function createDiagram(spec, caption, { immediate = false } = {}) {
  const parts = createDiagramSvg(spec);
  let replayHandler = null;
  let animation = NOOP;

  const toolbarSlot = el('div', { class: 'diagram__toolbar', attrs: { hidden: '' } });
  const scroller = el(
    'div',
    {
      class: 'diagram__scroll',
      attrs: { tabindex: '0', role: 'group', 'aria-label': experienceCopy.diagramScrollLabel },
    },
    parts.element
  );
  const viewport = el('div', { class: 'diagram__viewport' }, scroller);
  const cockpit = el('div', { class: 'diagram__cockpit' }, [toolbarSlot, viewport]);
  const figure = el('figure', { class: 'diagram__figure' }, [
    cockpit,
    el('figcaption', { class: 'diagram__hint eyebrow eyebrow--muted', text: spec.scrollHint }),
  ]);

  const replayBtn = el(
    'button',
    {
      class: 'diagram__replay target',
      attrs: { type: 'button', 'aria-label': experienceCopy.replayDiagramAria },
      on: {
        click: () => {
          replayHandler?.();
          parts.element.classList.add(DRAWING);
          animation.replay();
        },
      },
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

  let wasScrollable = false;
  const syncFades = () => {
    const max = scroller.scrollWidth - scroller.clientWidth;
    if (max > 2 && !wasScrollable) scroller.scrollLeft = Math.round(max / 2);
    wasScrollable = max > 2;
    viewport.classList.toggle('diagram__viewport--left', max > 2 && scroller.scrollLeft > 4);
    viewport.classList.toggle('diagram__viewport--right', max > 2 && scroller.scrollLeft < max - 4);
  };

  const stopScroll = on(scroller, 'scroll', syncFades, { passive: true });
  const ro = window.ResizeObserver ? new window.ResizeObserver(syncFades) : null;
  if (ro) ro.observe(scroller);
  const stopResize = ro ? null : on(window, 'resize', syncFades, { passive: true });

  const armed = window.requestAnimationFrame(() => {
    syncFades();
    animation = animateDiagram(figure, parts, immediate);
    refreshTriggers();
  });

  return {
    element,
    parts,
    mountToolbar(node) {
      if (!node) return;
      toolbarSlot.replaceChildren(node);
      toolbarSlot.hidden = false;
    },
    panToNode(nodeEl) {
      const max = scroller.scrollWidth - scroller.clientWidth;
      if (!nodeEl || max <= 2) return;
      const { left: sLeft } = scroller.getBoundingClientRect();
      const { left: nLeft, width: nWidth } = nodeEl.getBoundingClientRect();
      const center = scroller.scrollLeft + (nLeft - sLeft) + nWidth / 2;
      const left = Math.max(0, Math.min(max, Math.round(center - scroller.clientWidth / 2)));
      scroller.scrollTo({ left, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    },
    finishAnimation() {
      parts.element.classList.remove(DRAWING);
      animation.finish();
    },
    onReplay: (fn) => (replayHandler = fn),
    destroy() {
      window.cancelAnimationFrame(armed);
      stopScroll();
      stopResize?.();
      ro?.disconnect();
      parts.element.classList.remove(DRAWING);
      animation.destroy();
    },
  };
}
