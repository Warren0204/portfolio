---
name: content-data-editor
description: >-
  Schema and workflow reference for editing portfolio content in js/data/ and tool logo mappings in
  js/components/chip.js. Use whenever adding or updating projects, experience systems,
  certifications, tracks, skills, profile copy, CV assets, navigation chapters, or product chip
  logos. Enforces one-object Object.freeze() edits, sentence-case copy, zero em dashes, and CV
  bundle parity.
---

# Content & Data Editor Guide

Adding or updating portfolio content is a **one-object data edit** in `js/data/`. Components,
sections, and stylesheets should not need changes unless introducing a genuinely new UI concept.

## Universal Data Rules

1. **Freeze every level:** Wrap every exported object, array, and nested entry in
   `Object.freeze(...)`.
2. **All user-facing copy lives in `js/data/`:** Never embed copy in `js/components/` or
   `js/sections/`. (The preloader markup in `index.html` is the sole exception.)
3. **Sentence case in data; CSS uppercases labels:** Keep tags, periods, chip labels, stack group
   titles, and microcopy in sentence case for all new or edited entries.
4. **Zero em dashes (U+2014):** Use full stops, colons, commas, or middots (`·`) instead.
5. **Single source of truth:** Do not duplicate facts across sections (for example, credentials
   tracks reference earned certifications by `{ id }` rather than repeating their title and issuer).
6. **NDA compliance:** Any edit touching Benchmark365 must also follow
   `.agents/skills/nda-and-seo-hygiene/SKILL.md`.

## Module Schemas

### 1. `js/data/projects.js`

Array order in `projects` is display order on the page (no `order` or date sorting). Two renderers
are dispatched by `project.kind` (`js/sections/projects.js`):

- **Full case study (omit `kind` -> `createCaseStudy`):**
  Required fields: `id` (unique kebab-case, used for tabpanel IDs), `tag`, `period` (optional in
  `identityLine.js`, present on dated capstones), `title`, `team`, optional `teamNote`,
  `roles[]`, `summary`, `problem`, `impact`, `status` (**plain string**),
  `surfaces[]` (`{ id, label, caption, items[] }`), and `stackGroups[]` (`{ label, items[] }`).
  Note: case-study stack chips intentionally pass `mark: false` for a uniform inventory.
- **Compact project card (`kind: 'compact'` -> `createProjectCard`):**
  Required fields: `id`, `kind: 'compact'`, `tag`, `title`, `summary`, `context`, `tags[]`,
  `links[]` (`{ label, href, external: boolean }`), and `status` (**object**
  `{ text, tone: 'ok' | 'accent' }`).
  `period` is **optional**: omit it (or leave blank) on undated self-directed work and
  `createIdentityLine` extends the hairline rule cleanly to the card edge.
  Note: compact card tags default to `mark: true` and show product logos when matched in `chip.js`.
  External links set `external: true`, emitting `target="_blank"`, `rel="noopener noreferrer"`, and
  the inline external icon.

### 2. `js/data/experience.js`

- `roles[]`: role metadata (`id`, `kind`, `period`, `title`, `organisation`, `roles[]`, `summary`),
  `disclosure` (`{ eyebrow, body }`), and `systems[]`.
- Each system object: `id`, `title`, `tokenLabel` (short segmented tab label), `role`, `problem`,
  `built[]`, `impact`, `notes`, `stack[]`, `status`, `diagram` (key in `diagrams`), and
  `diagramCaption`.
- `diagrams`: keyed SVG process specs (see `.agents/skills/svg-process-diagram/SKILL.md`).

### 3. `js/data/credentials.js`

- `education`: degree, school, logo (`src`, `alt`, `width`, `height`), and two narrative `columns`.
- `certifications[]`:
  - **Featured row (click-to-enlarge lightbox):** include `id`, `scope`, `title`, `issuer`,
    `status`, `why`, `verify`, and `image`:
    ```js
    image: Object.freeze({
      src: '/assets/img/credentials/<slug>.webp',
      thumbSrcset:
        '/assets/img/credentials/<slug>-800.webp 800w, ' +
        '/assets/img/credentials/<slug>.webp <nativeWidth>w',
      thumbSizes: '(width >= 800px) 300px, calc(100vw - 80px)',
      alt: 'Full descriptive sentence with awardee, date, and credential ID',
      aspectRatio: '<nativeWidth> / <nativeHeight>',
    });
    ```
  - **Compact card:** omit `image`.
- `tracks[]`: `id`, `kicker`, `name`, `summary`, `fundamentals[]`, optional `fundamentalsNote`,
  optional `certWhy`, `certs[]` (either `{ id: '<existing-cert-id>' }` to cross-reference a featured
  certification, or inline `{ title, issuer, status }`), and optional `empty` when `certs` is empty.

### 4. `js/data/skills.js`

- `platforms[]` and `stack[]`: `{ title, items[] }` with optional `note` qualifier.
- `heroTools[]`: ordered list of logo chip labels shown above the fold on Home (kept to 7 items so
  chips do not compete with the primary CTAs).

### 5. `js/data/profile.js`

- Owns `name`, `shortName`, `role`, `email`, `availability` (`shortAria` must contain `short`
  verbatim to satisfy WCAG 2.5.3 Label in Name), `heroPhrases`, `headline`, `summary`, `heroStats`,
  `portrait`, `cv`, `ctas`, `contact`, `contactForm`, and theme/home aria strings.
- **CV Bundle Invariant (update as one artefact):**
  `assets/docs/Warren_Gallardo_CV.pdf` (1-page US Letter ATS PDF) and
  `assets/img/cv/cv-page-1.webp` (`2550x3300`, 300 DPI lossless `VP8L` render) must always be
  updated together (renders come from the CV source outside the repo). If page count or native
  dimensions change from `2550x3300`, update `profile.cv.pageWidth`, `profile.cv.pageHeight`,
  `profile.cv.pageAspectRatio`, and `profile.cv.pages` in `js/data/profile.js`.

### 6. `js/data/navigation.js`

- `chapters[]`: top-to-bottom section order with `id`, `label`, `menuLabel`, `icon` (key in
  `js/components/icon.js`), `route` (`#/<section>`), `title`, and `description`.
- Adding a new section also requires a builder module in `js/sections/` registered in the
  `builders` map in `js/main.js`.

### 7. Product Chip Logos (`LOGO_SLUG_BY_LABEL` in `js/components/chip.js`)

- Maps exact chip label strings to `/assets/img/logos/<slug>.webp` (presentation mapping, kept in
  `chip.js` rather than `js/data/`).
- Labels not listed in `LOGO_SLUG_BY_LABEL` degrade cleanly to plain text chips without error.
- When adding a new product mark: save a square `.webp` under `assets/img/logos/<slug>.webp` and
  add the exact label-to-slug entry to `LOGO_SLUG_BY_LABEL`.

## Content Parity Matrix (Interconnected Updates)

Keep coupled files in sync whenever updating portfolio data:

| Content Source                                             | Always Sync Automatically                                                                                                                                                                                                                                                                                                                                                                                | Ask User in `/plan` Before Changing                                                                  |
| ---------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| **Certifications** (`js/data/credentials.js`)              | Full + `800w` pure sRGB VP8 WebP images in `assets/img/credentials/`, `{ id }` cross-reference inside `tracks`, and the certifications list and count in `README.md`.                                                                                                                                                                                                                                    | Whether to also update the CV bundle.                                                                |
| **Projects** (`js/data/projects.js`)                       | Project media assets, `LOGO_SLUG_BY_LABEL` in `js/components/chip.js` for new tool labels, and the Projects summary in `README.md`.                                                                                                                                                                                                                                                                      | Whether to update `js/data/profile.js` stats or the CV bundle.                                       |
| **Experience** (`js/data/experience.js`)                   | Enforce `.agents/skills/svg-process-diagram/SKILL.md` and `.agents/skills/nda-and-seo-hygiene/SKILL.md` (Benchmark365 architecture and process flows only), and sync the Experience bullet in `README.md`.                                                                                                                                                                                               | Whether to update `js/data/profile.js` stats or the CV bundle.                                       |
| **Profile / Positioning / Contact** (`js/data/profile.js`) | `index.html` metadata and JSON-LD (per `.agents/skills/nda-and-seo-hygiene/SKILL.md`) and the bio/contact links in `README.md`.                                                                                                                                                                                                                                                                          | Whether to regenerate the OG card (`assets/img/og-cover.jpg`) or update the CV Professional Summary. |
| **CV Bundle** (`assets/docs/Warren_Gallardo_CV.pdf`)       | Regenerate as one artefact: strict 1-page US Letter selectable ATS PDF with zero ligatures and zero em dashes, single 300 DPI lossless `VP8L` render (`assets/img/cv/cv-page-1.webp`, `2550x3300`), and `pageWidth`, `pageHeight`, `pageAspectRatio`, and `pages` in `js/data/profile.js` if page count or dimensions change. Delete any temporary PDF build files inside or outside the repo afterward. | N/A (only regenerate when approved).                                                                 |

### README.md Sync Guardrails

- Keep `README.md` concise, personal, and recruiter-focused, preserving its existing structure (live link, short bio, "What you'll find on the site" summary bullets, "Get in touch" links, and a single link to `docs/ARCHITECTURE.md`).
- Never add repository file trees, linter/dev/build commands, or a phone number.
- Maintain zero em dashes (U+2014) and strict Benchmark365 NDA boundaries (architecture and process flows only).

### Decoupling Rule

- Do NOT edit `docs/ARCHITECTURE.md`, `docs/DEPLOYMENT.md`, or `docs/HANDOFF.md` for routine content additions. Update those documents only when architecture, tooling, or deployment contracts change.

## Verification Checklist

1. Confirm every new object and array is wrapped in `Object.freeze(...)`.
2. Confirm zero em dashes (U+2014) and consistent sentence-case conventions.
3. Confirm every required target in the Content Parity Matrix (including `README.md` and coupled assets) is synced.
4. Run `npm run format` (or `npm run format:check`) and `npm run lint`.
5. Preview locally via `powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1` with
   browser cache disabled and verify desktop + mobile card layout and external links.
