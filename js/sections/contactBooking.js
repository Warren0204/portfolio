/* Calm Booking Setup Panel inside .contact__form-card: single-row duration
   radiogroup (15m to 60m), concise logistics spec block, and dynamic CTA that
   opens the responsive booking <dialog> synced two-way with header pills. */

import { el, on } from '../core/dom.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { profile } from '../data/profile.js';
import { createContactBookingDialog } from './contactBookingDialog.js';

const copy = profile.contactBooking;
const LABEL_ID = 'contact-booking-duration-label';
const KEY_STEP = Object.freeze({ ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 });

const formatCta = (mins) => `${copy.ctaPrefix}${mins}${copy.ctaSuffix}`;

function createDurationPills({ labelId, ariaLabel, compact = false, onSelect }) {
  let current = copy.defaultDuration;

  const pills = copy.durations.map((mins) =>
    el('button', {
      class: 'contact-booking__pill target',
      text: `${mins}m`,
      attrs: { type: 'button', role: 'radio' },
      dataset: { duration: mins },
      on: { click: () => onSelect(mins) },
    })
  );

  const groupClass = compact
    ? 'contact-booking__pills contact-booking__pills--compact'
    : 'contact-booking__pills';

  const groupAttrs = {
    role: 'radiogroup',
    'aria-labelledby': labelId || null,
    'aria-label': labelId ? null : ariaLabel,
  };
  const group = el('div', { class: groupClass, attrs: groupAttrs }, pills);

  function setValue(mins) {
    current = mins;
    pills.forEach((pill) => {
      const selected = Number(pill.dataset.duration) === mins;
      pill.setAttribute('aria-checked', String(selected));
      pill.tabIndex = selected ? 0 : -1;
      pill.classList.toggle('contact-booking__pill--selected', selected);
    });
  }

  const stopKeys = on(group, 'keydown', (event) => {
    const len = copy.durations.length;
    let next = -1;
    if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = len - 1;
    else if (KEY_STEP[event.key])
      next = (copy.durations.indexOf(current) + KEY_STEP[event.key] + len) % len;
    if (next < 0) return;
    event.preventDefault();
    onSelect(copy.durations[next]);
    pills[next].focus();
  });

  setValue(current);
  return { element: group, setValue, destroy: stopKeys };
}

export function createContactBooking({ onLayoutChange } = {}) {
  let selectedMins = copy.defaultDuration;

  const cardPills = createDurationPills({ labelId: LABEL_ID, onSelect: setDuration });
  const sheetPills = createDurationPills({
    ariaLabel: copy.durationLabel,
    compact: true,
    onSelect: setDuration,
  });
  const dialog = createContactBookingDialog({ durationControl: sheetPills.element });
  const longNote = el('dd', {
    class: 'contact-booking__long-note',
    text: copy.longSessionNote,
    attrs: { role: 'note', hidden: '' },
  });
  const cta = el('button', {
    class: 'button button--primary contact-booking__cta',
    text: formatCta(selectedMins),
    attrs: { type: 'button' },
    on: { click: () => dialog.open(cta, selectedMins) },
  });

  const element = el('div', { class: 'contact-booking' }, [
    el('div', { class: 'contact-booking__intro' }, [
      createSectionEyebrow({ text: copy.eyebrow, tone: 'accent' }),
      el('h3', { class: 'contact-form__heading', text: copy.heading }),
    ]),
    el('div', { class: 'contact-booking__durations' }, [
      el('span', {
        class: 'contact-booking__duration-label',
        text: copy.durationLabel,
        attrs: { id: LABEL_ID },
      }),
      cardPills.element,
    ]),
    el('dl', { class: 'contact-booking__spec' }, [
      el('div', { class: 'contact-booking__spec-item' }, [
        el('dt', { class: 'contact-booking__spec-label', text: copy.specPlatformsLabel }),
        el('dd', { class: 'contact-booking__spec-value', text: copy.platformsNote }),
        longNote,
      ]),
      el('div', { class: 'contact-booking__spec-item' }, [
        el('dt', { class: 'contact-booking__spec-label', text: copy.specSchedulingLabel }),
        el('dd', { class: 'contact-booking__spec-value', text: copy.approvalNote }),
      ]),
    ]),
    cta,
  ]);

  function setDuration(mins) {
    if (mins === selectedMins) return;
    const prevLong = selectedMins >= 45;
    const nextLong = mins >= 45;
    selectedMins = mins;
    cardPills.setValue(mins);
    sheetPills.setValue(mins);
    longNote.hidden = !nextLong;
    cta.textContent = formatCta(mins);
    dialog.setDuration(mins);
    if (prevLong !== nextLong) onLayoutChange?.();
  }

  return {
    element,
    destroy() {
      cardPills.destroy();
      sheetPills.destroy();
      dialog.destroy();
    },
  };
}
