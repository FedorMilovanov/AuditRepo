# Product current-main Reader diagnostic package

- **Project:** `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength`
- **AuditRepo intake:** `arena-72d45781`, dated `2026-12-10`
- **Report type:** `production-like-dist-audit` + `browser-audit` / current-main reverify
- **Product source anchor:** `475e575d387399f5a846abfe44b98f1610378f2d`
- **Audited anchor:** Product `main` at `475e575d387399f5a846abfe44b98f1610378f2d`; isolated production-like dist snapshot
- **Scope:** read-only reproduction of the five existing Reader findings represented by the open `SYS-READER-MAX-PR2583-EXACT-HEAD-ACCEPTANCE` lane

## Decision boundary

This package is **current-main diagnostic evidence, not Reader acceptance**. Chromium 143 reproduced every evaluated leg of F1–F5, but WebKit was not run, Chromium 153 was unavailable, and no owner visual, live, print, accessibility, Search/Scripture, or cross-engine acceptance is claimed. The existing Reader matrix row therefore remains **OPEN/HOLD**.

Historical release evidence and the historical Reader reports were not imported into the result below. The harness was adapted from the historical probes and rerun against the exact current-main production-like build named above.

## Build and artifact provenance

The Product source was downloaded as a codeload archive at the exact source anchor into a temporary, isolated snapshot. No Product checkout, source file, PR, release or deployment was modified.

| Input / artifact | Value |
|---|---|
| Product source SHA | `475e575d387399f5a846abfe44b98f1610378f2d` |
| Codeload archive SHA-256 | `6804402043ddf129f88230fa0db9e2fc6a886f71b0800db449d4319cc67d1312` |
| Temporary snapshot commit | `62c20c9e61e6d496311fb9206e6756641f1b9ef5` (synthetic local metadata, **not** Product identity) |
| Build output | 115 pages; 1,088 copied legacy files; Astro 0 errors / 0 warnings / 7 hints |
| Build gates | production-like build, CSP verification and Reader linear-text checks passed |
| Pagefind | v1.5.2; 106 indexed pages; 29,349 indexed words |
| Dist origin | `http://127.0.0.1:8788` served from the isolated `dist/` |
| Technical build instant | not retained in the earlier build receipt; it is not used as source identity |

The full artifact/provenance fields are also recorded in [`evidence/provenance.json`](./evidence/provenance.json).

## Browser environment and command

- Node: `v22.23.4`
- Playwright: `1.62.1`
- Browser: Chromium `143.0.7499.0`, headless, `/tmp/chromium`
- Shared libraries: `/tmp/al2023/lib:/tmp/swiftshader`
- WebKit: **not run** (`WEBKIT_LAUNCHER` was not available)

The executed command was:

```sh
NODE_PATH=/tmp/sentinel-product/node_modules \
PATH=/tmp/sentinel-product/node-runtime/bin:$PATH \
LD_LIBRARY_PATH=/tmp/al2023/lib:/tmp/swiftshader \
SOURCE_SHA=475e575d387399f5a846abfe44b98f1610378f2d \
AUDIT_DATE=2026-12-10 \
BASE=http://127.0.0.1:8788 \
OUT=/home/user/AuditRepo/projects/gb-is-my-strength/incoming/arena-72d45781/2026-12-10/evidence \
CHROMIUM_BIN=/tmp/chromium \
FINDINGS=F1,F2,F3,F4,F5 \
/tmp/sentinel-product/node-runtime/bin/node \
  harness/reader-current-main-findings.mjs
```

The harness is [`harness/reader-current-main-findings.mjs`](./harness/reader-current-main-findings.mjs). Its SHA-256 is recorded in `evidence/provenance.json`.

## Results

The machine-readable receipt is [`evidence/forensics-repro.json`](./evidence/forensics-repro.json). `legsRun` is the number of applicable/evaluated legs after honest fixture exclusions; `reproducedIn` is the number satisfying that finding's reproduction predicate.

| Finding | Evaluated | Result | Current-main observation |
|---|---:|---|---|
| **F1** mobile speed rail | 4 / 4 | **REPRODUCED** | 390×844 Light/Dark and 320×568/360×640 Light expose a rail whose rate content is wider than its visible box; the clipped 2× position is not a usable direct tap target. |
| **F2** bottom bar / quiz summary | 4 / 4 | **REPRODUCED** | At 390×600/844 the fixed bottom chrome owns the summary hit area and the tap can hijack/return the page; at 320×568/360×640 the bar swallows the summary tap without opening the quiz. |
| **F3** quiz direction/scope | 3 / 3 | **REPRODUCED** | The Gill default-state drawer witness and both standalone `kod-da-vinchi` inline-quiz viewports satisfy the retained downward-opening predicate. The separate `kak-hranit-serdce` default fixture had no quiz summary and is excluded, not counted as a pass. |
| **F4** desktop speed-badge geometry | 6 / 6 | **REPRODUCED** | `kod-da-vinchi`, `lot-i-sodom` and Hermenevtika, Light/Dark: the applicable paper-route corner badge remains 8px / 800-weight and its rate group is horizontally offset from the play center. KAK and Gill had no applicable corner playwrap and are excluded. |
| **F5** speed keyboard behavior | 2 / 2 | **REPRODUCED** | In both themes, ArrowRight from the focused mobile speed badge navigated to Gill II instead of staying inside the speed group; a fresh-page End-key witness focused 2× outside the visible rail box. Named `gterm` and `heading-anchor` indicators were visibly present, so the withdrawn outline-only “invisible focus” claim is not asserted. |

### Exact F5 nuance

The current implementation's ArrowRight result is stronger and more specific than a generic “focus dropped”: the URL changed from Gill I to `/articles/dzhon-gill-chast-2-uchenyi/` while the badge was focused. The harness records this as `unexpectedNavigation: true` and treats it as the keyboard-speed reproduction, rather than failing because the first page was destroyed by that navigation.

## Evidence files

- [`evidence/forensics-repro.json`](./evidence/forensics-repro.json) — exact SHA, browser identity, all legs, raw geometry and verdicts.
- [`evidence/provenance.json`](./evidence/provenance.json) — source/archive/build/harness/report hashes and explicit claim boundary.
- The raw JSON receipt retains the evaluated geometry and hit-test evidence; screenshot captures were used during the local run but are intentionally not admitted as repository artifacts, so the package remains small and passes the repository's binary-evidence gate.

## Acceptance boundary and follow-up

This package supports retaining the existing Reader lane as open current work. It does **not** close or split the matrix row, authorize Product edits, promote release `67426ef82…`, or certify the current main across engines/live/owner visual review. The next acceptance package still needs exact Chromium 153 and WebKit runs, the existing desktop/mobile/theme/short-height coverage, owner visual approval on the actual current build or release, and resulting-main/live identity checks.
