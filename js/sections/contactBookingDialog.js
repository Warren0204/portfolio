/* Responsive native <dialog class="modal-sheet modal-sheet--booking"> for the
   Cal.com scheduler. Mounts Cal.com strictly after showModal() commits layout
   and observes theme changes only while open. */

import { el } from '../core/dom.js';
import { mountBooking, unmountBooking } from '../core/booking.js';
import { THEMES } from '../core/constants.js';
import { createIcon } from '../components/icon.js';
import { createDialogModal } from '../components/modal.js';
import { profile } from '../data/profile.js';

const copy = profile.contactBooking;
const READY_TIMEOUT_MS = 12000;
const THEME_OBS = Object.freeze({ attributes: true, attributeFilter: ['data-theme'] });
const activeTheme = () =>
  document.documentElement.dataset.theme === THEMES.light ? THEMES.light : THEMES.dark;
const directUrl = (mins) => `${copy.directBaseUrl}${copy.calLink}?duration=${mins}`;
const txt = (cls, text, attrs) => el('p', { class: cls, text, attrs });

export function createContactBookingDialog({ durationControl } = {}) {
  const s = { mins: copy.defaultDuration, open: false, dead: false, err: false, theme: null };
  let seq = 0;
  let raf = 0;
  let timer = 0;

  const loading = txt('booking-dialog__loading', copy.loadingLabel, {
    role: 'status',
    'aria-live': 'polite',
    hidden: '',
  });
  const embedSlot = el('div', { class: 'booking-dialog__embed' });
  const fallbackLink = el(
    'a',
    {
      class: 'button button--outline',
      attrs: { href: directUrl(s.mins), target: '_blank', rel: 'noopener noreferrer' },
    },
    [copy.openDirectLabel, createIcon('external', 14, { inline: true })]
  );
  const fbAttrs = { role: 'status', hidden: '' };
  const fallback = el('div', { class: 'booking-dialog__fallback', attrs: fbAttrs }, [
    txt('booking-dialog__fallback-title', copy.fallbackTitle),
    txt('booking-dialog__fallback-body', copy.fallbackBody),
    fallbackLink,
  ]);
  const viewport = el('div', { class: 'booking-dialog', attrs: { 'aria-busy': 'false' } }, [
    loading,
    embedSlot,
    fallback,
  ]);

  const stopTimer = () => (window.clearTimeout(timer), (timer = 0));
  const clearPending = () => (window.cancelAnimationFrame(raf), (raf = 0), stopTimer());
  const setView = (busy, failed) => {
    s.err = failed;
    viewport.setAttribute('aria-busy', String(busy));
    loading.hidden = !busy;
    embedSlot.hidden = failed;
    fallback.hidden = !failed;
  };
  const syncTheme = () => {
    if (!s.dead && s.open && !s.err && activeTheme() !== s.theme) renderEmbed();
  };

  async function renderEmbed() {
    if (s.dead || !s.open) return;
    const current = ++seq;
    const theme = activeTheme();
    const isStale = () => s.dead || !s.open || current !== seq;
    stopTimer();
    setView(true, false);

    timer = window.setTimeout(() => {
      if (isStale()) return;
      timer = 0;
      unmountBooking(embedSlot);
      setView(false, true);
    }, READY_TIMEOUT_MS);

    const onReady = () => !isStale() && (stopTimer(), setView(false, false));

    try {
      const opts = { calLink: copy.calLink, duration: s.mins, theme, onReady };
      const mounted = await mountBooking(embedSlot, opts);
      if (isStale() || !mounted) return;
      s.theme = theme;
      if (activeTheme() !== s.theme) syncTheme();
    } catch {
      if (!isStale()) (stopTimer(), setView(false, true));
    }
  }

  const obs = new MutationObserver(syncTheme);
  function handleClose() {
    s.open = false;
    seq += 1;
    s.theme = null;
    clearPending();
    obs.disconnect();
    unmountBooking(embedSlot);
    setView(false, false);
  }

  const sheet = createDialogModal({
    id: 'contact-booking-dialog',
    title: copy.dialogTitle,
    subtitle: copy.dialogHint,
    headerControl: durationControl,
    closeAria: copy.dialogCloseAria,
    variant: 'booking',
    body: viewport,
    onClose: handleClose,
  });

  return {
    open(trigger, mins) {
      if (s.dead) return;
      s.mins = mins;
      fallbackLink.href = directUrl(mins);
      s.open = true;
      sheet.open(trigger);
      sheet.body.scrollTop = 0;
      obs.observe(document.documentElement, THEME_OBS);
      clearPending();
      raf = window.requestAnimationFrame(() => ((raf = 0), renderEmbed()));
    },
    setDuration(mins) {
      if (mins === s.mins) return;
      s.mins = mins;
      fallbackLink.href = directUrl(mins);
      if (!s.open || s.dead) return;
      sheet.body.scrollTop = 0;
      if (!raf) renderEmbed();
    },
    destroy() {
      s.dead = true;
      handleClose();
      sheet.destroy();
    },
  };
}
