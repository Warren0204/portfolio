/* Architectural preview frame builders (Claude API verification pipeline and
   layered shared foundation stack) for the TranspiraFund surface stage. */

import { el } from '../core/dom.js';
import { createToolMark } from '../components/chip.js';

const span = (cls, text) => el('span', { class: cls, text });

/**
 * Shared screenshot viewport mounted cleanly inside any surface frame chassis.
 *
 * @param {object} img
 * @param {'browser'|'phone'|'stage'} modifier
 * @returns {HTMLElement}
 */
export function createPreviewMedia(img, modifier) {
  return el(
    'div',
    { class: `project-frame__media project-frame__media--${modifier}` },
    el('img', {
      class: 'project-frame__img',
      attrs: {
        src: img.src,
        srcset: img.srcset || null,
        sizes: img.sizes || null,
        alt: img.alt,
        width: img.width,
        height: img.height,
        loading: 'lazy',
        decoding: 'async',
      },
    })
  );
}

function createCardHeader(surface) {
  const mark = createToolMark(surface.logoLabel, { size: 18, className: 'project-frame__mark' });
  const identity = el('div', { class: 'project-frame__identity' }, [
    mark,
    span('project-frame__name', surface.label),
  ]);
  return el('div', { class: 'project-frame__head' }, [
    identity,
    span('project-frame__stack-tag', surface.stackLabel),
  ]);
}

export function createPipelineFrame(surface) {
  const { preview, previewImage } = surface;
  const body = previewImage
    ? createPreviewMedia(previewImage, 'stage')
    : [
        el('p', { class: 'project-frame__caption', text: surface.caption }),
        el(
          'ol',
          { class: 'project-frame__pipeline' },
          preview.stages.map((stage) =>
            el('li', { class: 'project-frame__stage' }, [
              span('project-frame__stage-step', stage.step),
              span('project-frame__stage-title', stage.title),
              span('project-frame__stage-detail', stage.detail),
            ])
          )
        ),
        el('div', { class: 'project-frame__pipeline-foot' }, [
          el('span', { text: preview.footerLeft }),
          span('project-frame__pipeline-note', preview.footerRight),
        ]),
      ];

  return el('div', { class: 'project-frame project-frame--pipeline' }, [
    createCardHeader(surface),
    body,
  ]);
}

export function createStackFrame(surface) {
  const { preview, previewImage } = surface;
  const body = previewImage
    ? createPreviewMedia(previewImage, 'stage')
    : el('div', { class: 'project-frame__stack-diagram' }, [
        el(
          'div',
          { class: 'project-frame__consumers' },
          preview.consumers.map((name) => span('project-frame__consumer', name))
        ),
        el('div', { class: 'project-frame__bus', attrs: { 'aria-hidden': 'true' } }),
        el(
          'ul',
          { class: 'project-frame__layers' },
          preview.layers.map((layer) =>
            el('li', { class: 'project-frame__layer' }, [
              span('project-frame__layer-title', layer.title),
              span('project-frame__layer-detail', layer.detail),
            ])
          )
        ),
      ]);

  return el('div', { class: 'project-frame project-frame--stack' }, [
    createCardHeader(surface),
    body,
  ]);
}
