/* Benchmark365 role controls (View certificate action button and inline NDA
   notice) plus certificate viewer dialog sub-controls. */

import { el } from '../core/dom.js';
import { createIcon } from '../components/icon.js';

export const CERT_DIALOG_ID = 'experience-cert-dialog';

export function createCertButton(cert, onOpen) {
  return el(
    'button',
    {
      class: 'button button--outline experience__cert-btn',
      attrs: {
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-controls': CERT_DIALOG_ID,
      },
      on: { click: (event) => onOpen(event.currentTarget) },
    },
    [
      createIcon('award', 16),
      el('span', { class: 'experience__cert-label', text: cert.actionLabel }),
      el('span', { class: 'experience__cert-arrow', text: '↗', attrs: { 'aria-hidden': 'true' } }),
    ]
  );
}

export function createNdaNotice(text) {
  return el('p', { class: 'experience__nda-notice' }, [
    createIcon('lock', 14),
    el('span', { class: 'experience__nda-text', text }),
  ]);
}

export function createCertZoomButton(copy, onClick) {
  const iconSlot = el('span', { class: 'cert-modal__zoom-icon' }, createIcon('zoomIn', 15));
  const scaleEl = el('span', { class: 'cert-modal__zoom-scale', text: copy.zoomInScale });
  const wordEl = el('span', { class: 'cert-modal__zoom-word', text: copy.zoomInWord });
  const button = el(
    'button',
    {
      class: 'cert-modal__zoom target',
      attrs: { type: 'button', 'aria-pressed': 'false', 'aria-label': copy.zoomInAria },
      on: { click: onClick },
    },
    [iconSlot, scaleEl, wordEl]
  );
  return { button, iconSlot, scaleEl, wordEl };
}

export function createCertStageImage(cert) {
  return el('img', {
    class: 'cert-modal__image',
    attrs: {
      alt: cert.alt,
      width: String(cert.width),
      height: String(cert.height),
      decoding: 'async',
      draggable: 'false',
    },
    style: { 'aspect-ratio': `${cert.width} / ${cert.height}` },
  });
}
