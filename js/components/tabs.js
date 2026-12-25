/* Tabs: shared accessible tablist with a 2D gliding thumb indicator measured
   via ResizeObserver on segmented and equal tracks. */

import { el, on } from '../core/dom.js';
import { prefersReducedMotion } from '../core/motion.js';

const PREV_KEYS = ['ArrowLeft', 'ArrowUp'];
const NEXT_KEYS = ['ArrowRight', 'ArrowDown'];

export function createTabs({ items, selectedId, onSelect, label, panelId, variant = 'bar' }) {
  let currentId = selectedId;
  const usesThumb = variant === 'segmented' || variant === 'equal';
  let measured = false;
  let frame = 0;

  const buttons = items.map((item) =>
    el('button', {
      class: 'tabs__tab target',
      text: item.label,
      attrs: {
        type: 'button',
        role: 'tab',
        id: `tab-${panelId}-${item.id}`,
        'aria-controls': panelId,
      },
      dataset: { tab: item.id },
      on: { click: () => select(item.id) },
    })
  );

  const thumb = usesThumb
    ? el('span', { class: 'tabs__thumb', attrs: { 'aria-hidden': 'true' } })
    : null;

  const list = el(
    'div',
    {
      class: `tabs tabs--${variant}${usesThumb ? ' tabs--has-thumb' : ''}`,
      attrs: { role: 'tablist', 'aria-label': label },
      dataset: { tabgroup: panelId },
    },
    usesThumb ? [thumb, ...buttons] : buttons
  );

  function schedule(fn) {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      fn();
    });
  }

  function positionThumb(animate) {
    if (!thumb) return;
    const active = buttons.find((button) => button.dataset.tab === currentId);
    if (!active || !active.offsetWidth || !active.offsetHeight) {
      measured = false;
      list.classList.remove('tabs--animated');
      thumb.style.setProperty('opacity', '0');
      return;
    }

    const shouldAnimate = animate && measured && !prefersReducedMotion();
    if (!shouldAnimate) list.classList.remove('tabs--animated');

    const { offsetLeft: x, offsetTop: y, offsetWidth: w, offsetHeight: h } = active;
    thumb.style.setProperty('transform', `translate3d(${x}px, ${y}px, 0)`);
    thumb.style.setProperty('width', `${w}px`);
    thumb.style.setProperty('height', `${h}px`);
    thumb.style.setProperty('opacity', '1');
    measured = true;

    if (!shouldAnimate) schedule(() => measured && list.classList.add('tabs--animated'));
  }

  function render(animate = false) {
    buttons.forEach((button) => {
      const isSelected = button.dataset.tab === currentId;
      button.setAttribute('aria-selected', String(isSelected));
      button.tabIndex = isSelected ? 0 : -1;
      button.classList.toggle('tabs__tab--selected', isSelected);
    });
    positionThumb(animate);
  }

  function select(id) {
    if (id === currentId) return;
    currentId = id;
    render(true);
    onSelect(id);
  }

  function focusByIndex(nextIndex) {
    select(items[nextIndex].id);
    buttons[nextIndex].focus();
  }

  const stopKeys = on(list, 'keydown', (event) => {
    const index = items.findIndex((item) => item.id === currentId);
    if (PREV_KEYS.includes(event.key)) {
      event.preventDefault();
      focusByIndex((index - 1 + items.length) % items.length);
    } else if (NEXT_KEYS.includes(event.key)) {
      event.preventDefault();
      focusByIndex((index + 1) % items.length);
    } else if (event.key === 'Home') {
      event.preventDefault();
      focusByIndex(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      focusByIndex(items.length - 1);
    }
  });

  let resizeObserver = null;
  let stopResize = null;
  let alive = true;
  if (usesThumb) {
    if (typeof window.ResizeObserver === 'function') {
      resizeObserver = new window.ResizeObserver(() => positionThumb(false));
      resizeObserver.observe(list);
      buttons.forEach((button) => resizeObserver.observe(button));
    } else {
      stopResize = on(window, 'resize', () => positionThumb(false), { passive: true });
    }
    document.fonts?.ready.then(() => alive && positionThumb(false));
  }

  render(false);
  if (usesThumb) schedule(() => positionThumb(false));

  return {
    element: list,
    select,
    focusTab(id, { preventScroll = false } = {}) {
      const target = buttons.find((button) => button.dataset.tab === id);
      if (target) target.focus({ preventScroll });
    },
    syncThumb: () => positionThumb(false),
    destroy() {
      alive = false;
      window.cancelAnimationFrame(frame);
      stopKeys();
      resizeObserver?.disconnect();
      stopResize?.();
    },
  };
}
