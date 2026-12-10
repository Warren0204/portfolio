/* Lazy-loading interactive 1x/2x native <dialog> lightbox for the Benchmark365
   completion certificate with focal scroll centering, touch double-tap, and
   desktop drag-to-pan. */

import { el, on, replaceChildren } from '../core/dom.js';
import { createIcon } from '../components/icon.js';
import { createDialogModal } from '../components/modal.js';
import { experienceCopy } from '../data/experience.js';
import { CERT_DIALOG_ID, createCertStageImage, createCertZoomButton } from './experienceCert.js';

const { certDialog: copy } = experienceCopy;
const CFG = Object.freeze({ zoom: 2, minW: 920, tapMs: 320, tapPx: 28, driftPx: 12, dragPx: 6 });
const BODY_FOCUS = Object.freeze({ x: 0.5, y: 0.54 });
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const dist = (a, b) => Math.hypot(a.clientX - b.x, a.clientY - b.y);

function focusAt(img, e) {
  const r = img.getBoundingClientRect();
  return {
    x: r.width ? clamp01((e.clientX - r.left) / r.width) : BODY_FOCUS.x,
    y: r.height ? clamp01((e.clientY - r.top) / r.height) : BODY_FOCUS.y,
  };
}

export function createCertDialog(cert) {
  const s = { loaded: false, zoomed: false, skipClick: false, tap0: null, tap1: null, drag: null };
  const zoom = createCertZoomButton(copy, () => setZoom(!s.zoomed, BODY_FOCUS));
  const img = createCertStageImage(cert);
  const stage = el(
    'div',
    { class: 'cert-modal__stage', attrs: { 'data-zoomed': 'false' } },
    el('div', { class: 'cert-modal__canvas' }, img)
  );
  const footer = el('p', { class: 'cert-modal__footer', text: copy.zoomHint });

  function syncUi() {
    const z = s.zoomed;
    stage.dataset.zoomed = String(z);
    zoom.button.setAttribute('aria-pressed', String(z));
    zoom.button.setAttribute('aria-label', z ? copy.zoomOutAria : copy.zoomInAria);
    replaceChildren(zoom.iconSlot, createIcon(z ? 'zoomOut' : 'zoomIn', 15));
    zoom.scaleEl.textContent = z ? copy.zoomOutScale : copy.zoomInScale;
    zoom.wordEl.textContent = z ? copy.zoomOutWord : copy.zoomInWord;
    footer.textContent = z ? copy.zoomedHint : copy.zoomHint;
  }

  function setZoom(next, focus = BODY_FOCUS) {
    if (next === s.zoomed) return;
    s.zoomed = next;
    if (!next) {
      img.style.removeProperty('width');
      syncUi();
      stage.scrollTo(0, 0);
      return;
    }
    const baseW = img.getBoundingClientRect().width || stage.clientWidth;
    img.style.width = `${Math.min(cert.width, Math.max(Math.round(baseW * CFG.zoom), CFG.minW))}px`;
    syncUi();
    const sr = stage.getBoundingClientRect();
    const ir = img.getBoundingClientRect();
    const px = stage.scrollLeft + (ir.left - sr.left) + focus.x * ir.width;
    const py = stage.scrollTop + (ir.top - sr.top) + focus.y * ir.height;
    stage.scrollTo(
      Math.max(0, px - stage.clientWidth / 2),
      Math.max(0, py - stage.clientHeight / 2)
    );
  }

  const endDrag = (e) => {
    if (!s.drag) return;
    if (s.drag.moved) s.skipClick = true;
    s.drag = null;
    delete stage.dataset.dragging;
    if (stage.hasPointerCapture(e.pointerId)) stage.releasePointerCapture(e.pointerId);
  };

  const stops = [
    on(img, 'pointerdown', (e) => {
      s.skipClick = false;
      if (e.pointerType === 'touch') s.tap0 = { x: e.clientX, y: e.clientY };
      else if (e.pointerType === 'mouse' && e.button === 0 && s.zoomed) {
        const { clientX: x, clientY: y } = e;
        s.drag = { x, y, sl: stage.scrollLeft, st: stage.scrollTop, moved: false };
        stage.setPointerCapture(e.pointerId);
        stage.dataset.dragging = 'true';
      }
    }),
    on(stage, 'pointermove', (e) => {
      if (!s.drag) return;
      const dx = e.clientX - s.drag.x;
      const dy = e.clientY - s.drag.y;
      if (!s.drag.moved && Math.hypot(dx, dy) > CFG.dragPx) s.drag.moved = true;
      if (s.drag.moved) stage.scrollTo(s.drag.sl - dx, s.drag.st - dy);
    }),
    on(stage, 'pointerup', (e) => {
      if (e.pointerType !== 'touch' || !s.tap0) return endDrag(e);
      const drifted = dist(e, s.tap0) > CFG.driftPx;
      s.tap0 = null;
      if (drifted || e.target !== img) return;
      s.skipClick = true;
      const now = Date.now();
      const near = s.tap1 && now - s.tap1.t <= CFG.tapMs && dist(e, s.tap1) < CFG.tapPx;
      if (near) ((s.tap1 = null), setZoom(!s.zoomed, focusAt(img, e)));
      else s.tap1 = { t: now, x: e.clientX, y: e.clientY };
    }),
    on(stage, 'pointercancel', (e) => ((s.tap0 = null), endDrag(e))),
    on(img, 'click', (e) => {
      if (s.skipClick) return (s.skipClick = false);
      setZoom(!s.zoomed, e.detail ? focusAt(img, e) : BODY_FOCUS);
    }),
  ];

  const sheet = createDialogModal({
    id: CERT_DIALOG_ID,
    eyebrow: cert.eyebrow,
    title: cert.title,
    subtitle: cert.meta,
    headerControl: zoom.button,
    closeAria: copy.closeAria,
    variant: 'cert',
    body: [stage, footer],
    onClose: () => (
      (s.tap0 = null),
      (s.tap1 = null),
      (s.drag = null),
      delete stage.dataset.dragging,
      setZoom(false)
    ),
  });

  return {
    id: sheet.id,
    open(trigger) {
      if (!s.loaded) ((img.src = cert.src), (s.loaded = true));
      setZoom(false);
      stage.scrollTo(0, 0);
      sheet.open(trigger);
    },
    destroy: () => (stops.forEach((stop) => stop()), sheet.destroy()),
  };
}
