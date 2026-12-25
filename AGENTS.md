# Portfolio Repository Guide

Personal portfolio for Warren Villagonzalo Gallardo: one HTML page, five sections on a single scroll (Home, Projects, Experience, Credentials, Contact), built with plain HTML, CSS, and ES2022 modules. Zero framework, zero build step, one vendored runtime dependency (GSAP).

## Mandatory Orientation

Read these three documents before changing architecture, deployment, or copy:

1. `docs/ARCHITECTURE.md` (layers, component rules, motion, responsive shell, theme)
2. `docs/DEPLOYMENT.md` (Vercel zero-build invariants, canonical URLs, Web Analytics, local tools)
3. `docs/HANDOFF.md` (decision log D1-D32, environment traps, git conventions, open items)

## Hard Invariants (Never Violate)

### Zero-Build Vercel Deployment

- The committed repository is the exact deployed artefact. Never introduce a framework, bundler, or transpiler.
- Leave `vercel.json` untouched (`"framework": null`, no `buildCommand`, no `outputDirectory`, keep `_vercel/` excluded from the catch-all rewrite, and never add comments since Vercel rejects unknown keys).
- NEVER add a `"build"` script to `package.json`; Vercel zero-config auto-triggers any script named `build` and breaks static asset delivery.
- Never commit local machine usernames, personal workstation paths, or secrets. The Web3Forms access key and hCaptcha sitekey in `js/core/config.js` are intentionally public; no private credentials belong in this repo.

### Vendored GSAP UMD Loading

- `js/vendor/gsap.min.js` and `js/vendor/ScrollTrigger.min.js` are vendored UMD bundles loaded via classic `<script defer>` tags in `index.html`.
- Never edit `js/vendor/*.min.js` or convert them to ES module imports (UMD wrappers throw `TypeError` on `window.window` in strict module scope).
- `js/core/animate.js` is the sole module allowed to import `js/vendor/gsap.js`. Motion must remain additive (content visible with JS disabled) and honor `prefers-reduced-motion` once in `animate.js`.

### Unidirectional JavaScript Architecture & Module Hygiene

Dependencies point strictly one way: `data -> sections -> components -> core -> vendor`.

| Layer            | Owns                                                       | Allowed Imports                              |
| ---------------- | ---------------------------------------------------------- | -------------------------------------------- |
| `js/vendor/`     | Vendored UMD builds + global facade (`gsap.js`)            | Nothing                                      |
| `js/data/`       | Frozen plain-object data and all user-facing copy          | Nothing                                      |
| `js/core/`       | DOM helpers, store, router, storage, motion, focus, format | `core/`, `vendor/` (`animate.js` only)       |
| `js/components/` | Reusable data-in / element-out UI factories                | `components/`, `core/`, `data/`              |
| `js/sections/`   | Five page sections composing components and data           | `sections/`, `components/`, `core/`, `data/` |

- Zero circular imports. A component never imports a section. (`js/core/router.js -> js/data/navigation.js` is a known legacy violation tracked for cleanup; do not introduce new ones.)
- Components are plain factory functions returning DOM nodes via `el()` from `js/core/dom.js`. No classes, no hidden component-global leaks. Any module attaching global listeners, observers, or ScrollTriggers must return a `destroy()` cleanup function.
- Zero `innerHTML` (or `outerHTML` / `insertAdjacentHTML`) with interpolated data. Use `el()` and `textContent` for HTML, and `document.createElementNS` for SVG.
- Keep logic modules at or below ~150 lines. Extract on the third use (rule of three).
- No magic values: visual tokens live in `css/base/tokens.css`, JS timings/keys/breakpoints live in `js/core/constants.js`. Avoid JS inline styles except truly dynamic values (computed offsets, progress width).
- CSS mirrors JS by name. `css/main.css` is an import manifest only (order: `base` -> `layout` -> `components` -> `sections` -> `utilities`), with `css/utilities/safe-area.css` strictly last.

## Copy, Theme, Accessibility & Asset Rules

- **Single source of copy:** Every user-facing string lives in `js/data/`. The sole exception is preloader copy in `index.html`, which must paint before modules load.
- **Voice & punctuation:** Store copy in sentence case inside `js/data/`; let CSS apply uppercase tracking. Zero em dashes (U+2014) anywhere in user-facing copy or newly authored files.
- **Pre-paint bootstrap parity:** The inline `<script>` in `index.html` mirrors `readStoredTheme()` in `js/components/themeToggle.js` and `STORAGE_KEYS` (`nc-theme`, `nc-intro-v2`) in `js/core/constants.js`. Update both sides together or the theme/intro flashes on load.
- **Dark-first & contrast floor:** The site opens dark (`data-theme="dark"`) by design; explicit theme choices persist only on toggle click. Every ink clears AAA 7:1 against its background in both themes. Type floor is 11px (sole exception: `--text-eyebrow-compact: 10px` at `<= 360px` on `.identity-line`). Touch targets clear 44px; app-shell breakpoint is `920px`.
- **Content parity:** Content updates must follow the Content Parity Matrix in `.agents/skills/content-data-editor/SKILL.md`, automatically syncing `README.md` and coupled assets while asking before regenerating the CV bundle.
- **CV bundle integrity:** `assets/docs/Warren_Gallardo_CV.pdf` (1-page US Letter ATS PDF), `assets/img/cv/cv-page-1.webp` (`2550x3300` 300 DPI lossless `VP8L` render), and `pageWidth`, `pageHeight`, `pageAspectRatio`, and `pages` in `js/data/profile.js` are one artefact. Update them together so viewer image and PDF download never disagree.
- **Benchmark365 NDA boundaries:** Document system architecture and process flows only. Never add client names, internal staff names, tenant URLs, screenshots, raw records, live data, or exported system files anywhere in the repository.

## Windows Verification Commands

ES modules require HTTP; never open `index.html` over `file://`.

```powershell
# Local static server (http://localhost:5173)
powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1

# Lint, format, and architecture checks
npm run lint
npm run format:check
node .agents/skills/vanilla-esm-guard/scripts/check-layers.mjs
```

- **Expected local 404:** One `404` on `/_vercel/insights/script.js` per local load is expected (`tools/serve.ps1` returns clean 404; Vercel injects the route in production).
- **No cache headers locally:** `tools/serve.ps1` sends no cache headers; disable browser cache in DevTools when verifying edits.
- **Reduced-motion CDP trap:** Windows OS animation preferences force `prefers-reduced-motion: reduce` in Chrome and headless Chrome, silencing GSAP reveals and diagram draw-ons. Override with CDP `Emulation.setEmulatedMedia` (`[{ name: "prefers-reduced-motion", value: "no-preference" }]`) when testing motion. Use `Emulation.setSafeAreaInsetsOverride` for notch insets and `tools/shot.ps1` for viewports narrower than 484px.

## Workspace Skills Routing

Activate the matching skill in `.agents/skills/` before editing in its domain:

| Task Domain                                             | Skill                                         |
| ------------------------------------------------------- | --------------------------------------------- |
| UI layout, CSS tokens, forms, responsive, accessibility | `.agents/skills/ui-ux/SKILL.md`               |
| JS modules, imports, DOM factories, CSS manifest        | `.agents/skills/vanilla-esm-guard/SKILL.md`   |
| Experience SVG process diagrams & scroll scrubbing      | `.agents/skills/svg-process-diagram/SKILL.md` |
| Projects, experience, credentials, skills, CV, chips    | `.agents/skills/content-data-editor/SKILL.md` |
| Benchmark365 NDA, SEO/OG tags, JSON-LD, Vercel hygiene  | `.agents/skills/nda-and-seo-hygiene/SKILL.md` |

## Git Commit Convention

- **2 to 4 plain words** naming what changed (e.g., `Add analytics project card`, `Fix contact reveal`).
- No conventional-commit prefixes (`feat:`, `fix:`, `chore:`, etc.), no scope parentheses, no trailing punctuation.
- Never add `Co-Authored-By` or assistant attribution.
