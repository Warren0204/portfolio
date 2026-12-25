/* Motion preference and interruptible UI panel crossfade helpers. */

import { DURATIONS } from './constants.js';
import { on } from './dom.js';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const EASE_OUT_EXPO = 'cubic-bezier(0.23, 1, 0.32, 1)';
const activeAnimations = new WeakMap();

/** @returns {boolean} */
export function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Interruptible 160ms blur-bridged crossfade for tab panel swaps.
 * Finishes with fill: 'none' so zero residual transform/filter containing
 * block lingers after settlement. Degrades to a calm 150ms opacity dissolve
 * under prefers-reduced-motion: reduce.
 *
 * @param {HTMLElement|null} panel
 */
export function crossfadePanel(panel) {
  if (!panel || typeof panel.animate !== 'function') return;

  const previous = activeAnimations.get(panel);
  if (previous) previous.cancel();

  const reduced = prefersReducedMotion();
  const keyframes = reduced
    ? [{ opacity: 0.72 }, { opacity: 1 }]
    : [
        { opacity: 0, filter: 'blur(2px)', transform: 'translateY(3px)' },
        { opacity: 1, filter: 'blur(0px)', transform: 'translateY(0)' },
      ];

  const animation = panel.animate(keyframes, {
    duration: reduced ? DURATIONS.micro : DURATIONS.crossfade,
    easing: EASE_OUT_EXPO,
    fill: 'none',
  });

  activeAnimations.set(panel, animation);
  const clear = () => {
    if (activeAnimations.get(panel) === animation) activeAnimations.delete(panel);
  };
  animation.addEventListener('finish', clear, { once: true });
  animation.addEventListener('cancel', clear, { once: true });
}

/**
 * Suppresses synthetic pointer hover misfires during active window scrolling
 * while unlocking immediately on intentional pointermove.
 *
 * @param {() => void} [onScrollStart]
 * @param {number} [cooldownMs]
 * @returns {{ isScrolling: () => boolean, destroy: () => void }}
 */
export function createScrollHoverGuard(onScrollStart, cooldownMs = 140) {
  let active = false;
  let timer = 0;
  let lastMove = 0;
  let lastX = -1;
  let lastY = -1;

  const unlock = (event) => {
    if (event.clientX === lastX && event.clientY === lastY) return;
    lastX = event.clientX;
    lastY = event.clientY;
    lastMove = performance.now();
    if (!active) return;
    active = false;
    window.clearTimeout(timer);
    timer = 0;
  };

  const stopScroll = on(
    window,
    'scroll',
    () => {
      if (performance.now() - lastMove <= 80) return;
      active = true;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => ((active = false), (timer = 0)), cooldownMs);
      onScrollStart?.();
    },
    { passive: true }
  );

  const stopMove = on(window, 'pointermove', unlock, { capture: true, passive: true });

  return {
    isScrolling: () => active,
    destroy() {
      window.clearTimeout(timer);
      stopScroll();
      stopMove();
    },
  };
}

/**
 * Staggered 4px rise entrance for chip/pill groups; skipped under reduced motion.
 *
 * @param {HTMLElement[]} nodes
 * @param {object} [options]
 * @returns {{ destroy: () => void }}
 */
export function staggerEntrance(nodes, { duration = 180, step = 25 } = {}) {
  if (!nodes.length || prefersReducedMotion()) return { destroy() {} };

  const anims = [];
  const kf = [
    { opacity: 0, transform: 'translateY(4px)' },
    { opacity: 1, transform: 'translateY(0)' },
  ];
  const frame = window.requestAnimationFrame(() => {
    nodes.forEach((node, i) => {
      if (typeof node.animate !== 'function') return;
      anims.push(
        node.animate(kf, { duration, delay: i * step, easing: EASE_OUT_EXPO, fill: 'backwards' })
      );
    });
  });

  return {
    destroy() {
      window.cancelAnimationFrame(frame);
      anims.forEach((anim) => anim.cancel());
    },
  };
}
