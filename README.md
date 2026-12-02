# Warren Villagonzalo Gallardo · Portfolio

**Live site:** [portfolio-beta-coral-24.vercel.app](https://portfolio-beta-coral-24.vercel.app)

Personal portfolio of Warren Villagonzalo Gallardo, a Power Platform developer, data analyst, and Information Technology graduate based in Cebu City. I build business process automation, Power BI reporting, and AI-assisted applications, from a Power Platform production suite shipped during my internship to a Firebase and Claude API capstone validated with a Cebu City government office. Every build is documented and handed over so it stays standing in live operations.

## Site sections and content

One scrolling HTML page with five sections, hash-synced navigation (`#/` through `#/contact`), and a persistent dark/light theme toggle in the header:

| Section         | Highlights and interactive features                                                                                                                                                                                                                                                                                                                         |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Home**        | Role statement, portrait, 7 tool chips, 3 shipped-work stats (9 cloud flows, 3 systems shipped, 1 project validated), and a native `<dialog>` **CV viewer** with lazy-loaded WebP pages and PDF download.                                                                                                                                                   |
| **Projects**    | **TranspiraFund** (capstone case study with Web, Mobile, AI layer, and Shared foundation tabs; validated with Cebu City's Construction Services Division), **Analyzing Students' Mental Health** (PostgreSQL DataCamp notebook), and **MSP Service Desk Analytics** (live Streamlit app on 24,918 tickets).                                                 |
| **Experience**  | Benchmark365 HR & IT internship (`Overview` + switcher for **Contract Studio**, **Attendance Automation Suite**, and **Recruitment Analytics and Referral Dashboard**), each with a scroll-scrubbed SVG process diagram. Architecture and process flows only under NDA.                                                                                     |
| **Credentials** | Tabbed views for BSIT education (University of Cebu, Banilad Campus), 2 earned certifications (**Google AI Professional Certificate**, **SQL Associate**) with click-to-enlarge **certificate lightbox** and verify links, a 4-track interactive tree (Project Management, Data Analytics & BI, Data Engineering, Power Platform), and 2 skill inventories. |
| **Contact**     | Availability status (`OPEN TO WORK`, `GMT+8`), target roles, a 3-field **Web3Forms** form with honeypot and lazy-loaded theme-synced **hCaptcha** (plus `mailto:` fallback), and direct routes.                                                                                                                                                             |

## Architecture and tech stack

- **Zero-framework, zero-build static site:** Plain HTML5, CSS, and ES2022 modules deployed directly to Vercel from `main`. `vercel.json` sets `"framework": null` and keeps `/_vercel/` excluded from the catch-all rewrite for Vercel Web Analytics; `package.json` intentionally has no `build` script.
- **Unidirectional JavaScript layers:** Strict dependency flow (`data -> sections -> components -> core -> vendor`) with zero circular imports, frozen copy and data modules in `js/data/`, plain `el()` DOM factories with zero `innerHTML` sinks, and an ordered CSS import manifest in `css/main.css`.
- **Vendored GSAP motion:** GSAP 3.13.0 and ScrollTrigger UMD bundles in `js/vendor/` load via classic `<script defer>` tags and are isolated behind `js/core/animate.js`, keeping reveals and SVG diagram scrubbing additive while honoring `prefers-reduced-motion`.
- **Dark-first AAA theming:** Opens dark by default (`data-theme="dark"`), prevents flash via a pre-paint inline bootstrap in `index.html`, persists explicit toggle choices in `localStorage`, and clears AAA 7:1 ink contrast across both palettes.
- **Responsive 920px app-shell layout:** Switches from a sticky desktop header nav to a safe-area-aware bottom tab bar below `920px` (and on short touch screens), with 44px touch targets, hash-synced scroll-spy routing, and metric-matched fallback fonts for Sora and Hanken Grotesk.

## Repository structure

```text
.
├── index.html          Single-page shell, SEO metadata, pre-paint bootstrap
├── vercel.json         Zero-build Vercel headers and rewrites
├── package.json        Dev-only ESLint, Stylelint, Prettier scripts
├── AGENTS.md           Repository invariants and contributor rules
├── assets/             CV bundle, WebP assets, logos, favicon
├── css/                Ordered partials mirrored by JS modules
├── docs/               Architecture, deployment, and handoff guides
├── js/                 ES2022 modules across five unidirectional layers
├── tools/              Local server, CDP screenshots, font metrics
└── .agents/            Domain skills, architecture guard, verification hooks
```

## Local development and quality checks

No runtime dependencies are needed to run the site, only a local HTTP server (ES modules do not load over `file://`). On Windows:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File tools/serve.ps1  # http://localhost:5173
```

One `404` on `/_vercel/insights/script.js` is expected locally because Vercel injects that route in production. `tools/serve.ps1` sends no cache headers, so disable browser cache in DevTools while verifying edits.

With Node (`>= 20`), install the dev-only linters and formatter and run the verification suite:

```powershell
# Install dev-only tooling (ESLint 10, Stylelint 17, Prettier 3.10)
npm ci

# Run JS/CSS linters, Prettier format check, and architecture layer guard
npm run lint
npm run format:check
node .agents/skills/vanilla-esm-guard/scripts/check-layers.mjs

# Auto-format tracked files with Prettier
npm run format
```

## Documentation

- [AGENTS.md](AGENTS.md): Repository hard invariants, copy rules, verification commands, and commit conventions.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): Module layers, component rules, additive motion, responsive shell, and theme design.
- [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md): Vercel zero-build configuration, canonical URL sync, Web Analytics, and local tooling.
- [docs/HANDOFF.md](docs/HANDOFF.md): Decision log (D1-D32), environment traps, commit history, and open items.

## Contact

- **Email:** [warrengallardo0204@gmail.com](mailto:warrengallardo0204@gmail.com)
- **LinkedIn:** [warren-gallardo](https://www.linkedin.com/in/warren-gallardo/)
- **GitHub:** [Warren0204](https://github.com/Warren0204)

The live contact form and additional contact details are available at [portfolio-beta-coral-24.vercel.app/#/contact](https://portfolio-beta-coral-24.vercel.app/#/contact).
