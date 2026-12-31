# r2 — Product current-main exact-source build revalidation (`4c46b169`)

- **Project:** `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength`
- **AuditRepo intake:** `arena-72d45781/2026-12-10-r2`
- **Agent:** `arena/72d45781-auditrepo`
- **Capture date:** 2026-12-10 (Arena task date)
- **Source repository:** `FedorMilovanov/gb-is-my-strength`
- **Audited anchor:** Product `main` `4c46b1693e19cc81ee27bc84f00524d5fe154745`
- **Evidence type:** exact codeload source identity + disposable production-like build + Pagefind indexing

## Decision boundary

This is a **current Product-main build/provenance witness**, not a Reader acceptance certificate. Product `main` moved from the prior package's `475e575d…` anchor to `4c46b169…`; the earlier package remains a dated historical diagnostic record and is not cited here as current-main runtime acceptance.

The exact `4c46b169…` archive was fetched from its commit-specific codeload URL, hashed, freshly extracted into a disposable build root, installed with the checked-in lockfile using Node `22.23.4`, and built with the Product's production-like pipeline. Build and Pagefind passed. No Product checkout, source file, PR, release, deployment, or Product repository metadata was modified.

No browser executable was available after the build. Chromium and WebKit legs were **not run**, and no result is inferred for Reader F1–F5, Search/Scripture, live identity, owner visual review, accessibility, Print, or cross-engine behavior. The existing Reader matrix row remains **OPEN/HOLD**.

## 1. Exact source identity

Direct `git ls-remote` readback is saved in [`evidence/product-main-head.txt`](./evidence/product-main-head.txt):

| Field | Value |
|---|---|
| Product repository | `FedorMilovanov/gb-is-my-strength` |
| Source ref | `refs/heads/main` |
| Product main SHA | `4c46b1693e19cc81ee27bc84f00524d5fe154745` |
| Codeload URL | `https://codeload.github.com/FedorMilovanov/gb-is-my-strength/tar.gz/4c46b1693e19cc81ee27bc84f00524d5fe154745` |
| Archive SHA-256 | `bf82eb2acaf2e744d55beba2b7266ae557a512a1d42c4858cf4bc3fe13ce3020` |
| Extraction | Fresh disposable `/tmp/product-current-4c46e169` |
| Synthetic snapshot | Not used as build source |

The PR refs read in the same command are recorded only as context; neither Product PR head was used for the build.

## 2. Exact build and index result

The machine-readable receipts are [`evidence/exact-build.json`](./evidence/exact-build.json) and [`evidence/provenance.json`](./evidence/provenance.json).

| Gate | Result |
|---|---|
| `npm ci --ignore-scripts` | **PASS**, 378 packages added / 379 audited |
| Product Astro/Satteri contract | **PASS** under Node `22.23.4` / Astro `7.4.12` |
| Astro check | **PASS**, 0 errors / 0 warnings / 7 hints |
| `strangler:build:production-like` | **PASS**, 115 pages; 1,088 copied legacy files |
| CSP/WASM post-build checks | **PASS** |
| Reader linear-text projection | **PASS** |
| Pastor-series dist guards | **PASS** |
| Final dist inventory | 1,561 files / 120 HTML files |
| `pagefind:build:dist` | **PASS**, Pagefind `1.5.2`; 106 indexed pages / 29,396 words |

The build used the explicit technical instant `GB_BUILD_INSTANT=2026-12-10T00:00:00.000Z`. That value is build metadata only and is not treated as source identity. The exact runtime package used to satisfy the Product's Node contract was `node-linux-x64@22.23.4`; its SHA-256 and the disposable log hashes are in the JSON receipt.

The install command reported eight npm audit advisories (five moderate, three high). That incidental dependency report is preserved as context and is not promoted into a Product acceptance or release claim.

## 3. Runtime coverage and non-claims

| Area | Status | Reason / boundary |
|---|---|---|
| Reader F1–F5 | **NOT RUN** | No launchable Chromium/WebKit executable was present |
| Search/Scripture | **NOT RUN** | No launchable browser; no synthetic fallback used |
| Chromium 143/153 | **NOT RUN** | No executable available in this sandbox |
| WebKit | **NOT RUN** | No executable/launcher available |
| Live/current deployment identity | **NOT CLAIMED** | This package is a source/build witness only |
| Owner visual approval | **NOT CLAIMED** | No owner verdict supplied |
| Print/accessibility/cross-engine | **NOT CLAIMED** | No runtime acceptance legs run |

The absence of a browser is a coverage limitation, not a pass or fail. Historical Chromium results from Product `475e575d…` are not copied into this package and do not attach to `4c46b169…`.

## 4. Matrix disposition and follow-up

No row was closed, narrowed, upgraded, or promoted by this package. The existing `SYS-READER-MAX-PR2583-EXACT-HEAD-ACCEPTANCE` row remains **OPEN/HOLD**. Exact current-main build provenance is now available at `4c46b169…`; a future runtime acceptance package still needs the required same-head browser coverage, owner visual verdict, and resulting-main/live identity checks.

Product remained read-only throughout. No Product repair, PR update, release promotion, or workaround evidence was used.
