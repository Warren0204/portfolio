# Architecture

One HTML page, five sections on a single scroll, no framework and no build step.
`index.html` holds only the shell: head, the `<header>` hook, and
`<main id="stage">`. Everything visible is built by JavaScript from data.

There is exactly one runtime dependency, GSAP, and it is vendored into the repo
rather than installed. See [Motion](#motion).

## Layers

Dependencies point one way: **data -> sections -> components -> core -> vendor**.

| Layer            | Owns                                                                                    | May import                                            |
| ---------------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| `js/` (entry)    | boot sequence and preloader handoff (`intro.js`, `main.js`)                             | `entry`, `core/`, `data/`, `components/`, `sections/` |
| `js/vendor/`     | third-party UMD builds (committed, not installed) + ES facade (`gsap.js`)               | nothing                                               |
| `js/data/`       | every user-facing string, frozen plain objects                                          | nothing                                               |
| `js/core/`       | DOM helpers, state, routing, storage, motion, focus, formatting, config, embed wrappers | `core/`, `vendor/` (`animate.js` only)                |
| `js/components/` | reusable, data-in / element-out UI factories                                            | `components/`, `core/`, `data/`                       |
| `js/sections/`   | five page sections plus section-scoped panels, dialogs, and diagrams                    | `sections/`, `components/`, `core/`, `data/`          |

A component never imports a section, and `js/core/` never imports `js/data/`.
There are no circular imports. `js/core/animate.js` is the only module that
imports `js/vendor/gsap.js`. `js/core/router.js` receives `chapters` and
`indexForRoute` via dependency injection from `js/main.js` when calling
`createRouter({ store, sections, chapters, indexForRoute })`, keeping the core
layer independent of `js/data/`.

CSS mirrors the same shape and colocates by name: `js/components/modal.js` pairs
with `css/components/modal.css`. `css/main.css` is an import manifest and
nothing else; its order (`base` -> `layout` -> `components` -> `sections` ->
`utilities`, with `utilities/safe-area.css` strictly last) is the cascade order.

### Module inventory

The live site comprises **68 ES modules** (plus 2 vendored GSAP UMD bundles) and
**35 CSS partials** imported by `css/main.css`:

- **Entry (`js/`, 2):** `intro.js`, `main.js`
- **Vendor (`js/vendor/`, 1 facade + 2 UMD):** `gsap.js` over classic-deferred `gsap.min.js` and `ScrollTrigger.min.js`
- **Data (`js/data/`, 6):** `credentials.js`, `experience.js`, `navigation.js`, `profile.js`, `projects.js`, `skills.js`
- **Core (`js/core/`, 13):** `animate.js`, `booking.js`, `captcha.js`, `config.js`, `constants.js`, `dom.js`, `focusTrap.js`, `format.js`, `motion.js`, `router.js`, `scroll.js`, `storage.js`, `store.js`
- **Components (`js/components/`, 18):** `badge.js`, `bulletList.js`, `card.js`, `chip.js`, `cvViewer.js`, `formField.js`, `header.js`, `icon.js`, `identityLine.js`, `imageFrame.js`, `modal.js`, `preloader.js`, `sectionEyebrow.js`, `sectionHead.js`, `tabBar.js`, `tabs.js`, `themeToggle.js`, `typewriter.js`
- **Sections (`js/sections/`, 28):**
  - Home (2): `home.js`, `homeIntro.js`
  - Projects (8): `projects.js`, `projectsCard.js`, `projectsCardVisual.js`, `projectsCaseStudy.js`, `projectsDialog.js`, `projectsPreview.js`, `projectsPreviewArch.js`, `projectsPreviewFrames.js`
  - Experience (8): `experience.js`, `experienceCert.js`, `experienceCertDialog.js`, `experienceControls.js`, `experienceDiagram.js`, `experienceDiagramSvg.js`, `experiencePanel.js`, `experienceStack.js`
  - Credentials (6): `credentials.js`, `credentialsCertificates.js`, `credentialsEducation.js`, `credentialsSkills.js`, `credentialsTrackDetail.js`, `credentialsTree.js`
  - Contact (4): `contact.js`, `contactBooking.js`, `contactBookingDialog.js`, `contactForm.js`
- **CSS partials (`css/`, 35):** `base/` (4: `reset`, `tokens`, `typography`, `animations`), `layout/` (3: `page`, `header`, `containers`), `components/` (19), `sections/` (5), `utilities/` (4: `a11y`, `touch`, `motion`, `safe-area`)

## Rules that keep it that way

- Components are factory functions: `createChip(props)` returns a DOM node.
  No classes, no state inside a component, no `innerHTML` with interpolated
  data. Build nodes with `el()` from `js/core/dom.js` and SVG nodes with
  `document.createElementNS`.
- A component that registers anything global (keydown, resize, an observer, a
  ScrollTrigger) returns a `destroy()` that removes it.
- No strings in components. Copy lives in `js/data/`.
- No magic values. Durations, breakpoints, z-index layers, and spacing come from
  `css/base/tokens.css` or `js/core/constants.js`.
- No inline styles from JavaScript except genuinely dynamic values, such as a
  computed offset, aspect ratio, zoom width, or progress width.
- Keep logic modules at or below ~150 lines (tracked as warnings by
  `check-layers.mjs`).
- One canonical implementation per concept: one dialog sheet, one tab bar, one
  chip, one card. Two things that look alike are the same component with a
  modifier.
- Rule of three: duplicate once, extract on the third use.

## One page, five sections

The five sections are `<section>` landmarks stacked in `<main>`, and the
document is the scroller. They keep their hash routes (`#/`, `#/projects`,
`#/experience`, `#/credentials`, `#/contact`) so existing deep links continue to
work, while `sitemap.xml` lists only the root URL because search engines do not
index fragments as separate pages.

`js/core/router.js` receives the chapter list and route matcher from
`js/main.js` and keeps the hash and the scroll position as two views of one
fact:

- a nav click, a deep link, or the back button **scrolls** to that section
  using the shared cancellable `requestAnimationFrame` ease-out helper in
  `js/core/scroll.js` (writing `behavior: 'instant'` per frame so Chromium
  never locks a compositor smooth scroll); any `wheel`, `touchstart`,
  `pointerdown`, or scroll-key input (or an overlapping programmatic scroll)
  cancels it immediately and re-syncs the active chapter to the viewport
  midpoint. `restoreInitialPosition()` jumps instantly and yields if the visitor
  already scrolled during the preloader.
- scrolling past a section **rewrites the hash** to name it, with
  `replaceState`, so scrolling the whole page once does not cost the visitor
  five presses of Back to leave

Routes stay in the `#/projects` form rather than becoming bare `#projects`
element ids. A bare id would let the browser jump natively, which sounds simpler
but costs the smooth scroll and the header offset. Nothing relies on the hash
matching an element id; the header is cleared by a single `scroll-padding-top`
on `html` in `css/layout/page.css`.

That offset is stated **once**, on the scrollport, not per section. It was
briefly declared twice (`scroll-padding-top` on `html` and `scroll-margin-top`
on `.page-section`), and the two compounded, landing every section 172px down
instead of 86px. Padding on the scrollport is the one to keep: it also covers
the browser scrolling a focused element into view when someone tabs into a
section, which a margin on the section would miss.

The nav's active state follows the reader, not the last thing they clicked:
`onSectionChange` in `js/core/animate.js` reports whichever section covers the
middle of the screen.

## Motion and surface craft

`js/core/animate.js` is the GSAP scroll-motion layer and the only importer of
GSAP, paired with `js/core/motion.js` for Web Animations API UI polish
(`crossfadePanel`, `createScrollHoverGuard`, `staggerEntrance`).
`createScrollHoverGuard()` is mounted once at boot in `js/main.js` (and inside
`js/sections/experienceStack.js`), coordinated via `setProgrammaticScroll()`
with `js/core/scroll.js`. It toggles `html.is-scrolling` unconditionally on
`wheel`, `scroll`, scroll-key `keydown`, scrollbar-gutter/middle-button
`pointerdown`, and programmatic scrolls (including instant reduced-motion
jumps), blocking unlocks during active scrolls, held pointer buttons, and the
`140ms` `SCROLL_HOVER.settleMs` window, then unlocking on deliberate `>= 4px`
mouse/pen `pointermove` or non-touch `pointerdown` with zero
`pointer-events: none`. Non-clickable `.card--bento` cards settle on neutral
`--ring-elevated` hover with no lift, and reduced-motion styles preserve
Chromium autofill suppression (`transition-delay: 0ms, 0ms, 999999s !important`
in `css/utilities/motion.css`). Sections ask for an effect by name and get a
`destroy()` back.

Design-system tokens in `css/base/tokens.css` use translucent ring shadows
(`--ring-surface`, `--ring-elevated`, `--ring-hover`, `--ring-sheet`,
`--ring-track`, `--ring-pill`, `--ring-accent`, with dark-mode top specular
hairlines) and physics-tuned timing (`--ease-out-expo: cubic-bezier(0.23, 1,
0.32, 1)`, `--dur-exit: 140ms`, `--dur-micro: 150ms`, `--dur-header: 180ms`,
`--dur-ui: 220ms`). All hover states live natively inside
`@media (hover: hover) and (pointer: fine)` (and scrollable content hovers are
gated with `:where(html:not(.is-scrolling))`), paired with tactile
`scale(0.97)` press feedback and `@media (forced-colors: active)` system borders.

Three rules hold the motion layer together:

**Motion is additive and settles cleanly.** Every animated element is fully
visible and readable with no JavaScript at all. `revealOnScroll()` and
`revealNow()` animate _from_ an offset state that GSAP applies at creation time
and clear `transform` and `opacity` on completion (`clearProps`) so settled
cards return to normal document painting without lingering compositor layers.

**Segmented tabs and dialogs animate on GPU-composited properties only.**
`js/components/tabs.js` mounts a 2D gliding `.tabs__thumb` measured via
`ResizeObserver` (`translate3d(x, y, 0)`), tab panel swaps use the interruptible
160ms WAAPI `crossfadePanel()` (`fill: 'none'`), and native `<dialog>` sheets
enter/exit via CSS `@starting-style` and `allow-discrete`.

**Reduced motion is answered once, at the source.** Under
`prefers-reduced-motion: reduce`, GSAP creates no tweens or ScrollTriggers and
spatial motion/blur/marquee travel are stripped while preserving calm 150ms
opacity dissolves and explicit user controls.

GSAP is committed to `js/vendor/` and loaded by classic `<script defer>` tags in
`index.html`, **not** imported from a module. The `.min.js` files are UMD, and a
UMD wrapper evaluated as a module throws on its own global-assignment fallback.
`js/vendor/README.md` has the full explanation; do not "tidy" those script tags
into imports.

### Home editorial triptych and Projects showcase

- **Home (`js/sections/home.js`, `js/sections/homeIntro.js`):** Renders a
  Centered Portrait Editorial Triptych at `>= 1024px` (centered display header
  above narrative + CTAs on the left, framed portrait centered, and a vertical
  frameless KPI ledger on the right), transitioning to a centered-header
  two-column layout (`640px-1023px`) and a compact centered circular-portrait
  hero (`< 640px`), closed by the full-color 12-tool Core Stack marquee (42s
  loop). The `#home` portrait applies silent casual save deterrence only
  (`draggable="false"`, default cursor, `user-select: none`,
  `-webkit-user-drag: none`, `-webkit-touch-callout: none`, and a scoped
  `contextmenu` listener cleaned up in `destroy()`), leaving surrounding page
  links and text unaffected.
- **Projects (`js/sections/projects*.js`):**
  - The TranspiraFund flagship spotlight pairs outcome specs with an interactive
    4-surface Live Surface Preview Stage (`projectsPreview.js`,
    `projectsPreviewFrames.js`, `projectsPreviewArch.js`) supporting `Web`,
    `Mobile`, `AI layer`, and `Shared foundation` frames (plus optional
    `previewImage` hooks for drop-in screenshots). A single context-aware footer
    CTA (`Explore case study`) opens `#case-study-transprafund` at scroll top
    with the currently viewed surface already pre-selected.
  - Secondary projects render in a 2-column Bento grid (`projectsCard.js`,
    `projectsCardVisual.js`) with distinct Telemetry Instrument and Editorial
    Folio visual proof plates.

### Experience blueprint cockpit, inline NDA notice, and process diagrams

The Benchmark365 role card is split across dedicated section modules so each
concern stays focused and under the 150-line logic target:

- `js/sections/experience.js` mounts the compact 2-zone role header (title and
  role metadata beside the `View certificate` action button on wide desktop),
  the persistent role overview band, the full-width inline NDA notice directly
  above the switcher, the full-width 3-column segmented system switcher
  (`01 · Contract Studio`, `02 · Attendance Suite`, `03 · Recruitment Analytics`
  at `>= 640px`, single-line vertical stack below `640px`), and bottom pager
  navigation via `js/core/scroll.js` and
  `tabs.focusTab(..., { preventScroll: true })`.
- `js/sections/experiencePanel.js` renders the persistent compact role overview
  band, the unified 2-zone system header (title/role left, production badge and
  handover status right), the blueprint cockpit, and the row-unified 2x2
  architectural reading grid (Row 1: Problem recessed `--surface-2` with a
  muted-slate left rail vs Solution elevated `--surface-1` with `--ring-accent`
  and left accent rail; Row 2: What I built and What made it hold unified on
  `--surface-1` with `--ring-surface`).
- `js/sections/experienceControls.js` builds the contextual cockpit action
  control (`Replay flow` in resting state, hidden under reduced motion; `Clear
highlight` whenever a tool is pinned, visible in both motion modes) and the
  bottom wrapping Prev/Next system pager strip (`.system-detail__pager`).
- `js/sections/experienceStack.js` docks the full-color `Built with` toolbar
  directly atop the SVG canvas with left-aligned viewer instruction copy,
  bidirectional stack-pill to SVG-node cross-highlighting, WAAPI entry stagger
  (`staggerEntrance`), and a capture-phase scroll-hover guard
  (`createScrollHoverGuard`) that clears/ignores transient unpinned hover
  immediately on wheel or scroll without ever dropping an explicit pinned
  selection.
- `js/sections/experienceCert.js` builds the role header `View certificate`
  action button (`.experience__cert-btn`, styled on `.button--outline`) and the
  quiet full-width inline NDA notice (`.experience__nda-notice`), plus the
  certificate viewer sub-controls.
- `js/sections/experienceCertDialog.js` mounts the interactive completion
  certificate viewer dialog (see [Overlays and dialogs](#overlays-and-dialogs)).
- The three process diagrams in Experience are data, not pictures: `diagrams` in
  `js/data/experience.js` is a set of node/edge specs,
  `js/sections/experienceDiagramSvg.js` renders one to SVG with `data-tools`
  cross-highlight metadata, and `js/sections/experienceDiagram.js` wraps the
  docked toolbar and dot-grid SVG canvas into a single-screen desktop blueprint
  cockpit (`>= 920px`, horizontally pannable below `920px`) driven by one-shot
  execution-order playback (`playTimelineOnScroll`). Both arrays in a spec are
  authored in execution order; reordering an array reorders the animation.

Arrowheads are their own paths rather than SVG markers, because a marker paints
the instant its line exists and would hang in space ahead of a connector that is
still being drawn. Per the signed Benchmark365 NDA, Experience documents system
architecture, process flows, and verified completion metadata only, with zero
client names, internal staff names, tenant URLs, screenshots, raw records, or
exported system files anywhere in the repository.

## The shell changes shape, not just size

All five sections, section dividers, and the sticky header inner row lock to one
unified `.well` layout axis (`--content-max: 1200px` up through `1599px`,
stepping to `1320px` at `>= 1600px` for balanced widescreen framing). The header
opens flat on `--surface-0` and elevates via `.header--scrolled` (`scrollY > 8`,
translucent `--header-bg`, `backdrop-filter: blur(12px)`, subtle shadow, and an
`--accent-ink` scroll progress hairline).

Below 920px (and on short touch landscape screens under 470px tall) the site is
built as an app, not as a narrowed page. 920 is where the five nav labels stop
fitting beside the wordmark and the theme switch; measured, not guessed.

|                 | phone (< 920px)                               | 920px and up                                       |
| --------------- | --------------------------------------------- | -------------------------------------------------- |
| Navigation      | bottom tab bar, in the thumb arc              | section nav in the header                          |
| Header          | slim title bar (56px): short wordmark + theme | full header (64px): wordmark + nav + pill + theme  |
| Modal sheets    | 92dvh docked bottom sheet with drag handle    | centred native `<dialog class="modal-sheet">`      |
| CV viewer       | full-screen dialog (below 768px)              | centred dialog (768px and up)                      |
| Home            | centered circular portrait (< 640px)          | 2-col (640-1023px) / centered triptych (>= 1024px) |
| Calls to action | stacked or 2-up compact grid (< 640px)        | inline row                                         |

The header is `position: sticky`, not `fixed`. A fixed element is laid out
against the initial containing block, which includes the classic scrollbar
gutter, which put the theme switch under the scrollbar at tablet widths.

`env(safe-area-inset-*)` keeps the header below the status bar and the tab bar
above the home indicator. Hover affordances are neutralised under
`@media (hover: none)` in `css/utilities/touch.css`, because a browser leaves
`:hover` on the last thing tapped. Without that, tapping a card leaves it stuck
in its lifted state.

### Overlays and dialogs

All overlays share a single viewport scroll lock (`body.is-modal-open`, answered
by `html:has(> body.is-modal-open) { overflow-y: clip; }` in
`css/layout/page.css`) and restore focus to their opening trigger on close:

1. **Responsive native dialog sheets (`createDialogModal()` in `js/components/modal.js`):**
   Built on `<dialog class="modal-sheet">` with `showModal()`, `trapFocus()`,
   backdrop click and Escape dismissal, and modifier variants in
   `css/components/modal.css`. Renders centred on desktop (`>= 920px`) and as a
   `92dvh` docked bottom sheet below `920px`. Three section modules use it:
   - **TranspiraFund case study (`js/sections/projectsDialog.js`, `#case-study-transprafund`, `.modal-sheet--case-study`):**
     `clamp(860px, 68vw, 1020px)` executive overlay on desktop (`>= 1024px`)
     with thin scrollbar styling, a 2-column brief header (summary + leadership
     note left, hairline-framed recessed Project Snapshot right), optically
     differentiated Problem (recessed `--surface-2` with muted-slate left rail)
     vs Solution (elevated `--surface-1` with `--ring-accent` and left accent
     rail) cards synced with Experience, and gliding 4-surface tabs. Opened
     solely by `Explore case study` in the spotlight footer, pre-selecting the
     currently viewed preview surface while landing cleanly at the top
     (`scrollTop = 0`).
   - **Cal.com booking scheduler (`js/sections/contactBookingDialog.js`, `#contact-booking-dialog`, `.modal-sheet--booking`):**
     `960px` wide desktop dialog / `92dvh` mobile sheet. Hosts compact duration
     pills (`15m` to `60m`) in the header synced two-way with the Contact setup
     panel, mounts the Cal.com embed strictly after `showModal()` commits layout
     (via `requestAnimationFrame`), watches `html[data-theme]` only while open,
     and displays a direct `https://cal.com/` fallback button if the script or
     ready callback times out (`10s` load / `12s` ready).
   - **Benchmark365 completion certificate viewer (`js/sections/experienceCertDialog.js`, `#experience-cert-dialog`, `.modal-sheet--cert`):**
     Triggered by the role header `View certificate` action button
     (`js/sections/experienceCert.js`). Lazy-loads
     `assets/img/experience/benchmark365-certificate.webp` (`2338x1700`) on
     first open so visitors who never open the dialog pay zero transfer cost.
     Provides an interactive `1x Fit` / `2x Zoom` toggle button in the header
     (`aria-pressed`), focal scroll centering on click or touch double-tap, and
     desktop drag-to-pan while zoomed.
2. **Credentials certificate lightbox (`createModal({ variant: 'zoom' })` in `js/components/modal.js`):**
   Full-screen `div[role="dialog"]` (`.modal--zoom`) used by
   `js/sections/credentialsCertificates.js` to enlarge verified Credentials
   certificates alongside their external verification link. The old
   `.modal--panel` variant has been removed.
3. **CV viewer (`createCvViewer()` in `js/components/cvViewer.js`):**
   Standalone native `<dialog class="cv-viewer">` opened from Home (`View CV`).
   Lazy-loads the 300 DPI lossless 1-page US Letter CV render (`2550x3300`) at
   fit-width reading scale on first open and exposes the direct PDF download
   link in its toolbar.

## Theme

An explicit choice always wins; until one is made, the site opens **dark**.

Dark is a decision, not a detection. The design was composed dark-first (the
hero radial spotlight, the brand glow behind the portrait, and the diagram
draw-on were all built against the deep ground), so that is the version a
first-time visitor should meet. Reading `prefers-color-scheme` instead meant
roughly half of all arrivals saw the weaker of the two designs first. The cost
is real and worth naming: someone whose machine is set to light gets dark
anyway, and has to touch the switch. The switch is in the header at every width,
and their choice is stored the moment they use it.

The choice is written to storage only on an actual click, so the default is
never frozen in as though the visitor had picked it. The pre-paint bootstrap in
`index.html` mirrors `readStoredTheme()` in `js/components/themeToggle.js` and
`STORAGE_KEYS` in `js/core/constants.js` exactly; change one and you must change
the other, or the wrong theme flashes past on load.

Theme changes propagate to third-party embeds automatically: both
`js/sections/contactForm.js` (hCaptcha) and `js/sections/contactBookingDialog.js`
(Cal.com) observe `data-theme` on `<html>` via `MutationObserver` and re-render
their widgets in the active dark or light palette.

Both palettes are measured, not eyeballed. Every ink token clears WCAG AAA
(`>= 7.0:1`, and `>= 7.9:1` in dark mode) against all three surface tiers and
recessed segmented controls. The type floor is `11px` (`--text-eyebrow`), with
one documented exception: `--text-eyebrow-compact: 10px` at `<= 360px` on
`.identity-line` so chip and period remain on one row inside narrow cards.

## Where new content goes

Adding content is a one-object data edit. Nothing in `js/components/`,
`js/sections/`, or the CSS should need to change (except adding a product logo
mapping in `js/components/chip.js` when introducing a new tool mark).

| To add                           | Edit                                       | Append / update                                                                                               |
| -------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| A project case study             | `js/data/projects.js`                      | one object to `projects`                                                                                      |
| A compact project card           | `js/data/projects.js`                      | one object to `projects` with `kind: 'compact'`; it takes the card renderer instead of the spotlight dialog   |
| A delivered system under a role  | `js/data/experience.js`                    | one object to that role's `systems`                                                                           |
| A process diagram                | `js/data/experience.js`                    | one entry to `diagrams`, and `diagram: '<key>'` on the system                                                 |
| A role completion certificate    | `js/data/experience.js`                    | a `certificate` object on the role to enable the header pill and `1x Fit` / `2x Zoom` dialog                  |
| A certification                  | `js/data/credentials.js`                   | one object to `certifications`; include `image` to get the click-to-enlarge proof, omit it for a compact card |
| A track                          | `js/data/credentials.js`                   | one object to `tracks`                                                                                        |
| A capability group or stack tool | `js/data/skills.js`                        | one object to `capabilities` (Credentials -> Skills) or one tool name to `heroTools` (Home marquee)           |
| Booking copy or durations        | `js/data/profile.js`                       | fields inside `profile.contactBooking`                                                                        |
| A section                        | `js/data/navigation.js` and `js/sections/` | one object to `chapters`, one section module registered in `js/main.js`                                       |

Sections are still called chapters in the code. The word predates the scrolling
layout; renaming it would touch every module for no behavioural gain.

## Contact form and Cal.com scheduling

The Contact card (`js/sections/contact.js`) uses segmented tabs to switch
between two interactive modes inside one elevated card, paired with direct
contact routes beside it:

### Message form (`js/sections/contactForm.js`, `js/core/captcha.js`, `js/core/config.js`)

Three fields, posted as `FormData` (safelisted `multipart/form-data`, avoiding
CORS preflight rejections) to Web3Forms; there is no backend. The Web3Forms
endpoint, live access key, and hCaptcha sitekey live in `js/core/config.js`
(public by design, with no environment variables). If the access key is ever
cleared or reset to a placeholder, `contactFormConfigured()` fails submission
into the error state, which points the visitor at the mailto link rather than
silently swallowing a message.

`js/core/captcha.js` loads hCaptcha on demand (`?render=explicit`) when
`.contact-form__actions` approaches the viewport (`IntersectionObserver`,
`400px` margin), reserving `.contact-form__captcha`'s exact height (`78px`,
`64px` at `< 380px`) pre-mount to avoid mid-scroll layout shifts and collapsing
via `[hidden]` if blocked or offline. It fails open to server-side validation
and exposes `removeCaptcha()` so `contactForm.js` can cleanly tear down and
re-render the widget whenever `html[data-theme]` toggles between dark and light.

### Cal.com booking flow (`js/core/booking.js`, `js/sections/contactBooking.js`, `js/sections/contactBookingDialog.js`)

Scheduling uses a two-step flow so third-party calendar scripts never load until
requested:

1. **Setup panel (`js/sections/contactBooking.js`):** Renders a single-row
   duration radiogroup (`15m`, `30m`, `45m`, `60m`) with roving `tabindex` and
   arrow/Home/End keyboard support, a concise logistics `<dl>` (platform note,
   conditional `45m`/`60m` long-session guidance, and timezone/confirmation
   note), and a dynamic primary CTA (`Choose a <N>m time slot`).
2. **Booking sheet (`js/sections/contactBookingDialog.js`):** Opens the
   responsive `<dialog class="modal-sheet modal-sheet--booking">` with compact
   header duration pills synced two-way with the setup panel. While open, a
   `MutationObserver` watches `html[data-theme]` and re-mounts the embed on
   theme toggle, matching hCaptcha's theme sync behavior.
3. **Embed wrapper (`js/core/booking.js`):** Mirrors `js/core/captcha.js` with
   zero `js/data/` imports. Injects `https://app.cal.com/embed/embed.js` on
   demand under the `portfolioBooking` namespace, serializes `mountBooking()`
   and `unmountBooking()` through a promise queue with generation tokens to
   discard stale mounts on rapid duration or theme switches, and passes verified
   AAA dark and light `cssVarsPerTheme` palettes into Cal.com's `ui` config.

## Workspace harness and quality gates

Repository guardrails live in `AGENTS.md` and `.agents/`:

- **5 domain skills (`.agents/skills/`):**
  - `ui-ux` (`SKILL.md`, `references/patterns.md`): dark-first AAA tokens, responsive shell, accessible controls, additive motion
  - `vanilla-esm-guard` (`SKILL.md`, `scripts/check-layers.mjs`): layer boundaries, GSAP vendor isolation, DOM factory hygiene, CSS manifest order
  - `svg-process-diagram` (`SKILL.md`): Experience diagram data specs, SVG geometry, and scroll scrubbing
  - `content-data-editor` (`SKILL.md`): frozen data schemas, Content Parity Matrix, CV bundle integrity, chip logos
  - `nda-and-seo-hygiene` (`SKILL.md`): Benchmark365 NDA redlines, canonical URL sync, OG image, JSON-LD, pre-paint bootstrap, Vercel zero-build safety
- **4 lifecycle hooks (`.agents/hooks.json` -> `.agents/hooks/`):**
  - `guard-files.mjs` (`PreToolUse`): blocks edits to `js/vendor/*.min.js` and asks confirmation on `vercel.json` or `package.json`
  - `guard-commands.mjs` (`PreToolUse`): enforces 2 to 4 plain-word commit subjects without prefixes or attribution, and guards destructive git flags or vendored GSAP removal
  - `post-edit-check.mjs` (`PostToolUse`): runs targeted ESLint, Stylelint, and Prettier checks on modified files
  - `stop-verify.mjs` (`Stop`): runs `npm run lint` and `npm run format:check` whenever tracked source files are modified

Run all three quality gates before committing:

```powershell
npm run lint
npm run format:check
node .agents/skills/vanilla-esm-guard/scripts/check-layers.mjs
```

`npm run lint` runs ESLint 10 (`js/**/*.js`, `tools/font-metrics.js`,
`eslint.config.mjs`, `.agents/**/*.mjs`) and Stylelint 17 (`css/**/*.css`).
`npm run format:check` validates Prettier formatting across HTML, CSS, JS/MJS,
JSON, and Markdown. `check-layers.mjs` verifies unidirectional layer imports,
GSAP vendor isolation, zero circular imports, zero unsafe HTML sinks, complete
`css/main.css` manifest ordering with `utilities/safe-area.css` strictly last,
and emits warnings for logic modules over 150 lines.
