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
