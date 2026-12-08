/* Chip and shared product mark helper. Maps recognised tool labels to local
   192x192 pure VP8 WebP marks under /assets/img/logos/. */

import { el } from '../core/dom.js';

const LOGO_SLUG_BY_LABEL = Object.freeze({
  'Power Automate': 'power-automate',
  'Power Apps': 'power-apps',
  'Power BI': 'power-bi',
  SharePoint: 'sharepoint',
  'Excel Online': 'excel',
  'Microsoft Teams': 'teams',
  'Office Scripts': 'office-scripts',
  'Word automation': 'word',
  'Microsoft Forms': 'forms',
  JavaScript: 'javascript',
  TypeScript: 'typescript',
  React: 'react',
  Firebase: 'firebase',
  SQL: 'sql',
  Python: 'python',
  'Claude Code': 'claude-code',
  Antigravity: 'antigravity',
});

function logoPathFor(label) {
  const slug = LOGO_SLUG_BY_LABEL[label];
  return slug ? `/assets/img/logos/${slug}.webp` : null;
}

/**
 * Build a decorative product mark <img> for a recognised tool label.
 *
 * @param {string} label
 * @param {object} [options]
 * @param {number} [options.size] Intrinsic and rendered square size in px.
 * @param {boolean} [options.eager] Load eagerly for above-the-fold marks.
 * @param {string} [options.className]
 * @returns {HTMLElement|null}
 */
export function createToolMark(label, { size = 20, eager = false, className = 'chip__logo' } = {}) {
  const logo = logoPathFor(label);
  if (!logo) return null;

  return el('img', {
    class: className,
    attrs: {
      src: logo,
      alt: '',
      'aria-hidden': 'true',
      loading: eager ? 'eager' : 'lazy',
      decoding: 'async',
      width: size,
      height: size,
    },
  });
}

/**
 * @param {object} props
 * @param {string} props.label
 * @param {'sm'|'md'} [props.size] md carries a 22px mark for Home marquee.
 * @param {boolean} [props.mark] False renders plain text with no product mark.
 * @param {boolean} [props.eager] Load product mark eagerly.
 * @returns {HTMLElement}
 */
export function createChip({ label, size = 'sm', mark = true, eager = false }) {
  const markSize = size === 'md' ? 22 : 20;
  const logoImage = mark
    ? createToolMark(label, { size: markSize, eager: eager || size === 'md' })
    : null;
  const classes = ['chip'];
  if (logoImage) classes.push('chip--logo', `chip--${size}`);

  return el('span', { class: classes.join(' ') }, [
    logoImage,
    el('span', { class: 'chip__label', text: label }),
  ]);
}
