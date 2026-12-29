# Product exact current-main Reader + Search/Scripture diagnostic package

- **Project:** `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength`
- **AuditRepo intake:** `arena-72d45781`, dated `2026-12-10`
- **Report type:** `production-like-dist-audit` + `browser-audit` + Search/Scripture diagnostic
- **Product source anchor:** `475e575d387399f5a846abfe44b98f1610378f2d`
- **Audited anchor:** Product `main` at `475e575d387399f5a846abfe44b98f1610378f2d`; fresh exact codeload extraction and production-like dist
- **Scope:** current-main reproduction of the five existing Reader findings plus a bounded exploratory Search/Scripture probe

## Decision boundary

This package is **provenance-clean current-main diagnostic evidence, not an acceptance certificate**. The production-like dist was rebuilt from the exact Product commit archive named above. Chromium 143 reproduced every evaluated Reader leg of F1–F5, and Chromium 143 also returned the bounded Search/Scripture observations below. WebKit was not run, Chromium 153 was unavailable, and no owner visual, live, print, accessibility, Search/Scripture acceptance, or cross-engine acceptance is claimed. The existing Reader matrix row therefore remains **OPEN/HOLD**.

Historical release evidence and historical Reader reports were not imported into the results below. The Reader harness was adapted from historical probes and rerun against the fresh exact-commit build. Search/Scripture is explicitly exploratory and is not treated as a certification witness.

## Exact source and build provenance

The source archive was fetched from the exact Product commit URL, hashed, freshly extracted into a disposable build root, and built there. The final Reader and Search/Scripture browser probes used that exact-build dist. No Product checkout, source file, PR, release, deployment, or Product repository metadata was modified. The earlier synthetic local snapshot remains recorded only as non-identity context; it was not the final build source.

| Input / artifact | Value |
|---|---|
| Product source SHA | `475e575d387399f5a846abfe44b98f1610378f2d` |
| Source ref at capture | `refs/heads/main` → `475e575d387399f5a846abfe44b98f1610378f2d` |
| Codeload URL | `https://codeload.github.com/FedorMilovanov/gb-is-my-strength/tar.gz/475e575d387399f5a846abfe44b98f1610378f2d` |
| Codeload archive SHA-256 | `6804402043ddf129f88230fa0db9e2fc6a886f71b0800db449d4319cc67d1312` |
| Final build source | fresh exact-archive extraction at disposable `/tmp/product-exact-build` |
| Synthetic snapshot | `62c20c9e61e6d496311fb9206e6756641f1b9ef5`; not Product identity and not used as final build source |
| Build output | 115 pages; 1,088 copied legacy files; Astro 0 errors / 0 warnings / 7 hints |
| Build gates | production-like build, CSP verification and Reader linear-text checks passed |
| Pagefind | v1.5.2; 106 indexed pages; 29,349 indexed words |
| Technical build instant | `2026-12-10T00:00:00.000Z`, explicitly supplied to the supported gitless exact-archive build |
| Dist origin for probes | `http://127.0.0.1:8790`, served from the exact-build `dist/` |

The machine-readable build receipt is [`evidence/exact-build.json`](./evidence/exact-build.json). Full source/archive/build fields are also recorded in [`evidence/provenance.json`](./evidence/provenance.json).

## Browser environment and commands

- Node: `v22.23.4`
- Playwright: `1.62.1`
- Browser: Chromium `143.0.7499.0`, headless, `/tmp/chromium`
- Shared libraries: `/tmp/al2023/lib:/tmp/swiftshader`
- WebKit: **not run** (`WEBKIT_LAUNCHER` was not available)
- Chromium 153: **not run** (exact runtime unavailable)

The final Reader probe used the exact-build origin and explicit build metadata:

```sh
NODE_PATH=/tmp/sentinel-product/node_modules \
PATH=/tmp/sentinel-product/node-runtime/bin:$PATH \
LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp/swiftshader \
SOURCE_SHA=475e575d387399f5a846abfe44b98f1610378f2d \
GB_BUILD_INSTANT=2026-12-10T00:00:00.000Z \
AUDIT_DATE=2026-12-10 \
BASE=http://127.0.0.1:8790 \
OUT=/tmp/exact-repro-final \
CHROMIUM_BIN=/tmp/chromium \
FINDINGS=F1,F2,F3,F4,F5 \
node projects/gb-is-my-strength/incoming/arena-72d45781/2026-12-10/harness/reader-current-main-findings.mjs
```

The exact source build commands were:

```sh
cd /tmp/product-exact-build
GB_BUILD_INSTANT=2026-12-10T00:00:00.000Z npm run strangler:build:production-like
npm run pagefind:build:dist
```

The Reader harness SHA-256 is recorded in `evidence/provenance.json`; the final receipt is [`evidence/forensics-repro.json`](./evidence/forensics-repro.json).

## Reader results

`legsRun` is the number of applicable/evaluated legs after honest fixture exclusions; `reproducedIn` is the number satisfying that finding's reproduction predicate.

| Finding | Evaluated | Result | Current-main observation |
|---|---:|---|---|
| **F1** mobile speed rail | 4 / 4 | **REPRODUCED** | 390×844 Light/Dark and 320×568/360×640 Light expose a rail whose rate content is wider than its visible box; the clipped 2× position is not a usable direct tap target. |
| **F2** bottom bar / quiz summary | 4 / 4 | **REPRODUCED** | At 390×600/844 the fixed bottom chrome owns the summary hit area and the tap can hijack/return the page; at 320×568/360×640 the bar swallows the summary tap without opening the quiz. |
| **F3** quiz direction/scope | 3 / 3 | **REPRODUCED** | The Gill default-state drawer witness and both standalone `kod-da-vinchi` inline-quiz viewports satisfy the retained downward-opening predicate. The separate `kak-hranit-serdce` default fixture had no quiz summary and is excluded, not counted as a pass. |
| **F4** desktop speed-badge geometry | 6 / 6 | **REPRODUCED** | `kod-da-vinchi`, `lot-i-sodom` and Hermenevtika, Light/Dark: the applicable paper-route corner badge remains 8px / 800-weight and its rate group is horizontally offset from the play center. KAK and Gill had no applicable corner playwrap and are excluded. |
| **F5** speed keyboard behavior | 2 / 2 | **REPRODUCED** | In both themes, ArrowRight from the focused mobile speed badge navigated to Gill II instead of staying inside the speed group; a fresh-page End-key witness focused 2× outside the visible rail box. Named `gterm` and `heading-anchor` indicators were visibly present, so the withdrawn outline-only “invisible focus” claim is not asserted. |

### Exact F5 nuance

The current implementation's ArrowRight result is stronger and more specific than a generic “focus dropped”: the URL changed from Gill I to `/articles/dzhon-gill-chast-2-uchenyi/` while the badge was focused. The harness records this as `unexpectedNavigation: true` and treats it as the keyboard-speed reproduction, rather than failing because the first page was destroyed by that navigation.

## Search/Scripture exploratory result

A separate read-only Chromium 143 probe ran against the same exact-build dist at 390×844 on `/articles/dzhon-gill-chast-1-chelovek/?reader-pilot=1` with query `Иоанна 3:16`:

- **All scope (`ВСЕ`):** 5 article options returned.
- **Scripture occurrence scope:** the current UI exposes the scope contract as `[data-scope="scripture"]` and visibly labels it `ССЫЛКИ`; 4 occurrence options returned.
- **Console/page errors:** 0.
- **HTTP response errors:** 0.

This is a bounded behavioral observation, **not Search/Scripture acceptance**. It does not establish content completeness, accessibility, Print/live behavior, owner approval, or cross-engine parity. The raw receipt is [`evidence/search-scripture-chromium143.json`](./evidence/search-scripture-chromium143.json), and the probe source/hash are recorded in `evidence/provenance.json`.

## Evidence files

- [`evidence/exact-build.json`](./evidence/exact-build.json) — exact source archive, build root, toolchain, build command/results, and read-only boundary.
- [`evidence/forensics-repro.json`](./evidence/forensics-repro.json) — exact Product SHA, Chromium identity, all Reader legs, raw geometry and verdicts.
- [`evidence/search-scripture-chromium143.json`](./evidence/search-scripture-chromium143.json) — bounded Search/Scripture Chromium 143 probe and explicit exploratory status.
- [`evidence/provenance.json`](./evidence/provenance.json) — source/archive/build/browser/harness/report hashes and explicit claim boundary.
- [`harness/reader-current-main-findings.mjs`](./harness/reader-current-main-findings.mjs) — read-only Reader reproduction harness.
- [`harness/search-scripture-current-main.mjs`](./harness/search-scripture-current-main.mjs) — read-only Search/Scripture exploratory harness.
- Screenshot captures were used during the local runs but are intentionally not admitted as repository artifacts; the raw JSON receipts retain the evaluated geometry and hit-test evidence and keep the package within the repository's binary-evidence gate.

## Acceptance boundary and follow-up

This package proves exact-source provenance for the current-main diagnostic build and records Chromium 143 behavior. It does **not** close or split the Reader matrix row, authorize Product edits, promote release `67426ef82…`, or certify Reader/Search/Scripture behavior across engines, live identity, owner visual review, accessibility, or Print. The Reader row remains **OPEN/HOLD**.

A later acceptance package still needs exact Chromium 153 and WebKit witnesses, the required Reader desktop/mobile/theme/short-height coverage, Search/Scripture acceptance witnesses beyond this exploratory probe, owner visual approval on the actual current build or release, and resulting-main/live identity checks. No historical release or Product `8c68656e4…` evidence is promoted into this result.
