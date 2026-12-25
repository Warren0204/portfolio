/* Contact section: Contact heading, synced Available · GMT+8 card, elevated
   translucent-ring card with gliding mode tabs switching between Web3Forms
   contactForm.js and the two-step Cal.com booking panel, plus direct routes. */

import { el } from '../core/dom.js';
import { crossfadePanel } from '../core/motion.js';
import { createIcon } from '../components/icon.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createSectionHead } from '../components/sectionHead.js';
import { createTabs } from '../components/tabs.js';
import { refreshTriggers, revealOnScroll } from '../core/animate.js';
import { profile } from '../data/profile.js';
import { createContactBooking } from './contactBooking.js';
import { createContactForm } from './contactForm.js';

const { contact, availability, contactBooking } = profile;
const CARD_PANEL_ID = 'contact-card-panel';

function createAvailability() {
  return el('div', { class: 'availability' }, [
    el('p', { class: 'availability__status', text: availability.short }),
    el('p', { class: 'availability__detail', text: availability.response }),
  ]);
}

function createRoute(route) {
  const body = [
    el('span', { class: 'route__icon' }, createIcon(route.icon)),
    el('span', { class: 'route__text' }, [
      el('span', { class: 'route__label', text: route.label }),
      el('span', { class: 'route__value' }, [
        route.value,
        route.external ? createIcon('external', 14, { inline: true }) : null,
      ]),
      route.note ? el('span', { class: 'route__note', text: route.note }) : null,
    ]),
  ];

  if (!route.href) return el('div', { class: 'route route--static' }, body);

  return el(
    'a',
    {
      class: 'route',
      attrs: {
        href: route.href,
        target: route.external ? '_blank' : null,
        rel: route.external ? 'noopener noreferrer' : null,
      },
    },
    body
  );
}

function createRoutes() {
  return el('div', { class: 'contact__routes' }, [
    createSectionEyebrow({ text: contact.routesEyebrow, tone: 'accent' }),
    el('div', { class: 'contact__route-list' }, contact.routes.map(createRoute)),
  ]);
}

/**
 * @returns {{ element: HTMLElement, armReveal: () => void, destroy: () => void }}
 */
export function createContactSection() {
  const head = createSectionHead({
    eyebrow: contact.eyebrow,
    heading: contact.heading,
    lead: contact.body,
    headingId: 'contact-heading',
  });

  const availabilityCard = createAvailability();
  const form = createContactForm();
  const booking = createContactBooking({ onLayoutChange: refreshTriggers });
  booking.element.hidden = true;

  const cardPanel = el(
    'div',
    {
      class: 'contact__panel',
      attrs: {
        id: CARD_PANEL_ID,
        role: 'tabpanel',
        'aria-labelledby': `tab-${CARD_PANEL_ID}-message`,
      },
    },
    [form.element, booking.element]
  );

  function showMode(id) {
    const isBook = id === 'book';
    form.element.hidden = isBook;
    booking.element.hidden = !isBook;
    cardPanel.setAttribute('aria-labelledby', `tab-${CARD_PANEL_ID}-${id}`);
    crossfadePanel(isBook ? booking.element : form.element);
    refreshTriggers();
  }

  const modeTabs = createTabs({
    items: [
      { id: 'message', label: contactBooking.tabs.message },
      { id: 'book', label: contactBooking.tabs.book },
    ],
    selectedId: 'message',
    onSelect: showMode,
    label: contactBooking.tabsAria,
    panelId: CARD_PANEL_ID,
    variant: 'equal',
  });

  const formCard = el('div', { class: 'contact__form-card' }, [
    el('div', { class: 'contact__mode-tabs' }, modeTabs.element),
    cardPanel,
  ]);
  const routes = createRoutes();

  /* Natural DOM order matches mobile reading flow (head -> availability ->
     form -> routes). Desktop >= 900px places head, availability, and routes
     on the left and the elevated form card on the right. */
  const grid = el('div', { class: 'contact__grid' }, [head, availabilityCard, formCard, routes]);
  const element = el('div', { class: 'well contact' }, grid);

  let reveals = [];

  return {
    element,

    armReveal() {
      reveals = [
        revealOnScroll([...Array.from(head.children), availabilityCard], { trigger: head }),
        revealOnScroll(formCard, { y: 26 }),
        revealOnScroll(routes, { y: 26 }),
      ];
    },

    destroy() {
      modeTabs.destroy();
      form.destroy();
      booking.destroy();
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
