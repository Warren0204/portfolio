/* Credentials section: numbered head and 3-tab equal segmented bar
   (Overview [Certifications + Education], Tracks, Skills). */

import { el, replaceChildren } from '../core/dom.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { createSectionHead } from '../components/sectionHead.js';
import { createTabs } from '../components/tabs.js';
import { refreshTriggers, revealOnScroll } from '../core/animate.js';
import { certifications, credentialsCopy, tracks } from '../data/credentials.js';
import { createCertificationsView } from './credentialsCertificates.js';
import { createEducationView } from './credentialsEducation.js';
import { createSkillsView } from './credentialsSkills.js';
import { createTrackTree } from './credentialsTree.js';

const PANEL_ID = 'credentials-panel';

function createOverviewView() {
  const certsBlock = el('div', { class: 'credentials__block' }, [
    el('div', { class: 'credentials__block-head' }, [
      el('div', { class: 'credentials__block-title' }, [
        createSectionEyebrow({ text: credentialsCopy.overviewCertsEyebrow, tone: 'accent' }),
        el('h3', { class: 'credentials__subheading', text: credentialsCopy.overviewCertsHeading }),
      ]),
      el('span', {
        class: 'credentials__count',
        text: `${certifications.length} ${credentialsCopy.overviewCertsCountSuffix}`,
      }),
    ]),
    createCertificationsView(),
  ]);

  const eduBlock = el('div', { class: 'credentials__block credentials__block--divided' }, [
    el('div', { class: 'credentials__block-head' }, [
      el('div', { class: 'credentials__block-title' }, [
        createSectionEyebrow({ text: credentialsCopy.overviewEduEyebrow, tone: 'accent' }),
        el('h3', { class: 'credentials__subheading', text: credentialsCopy.overviewEduHeading }),
      ]),
    ]),
    createEducationView(),
  ]);

  return el('div', { class: 'credentials__overview' }, [certsBlock, eduBlock]);
}

/**
 * @returns {{ element: HTMLElement, armReveal: () => void, destroy: () => void }}
 */
export function createCredentialsSection() {
  const panel = el('div', {
    class: 'credentials__view',
    attrs: { id: PANEL_ID, role: 'tabpanel', tabindex: '0' },
  });

  const tree = createTrackTree({ tracks });

  const views = {
    overview: createOverviewView,
    tracks: () => tree.element,
    skills: createSkillsView,
  };

  function show(id) {
    replaceChildren(panel, views[id]());
    panel.setAttribute('aria-labelledby', `tab-${PANEL_ID}-${id}`);
    refreshTriggers();
  }

  const tabs = createTabs({
    items: [
      { id: 'overview', label: credentialsCopy.tabs.overview },
      { id: 'tracks', label: credentialsCopy.tabs.tracks },
      { id: 'skills', label: credentialsCopy.tabs.skills },
    ],
    selectedId: 'overview',
    onSelect: show,
    label: credentialsCopy.tabsLabel,
    panelId: PANEL_ID,
    variant: 'equal',
  });

  show('overview');

  const head = createSectionHead({
    index: credentialsCopy.index,
    eyebrow: credentialsCopy.eyebrow,
    heading: credentialsCopy.heading,
    lead: credentialsCopy.lead,
    headingId: 'credentials-heading',
  });

  const tabsHolder = el('div', { class: 'credentials__tabs' }, tabs.element);
  const element = el('div', { class: 'well credentials' }, [head, tabsHolder, panel]);
  let reveals = [];

  return {
    element,

    armReveal() {
      reveals = [
        revealOnScroll(Array.from(head.children), { trigger: head }),
        revealOnScroll([tabsHolder, panel], { trigger: tabsHolder, y: 24, stagger: 0.08 }),
      ];
    },

    destroy() {
      tabs.destroy();
      tree.destroy();
      reveals.forEach((reveal) => reveal.destroy());
    },
  };
}
