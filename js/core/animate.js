/* The motion layer. The sole importer of GSAP; sections ask for an effect by
   name and receive a destroy() handle. Motion is additive (content stays visible
   with JS disabled) and reduced motion is answered once at the source. */

import { gsap, ScrollTrigger } from '../vendor/gsap.js';
import { prefersReducedMotion } from './motion.js';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
if (document.readyState !== 'complete') {
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

const NOOP_HANDLE = Object.freeze({ destroy() {} });
const NOOP_TIMELINE = Object.freeze({ play() {}, replay() {}, finish() {}, destroy() {} });
const ENTER_AT = 'top 85%';

function motionEnabled() {
  return !prefersReducedMotion();
}

/** Recompute every trigger's start and end. Call after a layout change. */
export function refreshTriggers() {
  ScrollTrigger.refresh();
}

/**
 * Rise-and-fade elements as they scroll into view.
 *
 * @param {Element|Element[]|NodeList} targets
 * @param {object} [options]
 * @returns {{ destroy: () => void }}
 */
export function revealOnScroll(targets, options = {}) {
  const list = toArray(targets);
  if (!list.length || !motionEnabled()) return NOOP_HANDLE;

  const tween = gsap.from(list, {
    opacity: 0,
    y: options.y ?? 26,
    duration: options.duration ?? 0.7,
    delay: options.delay ?? 0,
    stagger: options.stagger ?? 0.08,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
    scrollTrigger: {
      trigger: options.trigger || list[0],
      start: options.start || ENTER_AT,
      once: true,
    },
  });

  return handleFor(tween);
}

/**
 * Play elements in immediately without waiting for scroll (above-the-fold hero).
 *
 * @param {Element|Element[]|NodeList} targets
 * @param {object} [options]
 * @returns {{ destroy: () => void }}
 */
export function revealNow(targets, options = {}) {
  const list = toArray(targets);
  if (!list.length || !motionEnabled()) return NOOP_HANDLE;

  const tween = gsap.from(list, {
    opacity: 0,
    y: options.y ?? 22,
    duration: options.duration ?? 0.8,
    delay: options.delay ?? 0,
    stagger: options.stagger ?? 0.07,
    ease: 'power3.out',
    clearProps: 'transform,opacity',
  });

  return handleFor(tween);
}

/**
 * Subtle scroll-linked parallax drift (small distances only).
 *
 * @param {Element} target
 * @param {number} [distance]
 * @returns {{ destroy: () => void }}
 */
export function parallax(target, distance = 60) {
  if (!target || !motionEnabled()) return NOOP_HANDLE;

  const tween = gsap.fromTo(
    target,
    { y: distance * -0.5 },
    {
      y: distance * 0.5,
      ease: 'none',
      scrollTrigger: {
        trigger: target,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
      },
    }
  );

  return handleFor(tween);
}

/**
 * One-shot execution-order GSAP timeline: plays once to 100% completion when
 * its trigger enters view (or immediately on tab switches / Replay), without
 * tying completion to further scrolling.
 *
 * @param {Element} trigger
 * @param {(timeline: object) => void} build
 * @param {object} [options]
 * @returns {{ play: () => void, replay: () => void, finish: () => void, destroy: () => void }}
 */
export function playTimelineOnScroll(trigger, build, options = {}) {
  if (!trigger || !motionEnabled()) return NOOP_TIMELINE;

  const timeline = gsap.timeline({ paused: true, onComplete: options.onComplete });
  build(timeline);

  let st = null;
  const disarm = () => {
    if (st) st.kill();
    st = null;
  };
  const play = () => {
    disarm();
    timeline.play(0);
  };

  if (options.immediate || trigger.getBoundingClientRect().top <= window.innerHeight * 0.9) {
    play();
  } else {
    st = ScrollTrigger.create({
      trigger,
      start: options.start || 'top 88%',
      once: true,
      onEnter: play,
      onEnterBack: play,
    });
  }

  return {
    play,
    replay() {
      disarm();
      timeline.restart(true);
    },
    finish() {
      disarm();
      if (timeline.progress() < 1) timeline.progress(1);
    },
    destroy() {
      disarm();
      timeline.kill();
    },
  };
}

/**
 * Report document scroll progress (0 to 1) for the header progress hairline.
 * Not gated on reduced motion because it is a position indicator.
 *
 * @param {(progress: number) => void} onProgress
 * @returns {{ destroy: () => void }}
 */
export function onScrollProgress(onProgress) {
  const trigger = ScrollTrigger.create({
    trigger: document.documentElement,
    start: 'top top',
    end: 'bottom bottom',
    onUpdate: (self) => onProgress(self.progress),
  });

  return { destroy: () => trigger.kill() };
}

/**
 * Report whichever section covers the middle of the viewport for active nav state.
 *
 * @param {Element[]} sections
 * @param {(index: number) => void} onChange
 * @returns {{ destroy: () => void }}
 */
export function onSectionChange(sections, onChange) {
  let current = -1;
  const announce = (index) => {
    if (index === current) return;
    current = index;
    onChange(index);
  };

  const triggers = sections.map((section, index) =>
    ScrollTrigger.create({
      trigger: section,
      start: 'top 50%',
      end: 'bottom 50%',
      onToggle: (self) => {
        if (self.isActive) announce(index);
      },
    })
  );

  return {
    destroy() {
      triggers.forEach((trigger) => trigger.kill());
    },
  };
}

function toArray(targets) {
  if (!targets) return [];
  if (Array.isArray(targets)) return targets.filter(Boolean);
  if (targets instanceof Element) return [targets];
  return Array.from(targets);
}

function handleFor(animation) {
  return {
    destroy() {
      if (animation.scrollTrigger) animation.scrollTrigger.kill();
      animation.kill();
    },
  };
}
