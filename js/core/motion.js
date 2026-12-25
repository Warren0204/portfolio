/* Motion preference and interruptible UI panel crossfade helpers. */

import { DURATIONS } from './constants.js';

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
