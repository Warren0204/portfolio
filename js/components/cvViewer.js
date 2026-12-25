/* The CV viewer. Single-page 300 DPI lossless render of
   assets/docs/Warren_Gallardo_CV.pdf in a native <dialog>, displaying the sheet
   at natural fit-width reading scale with native vertical scroll. */

import { el, on } from '../core/dom.js';
import { createIcon } from './icon.js';
import { profile } from '../data/profile.js';

const CV_VIEWER_ID = 'cv-viewer';
const TITLE_ID = `${CV_VIEWER_ID}-title`;

/**
 * @param {object} [options]
 * @param {HTMLElement} [options.mount] Where the dialog is attached.
 * @returns {{ id: string, open: (trigger: HTMLElement) => void, destroy: () => void }}
 */
export function createCvViewer({ mount = document.body } = {}) {
  const { cv } = profile;
  const page = cv.pages[0];
  let trigger = null;
  let loaded = false;

  const close = () => dialog.close();

  const download = el(
    'a',
    {
      class: 'button button--outline cv-viewer__download',
      attrs: { href: cv.href, download: cv.downloadName },
    },
    [cv.viewerDownload, createIcon('download', 16, { inline: true })]
  );

  /* autofocus keeps keyboard entry on Close rather than triggering a file
     download immediately on open. */
  const closeButton = el(
    'button',
    {
      class: 'button button--ghost cv-viewer__close',
      attrs: { type: 'button', autofocus: '', 'aria-label': cv.viewerCloseAria },
      on: { click: close },
    },
    createIcon('close', 18)
  );

  const img = el('img', {
    class: 'cv-viewer__page',
    attrs: {
      alt: page.alt,
      width: cv.pageWidth,
      height: cv.pageHeight,
      decoding: 'async',
    },
    style: { 'aspect-ratio': cv.pageAspectRatio },
  });

  const body = el('div', { class: 'cv-viewer__body' }, img);

  const dialog = el(
    'dialog',
    {
      class: 'cv-viewer',
      attrs: { id: CV_VIEWER_ID, 'aria-labelledby': TITLE_ID },
      on: {
        click: (event) => {
          if (event.target === dialog) close();
        },
      },
    },
    [
      el('div', { class: 'cv-viewer__bar' }, [
        el('h2', {
          class: 'cv-viewer__title',
          text: cv.viewerTitle,
          attrs: { id: TITLE_ID },
        }),
        el('div', { class: 'cv-viewer__actions' }, [download, closeButton]),
      ]),
      body,
    ]
  );

  const stopClose = on(dialog, 'close', () => {
    document.body.classList.remove('is-modal-open');
    if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
  });

  mount.appendChild(dialog);

  return {
    id: CV_VIEWER_ID,

    open(control) {
      trigger = control;
      if (!loaded) {
        img.setAttribute('src', page.src);
        loaded = true;
      }
      document.body.classList.add('is-modal-open');
      dialog.showModal();
      body.scrollTop = 0;
    },

    destroy() {
      stopClose();
      document.body.classList.remove('is-modal-open');
      dialog.remove();
    },
  };
}
