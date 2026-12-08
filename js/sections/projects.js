/* Projects section: numbered head, TranspiraFund flagship spotlight, and a
   2-column Bento grid for the compact analytical projects. */

import { el } from '../core/dom.js';
import { createSectionHead } from '../components/sectionHead.js';
import { revealOnScroll } from '../core/animate.js';
import { projects, projectsCopy } from '../data/projects.js';
import { createProjectCard } from './projectsCard.js';
import { createCaseStudy } from './projectsCaseStudy.js';

/**
 * @returns {{ element: HTMLElement, armReveal: () => void, destroy: () => void }}
 */
export function createProjectsSection() {
  const head = createSectionHead({
    index: projectsCopy.index,
    eyebrow: projectsCopy.eyebrow,
    heading: projectsCopy.heading,
    lead: projectsCopy.lead,
    headingId: 'projects-heading',
  });

  const spotlights = projects
    .filter((project) => project.kind !== 'compact')
    .map((project) => createCaseStudy(project));

  const compactCards = projects
    .filter((project) => project.kind === 'compact')
    .map((project) => createProjectCard(project));

  const allStudies = [...spotlights, ...compactCards];

  const list = el('div', { class: 'projects__list' }, [
    ...spotlights.map((study) => study.element),
    compactCards.length
      ? el(
          'div',
          { class: 'projects__bento' },
          compactCards.map((study) => study.element)
        )
      : null,
  ]);

  const element = el('div', { class: 'well projects' }, [head, list]);
  let reveals = [];

  return {
    element,

    armReveal() {
      reveals = [
        revealOnScroll(Array.from(head.children), { trigger: head }),
        ...allStudies.flatMap((study) =>
          study.blocks.map((block) => revealOnScroll(block, { y: 26, stagger: 0 }))
        ),
      ];
    },

    destroy() {
      allStudies.forEach((study) => study.destroy());
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
