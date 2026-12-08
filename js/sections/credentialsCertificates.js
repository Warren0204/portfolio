/* Certifications list with green earned badges, >= 44px direct verify links,
   and untouched .modal--zoom certificate lightbox. */

import { el } from '../core/dom.js';
import { createBadge } from '../components/badge.js';
import { createCard } from '../components/card.js';
import { createIcon } from '../components/icon.js';
import { createModal } from '../components/modal.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { certifications, credentialsCopy } from '../data/credentials.js';

function createZoomHeader(certification, close) {
  const heading = el('div', { class: 'zoom__heading' }, [
    el('p', { class: 'zoom__eyebrow', text: credentialsCopy.zoomEyebrow }),
    el('p', { class: 'zoom__title', text: certification.title }),
  ]);

  const actions = el('div', { class: 'zoom__actions' }, [
    el(
      'a',
      {
        class: 'zoom__verify',
        attrs: { href: certification.verify, target: '_blank', rel: 'noopener noreferrer' },
      },
      [
        el('span', { text: credentialsCopy.verifyLabel }),
        createIcon('external', 14, { inline: true }),
      ]
    ),
    el(
      'button',
      {
        class: 'zoom__close',
        attrs: { type: 'button', 'aria-label': credentialsCopy.zoomCloseAria },
        on: { click: close },
      },
      [el('span', { text: credentialsCopy.zoomClose }), createIcon('close', 14, { inline: true })]
    ),
  ]);

  return el('div', { class: 'modal__bar' }, [heading, actions]);
}

function openCertificateZoom(certification) {
  let modal = null;
  const close = () => modal.destroy();

  modal = createModal({
    variant: 'zoom',
    label: credentialsCopy.zoomLabel,
    header: createZoomHeader(certification, close),
    body: el('img', {
      class: 'zoom__image',
      attrs: {
        src: certification.image.src,
        alt: certification.image.alt,
        'data-modal-keep': '',
      },
    }),
    onClose: close,
  });
}

function createFeaturedCertification(certification) {
  const thumbnail = el(
    'button',
    {
      class: 'certificate__thumb',
      attrs: { type: 'button', 'aria-label': `Enlarge the ${certification.title}` },
      on: { click: () => openCertificateZoom(certification) },
    },
    [
      el('img', {
        class: 'certificate__image',
        attrs: {
          src: certification.image.src,
          srcset: certification.image.thumbSrcset,
          sizes: certification.image.thumbSizes,
          alt: certification.image.alt,
          loading: 'lazy',
          decoding: 'async',
        },
        style: { 'aspect-ratio': certification.image.aspectRatio },
      }),
      el('span', { class: 'certificate__hint' }, [
        el('span', { text: credentialsCopy.enlargeHint }),
        createIcon('expand', 12, { inline: true }),
      ]),
    ]
  );

  const meta = el('div', { class: 'certificate__meta' }, [
    createBadge({ text: certification.status, tone: 'ok' }),
    certification.verify
      ? el(
          'p',
          { class: 'certificate__verify-wrap' },
          el(
            'a',
            {
              class: 'certificate__verify',
              attrs: { href: certification.verify, target: '_blank', rel: 'noopener noreferrer' },
            },
            [credentialsCopy.verifyLabel, createIcon('external', 14, { inline: true })]
          )
        )
      : null,
  ]);

  return createCard({
    modifier: 'certificate',
    children: [
      el('div', { class: 'certificate__body' }, [
        createSectionEyebrow({ text: certification.scope }),
        el('h4', { class: 'certificate__title', text: certification.title }),
        el('p', { class: 'certificate__issuer', text: certification.issuer }),
        el('p', { class: 'prose', text: certification.why }),
        meta,
      ]),
      thumbnail,
    ],
  });
}

function createCompactCertification(certification) {
  return createCard({
    modifier: 'certificate-compact',
    children: [
      createSectionEyebrow({ text: certification.scope }),
      el('p', { class: 'certificate__title', text: certification.title }),
      el('p', { class: 'certificate__issuer', text: certification.issuer }),
      createBadge({ text: certification.status, tone: 'ok' }),
    ],
  });
}

/** @returns {HTMLElement} */
export function createCertificationsView() {
  const featured = certifications.filter((entry) => entry.image);
  const compact = certifications.filter((entry) => !entry.image);

  return el('div', { class: 'certificates' }, [
    ...featured.map(createFeaturedCertification),
    compact.length
      ? el('div', { class: 'certificates__grid' }, compact.map(createCompactCertification))
      : null,
  ]);
}
