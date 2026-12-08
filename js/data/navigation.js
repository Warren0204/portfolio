/* Section order, labels, icons, routes, and document metadata. */

export const chapters = Object.freeze([
  Object.freeze({
    id: 'home',
    label: 'Home',
    menuLabel: 'Home',
    icon: 'house',
    route: '#/',
    title: 'Warren Villagonzalo Gallardo · Business Systems, Automation & Data Solutions',
    description:
      'AI-native builder in Cebu City shipping business automation, structured reporting, and practical software built to last in live operations.',
  }),
  Object.freeze({
    id: 'projects',
    label: 'Projects',
    menuLabel: 'Projects',
    icon: 'folder',
    route: '#/projects',
    title: 'Projects · Warren Villagonzalo Gallardo',
    description:
      'Case studies from problem to deployment, including TranspiraFund, MSP Service Desk Analytics, and PostgreSQL analysis work.',
  }),
  Object.freeze({
    id: 'experience',
    label: 'Experience',
    menuLabel: 'Experience',
    icon: 'briefcase',
    route: '#/experience',
    title: 'Experience · Warren Villagonzalo Gallardo',
    description:
      'The Benchmark365 internship: nine cloud flows, a canvas app, and a four-page Power BI report shipped into production and handed to service-account ownership.',
  }),
  Object.freeze({
    id: 'credentials',
    label: 'Credentials',
    menuLabel: 'Credentials',
    icon: 'award',
    route: '#/credentials',
    title: 'Credentials · Warren Villagonzalo Gallardo',
    description:
      'BSIT from the University of Cebu, Associate Data Engineer, SQL Associate, and Google AI Professional certifications, four development tracks, and core capabilities.',
  }),
  Object.freeze({
    id: 'contact',
    label: 'Contact',
    menuLabel: 'Contact',
    icon: 'email',
    route: '#/contact',
    title: 'Contact · Warren Villagonzalo Gallardo',
    description:
      'Available in GMT+8 for roles across Microsoft Power Platform and automation development, data analytics and engineering, and IT project coordination.',
  }),
]);

export const navigationCopy = Object.freeze({
  sectionsLabel: 'Sections',
});

/** @returns {number} chapter index for a hash, or 0 when it matches nothing. */
export function indexForRoute(hash) {
  const normalized = hash === '' || hash === '#' ? '#/' : hash;
  const index = chapters.findIndex((chapter) => chapter.route === normalized);
  return index === -1 ? 0 : index;
}
