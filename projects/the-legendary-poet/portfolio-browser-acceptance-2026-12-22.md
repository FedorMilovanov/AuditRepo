# Portfolio browser acceptance — 2026-12-22

## Scope and exact source

- Repository: `FedorMilovanov/FedorMilovanov.github.io`
- Tested candidate: stacked PR #10 at `a82075e6b23c67a1453317f179c72bcb9c0d1bde`
- PR #10 base SHA: `e15fc8a64d7a6f28c335debc5dbe614a8fccb3ba`, exactly PR #7 head.
- Candidate RU/EN HTML was fetched from the exact Git commit and served by Playwright through URL interception at the portfolio's real Pages URLs. Shared CSS/media assets were loaded from the production origin.
- No repository source files were changed during the test.

## Browser matrix

| Engine | RU desktop 1440×900 | RU mobile 390×844 | EN desktop 1440×900 | EN mobile 390×844 |
|---|---:|---:|---:|---:|
| Chromium | PASS | PASS | PASS | PASS |
| Firefox | PASS | PASS | PASS | PASS |
| WebKit | PASS | PASS | PASS | PASS |
| **Total** | **12/12 PASS** | | | |

## Assertions — all 12 combinations

- Horizontal overflow: 0.
- Duplicate HTML IDs: 0.
- Missing same-page fragment targets: 0; 11 fragment links per language page.
- Broken images: 0; all 10 images loaded.
- Console errors: 0.
- Uncaught page errors: 0.
- Failed requests: 0.
- HTTP responses >= 400: 0.
- Exactly one `#cinema` and one `#reliability` target per language.
- All five selected YouTube video IDs are present in both language versions.

## Artifacts

Local screenshots (12) and JSON report were saved on the connected owner workstation:

`C:\Users\Fedor\Temp\portfolio-browser-qa-20261222\`

Files include Chromium, Firefox and WebKit screenshots for RU/EN at desktop/mobile sizes, plus `report.json`.

## Boundaries

- This is local Playwright browser smoke/acceptance evidence for the exact stacked PR #10 candidate, including PR #7 as its base. It is not a separate rerun of PR #7's isolated head.
- The run checked rendered page structure, responsive viewport metrics, image loading, browser console/page errors and network responses. It did not perform a full manual visual design review or exhaustive click-through testing of every control.
- No GitHub Actions CI PASS is claimed; this static-site repository has no applicable workflow/status checks.
- No merge or production deployment was performed.


## Production post-deployment verification — 2026-12-22

This section records a separate post-merge Production run; the earlier candidate-only test above remains a distinct result.

- Final portfolio MAIN: `8f971371bebe6bd73ebbfd890c55c658ab7d0c7a` (PR #10 merge).
- PR #7 merge: `fbba075222273de8ce6fa8b2fa94af4ffa9fd50e`.
- PR #6 profile merge: `6f7979677fe0604a482fc7b1629648e576f27ae6`.
- GitHub Pages deployment ID: `8770960808`, source SHA exactly `8f971371bebe6bd73ebbfd890c55c658ab7d0c7a`.
- GitHub Pages deployment status: `success`; deployment job: [Actions run 51162121432](https://github.com/FedorMilovanov/FedorMilovanov.github.io/actions/runs/51162121432/job/158010472130).
- Production URLs were fetched with cache-busting query parameters after successful deployment. Both returned HTTP 200 with fresh Last-Modified timestamps at 20:30 UTC.

### Live Production browser matrix

The published URLs (not locally served candidate HTML) were opened by Playwright on the owner workstation:

- RU: `https://fedormilovanov.github.io/portfolio/?liveqa=8f971371`
- EN: `https://fedormilovanov.github.io/portfolio/en/?liveqa=8f971371`

| Engine | RU desktop 1440×900 | RU mobile 390×844 | EN desktop 1440×900 | EN mobile 390×844 |
|---|---:|---:|---:|---:|
| Chromium | PASS | PASS | PASS | PASS |
| Firefox | PASS | PASS | PASS | PASS |
| WebKit | PASS | PASS | PASS | PASS |
| **Total** | **12/12 PASS** | | | |

All 12 live Production combinations reported:

- HTTP 200.
- Horizontal overflow: 0.
- Duplicate IDs: 0.
- Missing fragment targets: 0 (11 same-page fragment links).
- Broken images: 0 (10 images loaded).
- Console errors: 0; uncaught page errors: 0.
- Failed network requests: 0; HTTP responses >= 400: 0.
- Exactly one `#cinema` and one `#reliability` target per language.
- All five selected YouTube video IDs present.

Production screenshots and JSON results were saved on the owner workstation under:

`C:\Users\Fedor\Temp\portfolio-live-qa-20261222\`

This is a post-deployment browser smoke/acceptance run. Presence of YouTube IDs and absence of browser/network errors do not establish that each third-party video is playable in every geography or account state. Separate real mobile clicks were subsequently completed: Cinema, Reliability and Contact each navigated to the correct unique target in both RU and EN (6/6 PASS).

### GitHub profile

- Profile README main blob SHA: `07efcaf3e1fb8d1cadb69e9665133a135e18060b`.
- The merged Product Reliability case is present in the default-branch README.
- PR #6 is confirmed closed and merged at `6f7979677fe0604a482fc7b1629648e576f27ae6`.


## Final content and asset audit — 2026-12-22

### The ten visual assets

The portfolio's `portfolio/visual/` directory contains exactly ten pre-existing WebP assets. They are paired desktop/mobile previews for five visual studies, not ten new images introduced by the post-merge fixes:

| Study | Desktop asset | Mobile asset |
|---|---|---|
| Gospod Bog theological library | `library-desktop.webp` — 1200×750 | `library-mobile.webp` — 390×844 |
| The Legendary Poet | `poet-desktop.webp` — 1200×750 | `poet-mobile.webp` — 390×844 |
| Milovi Cake | `cake-desktop.webp` — 1200×750 | `cake-mobile.webp` — 390×844 |
| Milovi School / Pâtisserie Russe | `school-desktop.webp` — 1200×750 | `school-mobile.webp` — 390×844 |
| Milovi Cake wedding landing page | `wedding-desktop.webp` — 1200×750 | `wedding-mobile.webp` — 390×844 |

GitHub tree metadata totals 332,440 bytes (about 325 KiB) for all ten assets. Their image dimensions were confirmed in a real Chromium session. After scrolling the lazy-loaded visual section, all ten returned `complete=true` and nonzero natural dimensions. Both desktop and mobile previews are displayed together in each visual study. The wedding study explicitly labels its cake image as a concept/style visualization, not a photograph of a delivered order.

### Content corrections merged after the initial release

Portfolio PR #11 was merged into the site repository:
- Merge commit: `2da9cb0b7cfa96f23bb8b13e9342b5be32b8b181`.
- Corrected the Gospod Bog visual caption from the stale “site in work” wording to “live site · visual snapshot · 5 Nov 2026” (RU/EN localized).
- Corrected the Video Channel Manager “Documentation” link: it previously duplicated the repository-root link; it now points to the actual `README.md`.
- Only `portfolio/index.html` and `portfolio/en/index.html` changed. No design, CSS or image assets changed.
- Both published language pages returned HTTP 200 after the merge; the new documentation link is present in both. The caption update is present in both live HTML versions.

### External destination spot-check

Sixteen of seventeen checked project/source/evidence destinations returned HTTP 200, including the five project websites, source repositories, Research documents, AuditRepo PR #762, the wedding landing page and the VCM README target. The YouTube channel URL request ended in a connection reset from the checking environment; this is inconclusive, not a confirmed broken link. The five individual selected video URLs were present in the portfolio HTML and in the browser acceptance checks.

### Mobile navigation follow-up

Actual click tests on the published mobile RU and EN pages:
- `#cinema`: 2/2 PASS
- `#reliability`: 2/2 PASS
- `#contact`: 2/2 PASS

Each click changed the URL fragment to the expected target, and exactly one target element was found and visible.

### Remaining verification boundary

The WebP assets were verified for existence, dimensions and successful browser loading. Their full pixel-level correspondence to current live project interfaces was not independently certified in this audit. They remain dated visual previews, not a claim that the exact current production screen is reproduced.
