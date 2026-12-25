# Portfolio Component Patterns

Load when building or updating a specific UI component in this repository. All markup is constructed
through `el()` in `js/core/dom.js` (or `document.createElementNS` for SVG) and styled through
matching BEM stylesheets imported by `css/main.css`.

## Navigation (Header & Bottom Tab Bar)

- **Desktop (>= 920px):** Sticky header (`js/components/header.js`, `css/layout/header.css`) with
  wordmark, five section links, availability chip (from `1080px`), and theme switch. Nav links use a
  44px hit area without inflating their visual underline box.
- **Phone (< 920px or short touch landscape):** Slim 56px sticky header (short wordmark + theme
  switch) paired with a fixed bottom tab bar (`js/components/tabBar.js`, `css/components/tab-bar.css`)
  holding five icon-in-pill tabs (`56x32` pill, `24px` glyph, `11px` label; `10.5px` below `360px`).
  Reserve bottom space once via `--tab-bar-space` on `.stage`.
- **Active state & deep links:** Hash routes stay `#/`, `#/projects`, `#/experience`,
  `#/credentials`, `#/contact`. `js/core/router.js` scrolls on click/back (`pushState`) and rewrites
  the hash while scrolling (`replaceState`). Use `isModifiedClick()` from `js/core/dom.js` so
  Cmd/Ctrl/middle clicks keep native browser behavior.
- **Scroll offset:** Declared once on `html` via `scroll-padding-top` in `css/layout/page.css`. Never
  duplicate `scroll-margin-top` on `.page-section`.

## Cards, Identity Lines & Segmented Tabs

- **Card shell (`js/components/card.js`):** Single `.card` recipe using `--surface-1`,
  `--ring-surface` / `--ring-hover`, and `--radius-lg` (with `@media (forced-colors: active)`
  border fallback in `css/utilities/a11y.css`).
- **Identity line (`js/components/identityLine.js`):** Always one row (`flex-wrap: nowrap`) across
  all cards: kind chip (`flex: none`), flexible rule (`min-width: 0`), and optional period
  (`flex: none`). Compact step (`--text-eyebrow-compact: 10px`) applies at `<= 360px`; rule hides at
  `320px` while auto margin keeps the date flush right.
- **Segmented tabs (`js/components/tabs.js`):** Used for Experience systems, TranspiraFund surfaces,
  Credentials views, and Contact modes. Manage `role="tablist"`, `role="tab"`, `aria-selected`,
  `aria-controls`, roving `tabindex`, Arrow/Home/End navigation, and a 2D gliding `.tabs__thumb`
  (`translate3d(x, y, 0)` measured from `offsetLeft`/`offsetTop`/`offsetWidth`/`offsetHeight` via
  `ResizeObserver`, cleaned up in `destroy()`, snapped instantaneously via `syncThumb()` on dialog
  open and disabled under `prefers-reduced-motion`). Switch tabs strictly on click/keyboard (never
  auto-switch on raw mouseover), run `crossfadePanel()` (`js/core/motion.js`, `fill: 'none'`) on
  swaps, and call `refreshTriggers()` when section height changes.
- **Chips & badges (`chip.js`, `badge.js`):** Chips degrade gracefully to text when a label is not in
  `LOGO_SLUG_BY_LABEL`; pass `mark: false` for uniform inventories (such as TranspiraFund's stack
  groups). Badges use `tone: 'ok'` (green) only for earned/in-production semantics and `tone: 'accent'`
  for live/informational states.

## Overlays: Modals, Bottom Sheets & Lightboxes

- **Single modal engine (`js/components/modal.js`):** Native `<dialog>` or managed modal overlay that
  traps focus (`js/core/focusTrap.js`), locks viewport scroll cleanly, closes on `Escape` and
  backdrop click, and returns focus to the triggering element on close.
- **Viewport adaptation:** Centred dialog on desktop capped at `min(88svh, 100%)` height; bottom
  sheet with grab handle below `920px`. Never stack one modal over another.
- **CV viewer (`js/components/cvViewer.js`):** Lazy-sets `srcset` on first open, displays the two
  page WebP renders at `pageAspectRatio` (`1819 / 2573`) to avoid reflow, and exposes the PDF
  download action in the toolbar once the visitor sees the document.
- **Certificate lightbox:** Dark scrim (`--zoom-bg`, `--scrim-ink`) regardless of page theme so
  scanned certificates on white paper remain legible; compact bar (`104px`) on phones.

## Inline Feedback & Form Controls

- **Inline first:** Field validation errors appear directly beside their input with clear guidance on
  how to fix the value. Never use a floating toast for form errors.
- **One feedback channel per event:** Do not show both a banner and an inline alert for the same
  submission state.
- **Button hierarchy:** One filled primary CTA (`--accent-ink` fill with `--on-accent` text) per
  cluster; secondary actions use outline or ghost variants. Below `560px`, stack hero actions one per
  row so visual weight carries hierarchy instead of horizontal crowding.

## Media, Images & SVGs

- **Format & sizing:** Use `.webp` for on-page photography, logos, CV pages, and certificates
  (`og-cover.jpg` stays JPEG for social scrapers). Always declare `width`/`height` or `aspect-ratio`
  to keep CLS at zero.
- **Loading strategy:** Preload and eager-load above-the-fold hero imagery (`portrait.webp`,
  `size: 'md'` hero logo chips); use `loading="lazy"` and `decoding="async"` below the fold. Provide
  `800w` + native-width `srcset`/`sizes` for large documents and certificates.
- **Logo ground:** Keep `--surface-logo: #fff` behind product marks and scanned certificates in both
  themes so dark mode does not tint white-ground artwork.
- **Alt text:** Decorative icons and chip marks beside labels use `alt=""` and `aria-hidden="true"`.
  Informational certificates and CV pages carry descriptive sentences naming awardee, date, or page
  index.

## Motion

- **Physics-tuned asymmetric durations:** Enters/switches use `--dur-ui` (`220ms`) and
  `--dur-micro` (`150ms`) with `--ease-out-expo: cubic-bezier(0.23, 1, 0.32, 1)`; exits finish
  faster at `--dur-exit` (`140ms`). Native `<dialog>` sheets enter via `@starting-style` from
  `opacity: 0; transform: translateY(6px) scale(0.97)` (mobile sheets `translateY(20px)`).
- **GPU-friendly & cancellable:** Animate `transform`, `opacity`, `filter`, and SVG
  `stroke-dashoffset`. Zero `transition: all`, zero UI micro-transitions over `300ms`, zero
  `height`/`margin`/`padding` layout animations. Panel crossfades use `crossfadePanel()`
  (`js/core/motion.js`) with WAAPI cancellation and `fill: 'none'`.
- **Tactile press & pointer gating:** Gate `:hover` transforms/highlights inside
  `@media (hover: hover) and (pointer: fine)` and apply `:active { transform: scale(0.97); }` to
  buttons, pills, and interactive tiles (`0.94` on the mobile tab-bar pill), neutralized under
  `prefers-reduced-motion: reduce`.

## Anti-Patterns (Refuse These)

- Formulaic `01 /` section prefixes, redundant eyebrows repeating `<h2>`, ambient radial spotlight
  glows, or ungrounded metrics in visual artifact cards
- Auto-switching active tabs on raw mouseover, or using `transition: all` / >300ms UI transitions
- Placeholder-as-label, disabled submit buttons used for validation, or clearing form inputs on error
- Setting `opacity: 0` in CSS for elements revealed by GSAP (breaks progressive enhancement)
- Using `innerHTML` with interpolated strings or creating SVG elements via HTML `el()`
- Hiding critical details in hover-only tooltips or leaving sticky `:hover` states un-gated on touch
- Duplicating `scroll-margin-top` alongside `html { scroll-padding-top }`
- Relying on `prefers-color-scheme` to override the dark-first default
- Leaving dead CSS tokens or off-scale magic pixel values outside `css/base/tokens.css`
