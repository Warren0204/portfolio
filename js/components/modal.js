/* Dialog components: full-screen certificate lightbox (.modal--zoom) and native
   <dialog class="modal-sheet"> for case studies and booking. */

import { el, on } from '../core/dom.js';
import { trapFocus } from '../core/focusTrap.js';
import { createIcon } from './icon.js';

export function createModal({
  label,
  header,
  body,
  onClose,
  variant = 'zoom',
  mount = document.body,
}) {
  const dialog = el(
    'div',
    {
      class: `modal__dialog modal__dialog--${variant}`,
      attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' },
    },
    [
      el('div', { class: 'modal__header', attrs: { 'data-modal-keep': '' } }, header),
      el('div', { class: 'modal__body' }, body),
    ]
  );

  const backdrop = el(
    'div',
    {
      class: `modal modal--${variant}`,
      on: {
        click: (event) => {
          if (!event.target.closest('[data-modal-keep]')) onClose();
        },
      },
    },
    dialog
  );

  const stopKeydown = on(backdrop, 'keydown', (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onClose();
    }
  });

  mount.appendChild(backdrop);
  const trap = trapFocus(dialog);
  document.body.classList.add('is-modal-open');

  return {
    element: backdrop,
    destroy() {
      stopKeydown();
      trap.release();
      document.body.classList.remove('is-modal-open');
      backdrop.remove();
    },
  };
}

export function createDialogModal(opts) {
  const { id, title, eyebrow, subtitle, headerControl, closeAria, body, variant, onClose } = opts;
  const mount = opts.mount || document.body;
  const titleId = `${id}-title`;
  let trigger = null;
  let trap = null;
  let isOpen = false;
  const close = () => dialog.open && dialog.close();

  const closeButton = el(
    'button',
    {
      class: 'modal-sheet__close target',
      attrs: { type: 'button', 'aria-label': closeAria },
      on: { click: close },
    },
    createIcon('close', 18)
  );

  const heading = el('div', { class: 'modal-sheet__heading' }, [
    eyebrow
      ? el('p', { class: 'eyebrow eyebrow--accent modal-sheet__eyebrow', text: eyebrow })
      : null,
    el('h2', { class: 'modal-sheet__title', text: title, attrs: { id: titleId } }),
    subtitle ? el('p', { class: 'modal-sheet__subtitle', text: subtitle }) : null,
  ]);

  const header = el('div', { class: 'modal-sheet__header' }, [
    el('span', { class: 'modal-sheet__handle', attrs: { 'aria-hidden': 'true' } }),
    el('div', { class: 'modal-sheet__bar' }, [heading, headerControl, closeButton]),
  ]);

  const bodyEl = el('div', { class: 'modal-sheet__body' }, body);
  const sheetClass = variant ? `modal-sheet modal-sheet--${variant}` : 'modal-sheet';
  const dialog = el(
    'dialog',
    {
      class: sheetClass,
      attrs: { id, 'aria-labelledby': titleId },
      on: { click: (event) => event.target === dialog && close() },
    },
    [header, bodyEl]
  );

  function teardown() {
    const wasOpen = isOpen;
    isOpen = false;
    trap?.release();
    trap = null;
    document.body.classList.remove('is-modal-open');
    if (trigger instanceof HTMLElement && document.contains(trigger)) {
      trigger.focus({ preventScroll: true });
    }
    trigger = null;
    if (wasOpen) onClose?.();
  }

  const stopCancel = on(dialog, 'cancel', () => document.body.classList.remove('is-modal-open'));
  const stopClose = on(dialog, 'close', teardown);
  mount.appendChild(dialog);

  return {
    id,
    dialog,
    body: bodyEl,
    open(source, { initialFocus } = {}) {
      trigger = source || document.activeElement;
      isOpen = true;
      document.body.classList.add('is-modal-open');
      if (!dialog.open) dialog.showModal();
      trap?.release();
      trap = trapFocus(dialog);
      if (initialFocus instanceof HTMLElement) initialFocus.focus({ preventScroll: true });
      else closeButton.focus({ preventScroll: true });
    },
    close,
    destroy() {
      stopCancel();
      stopClose();
      close();
      teardown();
      dialog.remove();
    },
  };
}
