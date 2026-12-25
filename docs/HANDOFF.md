# Handoff

Everything a new machine, or a new assistant session, needs to pick this up.

## What this is

A personal portfolio for Warren Villagonzalo Gallardo: one HTML page, five
sections on a single scroll (Home, Projects, Experience, Credentials, Contact),
in plain HTML, CSS, and ES2022 modules. **No framework, no build step**, and one
vendored runtime dependency (GSAP). The source is what gets deployed.

- **Live:** <https://portfolio-beta-coral-24.vercel.app>
- **Repo:** `github.com/Warren0204/portfolio`, branch `main`
- **Latest verified checkpoint:** `main` (`fae22b0`, `Neutralize light surfaces`)

## Setting up on a new machine

```bash
git clone https://github.com/Warren0204/portfolio.git
cd portfolio
```

That is the whole install. The site needs no dependencies to run, only a static
server, because ES modules will not load over `file://`.

**Without Node** (this project was built on a machine that had none):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1  # http://localhost:5173
```

**With Node**, `npm install` fetches the dev tooling only: eslint, prettier,
stylelint. Node 24 has been on this machine since 2026-08-30, so `npm ci`,
`npm run lint`, `npm run format:check`, and
`node .agents/skills/vanilla-esm-guard/scripts/check-layers.mjs` all work here;
run all three before a commit. Workspace rules and guard hooks live in
`AGENTS.md` and `.agents/` (5 skills and 4 hooks). There is deliberately no dev
server dependency: `tools/serve.ps1` is it. Vite was removed because the only
thing it did was serve files, and a real `vite build` actively breaks this site
(see DEPLOYMENT.md).

Then read [ARCHITECTURE.md](ARCHITECTURE.md) before changing code, and
[DEPLOYMENT.md](DEPLOYMENT.md) before changing anything about hosting.

## Rules that are not obvious from the code

**All user-facing copy lives in `js/data/`.** Components take text as data and
never contain it. The one exception is the loading screen, whose words are in
`index.html` because they must paint before any module loads.

**GSAP is loaded by classic `<script defer>` tags, not by an import.** The
vendored files are UMD, and a UMD wrapper evaluated as an ES module throws
`TypeError: Cannot set property window of #<Window> which has only a getter`.
`js/vendor/README.md` explains it. Converting those tags to imports will break
every animation on the page; this has already been tried once.

**No build step, and Vercel must be kept out of build mode.** `vercel.json` sets
`framework: null`, and `package.json` deliberately has no script named `build`.
Adding `buildCommand` or `outputDirectory` to `vercel.json` publishes an empty
deployment: a 404 on every path. This has happened twice. DEPLOYMENT.md explains
why.

**`vercel.json`'s rewrite must keep excluding `_vercel/`.** The catch-all
sends unknown paths to `index.html`, and Vercel Web Analytics lives under
`/_vercel/insights/*`. Drop that exclusion and the analytics script is answered
with the HTML page: no error anywhere, and the dashboard just stays empty.

**`vercel.json` cannot hold comments.** Vercel validates it against a schema and
rejects unknown keys, including the `"//"` convention that works in
`package.json`. Reasoning goes in DEPLOYMENT.md instead.

**Dependencies point one way:** `data -> sections -> components -> core -> vendor`.
A component never imports a section, and `js/core/` never imports `js/data/`. Modules stay under about 150 lines.

**Adding content is a one-object data edit** (a project, a system, a diagram, a
certification, a skill group). See the table in ARCHITECTURE.md.

**The CV page image and the CV PDF are one artefact.**
`assets/img/cv/cv-page-1.webp` (`2550x3300`, 300 DPI lossless US Letter render)
is a direct render of `assets/docs/Warren_Gallardo_CV.pdf` (1-page ATS PDF).
They are regenerated from the CV source outside this repository, never from the
PDF in it, so nothing here can rebuild them. The viewer shows the image and its
download hands over the PDF: update the PDF alone and the two disagree,
silently, with the reader seeing the old CV and saving the new one. Update them
together. If page count or native dimensions ever change from `2550x3300`,
update `pageWidth`, `pageHeight`, `pageAspectRatio`, and `pages` in
`js/data/profile.js` with it.

**The theme bootstrap is duplicated on purpose.** The inline script in
`index.html` mirrors `readStoredTheme()` in `js/components/themeToggle.js`,
because the attribute has to be set before first paint and module scripts are
too late. Change one, change the other.

**Third-party embeds observe `html[data-theme]`.** Both
`js/sections/contactForm.js` (hCaptcha) and
`js/sections/contactBookingDialog.js` (Cal.com) watch `data-theme` on `<html>`
and re-render their widget on dark/light switches. If surface or accent tokens
change in `css/base/tokens.css`, keep `CSS_VARS_PER_THEME` in
`js/core/booking.js` synced so the Cal.com calendar clears WCAG AAA in both
palettes.

**Benchmark365 NDA boundaries are strict.** Experience documents system
architecture, abstracted SVG process flows, and the verified completion
certificate only. Never commit client names, internal staff names, tenant URLs,
screenshots, raw records, live data, or exported Power Platform files.

## Environment traps that will waste your time

**The OS animation setting silences the whole motion layer.** If Windows has
animation effects off, Chrome reports `prefers-reduced-motion: reduce` and the
site correctly suppresses the preloader, the hero word reveal and Core Stack
marquee motion, every scroll reveal, and the diagram draw-on. This is
deliberate. Headless Chrome inherits the same setting, so automated captures are
affected too: force the query with `Emulation.setEmulatedMedia` when testing
motion, or you will screenshot a static page and conclude the animation is
broken.

**The loading screen runs once per browser session.** `sessionStorage` survives
a reload, so refreshing the same tab will never replay it. Use a new tab, a
private window, or clear storage over the DevTools protocol.

**A 404 on `/_vercel/insights/script.js` is expected locally.** Vercel injects
that path at deploy time, so it cannot exist on a local server. `serve.ps1`
answers it with a clean 404 rather than letting the index.html fallback hand
the browser HTML with a `.js` extension, which would log a parse error that
looks like a real bug. One 404 line per local page load is correct; the request
succeeds in production.

**Safe-area insets can be emulated, and viewport height cannot.**
`Emulation.setSafeAreaInsetsOverride` over the DevTools protocol makes
`env(safe-area-inset-*)` resolve to real values in headless Chrome, so the
landscape-cutout rules can be checked without a notched phone. Browser chrome
is the opposite: an emulated viewport has none, so the `height` media feature
reads 50-100px taller than the same device reports in a real browser. Never
pick a height breakpoint from an emulated viewport: `(height < 470px)` in
`layout/page.css` is chosen against initial-containing-block sizes, and the
comment there explains why the number is not the one a screen spec suggests.

**`tools/serve.ps1` is PowerShell only.** On Linux or macOS,
`python3 -m http.server 5173` serves the site the same way; the only thing
lost is the clean 404 on `/_vercel/insights/script.js`.

**`tools/serve.ps1` will not start under the default execution policy.** This
machine reports `Restricted` at every scope, so `powershell -File` refuses the
script before it runs. Start it with a process-scoped bypass, which changes
nothing on the system:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1  # http://localhost:5173
```

**`tools/serve.ps1` sends no cache headers**, so Chrome will happily reuse a
module it fetched before you edited it. When a change appears to do nothing,
disable the cache before concluding the change was wrong.

**Windows will not open a Chrome window narrower than about 484px**, so a real
phone width cannot be checked by dragging. `tools/shot.ps1` drives Chrome over
the DevTools protocol and can emulate any viewport:

```powershell
Start-Process chrome '--headless --disable-gpu --remote-debugging-port=9222 --user-data-dir=C:\Temp\cdp about:blank'
powershell -NoProfile -ExecutionPolicy Bypass -File tools/shot.ps1 -Width 390 -Height 844 -Scale 3 -Mobile -Out shot.png
```

Verify layout by looking at it. Measuring for overflow proves nothing about
whether a design is any good, and several early mobile passes were wrong
precisely because they were inferred from numbers rather than seen. Measuring
_is_ the right tool for overflow itself: the header's scrollbar collision at
834px was invisible in a screenshot and obvious in `getBoundingClientRect`.

## Git conventions

Commit messages are **two to four words**, and they name what changed rather
than what was touched. No scope prefixes, no conventional-commit types, no
trailing punctuation. **Do not add `Co-Authored-By` or any assistant
attribution**: every commit here is authored by Warren.

Two to four words is a real constraint, not a style note: if a message needs
more, the commit is doing more than one thing and should be split.

### 2026-08-30: the Phase 2 pass

A run of small commits from one recon report (`recon-report.md`, kept out of
the repo), landed in three batches and one follow-up and checked on localhost
between batches.

What changed: the phone hero is a centred 132px circle in the brand ring with
the intro under it; the portrait paints without an entrance tween and is
preloaded from the head. Touch targets clear 44px everywhere, the submit
button fills the column on a phone, new-tab links carry a glyph and
`noreferrer`, and text links are underlined. Experience opens on an Overview
token inside the role card, with the three systems as segmented tokens; the
TranspiraFund surfaces use the same control and gained an AI layer token.
Projects is a numbered list of two cards, the capstone and a DataCamp guided
project, each closing behind a hairline, with a sticky identity strip on
phones. Copy went sentence case in the data with uppercase kept in CSS.
Dark-mode accents are desaturated. Two font families instead of four. Dead
CSS, tokens and data pruned.

Why: the recon found the portrait left-anchored with half the column empty on
every real phone, the primary action below the fold, the systems hidden behind
tag-like tabs, and no visible boundary between one project and the next.

Decisions, so nobody re-opens them:

- D1 Phone hero: a centred circle, capped at 132px so the 400px source is never upscaled, portrait first in the column.
- D2 Machine voice: uppercase tracked labels stay, applied by CSS; the data is sentence case.
- D3 Fonts: Sora 600 and 700 plus Hanken Grotesk 400, 500 and 600, and nothing else; IBM Plex Mono and Instrument Serif dropped.
- D4 DataCamp card: second in the list, tag Guided project, chips SQL, PostgreSQL and DataCamp DataLab, badge Completed in green, link Open notebook with the external glyph.
- D5 Dark accents: the desaturated set from the recon, every ink still above 8:1 on its ground.
- D6 TranspiraFund tokens: the same segmented control; an AI layer surface holds only the existing items that named Claude, retrieval, or verification.
- D7 Experience default: Overview first; token labels only, no counts.
- D8 Contact ending: the details line stays the close; the footer is a contentinfo landmark, and on a phone the form comes before the routes.

Left open at the time, and closed by the follow-up pass below: fallback font
metrics needed measured values; `tools/og-card.html` still named the old faces;
the `serif-tail` class name had outlived the serif.

### 2026-08-30: the follow-up pass

The Phase 2 commits were checked before anything else was added: `npm run
lint` clean, no console errors, no horizontal overflow, and no stuck reveals
at 320, 360, 390, 412, 430, 768, 1280 and 1440 wide plus 852x393 landscape, in
both themes, driven over the DevTools protocol against `tools/serve.ps1`. Three
Phase 2 modules were left unformatted and were run through Prettier. A review
of the range then found one real regression and two gaps, all fixed below.

What changed: the headline tail is upright: Sora has no italic, and the
`<em>` default had been slanting it synthetically. Four metric-matched
fallback faces (local Arial with Hanken's and Sora's own metrics laid over it)
sit behind the two families, so the first paint and the web-font paint share
one geometry: with the font requests blocked, the hero headline, summary,
actions and stats land at the same pixel rows as with the fonts, at 390 and at
1280 wide. `tools/font-metrics.js` reproduces the numbers. The lightbox bar
on a phone is 104px, down from 135. The DataCamp card's link is a 44px row.
The OG card source uses the two families and the current dark tokens, and
`og-cover.jpg` was regenerated from it. The contact form reveals on its own
trigger. The TranspiraFund surfaces panel is named by its token. The AI layer
token has its own caption. README, ARCHITECTURE and a tokens comment say what
the code now does.

Why the contact fix mattered: Phase 2 moved the routes card below the form on
a phone with `order`, but the form's reveal was still keyed to that card. On
a real phone with motion enabled the whole form sat at opacity 0 while it was
the thing on screen, until the card a full screen further down came into
view. Measured: at 390x844 the form occupied 101 to 816px of the viewport and
was invisible.

Decisions, continuing the numbering above:

- D9 Tail: upright. A synthesised oblique is a face the site does not load; the emphasis is the accent colour and the 600 weight step. One line in typography.css reverts it.
- D10 Fallback faces: Arial only, because it is on every Windows, macOS and iOS device and its metrics could be measured here. No Android stand-in: Roboto was not on this machine to measure, and a wrong size-adjust is worse than none. Self-hosting was not taken; it remains the larger win and is listed below.
- D11 The AI layer caption: "Milestone planning and photo verification under both surfaces", built from the summary's own words rather than a new claim.

Left open: the uppercase copy still in the data (see Still outstanding), and
the residual layout shift below the fold that an average-width match cannot
remove (also below).

### 2026-08-30: the tab bar redesign

The phone bottom navigation only. Each tab was a numeral over a label with a
lit rail above the current one; it is now an icon in a pill over the label,
the way a native tab bar marks place. The show condition, the z-index, the
nav's aria-label, and the scroll-spy and router wiring are unchanged, and
nothing at 920px and wider moved. Checked without a browser: lint and
Prettier clean, label widths computed from the Hanken advance widths, and the
new glyphs' winding checked by shoelace.

What changed: the bar is 64px plus the home-indicator inset (56px on a phone
held sideways), in the header's translucent recipe with a 0.16 hairline and
no shadow, and --tab-bar-space reserves exactly that box. Each tab is a
full-height column, 63px under the hairline, with a 56x32 pill holding a 24px
glyph and an 11px Hanken label. The current tab fills the pill with the
accent at 0.14 (0.2 in dark) and sets icon and label in the accent ink; a
section already read keeps its icon in the text colour. The pill scales to
0.94 on press, and not under reduced motion. aria-current is "page". Four
glyphs joined icon.js (house, folder, briefcase, award); Contact reuses the
envelope.

Decisions, continuing the numbering above:

- D12 Label size: 11px, and 10.5px below 360px only. Credentials measures 57px at 11px against 56px of room in a 320px tab; at 10.5px it is 55.
- D13 Sideways: the bar is 56px and the tab's block padding halves to 4px, because 55px under the hairline holds the pill, the gap and the label with nothing to spare.
- D14 Contact's glyph is the existing envelope. A second envelope would have been the same drawing under a new name.
- D15 The pill tint is a token, --tab-bar-pill, with its light and dark values in tokens.css, so no component file branches on the theme.
- D16 The focus ring is the site's own, drawn 4px inward, so it never runs off the bottom of a screen that has no inset.
- D17 The press is the pill's own 0.94 rule rather than the 0.985 recipe in utilities/touch.css, which scales a whole control.

### 2026-08-30: projects parity, contact tidy, desktop smooth scroll

Twelve commits from one recon report (`recon-2026-08-30.md`, kept out of the
repo), run one batch per reply and checked on localhost between each. Projects,
the Contact ending, and the two hero calls to action. Experience and Credentials
were not touched.

What changed: the identity chips lost their numbers and the middot with them,
and the 74ch reading measure moved off `.project__header` onto its three text
children, so the identity line spans the card content box on both cards instead
of stopping at the measure on one of them. Below 440 that line is two
deterministic rows: chip and rule, then the date left under it. The TranspiraFund
stack is five sentence-case groups and 24 chips, rendered without product marks.
The compact card's footer reads badge left, link right. The DataCamp link lost
its trailing `/edit`. Contact lost its footer entirely, so the routes card closes
the page, and the availability card fills the column below 900. The two hero
actions navigate through the router rather than through the browser's fragment
step, and the modified-click guard the header and the tab bar each carried is now
one export in `js/core/dom.js`. Every em dash in a user-facing string is gone.

Left open: the comments and the docs prose still carry em dashes, and the hero
availability signal is deferred rather than dropped. Both are below.

Decisions, continuing the numbering above:

- D18 Project numerals removed, and the middot separator with them: two cards are not a sequence, so `01` and `02` carried no information. `padCount` stays in core/format.js, because Experience still numbers its systems.
- D19 The 74ch measure moved off `.project__header` onto its title, summary and roles. The header also holds the identity line, which is why one card's line stopped at the reading measure while the other ran to the card edge.
- D20 Below 440 the identity line is two rows on both cards, stated as `flex: 1 0 100%` on the date rather than left to wrap. Wrapping depended on how long each card's own chip and date happened to be, so the two disagreed at 320, 360 and 390.
- D21 Badge left, link right, in a card footer that carries both. The case study footer holds only its status block, so there is nothing there for the convention to order and it was left alone.
- D22 The DataCamp URL is the notebook without the trailing `/edit`, so a logged-out visitor lands on the notebook rather than an editor. Supersedes that part of D4.
- D23 Contact's byline and its whole footer are gone, landmark included; the routes card closes the page and there is no `contentinfo` on the site any more. Supersedes D8. A colophon with a source link was built in `1e2810c` and removed in `4d71085` inside this same session, so neither commit is live work.
- D24 The availability card fills the column below 900 through one declaration, `justify-self: stretch`. `display` needed no change: a grid item is blockified, so the `inline-flex` above it already computed to `flex`.
- D25 The hero availability signal is deferred, not dropped. Below 440 the portrait is 128px wide at a 320 viewport, and `CEBU CITY, PHILIPPINES` alone needs a 204px figure to stay on one line, so a dot plus "Open to work" cannot share that row.
- D26 The two hero actions route through `onNavigate`, as the header nav and the tab bar always have. They stay real links and only a plain left click is taken over. `isModifiedClick` is one export in `js/core/dom.js` rather than three copies, and `chapterById` retired with the change.
- D27 `stackGroups` is five sentence-case groups and 24 chips, which clears D2 for that data. Marks are off in that block through a `mark: false` option on `createChip`: only two labels were in the logo map, and a mark on those two singled them out for a reason a reader cannot infer. SDKs, CLIs, build tooling, secret storage, Zod and sharp came out as plumbing that other chips already imply. `ae0c8a5`, `c5606e8`, `363498c`.
- D28 Every em dash in a user-facing string is now a middot or a full stop: ten of them, across `index.html`, `js/data/navigation.js` and `js/data/profile.js`. `acd9e28`. Comments and docs prose were deliberately left, and are on the outstanding list.
- D29 The role line under "Team of four" is prose, not the mono label recipe beside it: family, size and tone are the summary's, because it is a sentence and that recipe is for three words. It sits on its own row inside the roles row through a 100% flex basis, and inside the same 74ch measure as the title and the summary.
- D30 The project management track now matches the project card it describes: four members, not three, and the Cebu City engineering division that sponsored the capstone rather than "a real government client". It was neither a client relationship nor a three person team, and the card has said "Team of four" all along.
- D31 The identity line is one row at every width on all three cards, and one component, `identity-line`, rather than a copy in each of two section files. Supersedes D20, whose two-row block below 440 is gone. D18 removed the numeral prefix that caused the original 20px stub at 412, so the one-row form fits there with a real line and the two-row rule had stopped solving anything; what it did instead was make the project cards read as broken next to the Experience card directly below them, which kept chip, rule and date on one row at the same width. The row is `flex-wrap: nowrap` with the chip and the date at `flex: none` and `white-space: nowrap`, so the date can never stack under the chip and the rule gives ground first; the rule's old `min-width: 20px` is `0` for the same reason, because a floor on the only item free to shrink widens the row past the card instead of holding a minimum, and the card's `clip-path` then eats the date. At 360 and under, one compact step keeps the longest pair ("Capstone project" with "2025 to 2026") on its row: `--text-eyebrow-compact` at 10px, 0.12em tracking, 4px 8px on the chip, 8px gaps, applied to the Experience card as well because a card that held its size while the two above it shrank would break the very thing the component exists for. That 10px is the only value allowed below the 11px floor stated in typography.css, and the floor comment now says so. At 320 even the compact recipe leaves the longest pair about 12px of rule, so the rule is hidden there and the chip and the date hold the two ends on their own; the auto margin on the date, which was on the Projects copy alone and was doing nothing while the rule was present, is what keeps it flush right.
- D32 The AI layer chip reads "Claude Sonnet (photo verification)". "Vision" was doing the work of the parenthesis beside it: photo verification is vision, said in the reader's words rather than the vendor's.

### 2026-12-11: UI redesign, booking sheet, and completion certificate

Shipped on `main` through `44bb45c`, bringing the site to its current visual
and interactive architecture:

- **Credentials and CV sync (`173e305`, `7a26070`):** Added the DataCamp
  Associate Data Engineer certification (`DEA0019462509179`), refreshed the CV
  PDF and WebP page renders as one bundle, and codified the Content Parity
  Matrix in `.agents/skills/content-data-editor/SKILL.md` and `AGENTS.md`.
- **Portfolio UI redesign (`e063c73`):** Consolidated the four-hue AAA surface
  system (`--surface-0/1/2`, `>= 7.0:1` contrast) on a unified 1200px layout
  axis, updated positioning to `Business Systems, Automation & Data Solutions`,
  replaced the hero typewriter with word-split headline reveals plus a 12-tool
  Core Stack marquee (`antigravity`, `claude-code`, `typescript` logos added),
  promoted TranspiraFund to a flagship spotlight opening a native
  `<dialog class="modal-sheet">` case study (`js/sections/projectsDialog.js`),
  split Experience into `experiencePanel.js` (two-column Overview with quick
  system jumps + collapsible NDA pill), and reorganized Credentials into three
  equal segmented tabs (Overview, Tracks, Skills) with a 4-domain capability
  grid.
- **Cal.com interview booking sheet (`c794b41`, `74c2a1c`):** Turned the
  Contact card into a segmented `Send a message` / `Book a call` switcher
  (`js/sections/contact.js`), keeping the Web3Forms form intact (and aligning
  the hCaptcha + Submit row) while adding a two-step Cal.com scheduling flow
  (`js/core/booking.js`, `js/sections/contactBooking.js`,
  `js/sections/contactBookingDialog.js`) with a `15m`-`60m` duration radiogroup
  synced two-way with the responsive `.modal-sheet--booking` dialog header,
  on-demand script loading, dark/light AAA theme sync, and a direct `cal.com`
  fallback.
- **Benchmark365 internship completion certificate (`44bb45c`):** Added a
  completion certificate pill beside the NDA pill in the Experience role header
  (`js/sections/experienceCert.js`) opening a lazy-loaded native dialog viewer
  (`js/sections/experienceCertDialog.js`, `.modal-sheet--cert`) for
  `assets/img/experience/benchmark365-certificate.webp` (`2338x1700`) with
  `1x Fit` / `2x Zoom`, focal scroll centering, touch double-tap zoom, and
  desktop drag-to-pan.

### 2026-12-25: UI craft overhaul and light-surface pass (`main`, `fae22b0`)

Merged onto `main` through `fae22b0` (`d9ebbb5` through `fae22b0`) across Dark
and Light themes and seven desktop, tablet, and phone viewports:

- **1-page US Letter CV and streamlined viewer (`d9ebbb5`):** Rebuilt the CV
  bundle to a 1-page ATS PDF paired with a crisp 300 DPI `2550x3300` lossless
  WebP sheet displayed directly at fit-width reading scale in `cvViewer.js`.
- **Editorial craft, motion, and ring-shadow system (`9e176e3`):** Migrated
  surfaces to translucent ring shadows (`--ring-*`) with dark-mode specular top
  edges, tuned `--ease-out-expo` micro-motion, added 2D gliding `.tabs__thumb`
  indicators (`tabs.js`), interruptible WAAPI `crossfadePanel()` (`motion.js`),
  and `@starting-style` native `<dialog>` transitions, reshaped Home into the
  Centered Portrait Editorial Triptych (`>= 1024px`) with the quiet 12-tool Core
  Stack marquee, converted Experience diagrams to one-shot `playTimelineOnScroll`
  execution draw-in with bidirectional `experienceStack.js` tracing, and
  removed decorative numeric `01 /` section prefixes.
- **Widescreen 1920px calibration and interactive project proof (`c4e3b6a`, `c0bc077`):**
  Stepped `.well` to `1320px` at `>= 1600px`, added scroll-aware elevation on
  `.header--scrolled`, built the 4-surface TranspiraFund Live Surface Preview
  Stage (`projectsPreview.js`, `projectsPreviewFrames.js`,
  `projectsPreviewArch.js`, screenshot-ready via `previewImage`), differentiated
  secondary Bento cards with Telemetry Instrument and Editorial Folio visual
  plates (`projectsCardVisual.js`), and docked the Experience `Built with` bar
  into a single-screen desktop blueprint cockpit (`>= 920px`).
- **Final forensic bug scan, executive case study, and cockpit polish (`7f1341c`):**
  Eliminated scroll sky-blue/autofill/flash artifacts by adding
  `createScrollHoverGuard()` in `js/core/motion.js` (suppressing synthetic
  `mouseenter` strobing during scroll without ever dropping an explicit pinned
  tool), removing `backdrop-filter: saturate(140%)` bleed from `.header--scrolled`
  and `.tab-bar`, switching `.header__progress-bar` to `var(--accent-ink)`,
  clearing GSAP inline `transform`/`opacity` via `clearProps` in `animate.js`,
  softening the `.diagram__scroll` dot-grid `radial-gradient`, styling
  `:autofill` / `:-webkit-autofill` in `form.css`, and neutralizing the dark-mode
  hCaptcha mount flash. Consolidated TranspiraFund onto a single context-aware
  `Explore case study` CTA opening the widened 2-column executive brief overlay
  (`.modal-sheet--case-study`) with optical Problem/Solution polarity, moved the
  Experience `Replay flow` / `Clear highlight` control inside the docked
  `Built with` toolbar beside left-aligned viewer instructions, and synced
  `docs/ARCHITECTURE.md` and `docs/HANDOFF.md`.
- **Mouse-wheel scroll smoothness and full-color Core Stack logos (`32e1176`):**
  Replaced native uninterruptible smooth scrolling in `js/core/router.js` with a
  clamped, cancellable `requestAnimationFrame` scroller that cancels on Tick 0
  for `wheel`/`touchstart`/`pointerdown`/scroll-key input and guards
  `restoreInitialPosition()` against early scrolling during the preloader.
  Added `ScrollTrigger.config({ ignoreMobileResize: true })` in
  `js/core/animate.js`, reserved `.contact-form__captcha`'s pre-mount height
  (`78px`, `64px` at `< 380px`) with explicit `[hidden]` fail-open collapse,
  removed implicit `overflow-y: auto` and desktop `scroll-snap-type` from
  `.diagram__scroll` and `.tabs--segmented`, added `{ preventScroll: true }` to
  dialog focus open/close transitions, and restored full-color Core Stack logos
  at rest on the `42s` marquee in `css/sections/home.css`.
- **Experience layout, 2x2 grid, and pager refinement (`66c7943`):**
  Updated `roles[0].summary` in `js/data/experience.js` to match calibrated CV
  positioning, shortened system labels shared by the full-width 3-column top
  switcher (`>= 640px`, single-line stack `< 640px`) and bottom wrapping
  Prev/Next pager, tightened the 2-zone role header and overview grid, combined
  system status into a unified 2-zone header above the dot-grid cockpit, and
  reorganized Problem/Solution/What I built/What made it hold into a balanced
  2x2 architectural grid matching `#case-study-transprafund` optical polarity.
  Extracted the cancellable rAF scroller into `js/core/scroll.js` (used by both
  `js/core/router.js` and `js/sections/experience.js`), extracted cockpit and
  pager controls into `js/sections/experienceControls.js`, added
  `preventScroll` support to `tabs.focusTab()`, and updated forced-colors,
  active press, and reduced-motion utilities.
- **Portrait deterrence, inline NDA notice, and row-unified breakdown (`2541cda`):**
  Added silent casual save deterrence strictly scoped to the `#home` portrait
  (`draggable="false"`, default cursor, `user-select: none`,
  `-webkit-user-drag: none`, `-webkit-touch-callout: none`, and a scoped
  `contextmenu` listener cleaned up in `destroy()`). Retired the Benchmark365
  NDA dropdown pill and collapsible drawer in favor of a single quiet inline
  `.experience__nda-notice` below `.experience__role-overview`, and upgraded
  `Certificate of completion` into the sole high-affordance `View certificate`
  outline action button (`.experience__cert-btn`). Unified Experience 2x2 Row 2
  (`What I built` and `What made it hold`) on `--surface-1` and added a matching
  muted-slate left rail to `The problem` in both Experience and
  `#case-study-transprafund`, with forced-colors and reduced-motion updates.
- **Scroll-hover guard, form autofill bleed fix, and wrapped case-study chips (`2541cda`):**
  Hardened `createScrollHoverGuard()` in `js/core/motion.js` (configured via
  `SCROLL_HOVER` in `js/core/constants.js` with `settleMs: 140`, mounted in
  `js/main.js` and `js/sections/experienceStack.js`) and coordinated it via
  `setProgrammaticScroll()` in `js/core/scroll.js` (including instant
  reduced-motion jumps). It now locks unconditionally on `wheel`, `scroll`,
  scroll-key `keydown`, scrollbar-gutter/middle-button `pointerdown`, and
  programmatic scrolls; stays locked while `event.buttons !== 0` or within the
  `140ms` settle window (resetting the drift anchor); and unlocks on deliberate
  `>= 4px` mouse/pen `pointermove` or settled non-touch `pointerdown`. Gated
  scrollable `:hover` rules with zero-specificity
  `:where(html:not(.is-scrolling))` across `css/` while leaving `:focus-visible`
  and shell chrome ungated. Switched non-clickable `.card--bento:hover` to
  neutral `var(--ring-elevated)` with no lift in `css/components/card.css`,
  added `background-clip: padding-box` and `box-shadow 0s, background-color 0s
999999s` autofill transitions in `css/components/form.css` plus the matching
  reduced-motion `transition-delay` exemption in `css/utilities/motion.css`,
  removed click-to-focus `:focus-visible` traps on `.project-preview__panel`
  (blurs pointer focus on pointer completion, preserving drag-selection and
  keyboard `Tab`), `.experience__panel` and `.credentials__view` (`tabindex`
  removed, matching `.contact__panel`), and desktop `.diagram__scroll`
  (sets `tabindex="0"` only when horizontally scrollable), and enabled
  clean wrapping inside `.project-dialog__stack-group` in
  `css/sections/projects.css`.
- **Light-mode neutral architectural gray palette (`fae22b0`):** Shifted
  `:root` Light-mode tokens in `css/base/tokens.css` away from cool blue-slate
  tints to neutral architectural gray (`--surface-0: #f7f7f8`,
  `--header-bg: rgba(247, 247, 248, 0.92)`, `--surface-1: #fff`,
  `--surface-2: #f2f2f3`, `--seg-track: #f3f3f4`, `--seg-active: #fff`,
  `--text: #111113`, `--muted: #48484d`, `--line-rgb: 24, 24, 27`, and
  `--sheet-scrim: rgba(var(--line-rgb), 0.46)`), and synced
  `CSS_VARS_PER_THEME.light['cal-bg-emphasis']` in `js/core/booking.js` to
  `#f2f2f3`. Neutralized the `Available · GMT+8` badge (`.availability` in
  `css/sections/contact.css`) to `background: var(--surface-1)` and
  `box-shadow: var(--ring-surface)` while keeping `.availability__status` text
  on `var(--ok-ink)`. Removed blue `rgba(var(--accent-rgb), ...)` hover and
  `:focus-visible` washes on secondary controls (`css/components/diagram.css`,
  `css/components/tabs.css`, `css/sections/contact.css`,
  `css/sections/experience.css`), moved `.tabs__tab--selected` to `--surface-2`
  - `--text` + `--ring-elevated` with transparent segmented tab hover, and
    reserved `--accent-ink` + `--ring-accent` on `--surface-1` for active pinned
    states (`.chip--stack.chip--stack-active`,
    `.diagram__action--clear .diagram__action-pill`).

### The log so far

Read newest first. Use these as the pattern for anything new.

| Message                                     | What it covered                                                                                                                                                                                                                                                                                                                         |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Neutralize light surfaces`                 | Shifted Light-mode tokens to neutral gray (`#f7f7f8`, `#f2f2f3`, `#f3f3f4`, `#111113`, `#48484d`, `--line-rgb: 24, 24, 27`), synced Cal.com `cal-bg-emphasis`, neutralized the `Available · GMT+8` badge shell, and removed blue hover washes on secondary controls                                                                     |
| `Polish portrait and scroll`                | Added scoped `#home` portrait save deterrence, replaced the NDA drawer with an inline notice plus `View certificate` outline button, unified Experience Row 2 on `--surface-1` with a left rail on Problem cards, hardened `createScrollHoverGuard()`, fixed autofill bleed, and removed click-to-focus traps                           |
| `Refine experience layout`                  | Extracted `js/core/scroll.js` and `js/sections/experienceControls.js`, tightened the Experience header and 2x2 architectural grid, added wrapping Prev/Next system pager, and added `preventScroll` to `tabs.focusTab()`                                                                                                                |
| `Fix scroll and logos`                      | Added cancellable rAF smooth scrolling in `js/core/router.js`, reserved `.contact-form__captcha` height, added `ScrollTrigger.config({ ignoreMobileResize: true })`, and restored full-color Core Stack logos on the 42s marquee                                                                                                        |
| `Fix scroll and polish`                     | Added initial `createScrollHoverGuard()`, removed `saturate(140%)` header bleed, unified `Explore case study` executive brief overlay, moved `Replay flow` / `Clear highlight` into the docked `Built with` toolbar, and cleared GSAP inline props                                                                                      |
| `Polish UI and blueprint`                   | Docked Experience `Built with` bar into a single-screen desktop blueprint cockpit, polished Bento and spotlight stage framing, and refined Credentials/Contact spacing                                                                                                                                                                  |
| `Polish widescreen and projects`            | Added `1320px` widescreen `.well` step (`>= 1600px`), `.header--scrolled` elevation, TranspiraFund Live Surface Preview frames (`projectsPreviewFrames.js`, `projectsPreviewArch.js`), and Telemetry/Editorial Bento visual plates (`projectsCardVisual.js`)                                                                            |
| `Save hero craft baseline`                  | Introduced translucent `--ring-*` surface tokens, `--ease-out-expo` motion, 2D gliding `.tabs__thumb`, WAAPI `crossfadePanel`, Centered Portrait Editorial Triptych hero, one-shot Experience SVG draw-in + `experienceStack.js` tracing, and updated UI/UX + diagram skills                                                            |
| `Rebuild CV and viewer`                     | Replaced the 2-page CV bundle with a 1-page US Letter ATS PDF + 300 DPI `2550x3300` lossless WebP sheet rendered at fit-width reading scale in `cvViewer.js`                                                                                                                                                                            |
| `Sync architecture handoff docs`            | Synced `docs/ARCHITECTURE.md` and `docs/HANDOFF.md` after the UI redesign, booking sheet, and completion certificate releases                                                                                                                                                                                                           |
| `Add internship completion cert`            | Added the Benchmark365 completion certificate pill (`experienceCert.js`), lazy-loaded `1x Fit` / `2x Zoom` native dialog viewer (`experienceCertDialog.js`, `.modal-sheet--cert`), and `assets/img/experience/benchmark365-certificate.webp`                                                                                            |
| `Align captcha submit row`                  | Aligned the hCaptcha widget and Submit button row inside `contactForm.js`, `css/components/form.css`, and `css/sections/contact.css`                                                                                                                                                                                                    |
| `Add interview booking sheet`               | Added segmented `Send a message` / `Book a call` tabs in Contact, on-demand Cal.com embed wrapper (`js/core/booking.js`), duration radiogroup setup (`contactBooking.js`), and theme-synced `.modal-sheet--booking` dialog (`contactBookingDialog.js`)                                                                                  |
| `Simplify portfolio readm`                  | Trimmed `README.md` to match the redesigned portfolio scope (commit subject kept verbatim)                                                                                                                                                                                                                                              |
| `Update portfolio readme`                   | Synced `README.md` with the redesigned UI and updated stack                                                                                                                                                                                                                                                                             |
| `Redesign portfolio UI`                     | Full UI redesign across 57 files: AAA surface tiers, 1200px axis, updated positioning copy, word-split hero + 12-tool Core Stack marquee, TranspiraFund spotlight + native `<dialog class="modal-sheet">` (`projectsDialog.js`), Experience overview (`experiencePanel.js`) + NDA pill, and 3-tab Credentials with 4-domain Skills grid |
| `Add content parity rules`                  | Added the Content Parity Matrix to `.agents/skills/content-data-editor/SKILL.md` and referenced it from `AGENTS.md`                                                                                                                                                                                                                     |
| `Update cert and CV`                        | Added DataCamp Associate Data Engineer certification (`associate-data-engineer.webp` + `-800.webp`) and refreshed the CV PDF and page WebP renders together                                                                                                                                                                             |
| `Simplify portfolio readme`                 | Tightened `README.md` structure and removed redundant prose                                                                                                                                                                                                                                                                             |
| `Align portfolio readme`                    | Aligned `README.md` tables and overview with current repository structure                                                                                                                                                                                                                                                               |
| `Sync project documentation`                | Synced `docs/ARCHITECTURE.md` and `docs/HANDOFF.md` with the post-harness architecture                                                                                                                                                                                                                                                  |
| `Prune dead modal code`                     | Removed the unused `.modal--panel` bottom sheet variant, dead `slide-up` keyframes, legacy `-webkit-overflow-scrolling`, and unused `CV_VIEWER_ID` and `DATACAMP_NOTEBOOK_URL` exports; `modal.js` now serves only the `zoom` lightbox                                                                                                  |
| `Move nav label data`                       | Moved the hardcoded `Sections` `aria-label` from `header.js` and `tabBar.js` into `navigationCopy.sectionsLabel` in `js/data/navigation.js`                                                                                                                                                                                             |
| `Sync captcha theme toggle`                 | Observed `data-theme` on `<html>` in `contactForm.js` and added `removeCaptcha` in `core/captcha.js` so theme switches cleanly re-render the hCaptcha widget in the active palette                                                                                                                                                      |
| `Inject router navigation data`             | Passed `chapters` and `indexForRoute` from `js/main.js` into `createRouter()`, removing `js/core/router.js`'s upward import from `js/data/navigation.js`                                                                                                                                                                                |
| `Add Antigravity harness`                   | Added `AGENTS.md`, five domain skills under `.agents/skills/` (including the `check-layers.mjs` architecture guard), and pre/post-edit verification hooks under `.agents/hooks/`                                                                                                                                                        |
| `Upgrade linter tooling`                    | Migrated to ESLint 10 flat config (`eslint.config.mjs`), upgraded Stylelint 17 and Prettier 3.10, cleaned `.gitignore`, `.gitattributes`, and `robots.txt`, and updated `tools/shot.ps1`                                                                                                                                                |
| `Add analytics project card`                | Added the third project card (`MSP Service Desk Analytics`, compact kind, Live status, Streamlit link), added the Python chip logo (`assets/img/logos/python.webp`), and made `identityLine` periods optional (undated cards keep their full rule at 320px)                                                                             |
| `Remove scroll cue`                         | The SCROLL label, its rule and the cue-slide keyframe go; the hero closes on the stats row and its bottom spacing is the section padding alone                                                                                                                                                                                          |
| `Restore availability pills`                | The header chip and the Contact card are back where they were, with their original text and visibility, reversing the hero eyebrow line; only the dots stay gone                                                                                                                                                                        |
| `Restore contact action`                    | Get in touch is back as the third hero action in the ghost variant, reversing `Trim hero actions`; the row is one per row below 560 and one row of three above it                                                                                                                                                                       |
| `Trim about copy`                           | The About paragraph ends at the Anthropic API sentence; the certifications keep their own cards and the target roles stay in the Contact paragraph                                                                                                                                                                                      |
| `Trim hero actions`                         | The hero offers View projects and View CV; the jump to the contact form goes, since the nav, the phone tab bar and the end of the scroll all already reach it                                                                                                                                                                           |
| `Reduce hero motion`                        | The hero line types once and its caret settles instead of blinking forever, and the loading screen resolves as it splits rather than 920ms later; the hold, delete and restart timings retire with the loop                                                                                                                             |
| `Remove dead tokens`                        | `--accent-dot`, `--accent-glow`, `--text-body-lg` and `--z-zoom` had no consumer anywhere in css/, js/ or index.html                                                                                                                                                                                                                    |
| `Fix credentials duplicates`                | The capstone team size is stated once, in the bullet that carries the sponsor with it, and track 02 names the SQL Associate by id instead of re-stating its title, issuer and status                                                                                                                                                    |
| `Fix layout alignment`                      | A dead 14px lead margin, a duplicated submit height, both project shells through createCard, the tree's unreachable reset, and `min-width: 0` on the contact grid so the hCaptcha iframe stops widening the page by two pixels at 320                                                                                                   |
| `Rewrite about copy`                        | The About paragraph says what I build, where I built it, and what I am looking for; the repeated counts, location and reply promise go from every place but their keeper                                                                                                                                                                |
| `Remove practices section`                  | The PRACTICES skill group and its label go; Skills is two evidenced tool inventories, and every claim the group made is made with evidence elsewhere                                                                                                                                                                                    |
| `Remove status dots`                        | The dot component and its four usages go; availability reads once as text at the top of the hero, and the two status blocks become labelled blocks                                                                                                                                                                                      |
| `Rename TranspiraFund role`                 | The capstone role reads Full Stack Web Developer, and React Native leaves my tech stack; the project stays a web and mobile system                                                                                                                                                                                                      |
| `Add CV viewer overlay`                     | View CV opens the two page renders in a native dialog instead of a new tab; the hero drops Download CV, which the viewer toolbar now carries                                                                                                                                                                                            |
| `Add View CV control`                       | A View CV link beside Download CV, opening the PDF in a new tab; the action row is two columns from 560 up so four never strand one                                                                                                                                                                                                     |
| `Update CV PDF`                             | The September 2026 cut, same path and filename so every link holds; its certifications are the two earned ones instead of one in progress                                                                                                                                                                                               |
| `Align portfolio copy`                      | The sponsor office is the Construction Services Division in all four strings, and the notebook card is dated August 2026, both matching the CV                                                                                                                                                                                          |
| `Add SQL Associate certification`           | The second featured certification, with the certificate page as its proof image, and the data analytics track cert marked earned                                                                                                                                                                                                        |
| `Rename Sonnet chip`                        | The AI layer chip drops "vision": photo verification already says it, in the reader words rather than the vendor ones                                                                                                                                                                                                                   |
| `Match identity lines`                      | The identity line is one component on all three cards, one row at every width, compact at 360 and under; D20 two-row block gone                                                                                                                                                                                                         |
| `Fix track copy`                            | The project management track reads four members and a sponsoring division, matching the TranspiraFund card                                                                                                                                                                                                                              |
| `Add role line`                             | One sentence under "Team of four" on how the team was run, set as prose inside the roles row                                                                                                                                                                                                                                            |
| `Update handoff log`                        | This entry                                                                                                                                                                                                                                                                                                                              |
| `Route hero actions`                        | The two hero calls to action navigate through the router; `isModifiedClick` hoisted into core/dom.js and `chapterById` retired                                                                                                                                                                                                          |
| `Remove contact footer`                     | The footer goes entirely, landmark included; the routes card closes the page                                                                                                                                                                                                                                                            |
| `Widen availability card`                   | `justify-self: stretch` below 900, so the card shares the form fields left edge and width                                                                                                                                                                                                                                               |
| `Replace footer byline`                     | A colophon and a source link, superseded by `Remove contact footer` in the same session                                                                                                                                                                                                                                                 |
| `Reorder card footer`                       | Badge left and link right on the compact card; the link stays inside its paragraph so the underline survives                                                                                                                                                                                                                            |
| `Widen identity line`                       | The 74ch measure moved onto the header text children, and a two-row identity line below 440                                                                                                                                                                                                                                             |
| `Drop project numerals`                     | `01` and `02` and the middot out of the identity chips, and the index argument out of four modules                                                                                                                                                                                                                                      |
| `Sweep visible dashes`                      | The ten em dashes in user-facing strings become middots and full stops                                                                                                                                                                                                                                                                  |
| `Drop sharp chip`                           | `sharp (photo stamping)` out of the Backend group                                                                                                                                                                                                                                                                                       |
| `Fix notebook link`                         | The DataCamp URL loses its trailing `/edit`                                                                                                                                                                                                                                                                                             |
| `Drop stack marks`                          | A `mark: false` option on `createChip`, so the BUILT WITH block renders as plain text                                                                                                                                                                                                                                                   |
| `Rewrite stack groups`                      | Five sentence-case groups replacing four uppercase ones on the TranspiraFund card                                                                                                                                                                                                                                                       |
| `Update handoff log`                        | The tab bar redesign entry                                                                                                                                                                                                                                                                                                              |
| `Redesign tab bar`                          | Icon pills over labels in a 64px translucent bar; numerals and rail gone; the pill is the indicator and a visited icon takes the text colour                                                                                                                                                                                            |
| `Add nav icons`                             | House, folder, briefcase and award glyphs on the 24 grid, and an `icon` field per chapter; Contact reuses the envelope                                                                                                                                                                                                                  |
| `Update handoff log`                        | The follow-up pass entry                                                                                                                                                                                                                                                                                                                |
| `Correct stale notes`                       | README's Projects row, ARCHITECTURE's shell and content tables, and the brand-gradient comment in tokens.css, each saying what the code does now                                                                                                                                                                                        |
| `Caption AI layer`                          | The AI layer token carried the Shared foundation caption; it now has its own, in the summary's words                                                                                                                                                                                                                                    |
| `Name surfaces panel`                       | The TranspiraFund tabpanel takes `aria-labelledby` from the selected token, as the Experience and Credentials panels already did                                                                                                                                                                                                        |
| `Fix contact reveal`                        | The form and the routes card each reveal on their own trigger; the shared one sat below the fold on a phone and held the form invisible                                                                                                                                                                                                 |
| `Refresh OG card`                           | `tools/og-card.html` in the two families and the current dark tokens; `og-cover.jpg` regenerated from it                                                                                                                                                                                                                                |
| `Compact zoom bar`                          | The lightbox bar on a phone: eyebrow hidden below 700px and block padding on the scale, 135px down to 104                                                                                                                                                                                                                               |
| `Raise link target`                         | The compact card's Open notebook link is a 44px row, the one target on the page that was still under the floor                                                                                                                                                                                                                          |
| `Add fallback faces`                        | Four metric-matched local Arial stand-ins behind Hanken and Sora; the hero no longer moves when the web fonts land                                                                                                                                                                                                                      |
| `Add metrics tool`                          | `tools/font-metrics.js`: reads head, hhea, OS/2, cmap and hmtx from a TTF and prints size-adjust and the three overrides                                                                                                                                                                                                                |
| `Keep tail upright`                         | `font-style: normal` on the headline tail; Sora has no italic and the `<em>` default was a synthesised slant                                                                                                                                                                                                                            |
| `Rename tail class`                         | `serif-tail` is `display-tail`; the serif left in the font consolidation                                                                                                                                                                                                                                                                |
| `Format sections`                           | Prettier over the three modules the Phase 2 pass left unformatted                                                                                                                                                                                                                                                                       |
| `Update handoff log`                        | The Phase 2 pass entry                                                                                                                                                                                                                                                                                                                  |
| `Mark visited tabs`                         | A section already read keeps a faint trace of the marker in the phone tab bar                                                                                                                                                                                                                                                           |
| `Prune dead code`                           | Card, tab, dot and eyebrow variants with no consumer, two z-index tokens, unread system summaries; the cue keyframes moved to animations.css                                                                                                                                                                                            |
| `Consolidate fonts`                         | Two families from Google Fonts instead of four; labels are Hanken in the label recipe; the serif tail is Sora 600; body 16px                                                                                                                                                                                                            |
| `Desaturate dark accents`                   | Dark accent, green and red inks about 15 percent less saturated, each still above 8:1 on its ground                                                                                                                                                                                                                                     |
| `Group project cards`                       | Both projects in one card shell with a numbered identity line and a hairline footer; a sticky identity strip on phones                                                                                                                                                                                                                  |
| `Snap spacing scale`                        | Off-scale paddings and gaps moved to tokens; the section gap tighter on phones; eyebrows closer to what they label                                                                                                                                                                                                                      |
| `Tidy contact ending`                       | The footer is a contentinfo landmark; on a phone the form comes before the routes; a tighter footer gap                                                                                                                                                                                                                                 |
| `Tidy microcopy`                            | Sentence case in the data with uppercase kept in CSS; shorter hints and labels; nav labels uppercased by the stylesheet                                                                                                                                                                                                                 |
| `Add DataCamp card`                         | A compact card for the guided project, second in the list, with its notebook link and a Completed badge                                                                                                                                                                                                                                 |
| `Add segmented tabs`                        | Experience opens on an Overview token inside the role card; TranspiraFund surfaces use the same control and gain an AI layer token                                                                                                                                                                                                      |
| `Tighten nested radii`                      | Chip logos and the certificate thumb no longer rounder than the container they sit in; chip borders one step lighter                                                                                                                                                                                                                    |
| `Flatten gradients`                         | The frame wash, section hairline and scroll cue are flat tints; the ambient wash, portrait ring and progress bar remain                                                                                                                                                                                                                 |
| `Retire pure white`                         | Near-white and near-black tokens where #fff and rgba(0, 0, 0) were, except the white logo ground                                                                                                                                                                                                                                        |
| `Add link glyphs`                           | External and download icons as inline SVG, noreferrer on every new-tab link, underlined text links in running copy                                                                                                                                                                                                                      |
| `Raise touch targets`                       | Availability chip, tabs, zoom buttons, skip link and primary buttons at or above 44px; full-width submit on a phone; focusable diagram scroller                                                                                                                                                                                         |
| `Center phone portrait`                     | The phone hero as a centred circle in the brand ring, portrait first, preloaded from the head, no entrance tween; hero logo chips eager                                                                                                                                                                                                 |
| `Add thumbnail source`                      | An 800px credential thumbnail behind `srcset`/`sizes`; a client at DPR 2 or less takes 48KB where it used to take 188KB                                                                                                                                                                                                                 |
| `Fix modal lock`                            | The scroll lock named body and so never reached the viewport; the zoom body now fills its dialog, so the certificate centres on a phone                                                                                                                                                                                                 |
| `Raise touch targets`                       | Tab buttons and the wordmark to the 44px floor through `.target`; nav links get a 44px hit area without a 44px box, so the underline stays put                                                                                                                                                                                          |
| `Shrink landscape portrait`                 | The hero portrait and its grid track sized from viewport height on a phone held sideways, where the frame was taller than the screen                                                                                                                                                                                                    |
| `Cap dialog height`                         | `min(88svh, 100%)`, so a dialog cannot be taller than the screen it is centred in once the backdrop's own padding is counted                                                                                                                                                                                                            |
| `Inset for cutouts`                         | One rule answering `env(safe-area-inset-left/right)` for the header, tab bar, well and dialogs, via an `--edge-pad` each states for itself                                                                                                                                                                                              |
| `Key shell to height`                       | The phone shell keyed to a short touch screen as well as a narrow one, so a landscape phone keeps its tab bar instead of taking the desktop nav                                                                                                                                                                                         |
| `Unstick credentials tabs`                  | The Credentials tab strip was sticky underneath the header and never once visible; it sits in normal flow now                                                                                                                                                                                                                           |
| `Drop SQL chip`                             | Hero tech stack down to seven; SQL is still claimed in the Credentials data group, where it reads alongside PostgreSQL and DAX                                                                                                                                                                                                          |
| `Center frame caption`                      | A caption narrower than its own text centres both lines instead of ragging left inside a centred block                                                                                                                                                                                                                                  |
| `Stack hero actions`                        | One action per row below 560px, so the hierarchy is carried by weight rather than by width                                                                                                                                                                                                                                              |
| `Rebalance hero grid`                       | A third hero arrangement from 440px: portrait beside the headline, body across both columns. Fixes the orphaned portrait and the clipped chips                                                                                                                                                                                          |
| `Reserve tab bar`                           | `--tab-bar-space`, reserved once on `.stage`, replacing the bar-aware padding that only Contact had                                                                                                                                                                                                                                     |
| `Consolidate colour tokens`                 | 27 ad-hoc colours retired into tokens; 4 text levels folded to 2; 10 dead tokens removed                                                                                                                                                                                                                                                |
| `Rebalance contact layout`                  | One grid for the whole section, routes card raised level with the heading                                                                                                                                                                                                                                                               |
| `Add header chip`                           | Availability chip in the header from 1080px, reading the contact section's data                                                                                                                                                                                                                                                         |
| `Add hCaptcha verification to contact form` | hCaptcha in front of the Web3Forms submit, rendered explicitly and lazily. Longer than the rule allows; kept because it was specified verbatim                                                                                                                                                                                          |
| `Readability and contact`                   | Light-theme ink re-tuned to 7:1, 11px type floor, dark by default, Contact routes rebuilt, NDA note added                                                                                                                                                                                                                               |
| `Dedupe contact copy`                       | Removed repeated timezone, work arrangement, and contact details inside the Contact section                                                                                                                                                                                                                                             |
| `Prune dead code`                           | Removed exports, modules, and CSS orphaned by the redesign; Home's third CTA now scrolls to Contact                                                                                                                                                                                                                                     |
| `Optimize images`                           | Logos and the certificate re-encoded to WebP, 1.73 MB down to 235 KB                                                                                                                                                                                                                                                                    |
| `Document domain decision`                  | Recorded that the site stays on the vercel.app URL, so it stops reading as unfinished work                                                                                                                                                                                                                                              |
| `Phase 2 redesign`                          | Five sliding chapters became one scrolling page: GSAP motion, scroll-drawn diagrams, contact form, new wordmark                                                                                                                                                                                                                         |
| `Phase 1 portfolio`                         | The original build                                                                                                                                                                                                                                                                                                                      |
| `Initial commit`                            | Repository created                                                                                                                                                                                                                                                                                                                      |

Verbs that fit the shape: `Add`, `Fix`, `Remove`, `Prune`, `Optimize`,
`Dedupe`, `Document`, `Rename`, `Restore`. A bare noun phrase is fine too when
the change is a thing rather than an action (`Phase 2 redesign`).

Messages that would be wrong here: `fix: resolve contact section duplication`
(prefix, too long), `Updated files` (says nothing), `Various improvements`
(hides a commit that should have been several).

Pushes to `main` deploy to production automatically; pull requests get preview
deployments.

## Still outstanding

**Two images are capped by their sources, not by the code.**
`assets/img/portrait.webp` is 400x400 and that is the original. The 4:5 hero
frame keeps 320x400 of it, so the sharpest honest display is 320 CSS px at 1x,
and a phone at DPR 3 wants 960. `assets/img/og/og-cover.jpg` carries the same
face at roughly 292x370 and JPEG-compressed, so it is not a second source.
`assets/img/logos/university-of-cebu.webp` has the same problem from the other
end: 180x180 against a crest that pins to its 84px floor on every phone and
wants 252 device pixels there. Upscaling either produces bytes, not detail.
**Both need a higher-resolution original before anything else is worth doing.**

**Self-hosting the fonts is the remaining font win.** The metric-matched
fallbacks stop the swap from moving the first screen, but the swap itself
still happens, and it costs a round trip to fonts.googleapis.com and another to
fonts.gstatic.com before either family can paint. Both families are served as
variable fonts (one woff2 per family for the Latin range), so self-hosting is
two files under `assets/`, two `@font-face` blocks, and two `<link
rel="preload">` tags, with the fallback faces staying as they are. Both are
OFL-licensed. The reason it was not done: it changes what the CDN cache and the
Google Fonts versioning do for free, and that is a decision for the owner.

**A little layout still shifts below the fold when the fonts land.** The
fallback faces match the web faces on average width, not word by word, so a
line here and there still wraps differently: measured with the font requests
blocked, the hero is identical, but the evidence strip at 1280 wide is 19px
taller in the fallback and the Projects section at 390 wide about 54px taller.
Both are out of the first viewport, so they cost nothing on the metric that
matters; closing them would mean per-string tuning or self-hosting.

**One minor uppercase string remains in UI data.** The UI redesign (`e063c73`)
moved the section eyebrows, availability status, hero stat labels, and
Credentials tab labels to sentence case per D2. Only `profile.themeLabels`
(`LIGHT`, `DARK`) in `js/data/profile.js` remains uppercase in UI data (plus
intentional `mono-tracked` labels inside SVG process diagrams in
`js/data/experience.js`).

**Em dashes are gone from the copy and docs, but not from older code comments.**
User-facing strings (`acd9e28`) and tracked documentation (`README.md`,
`docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, `docs/HANDOFF.md`) remain free of
em dashes. A sweep of legacy code comments across `js/` and `css/` is still
available as a low-priority cleanup.

**Unused typewriter files can be pruned in a future cleanup.** After `e063c73`
replaced the hero typewriter with word-split headline reveals,
`js/components/typewriter.js`, `css/components/typewriter.css`, and `TYPEWRITER`
in `js/core/constants.js` have no active runtime consumer.

## Decided, so nobody re-opens it

**The site stays on `portfolio-beta-coral-24.vercel.app`.** A custom domain
costs money and this project is deliberately on the free tier. The vercel.app
URL is the real address, and every canonical tag, `og:url`, `og:image`, and
sitemap entry points at it truthfully, which is the only thing that actually
matters for search. This is a settled decision, not a gap.

If a custom domain is ever bought, the whole migration is: add it under Vercel's
**Settings -> Domains**, then update the URL everywhere it is hardcoded, because
static HTML has nowhere to put a variable:

```bash
grep -rln 'portfolio-beta-coral-24.vercel.app' index.html robots.txt sitemap.xml
```

Do that in one pass. A canonical tag pointing at a domain that does not resolve
is worse than having none: it can drop the live URL out of search results.
