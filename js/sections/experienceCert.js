/* Benchmark365 role header action controls (completion certificate pill +
   collapsible NDA disclosure) and certificate viewer dialog sub-controls. */

import { el } from '../core/dom.js';
import { createIcon } from '../components/icon.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';

export const CERT_DIALOG_ID = 'experience-cert-dialog';
const NDA_NOTE_ID = 'experience-nda-note';

function createCertPill(cert, onOpen) {
  return el(
    'button',
    {
      class: 'cert-pill target',
      attrs: {
        type: 'button',
        'aria-haspopup': 'dialog',
        'aria-controls': CERT_DIALOG_ID,
      },
      on: { click: (event) => onOpen(event.currentTarget) },
    },
    [
      createIcon('award', 14),
      el('span', { class: 'cert-pill__label', text: cert.pillLabel }),
      el('span', { class: 'cert-pill__action' }, createIcon('expand', 12)),
    ]
  );
}

function createNdaParts(disclosure, onToggle) {
  let expanded = false;
  const note = el(
    'aside',
    { class: 'experience__disclosure', attrs: { id: NDA_NOTE_ID, hidden: '' } },
    [
      createSectionEyebrow({ text: disclosure.eyebrow, tone: 'accent' }),
      el('p', { class: 'experience__disclosure-body', text: disclosure.body }),
    ]
  );
  const pill = el(
    'button',
    {
      class: 'nda-pill target',
      attrs: { type: 'button', 'aria-expanded': 'false', 'aria-controls': NDA_NOTE_ID },
      on: {
        click: () => {
          expanded = !expanded;
          pill.setAttribute('aria-expanded', String(expanded));
          note.toggleAttribute('hidden', !expanded);
          onToggle();
        },
      },
    },
    [
      createIcon('lock', 14),
      el('span', { class: 'nda-pill__label', text: disclosure.pillLabel }),
      el('span', { class: 'nda-pill__chevron' }, createIcon('chevron', 14)),
    ]
  );
  return { pill, note };
}

export function createRoleControls(role, { onOpenCert, onToggleNda }) {
  const certPill = role.certificate ? createCertPill(role.certificate, onOpenCert) : null;
  const nda = role.disclosure ? createNdaParts(role.disclosure, onToggleNda) : null;
  if (!certPill && !nda) return null;
  return el('div', { class: 'experience__nda' }, [
    el('div', { class: 'experience__role-actions' }, [certPill, nda?.pill]),
    nda?.note,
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
