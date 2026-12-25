/* Opening of a page section: crisp Sora display heading, optional non-redundant
   eyebrow, and concise lead. */

import { el } from '../core/dom.js';

/**
 * @param {object} props
 * @param {string} [props.eyebrow] Shown only when distinct from the heading.
 * @param {string} props.heading
 * @param {string} props.lead
 * @param {string} [props.headingId] Wired to the section's aria-labelledby.
 * @returns {HTMLElement}
 */
export function createSectionHead({ eyebrow, heading, lead, headingId }) {
  const showEyebrow =
    typeof eyebrow === 'string' &&
    eyebrow.trim() !== '' &&
    eyebrow.trim().toLowerCase() !== heading.trim().toLowerCase();

  return el('header', { class: 'section-head' }, [
    showEyebrow
      ? el('p', { class: 'eyebrow eyebrow--accent section-head__eyebrow', text: eyebrow })
      : null,
    el('h2', {
      class: 'section__heading section-head__heading',
      text: heading,
      attrs: { id: headingId || null },
    }),
    el('p', { class: 'section__lead section-head__lead', text: lead }),
  ]);
}
