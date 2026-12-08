/* Opening of a page section: numbered mono index + eyebrow, heading, and lead. */

import { el } from '../core/dom.js';

/**
 * @param {object} props
 * @param {string} [props.index] Zero-padded section index (e.g. '01').
 * @param {string} props.eyebrow
 * @param {string} props.heading
 * @param {string} props.lead
 * @param {string} [props.headingId] Wired to the section's aria-labelledby.
 * @returns {HTMLElement}
 */
export function createSectionHead({ index, eyebrow, heading, lead, headingId }) {
  const eyebrowNodes = index
    ? [
        el('span', { class: 'section-head__index', text: index }),
        el('span', { class: 'section-head__sep', text: '/', attrs: { 'aria-hidden': 'true' } }),
        el('span', { class: 'section-head__label', text: eyebrow }),
      ]
    : [el('span', { class: 'section-head__label', text: eyebrow })];

  return el('header', { class: 'section-head' }, [
    el('p', { class: 'eyebrow eyebrow--accent section-head__eyebrow' }, eyebrowNodes),
    el('h2', {
      class: 'section__heading section-head__heading',
      text: heading,
      attrs: { id: headingId || null },
    }),
    el('p', { class: 'section__lead section-head__lead', text: lead }),
  ]);
}
