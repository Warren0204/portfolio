---
name: ui-ux
description: >-
  Portfolio-calibrated UI/UX standard for any visible or interactive work in this repository:
  sections, cards, modals, tabs, forms, navigation, tokens, typography, and responsive layout.
  Use whenever building, editing, or reviewing UI, CSS, DOM factories, or interactive flows.
  Enforces dark-first theming, AAA 7:1 ink contrast, the 920px app-shell breakpoint, vanilla el()
  factories, 44px touch targets, additive GSAP motion, and complete contact form states.
---

# Portfolio UI/UX Standard

Friction is anything that makes a visitor squint, wait, hesitate, or retype. Every UI change in this
repository must preserve a cohesive, high-contrast static experience built with vanilla HTML, CSS
custom properties, and `el()` DOM factories.

## Repository-Specific Design Invariants

1. **Dark-first default:** The site opens in `[data-theme='dark']` by design (not by reading
   `prefers-color-scheme`). Light mode lives on `:root` as the accessible fallback and alternate
   theme. Theme preference is written to `localStorage` (`nc-theme`) only on explicit toggle click.
2. **AAA 7:1 ink contrast floor:** Every ink token in `css/base/tokens.css` clears 7:1 against its
   surface in both themes (>= 7.9:1 in dark). Never drop to 4.5:1 AA on small tracked labels, and
   never desaturate or dim text ink (apply monochrome rest filters strictly to decorative logo
   images).
3. **Strict four-hue token palette & translucent layered surfaces:** Neutral (`--surface-0/1/2`,
   `--seg-track/active`, `--text`, `--muted`, `--line-rgb`), accent (`--accent-ink`,
   `--accent-ink-hover`, `--accent-rgb`), semantic success (`--ok-ink`, `--ok-rgb`), and validation
   error (`--error-ink`, `--error-rgb`). Elevated cards, dialogs, segmented tracks, and pills use
   translucent ring shadows (`--ring-surface`, `--ring-elevated`, `--ring-hover`, `--ring-sheet`,
   `--ring-track`, `--ring-pill`, `--ring-accent`) with a dark-mode top specular inset edge
   (`inset 0 1px 0 rgba(255, 255, 255, 0.06)`), using legacy `rgba(var(--*-rgb), alpha)` syntax and
   restoring explicit system borders inside `@media (forced-colors: active)`. Limit
   `--brand-gradient` strictly to the scroll progress bar and phone circular portrait ring; never
   add ambient radial spotlight glows.
4. **Two font families and 11px type floor:** `Sora` (600, 700; upright only, no italic) for
   display headings, wordmark, and `.display-tail`; `Hanken Grotesk` (400, 500, 600) for body
   (16px) and uppercase tracked labels (`.mono` / `.eyebrow`). Metric-matched local Arial fallbacks
   sit behind both in `css/base/typography.css`. Never go below `11px` except
   `--text-eyebrow-compact: 10px` on `.identity-line` at `<= 360px`.
5. **Editorial restraint & visual proof:** Avoid formulaic `01 /` numeric section prefixes,
   redundant uppercase eyebrows repeating the `<h2>`, and decorative pill noise (reserve high-signal
   pills for status/verification controls). Establish 3-second focal dominance above the fold,
   vary visual distance across sibling project cards using strictly grounded data, and surface live
   architectural proof (such as SVG blueprints and interactive surface stages) on first view.
6. **920px app-shell breakpoint (and short landscape touch screens):** Below `920px` (or
   `(height < 470px)` on touch devices), the site shifts into an app shell: slim sticky header
   (`56px`), bottom tab bar (`64px`, `56px` landscape) in thumb reach, bottom-sheet dialogs with a
   grab handle, single-column phone hero, and stacked actions. Keep the header `position: sticky`.
7. **Physics-tuned motion & native pointer gating:** Use `--ease-out-expo: cubic-bezier(0.23, 1,
0.32, 1)`, `--dur-exit: 140ms`, `--dur-micro: 150ms`, and `--dur-ui: 220ms`. Enforce zero
   `transition: all`, zero UI micro-transitions over `300ms`, GPU-composited properties only
   (`transform`, `opacity`, `filter`), and zero layout-property (`height`/`margin`/`padding`)
   drawer animations. Gate `:hover` states natively inside `@media (hover: hover) and (pointer:
fine)` while keeping `:focus-visible` outlines unobstructed. Apply `:active { transform:
scale(0.97); }` press feedback to primary/outline buttons, pills, and interactive tiles.
8. **Vanilla `el()` factories and canonical components:** Build every DOM node with `el()` from
   `js/core/dom.js` (zero `innerHTML`). Reuse canonical components (`createCard`, `createChip`,
   `createBadge`, `createTabs`, `createDialogModal`, `createIdentityLine`, `createIcon`) with
   modifiers.

### Light-Mode Surface & Border Rules

- **Neutral gray recessed surfaces:** Keep Light-mode canvas, recessed cards, and segmented tracks
  strictly neutral architectural gray (`#f7f7f8`, `#f2f2f3`, `#f3f3f4`, `--line-rgb: 24, 24, 27`,
  zero blue cast) with neutral `--text`/`--muted` inks and a neutral `--surface-1` /
  `--ring-surface` shell on the `Available · GMT+8` badge.
- **No blue hover washes on secondary controls:** Use neutral `--surface-2` + `--ring-elevated` (or
  transparent fill inside segmented tracks) for hover and `:focus-visible` states on tabs, routes,
  stack pills, diagram actions, and pager buttons; reserve `--accent-ink` and `--ring-accent` on
  `--surface-1` strictly for active pinned selections.
- **Single-declaration layered `box-shadow`:** Always compose ring shadows and inset left rails in
  one comma-separated `box-shadow` declaration (for example,
  `var(--ring-surface), inset 3px 0 0 var(--problem-rail)` or
  `var(--ring-accent), inset 3px 0 0 var(--accent-ink)`) so later rules never overwrite the base
  ring.

## Accessibility & Responsive Floors

- **Semantic landmarks and controls:** `<header>`, `<main>`, `<section aria-labelledby>`,
  `<article>`, `<button type="button">`, real `<a href>` links. Never use a clickable `<div>`.
- **Touch targets >= 44x44px:** Use `.target` (`css/utilities/a11y.css`) or explicit `min-height: 44px`
  on every interactive control, tab, link row, and close button.
- **Hover hygiene, forced colors & safe areas:** Gate pointer hovers in `@media (hover: hover) and
(pointer: fine)`, pair `border: 0` ring surfaces with `@media (forced-colors: active)` border
  fallbacks, and keep `css/utilities/safe-area.css` strictly last in `css/main.css`.
- **Keyboard & focus:** Keep `:focus-visible` outlines visible and separate from hover shadows,
  trap focus inside dialogs via `js/core/focusTrap.js`, close overlays on `Escape` and restore
  trigger focus, and omit `aria-pressed` on buttons whose visible label toggles (`Pause`/`Play`).
- **External links:** Always include `target="_blank"`, `rel="noopener noreferrer"`, and an inline
  external glyph (`createIcon('external', 14, { inline: true })`). Underline links in running prose.
- **Nuanced reduced motion & additive reveals:** Content must be 100% readable with JS disabled.
  Never set initial `opacity: 0` in CSS for scroll reveals. Under `prefers-reduced-motion: reduce`,
  strip spatial travel, parallax, scale pops, blur filters, and auto-marquee playback while
  retaining gentle `150ms` opacity/color dissolves and honoring explicit user-triggered marquee
  Play opt-in.

## Contact Form UX (Three-Field Standard)

The contact form (`js/sections/contactForm.js`, copy in `js/data/profile.js`) posts to Web3Forms
with lazy hCaptcha verification:

- Keep fields minimal (name, email, message) in a single column with visible labels above inputs
  (never placeholder-as-label) and proper `type` / `autocomplete` attributes.
- Validate inline on blur, re-validate on input after error, keep the submit button enabled, and
  focus the first invalid field on submit with an actionable summary in `aria-live`.
- Cover all five states: **idle**, **submitting** (busy label, double-submit guard), **validation
  error** (preserves all typed values), **send/offline error** (plain explanation + retry + direct
  `mailto:` fallback), and **success** (confirmation + "Send another message" reset).
- Keep `min-width: 0` on the contact grid so the hCaptcha iframe cannot cause horizontal overflow at
  320px.

## Microcopy Rules

- All copy lives in `js/data/` (except preloader text in `index.html`).
- Sentence case in data files; let CSS handle uppercase label treatments.
- Zero em dashes (U+2014). Use plain verbs on actions ("View projects", "View CV", "Send message").
- Never convey meaning by colour alone (status badges and pills pair wording with tint).

## Review Checklist (Run Before Marking UI Done)

1. Verified in both dark (default) and light themes; every ink stays >= 7:1 contrast.
2. Verified via headless Chrome CDP at `1440x900`, `1140x900`, `390x844`, and `320x568` plus
   **200% zoom reflow** with zero horizontal overflow (`scrollWidth <= innerWidth`), zero clipped
   labels, and zero colliding pills.
3. **Rapid-click stress test passed:** rapidly switching segmented tabs and opening/closing dialogs
   settles gliding thumbs cleanly, retains valid focus, produces zero duplicate embeds/iframes, and
   leaves zero stuck states.
4. All interactive elements clear 44px touch targets and complete cleanly with keyboard only.
5. No CLS on font load or image load (`width`/`height` or `aspect-ratio` reserved on all media).
6. Additive motion holds under `prefers-reduced-motion: reduce`, and animated states checked with
   CDP `Emulation.setEmulatedMedia` on Windows.
7. `npm run lint`, `npm run format:check`, and `check-layers.mjs` exit 0 with zero new issues.

For component-level interaction patterns, read [patterns.md](./references/patterns.md).
