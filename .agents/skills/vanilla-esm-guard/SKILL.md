---
name: vanilla-esm-guard
description: >-
  Architecture guard for this zero-build vanilla HTML/CSS/ES2022 repository. Use whenever adding,
  moving, refactoring, or reviewing JavaScript modules in js/ or stylesheets in css/. Enforces
  unidirectional layer imports, GSAP vendor isolation, zero circular imports, zero innerHTML sinks,
  the 150-line logic module target, and css/main.css cascade manifest coverage.
---

# Vanilla ESM & CSS Layer Guard

This repository ships directly to Vercel without a bundler or compiler. Structural drift breaks
runtime module loading or CSS cascade precedence immediately. Run the automated checker whenever you
add, rename, move, or rewire modules or stylesheets.

## Layer Contract

Dependencies flow strictly one way: **`data -> sections -> components -> core -> vendor`**.

| Layer        | Directory                   | Allowed Relative Imports                                 |
| ------------ | --------------------------- | -------------------------------------------------------- |
| Vendor       | `js/vendor/`                | None                                                     |
| Data         | `js/data/`                  | None                                                     |
| Core         | `js/core/`                  | `js/core/`, `js/vendor/` (`animate.js` only)             |
| Components   | `js/components/`            | `js/components/`, `js/core/`, `js/data/`                 |
| Sections     | `js/sections/`              | `js/sections/`, `js/components/`, `js/core/`, `js/data/` |
| Entry points | `js/main.js`, `js/intro.js` | Non-vendor app layers only                               |

### Hard Rules

1. **Vendor isolation:** `js/core/animate.js` is the only module allowed to import
   `js/vendor/gsap.js`. Never ES-import `js/vendor/gsap.min.js` or `js/vendor/ScrollTrigger.min.js`
   (UMD wrappers throw in strict ES module scope; they load via `<script defer>` in `index.html`).
2. **Zero circular imports:** Keep the dependency graph strictly acyclic.
3. **Zero `innerHTML` sinks:** Build HTML with `el()` from `js/core/dom.js` and `textContent`; build
   SVG with `document.createElementNS('http://www.w3.org/2000/svg', ...)`. Never use `.innerHTML`,
   `.outerHTML`, `insertAdjacentHTML`, or `document.write`.
4. **Factory modules & cleanup:** Components and sections export plain `create*` factory functions
   (no classes). Anything registering global listeners, timers, rAF loops, observers, or
   ScrollTriggers returns a `destroy()` cleanup handle.
5. **150-line logic target:** Keep logic modules (`js/core/`, `js/components/`, `js/sections/`,
   `js/*.js`) at or under ~150 lines. Split cohesive sub-concerns (e.g., SVG drawing vs scroll
   animation) when a file grows past the target.
6. **CSS manifest integrity (`css/main.css`):**
   - `css/main.css` holds `@import` statements and comments only (zero direct rules).
   - Every `.css` file under `css/` must be imported in `css/main.css` with zero dangling imports.
   - Group order is load-bearing: `base/` -> `layout/` -> `components/` -> `sections/` -> `utilities/`.
   - `utilities/safe-area.css` must remain the final `@import` so its `padding-left`/`padding-right`
     longhands win over every shorthand rule above it.

## Running the Checker

Execute the zero-dependency Node script from the repository root:

```powershell
node .agents/skills/vanilla-esm-guard/scripts/check-layers.mjs
```

### Interpreting Output

- **Errors (exit code 1):** Hard architectural violations (illegal layer import, vendor import outside
  `animate.js`, `*.min.js` ES import, circular import, DOM HTML injection sink, missing/orphan/misordered
  `css/main.css` import, or `utilities/safe-area.css` not last). Fix immediately before merging.
- **Warnings (exit code 0 if no errors):** Non-data logic modules over 150 lines. Do not worsen
  existing over-budget files and keep all new logic modules `<= 150` lines.
- **Known baseline note:** `js/core/router.js -> js/data/navigation.js` is a tracked legacy violation
  slated for refactoring (injecting chapter routes from `js/main.js` into `createRouter`). Do not
  introduce any additional core-to-data imports.

## Validation Workflow

1. Run `node .agents/skills/vanilla-esm-guard/scripts/check-layers.mjs`.
2. Run `npm run lint` and `npm run format:check`.
3. Verify in a browser via `powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1`
   with cache disabled that ES modules load cleanly with zero console errors (expecting only the
   single local 404 for `/_vercel/insights/script.js`).
