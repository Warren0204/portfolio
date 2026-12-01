---
name: nda-and-seo-hygiene
description: >-
  Confidentiality, SEO, Open Graph, pre-paint bootstrap, and Vercel deployment hygiene checklist.
  Use before editing Benchmark365 experience copy or diagrams, changing canonical URLs, updating
  meta/OG/JSON-LD tags in index.html, modifying robots.txt or sitemap.xml, regenerating
  og-cover.jpg, touching pre-paint scripts, or verifying deployment safety.
---

# NDA, SEO & Deployment Hygiene

This repository is public and deploys directly to Vercel from `main` without a build step. Every
tracked file is publicly reachable at runtime. Apply these checks before changing confidential
content, metadata, bootstrap scripts, or deployment files.

## 1. Benchmark365 NDA Redlines

The Benchmark365 internship is covered by a signed non-disclosure agreement (`disclosure` block in
`js/data/experience.js`).

**Allowed:**

- High-level system architecture, component roles, and generic platform names (Power Apps, Power
  Automate, Power BI, SharePoint, Office Scripts, Teams, Excel Online).
- Abstracted SVG process flow diagrams (`diagrams` in `js/data/experience.js`) showing data flow,
  schedules, and engineering constraints (such as transient compensation handling or flat Switch
  architecture).
- Counts of systems shipped, flows built, and handover to service-account ownership.

**Strictly forbidden anywhere in code, data, comments, assets, or commit history:**

- Client names, customer organizations, or end-user identities.
- Internal employee names, emails, Teams channel IDs, SharePoint tenant/site URLs, or Flow IDs.
- Screenshots, screen recordings, mockups containing real UI chrome, raw CSV/Excel data, or live
  records.
- Exported Power Platform solution zips, `.msapp` files, `definition.json` dumps, or working copies
  of production scripts.

## 2. Canonical URL Sync (Three Files)

Static HTML has no template variables. The live production URL is intentionally
`https://portfolio-beta-coral-24.vercel.app` (settled free-tier decision in `docs/DEPLOYMENT.md`).
It is hardcoded in exactly three files, which must always agree:

1. `index.html`: `<link rel="canonical">`, `og:url`, `og:image`, and JSON-LD `"url"`.
2. `robots.txt`: `Sitemap: https://portfolio-beta-coral-24.vercel.app/sitemap.xml`.
3. `sitemap.xml`: `<loc>https://portfolio-beta-coral-24.vercel.app/</loc>` (one indexable URL; hash
   routes are fragments on the same document).

Never point canonical tags at an unresolved or placeholder domain. Verify sync with:

```powershell
Select-String -Path index.html,robots.txt,sitemap.xml -Pattern "portfolio-beta-coral-24.vercel.app"
```

## 3. Open Graph Image & Regeneration (`tools/og-card.html`)

- `og:image` in `index.html` **must stay an absolute URL**
  (`https://portfolio-beta-coral-24.vercel.app/assets/img/og/og-cover.jpg`). LinkedIn, Facebook, and
  Slack do not resolve relative `og:image` paths and silently drop link previews.
- Keep `og:image:width` (`1200`), `og:image:height` (`630`), `og:image:alt`, and
  `twitter:card` (`summary_large_image`) aligned with the generated cover.
- Whenever the name, role, headline, availability, or portrait changes, update `tools/og-card.html`
  (standalone dark-theme source using Sora + Hanken Grotesk and `[data-theme='dark']` hex tokens)
  and regenerate `assets/img/og/og-cover.jpg` at quality ~88:

```powershell
# With tools/serve.ps1 running on http://localhost:5173
Start-Process chrome '--headless --disable-gpu --remote-debugging-port=9222 --user-data-dir=C:\Temp\cdp about:blank'
powershell -NoProfile -ExecutionPolicy Bypass -File tools/shot.ps1 `
  -Url http://localhost:5173/tools/og-card.html -Width 1200 -Height 630 -Scale 1 -Out C:\Temp\og.png
# Encode C:\Temp\og.png to assets/img/og/og-cover.jpg (JPEG, quality ~88)
```

## 4. JSON-LD `Person` Schema Parity

`index.html` embeds a `<script type="application/ld+json">` `Person` block. Whenever identity,
contact details, job title, location, education, or social links change in `js/data/profile.js`,
`js/data/credentials.js`, or `js/data/navigation.js`, update the JSON-LD fields (`name`, `url`,
`email`, `telephone`, `jobTitle`, `address`, `alumniOf`, `sameAs`) plus `<title>`,
`meta[name="description"]`, and `og:title` / `og:description` in `index.html` in the same pass.

## 5. Pre-Paint Bootstrap Parity

Two inline IIFEs in `index.html` execute before first paint to prevent theme and preloader flash:

| Concern    | `index.html` inline bootstrap                                     | JS module counterpart                                                                                |
| ---------- | ----------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Theme key  | `localStorage.getItem('nc-theme') === 'light' ? 'light' : 'dark'` | `STORAGE_KEYS.theme` (`js/core/constants.js`) + `readStoredTheme()` (`js/components/themeToggle.js`) |
| Intro seen | `sessionStorage.getItem('nc-intro-v2')` -> `.is-intro-seen`       | `STORAGE_KEYS.introSeen` (`js/core/constants.js`) + `js/components/preloader.js`                     |

Never change a storage key, default theme (`dark`), or seen-class name on one side without updating
the other side simultaneously. Keep `<meta name="theme-color" content="#0B1219" />` aligned with
dark `--bg`.

## 6. Vercel Zero-Build & `_vercel/` Preservation

- Keep `vercel.json` untouched:
  - `"framework": null`
  - No `buildCommand` and no `outputDirectory`
  - Catch-all rewrite keeps `_vercel/` excluded:
    `"source": "/((?!assets/|css/|js/|_vercel/).*)"` -> `"/index.html"`
    Dropping `_vercel/` silently breaks Vercel Web Analytics (`/ _vercel/insights/script.js`).
  - Zero comments (Vercel schema validation rejects unknown keys including `"//"`).
- Never add a `"build"` script to `package.json`.
- Verify zero local machine usernames/paths or private secrets exist in any tracked file before
  committing.
