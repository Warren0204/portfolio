/* Unified 4-card Capability Grid rendered in a 2x2 desktop / 1-column mobile
   layout via createCard and uniform plain-text chips (mark: false). */

import { el } from '../core/dom.js';
import { createCard } from '../components/card.js';
import { createChip } from '../components/chip.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { capabilities } from '../data/skills.js';

/** @returns {HTMLElement} */
export function createSkillsView() {
  return el(
    'div',
    { class: 'skills' },
    el(
      'div',
      { class: 'skills__grid' },
      capabilities.map((group) =>
        createCard({
          modifier: 'skill',
          children: [
            createSectionEyebrow({ text: group.title, tone: 'accent' }),
            el(
              'div',
              { class: 'chip-row' },
              group.items.map((item) => createChip({ label: item, mark: false }))
            ),
          ],
        })
      )
    )
  );
}
