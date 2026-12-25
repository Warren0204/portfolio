/* Elevated interactive Benchmark365 tech stack strip docked atop the SVG
   blueprint cockpit: full-color WebP logos, scroll-guarded hover tracing,
   staggered WAAPI entry cascade, and bidirectional Stack <-> Node tracing. */

import { el, on } from '../core/dom.js';
import { createScrollHoverGuard, staggerEntrance } from '../core/motion.js';
import { createToolMark } from '../components/chip.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { experienceCopy } from '../data/experience.js';

const FINE_POINTER = '(hover: hover) and (pointer: fine)';

export function createExperienceStack({ tools, diagram, action, animateEntry = false }) {
  const svgEl = diagram?.parts.element || null;
  const svgNodes = diagram?.parts.nodes || [];
  let [pinned, hovered, activeNode] = [null, null, null];

  const pills = tools.map((tool) => {
    const mark = createToolMark(tool, { size: 20 });
    const cls = mark ? 'chip chip--logo chip--stack target' : 'chip chip--stack target';
    const attrs = { type: 'button', 'aria-pressed': 'false' };
    return el('button', { class: cls, attrs, dataset: { tool } }, [
      mark,
      el('span', { class: 'chip__label', text: tool }),
    ]);
  });

  const sep = { class: 'system-detail__stack-sep', text: '·', attrs: { 'aria-hidden': 'true' } };
  const element = el('div', { class: 'system-detail__stack' }, [
    el('div', { class: 'system-detail__stack-head' }, [
      el('div', { class: 'system-detail__stack-meta' }, [
        createSectionEyebrow({ text: experienceCopy.eyebrows.stack, tone: 'accent' }),
        el('span', sep),
        el('p', { class: 'system-detail__stack-hint', text: experienceCopy.stackHint }),
      ]),
      action?.button || null,
    ]),
    el('div', { class: 'chip-row system-detail__stack-row' }, pills),
  ]);

  const clearSvg = () => {
    svgEl?.classList.remove('diagram__svg--linked');
    svgNodes.forEach((n) => n.classList.remove('diagram__node--active'));
  };

  function sync({ panToFirst = false } = {}) {
    action?.setPinned(Boolean(pinned));
    const syncPills = (matcher) =>
      pills.forEach((p) => {
        p.classList.toggle('chip--stack-active', matcher(p.dataset.tool));
        p.setAttribute('aria-pressed', String(p.dataset.tool === pinned));
      });

    if (activeNode) {
      diagram?.finishAnimation();
      const set = new Set(activeNode.tools);
      syncPills((t) => set.has(t));
      svgEl?.classList.add('diagram__svg--linked');
      svgNodes.forEach((n) => n.classList.toggle('diagram__node--active', n === activeNode.el));
      return;
    }

    const active = hovered || pinned;
    syncPills((t) => t === active);
    if (!active) return clearSvg();

    diagram?.finishAnimation();
    let first = null;
    svgNodes.forEach((n) => {
      const match = (n.dataset.tools || '').split('|').includes(active);
      n.classList.toggle('diagram__node--active', match);
      if (match && !first) first = n;
    });
    svgEl?.classList.toggle('diagram__svg--linked', Boolean(first));
    if (panToFirst && first) diagram?.panToNode(first);
  }

  const reset = () => ((pinned = null), (hovered = null), (activeNode = null), sync());
  const scrollGuard = createScrollHoverGuard(() => {
    if (hovered || activeNode) ((hovered = null), (activeNode = null), sync());
  });
  const fine = () => !scrollGuard.isScrolling() && window.matchMedia(FINE_POINTER).matches;
  const setNode = (node, list) => {
    activeNode = node && list.length ? { el: node, tools: list } : null;
    sync();
  };

  const stops = [
    ...pills.flatMap((pill) => {
      const tool = pill.dataset.tool;
      return [
        on(pill, 'mouseenter', () => fine() && ((hovered = tool), sync())),
        on(pill, 'pointermove', () => hovered !== tool && fine() && ((hovered = tool), sync())),
        on(pill, 'mouseleave', () => hovered === tool && ((hovered = null), sync())),
        on(pill, 'focus', () => ((hovered = tool), sync())),
        on(pill, 'blur', () => hovered === tool && ((hovered = null), sync())),
        on(pill, 'click', () => {
          activeNode = null;
          pinned = pinned === tool ? null : tool;
          if (!pinned && hovered === tool) hovered = null;
          sync({ panToFirst: Boolean(pinned) });
        }),
      ];
    }),
    ...svgNodes.flatMap((node) => {
      const nodeTools = (node.dataset.tools || '').split('|').filter(Boolean);
      if (!nodeTools.length) return [];
      return [
        on(node, 'mouseenter', () => fine() && setNode(node, nodeTools)),
        on(
          node,
          'pointermove',
          () => activeNode?.el !== node && fine() && setNode(node, nodeTools)
        ),
        on(node, 'mouseleave', () => activeNode?.el === node && setNode(null, [])),
        on(node, 'focus', () => setNode(node, nodeTools)),
        on(node, 'blur', () => activeNode?.el === node && setNode(null, [])),
      ];
    }),
    on(document, 'click', (e) => {
      if (!pinned || element.contains(e.target) || diagram?.element.contains(e.target)) return;
      ((pinned = null), sync());
    }),
    on(document, 'keydown', (e) => {
      if (e.key === 'Escape' && (pinned || hovered || activeNode)) reset();
    }),
  ];

  action?.onAction(() => {
    const hadPin = Boolean(pinned);
    reset();
    if (!hadPin) diagram?.replay();
  });

  const entry = animateEntry ? staggerEntrance(pills) : null;

  return {
    element,
    destroy() {
      entry?.destroy();
      scrollGuard.destroy();
      stops.forEach((stop) => stop());
      clearSvg();
    },
  };
}
