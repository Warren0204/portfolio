/* Experience UI sub-controls: contextual blueprint cockpit action pill
   (Replay flow / Clear highlight) and bottom Prev/Next system pager strip. */

import { el } from '../core/dom.js';
import { createIcon } from '../components/icon.js';
import { experienceCopy } from '../data/experience.js';

export function createCockpitAction() {
  let handler = null;
  const replayIcon = createIcon('replay', 13);
  const clearIcon = createIcon('close', 13);
  const label = el('span');
  const pill = el('span', { class: 'diagram__action-pill' }, [replayIcon, label]);
  const button = el(
    'button',
    {
      class: 'diagram__action target',
      attrs: { type: 'button' },
      on: { click: () => handler?.() },
    },
    pill
  );

  function setPinned(isPinned) {
    button.classList.toggle('diagram__action--clear', isPinned);
    button.classList.toggle('diagram__action--replay', !isPinned);
    button.setAttribute(
      'aria-label',
      isPinned ? experienceCopy.clearHighlightAria : experienceCopy.replayDiagramAria
    );
    label.textContent = isPinned
      ? experienceCopy.clearHighlightLabel
      : experienceCopy.replayDiagramLabel;
    pill.replaceChildren(isPinned ? clearIcon : replayIcon, label);
  }

  setPinned(false);
  return { button, setPinned, onAction: (fn) => (handler = fn) };
}

function createPagerButton({ target, direction, onNavigate }) {
  const { pager } = experienceCopy;
  const isPrev = direction === 'prev';
  const dirLabel = isPrev ? pager.previous : pager.next;
  const ariaPrefix = isPrev ? pager.previousAria : pager.nextAria;
  const arrow = el('span', {
    class: 'system-detail__pager-arrow',
    text: isPrev ? '←' : '→',
    attrs: { 'aria-hidden': 'true' },
  });
  const dirText = el('span', { text: dirLabel });

  return el(
    'button',
    {
      class: `system-detail__pager-btn system-detail__pager-btn--${direction} target`,
      attrs: { type: 'button', 'aria-label': `${ariaPrefix}: ${target.index} ${target.label}` },
      on: { click: () => onNavigate?.(target.id) },
    },
    [
      el(
        'span',
        { class: 'system-detail__pager-dir' },
        isPrev ? [arrow, dirText] : [dirText, arrow]
      ),
      el('span', {
        class: 'system-detail__pager-title',
        text: `${target.index} · ${target.label}`,
      }),
    ]
  );
}

export function createSystemPager(position, onNavigate) {
  return el(
    'nav',
    { class: 'system-detail__pager', attrs: { 'aria-label': experienceCopy.pager.navLabel } },
    [
      createPagerButton({ target: position.prev, direction: 'prev', onNavigate }),
      el('span', {
        class: 'system-detail__pager-pos',
        text: `${position.index} / ${position.total}`,
      }),
      createPagerButton({ target: position.next, direction: 'next', onNavigate }),
    ]
  );
}
