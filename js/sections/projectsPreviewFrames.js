/* Hardware preview frame builders (browser window and handheld phone chassis)
   and frame dispatcher for the TranspiraFund Live Surface Preview Stage. */

import { el } from '../core/dom.js';
import { createToolMark } from '../components/chip.js';
import {
  createPipelineFrame,
  createPreviewMedia,
  createStackFrame,
} from './projectsPreviewArch.js';

const span = (cls, text) => el('span', { class: cls, text });

function createBrowserFrame(surface) {
  const { preview, previewImage } = surface;
  const dots = [0, 1, 2].map(() => el('span', { class: 'project-frame__dot' }));
  const bar = el('div', { class: 'project-frame__bar' }, [
    el('span', { class: 'project-frame__dots', attrs: { 'aria-hidden': 'true' } }, dots),
    span('project-frame__route', preview.route),
    span('project-frame__stack-tag', surface.stackLabel),
  ]);

  const navNodes = preview.navItems.map((item, idx) =>
    span(
      idx === 0
        ? 'project-frame__nav-item project-frame__nav-item--active'
        : 'project-frame__nav-item',
      item
    )
  );
  const rowNodes = preview.rows.map((row) =>
    el('li', { class: 'project-frame__row' }, [
      span('project-frame__row-title', row.title),
      span(`project-frame__pill project-frame__pill--${row.tone}`, row.tag),
    ])
  );

  const body = previewImage
    ? createPreviewMedia(previewImage, 'browser')
    : el('div', { class: 'project-frame__workspace' }, [
        el('div', { class: 'project-frame__sidebar', attrs: { 'aria-hidden': 'true' } }, navNodes),
        el('div', { class: 'project-frame__pane' }, [
          el('p', { class: 'project-frame__caption', text: surface.caption }),
          el('ul', { class: 'project-frame__rows' }, rowNodes),
        ]),
      ]);

  return el('div', { class: 'project-frame project-frame--browser' }, [bar, body]);
}

function createPhoneFrame(surface) {
  const { preview, previewImage } = surface;
  const mark = createToolMark(surface.logoLabel, { size: 18, className: 'project-frame__mark' });
  const cards = preview.cards.map((card) =>
    el('li', { class: 'project-frame__phone-card' }, [
      span('project-frame__phone-label', card.label),
      span(`project-frame__phone-value project-frame__phone-value--${card.tone}`, card.value),
    ])
  );

  const screen = previewImage
    ? createPreviewMedia(previewImage, 'phone')
    : el('div', { class: 'project-frame__phone-body' }, [
        el('div', { class: 'project-frame__phone-head' }, [
          span('project-frame__phone-title', preview.screenLabel),
          span('project-frame__phone-badge', preview.statusLabel),
        ]),
        el('ul', { class: 'project-frame__phone-cards' }, cards),
      ]);

  const device = el('div', { class: 'project-frame__device' }, [
    el('span', { class: 'project-frame__notch', attrs: { 'aria-hidden': 'true' } }),
    screen,
  ]);
  const identity = el('div', { class: 'project-frame__identity' }, [
    mark,
    span('project-frame__name', surface.label),
  ]);
  const highlights = surface.items?.length
    ? el(
        'ul',
        { class: 'project-frame__mobile-list' },
        surface.items.map((item) => el('li', { class: 'project-frame__mobile-item', text: item }))
      )
    : null;
  const meta = el('div', { class: 'project-frame__mobile-meta' }, [
    el('div', { class: 'project-frame__mobile-head' }, [
      identity,
      span('project-frame__stack-tag', surface.stackLabel),
    ]),
    el('p', { class: 'project-frame__caption', text: surface.caption }),
    highlights,
  ]);

  return el('div', { class: 'project-frame project-frame--mobile' }, [device, meta]);
}

/**
 * @param {object} surface
 * @returns {HTMLElement}
 */
export function createSurfaceFrame(surface) {
  const kind = surface.preview?.kind;
  if (kind === 'browser') return createBrowserFrame(surface);
  if (kind === 'phone') return createPhoneFrame(surface);
  if (kind === 'pipeline') return createPipelineFrame(surface);
  return createStackFrame(surface);
}
