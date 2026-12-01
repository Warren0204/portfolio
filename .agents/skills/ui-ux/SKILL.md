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
   surface in both themes (weakest text on the page is 6.8:1). Do not regress to 4.5:1 AA on small
   tracked labels.
3. **Strict four-hue token palette:** Neutral (`--bg`, `--surface`, `--raised`, `--text`, `--muted`,
   `--line-rgb`), accent (`--accent-ink`, `--accent-ink-hover`, `--accent-rgb`), semantic success
   (`--ok-ink`, `--ok-rgb` for production/earned states only), and validation error (`--error-ink`,
   `--error-rgb` for form validation only). Never introduce ad-hoc hex values or a fifth hue.
   `--brand-gradient` is limited to the scroll progress bar, portrait ring, and hero glow.
4. **Two font families and 11px type floor:** `Sora` (600, 700; upright only, no italic) for
   display headings, wordmark, and `.display-tail`; `Hanken Grotesk` (400, 500, 600) for body
   (16px) and uppercase tracked labels (`.mono` / `.eyebrow`). Metric-matched local Arial fallbacks
   sit behind both in `css/base/typography.css` to prevent CLS. Never go below `11px` except
   `--text-eyebrow-compact: 10px` on `.identity-line` at `<= 360px`.
5. **920px app-shell breakpoint (and short landscape touch screens):** Below `920px` (or
   `(height < 470px)` on touch devices), the site shifts into an app shell: slim sticky header
   (`56px`), bottom tab bar (`64px`, `56px` landscape) in thumb reach, bottom-sheet modals with a
   grab handle, single-column phone hero (centred 132px circular portrait first), and full-width
   stacked actions. Never use `position: fixed` on the header (sticky avoids scrollbar collision).
6. **Vanilla `el()` factories and canonical components:** Build every DOM node with `el()` from
   `js/core/dom.js` (zero `innerHTML`). Reuse canonical components (`createCard`, `createChip`,
   `createBadge`, `createTabs`, `createModal`, `createIdentityLine`, `createIcon`) with modifiers
   instead of duplicating near-identical markup.
7. **4px spacing scale and three elevations:** Use `--space-1` through `--space-9`, `--radius-xs`
   through `--radius-xl` (`--radius-pill` reserved for status strips and sticky closes), and
   `--shadow-sm` / `--shadow-md` / `--shadow-lg`. Never invent off-scale paddings or extra shadows.

## Accessibility & Responsive Floors

- **Semantic landmarks and controls:** `<header>`, `<main>`, `<section aria-labelledby>`,
  `<article>`, `<button type="button">`, real `<a href>` links. Never use a clickable `<div>`.
- **Touch targets >= 44x44px:** Use `.target` (`css/utilities/a11y.css`) or explicit `min-height: 44px`
  on every interactive control, tab, link row, and close button.
- **Hover hygiene & safe areas:** Neutralize sticky tap-hover states under `@media (hover: none)` in
  `css/utilities/touch.css`. Keep `css/utilities/safe-area.css` strictly last in `css/main.css` so
  `env(safe-area-inset-*)` longhands outrank component padding shorthands.
- **Keyboard & focus:** Visible focus rings on every interactive element, focus trapped inside
  modals via `js/core/focusTrap.js`, `Escape` closes overlays and restores trigger focus.
- **External links:** Always include `target="_blank"`, `rel="noopener noreferrer"`, and an inline
  external glyph (`createIcon('external', 14, { inline: true })`). Underline links in running prose.
- **Reduced motion & additive reveals:** Content must be 100% readable with JS disabled. Never set
  initial `opacity: 0` in CSS for scroll reveals; let `js/core/animate.js` apply offsets only when
  `prefers-reduced-motion` is not `reduce`.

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
2. Verified visually via `tools/serve.ps1` and `tools/shot.ps1` at phone (`320px`, `390px`),
   landscape phone (`852x393`), tablet (`768px`), and desktop (`1280px`, `1440px`) with zero
   horizontal overflow.
3. All interactive elements clear 44px touch targets and complete cleanly with keyboard only.
4. No CLS on font load or image load (`width`/`height` or `aspect-ratio` reserved on all media).
5. Additive motion holds under `prefers-reduced-motion: reduce`, and animated states checked with
   CDP `Emulation.setEmulatedMedia` on Windows.
6. `npm run lint`, `npm run format:check`, and `check-layers.mjs` report no new issues.

For component-level interaction patterns, read [patterns.md](./references/patterns.md).
