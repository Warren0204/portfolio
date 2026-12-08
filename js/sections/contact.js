/* Contact section: 04 / CONTACT heading, synced Available · GMT+8 card,
   elevated hairline-bordered form card wrapping untouched contactForm.js,
   and 1-tap direct routes. */

import { el } from '../core/dom.js';
import { createIcon } from '../components/icon.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createSectionHead } from '../components/sectionHead.js';
import { revealOnScroll } from '../core/animate.js';
import { profile } from '../data/profile.js';
import { createContactForm } from './contactForm.js';

const { contact, availability } = profile;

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
    index: contact.index,
    eyebrow: contact.eyebrow,
    heading: contact.heading,
    lead: contact.body,
    headingId: 'contact-heading',
  });

  const availabilityCard = createAvailability();
  const form = createContactForm();
  const formCard = el('div', { class: 'contact__form-card' }, form.element);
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
      form.destroy();
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
