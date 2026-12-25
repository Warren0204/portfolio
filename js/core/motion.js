/* Motion preference and interruptible UI panel crossfade helpers. */

import { DURATIONS, SCROLL_HOVER } from './constants.js';
import { on } from './dom.js';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
const EASE_OUT_EXPO = 'cubic-bezier(0.23, 1, 0.32, 1)';
const SCROLL_KEYS = new Set(
  'ArrowUp ArrowDown PageUp PageDown Home End Spacebar'.split(' ').concat(' ')
);
const activeAnimations = new WeakMap();
const scrollLocks = new Set();
let programmaticScrolling = false;
let lastScrollAt = 0;

const isEditable = (target) =>
  target instanceof Element &&
  Boolean(target.closest('input, textarea, select, [contenteditable]'));

/** @returns {boolean} */
export function prefersReducedMotion() {
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/** Interruptible 160ms blur-bridged crossfade for tab panel swaps (fill: 'none'). */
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

/** Coordinate Tick-0 hover locks across programmatic scrolls and instant jumps. */
export function setProgrammaticScroll(isActive) {
  programmaticScrolling = Boolean(isActive);
  lastScrollAt = performance.now();
  if (programmaticScrolling) scrollLocks.forEach((lock) => lock());
}

/** Suppress hover misfires during wheel, key, scrollbar-drag, or programmatic scrolls. */
export function createScrollHoverGuard(options = {}) {
  const { onScrollStart, rootClass } =
    typeof options === 'function' ? { onScrollStart: options } : options;
  const root = rootClass ? document.documentElement : null;
  let [active, lastX, lastY, lockX, lockY] = [false, -1, -1, -1, -1];
  const canUnlock = () =>
    !programmaticScrolling && performance.now() - lastScrollAt >= SCROLL_HOVER.settleMs;
  const lock = (x, y) => {
    lastScrollAt = performance.now();
    if (typeof x === 'number' && typeof y === 'number') [lockX, lockY] = [x, y];
    else if (!active) [lockX, lockY] = [lastX, lastY];
    if (!active) ((active = true), root?.classList.add(rootClass));
    onScrollStart?.();
  };
  const unlock = () => active && ((active = false), root?.classList.remove(rootClass));
  const onMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const { clientX: x, clientY: y } = e;
    if (e.buttons !== 0 || !canUnlock()) {
      [lastX, lastY] = [x, y];
      if (active) [lockX, lockY] = [x, y];
      return;
    }
    if (!active && x === lastX && y === lastY) return;
    if (active && lockX >= 0 && Math.hypot(x - lockX, y - lockY) < SCROLL_HOVER.unlockPx) return;
    (([lastX, lastY] = [x, y]), unlock());
  };
  const onDown = (e) => {
    if (e.pointerType === 'touch') return;
    if (e.clientX >= document.documentElement.clientWidth || e.button === 1)
      return lock(e.clientX, e.clientY);
    if (canUnlock()) unlock();
  };
  const onKey = (e) => SCROLL_KEYS.has(e.key) && !isEditable(e.target) && lock();
  scrollLocks.add(lock);
  const opts = { capture: true, passive: true };
  const stops = [
    on(window, 'wheel', (e) => lock(e.clientX, e.clientY), opts),
    on(window, 'scroll', () => lock(), { passive: true }),
    on(window, 'pointermove', onMove, opts),
    on(window, 'pointerdown', onDown, opts),
    on(window, 'keydown', onKey, opts),
  ];
  return {
    isScrolling: () => active,
    destroy: () => (scrollLocks.delete(lock), unlock(), stops.forEach((s) => s())),
  };
}

/** Staggered 4px rise entrance for chip/pill groups; skipped under reduced motion. */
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
