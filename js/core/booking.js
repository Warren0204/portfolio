/* Cal.com inline booking embed, loaded on demand and wrapped so nothing else
   touches the global. Mirrors js/core/captcha.js with zero js/data/ imports. */

import { el } from './dom.js';
import { THEMES } from './constants.js';

const EMBED_ORIGIN = 'https://app.cal.com';
const EMBED_SRC = `${EMBED_ORIGIN}/embed/embed.js`;
const NAMESPACE = 'portfolioBooking';
const LOAD_TIMEOUT_MS = 10000;

/* Verified AAA dark and light surface, accent, and ink tokens for Cal.com. */
const CSS_VARS_PER_THEME = Object.freeze({
  dark: Object.freeze({
    'cal-bg': '#10141c',
    'cal-bg-muted': '#10141c',
    'cal-bg-emphasis': '#181e2a',
    'cal-brand': '#8ec8f6',
    'cal-brand-emphasis': '#b8ddfa',
    'cal-brand-text': '#07111a',
    'cal-text': '#edf2f7',
    'cal-text-emphasis': '#edf2f7',
  }),
  light: Object.freeze({
    'cal-bg': '#ffffff',
    'cal-bg-muted': '#ffffff',
    'cal-bg-emphasis': '#eaeff6',
    'cal-brand': '#14499e',
    'cal-brand-emphasis': '#0d367a',
    'cal-brand-text': '#ffffff',
    'cal-text': '#0f172a',
    'cal-text-emphasis': '#0f172a',
  }),
});

const state = { pending: null, queue: Promise.resolve(), gen: 0, onReady: null };

const resolveTheme = (theme) => (theme === THEMES.light ? THEMES.light : THEMES.dark);
const enqueue = (task) => (state.queue = state.queue.catch(() => {}).then(task));
const uiConfig = (theme) => ({
  theme,
  layout: 'month_view',
  hideEventTypeDetails: true,
  showTimezoneWhenEventDetailsHidden: true,
  cssVarsPerTheme: CSS_VARS_PER_THEME,
});

function loadCalApi() {
  if (window.Cal?.__portfolioReady) return Promise.resolve(window.Cal);
  if (state.pending) return state.pending;

  const createdStub = typeof window.Cal !== 'function';
  if (createdStub) {
    const nsApi = (...args) => nsApi.q.push(args);
    nsApi.q = [['init', NAMESPACE, { origin: EMBED_ORIGIN }]];
    const stub = (...args) => stub.q.push(args);
    Object.assign(stub, {
      ns: { [NAMESPACE]: nsApi },
      q: [['initNamespace', NAMESPACE]],
      loaded: true,
    });
    window.Cal = stub;
  }

  state.pending = new Promise((resolve, reject) => {
    let settled = false;
    let script = null;
    const fail = (message) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      script?.remove();
      if (createdStub && !window.Cal?.__portfolioReady) delete window.Cal;
      state.pending = null;
      reject(new Error(message));
    };

    const timer = window.setTimeout(() => fail('Cal.com embed script timed out'), LOAD_TIMEOUT_MS);
    script = el('script', {
      attrs: { src: EMBED_SRC, async: '' },
      on: {
        load: () => {
          if (settled) return;
          window.clearTimeout(timer);
          if (typeof window.Cal !== 'function') return fail('Cal.com embed API unavailable');
          settled = true;
          window.Cal.__portfolioReady = true;
          resolve(window.Cal);
        },
        error: () => fail('Cal.com embed script could not be loaded'),
      },
    });
    document.head.appendChild(script);
  });

  return state.pending;
}

function getApi() {
  return window.Cal?.ns?.[NAMESPACE] || window.Cal || null;
}

function detachActive(container) {
  const api = getApi();
  if (api && state.onReady) {
    try {
      api('off', { action: 'linkReady', callback: state.onReady });
    } catch {
      /* Ignore teardown failures on an already-removed namespace. */
    }
  }
  state.onReady = null;
  container?.replaceChildren();
}

export function mountBooking(container, { calLink, duration, theme, onReady } = {}) {
  const token = ++state.gen;
  const mode = resolveTheme(theme);

  return enqueue(async () => {
    if (token !== state.gen) return false;
    await loadCalApi();
    if (token !== state.gen || !container.isConnected) return false;

    detachActive(container);
    const api = getApi();
    if (!api) return false;

    state.onReady = () => token === state.gen && onReady?.();
    api('on', { action: 'linkReady', callback: state.onReady });
    api('ui', uiConfig(mode));
    api('inline', {
      elementOrSelector: container,
      calLink,
      config: { layout: 'month_view', duration: String(duration), theme: mode },
    });
    return true;
  });
}

export function unmountBooking(container) {
  state.gen += 1;
  detachActive(container);
  return enqueue(() => detachActive(container));
}
