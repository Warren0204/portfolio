/* Credentials tracks: 4-column interactive connector tree on desktop (>= 920px)
   and scroll-anchored inline accordion below 920px. */

import { el, on, replaceChildren } from '../core/dom.js';
import { BREAKPOINTS } from '../core/constants.js';
import { pluralise } from '../core/format.js';
import { refreshTriggers } from '../core/animate.js';
import { createCard } from '../components/card.js';
import { createIcon } from '../components/icon.js';
import { createSectionEyebrow } from '../components/sectionEyebrow.js';
import { credentialsCopy } from '../data/credentials.js';
import { createTrackDetail } from './credentialsTrackDetail.js';

const CARD_GAP_PX = 16;

function cardCentre(index, count) {
  const totalGap = (count - 1) * CARD_GAP_PX;
  const fraction = (index + 0.5) / count;
  return `calc((100% - ${totalGap}px) * ${fraction} + ${CARD_GAP_PX * index}px)`;
}

function createTrackItem(track, index, isSelected, isFlat, onSelect) {
  const certCount = track.certs.length;
  const countLabel = certCount
    ? `${certCount} ${pluralise(certCount, credentialsCopy.certCountSuffix, credentialsCopy.certCountSuffixPlural)}`
    : credentialsCopy.noCertLabel;
  const panelId = `track-inline-${track.id}`;

  const card = createCard({
    modifier: 'track',
    onClick: () => onSelect(index),
    children: [
      el('span', { class: 'track__top' }, [
        el('span', { class: 'track__kicker', text: track.kicker }),
        el('span', { class: 'track__chevron' }, createIcon('chevron', 16)),
      ]),
      el('span', { class: 'track__name', text: track.name }),
      el('span', { class: 'track__count', text: countLabel }),
    ],
  });

  if (isFlat) {
    card.setAttribute('aria-expanded', String(isSelected));
    card.setAttribute('aria-controls', panelId);
  } else {
    card.setAttribute('aria-pressed', String(isSelected));
  }
  card.classList.toggle('card--track-selected', isSelected);
  card.style.setProperty('animation-delay', `${index * 70}ms`);

  const isSelectedFlat = isFlat && isSelected;
  const inlinePanel = el(
    'div',
    { class: 'track-tree__inline', attrs: { id: panelId, hidden: isSelectedFlat ? null : '' } },
    isSelectedFlat ? createTrackDetail(track) : null
  );

  return { item: el('div', { class: 'track-tree__item' }, [card, inlinePanel]), card };
}

export function createTrackTree({ tracks }) {
  let selectedIndex = 0;
  const count = tracks.length;
  const query = window.matchMedia(`(min-width: ${BREAKPOINTS.trackTree}px)`);
  let isFlat = !query.matches;
  let cards = [];

  const apex = el('div', { class: 'track-tree__apex' }, [
    createSectionEyebrow({ text: credentialsCopy.apexEyebrow, tone: 'accent' }),
    el('p', { class: 'track-tree__statement', text: credentialsCopy.apexStatement }),
  ]);

  const spineLit = el('span', { class: 'track-tree__spine-lit' });
  const stubLit = el('span', { class: 'track-tree__stub-lit' });
  const dropLit = el('span', { class: 'track-tree__drop-lit' });
  const dropCap = el('span', { class: 'track-tree__drop-cap' });

  const spine = el('div', { class: 'track-tree__spine', attrs: { 'aria-hidden': 'true' } }, [
    el('span', { class: 'track-tree__spine-base' }),
    spineLit,
    ...tracks.map((_, idx) =>
      el('span', { class: 'track-tree__stub', style: { left: cardCentre(idx, count) } })
    ),
    stubLit,
  ]);

  const fallbackEyebrow = createSectionEyebrow({ text: credentialsCopy.tracksFallbackEyebrow });
  fallbackEyebrow.classList.add('track-tree__fallback');
  const grid = el('div', { class: 'track-tree__grid' });
  const detail = el('div', { class: 'track-tree__detail' });

  function paintBranch() {
    if (selectedIndex < 0) return;
    const centre = cardCentre(selectedIndex, count);
    const isLeftHalf = selectedIndex < count / 2;
    spineLit.style.setProperty('left', isLeftHalf ? centre : '50%');
    spineLit.style.setProperty('right', isLeftHalf ? '50%' : `calc(100% - (${centre}))`);
    for (const node of [stubLit, dropLit, dropCap]) node.style.setProperty('left', centre);
  }

  function render() {
    const built = tracks.map((t, i) => createTrackItem(t, i, i === selectedIndex, isFlat, select));
    cards = built.map((entry) => entry.card);
    replaceChildren(
      grid,
      built.map((entry) => entry.item)
    );
    const active = !isFlat && selectedIndex >= 0 ? createTrackDetail(tracks[selectedIndex]) : null;
    replaceChildren(detail, active);
    paintBranch();
  }

  function select(index) {
    if (!isFlat && index === selectedIndex) return;
    const prevTop = isFlat && cards[index] ? cards[index].getBoundingClientRect().top : null;
    selectedIndex = isFlat && index === selectedIndex ? -1 : index;
    render();
    if (isFlat && prevTop !== null && cards[index]) {
      const delta = cards[index].getBoundingClientRect().top - prevTop;
      if (Math.abs(delta) > 1) window.scrollBy(0, delta);
    }
    if (cards[index]) cards[index].focus({ preventScroll: true });
    refreshTriggers();
  }

  const element = el('div', { class: 'track-tree' }, [
    apex,
    el('div', { class: 'track-tree__stem', attrs: { 'aria-hidden': 'true' } }),
    spine,
    fallbackEyebrow,
    grid,
    el('div', { class: 'track-tree__drop', attrs: { 'aria-hidden': 'true' } }, [dropLit, dropCap]),
    detail,
  ]);

  function applyLayout(fits) {
    isFlat = !fits;
    if (!isFlat && selectedIndex < 0) selectedIndex = 0;
    element.classList.toggle('track-tree--flat', isFlat);
    render();
    refreshTriggers();
  }

  applyLayout(query.matches);
  const stopWatching = on(query, 'change', (event) => applyLayout(event.matches));

  return { element, destroy: stopWatching };
}
