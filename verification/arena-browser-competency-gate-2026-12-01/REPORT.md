# Exact-head browser-gate audit — Product PR #2583

## Meta and scope

- Product repository: [`FedorMilovanov/gb-is-my-strength`](https://github.com/FedorMilovanov/gb-is-my-strength)
- Pull request: [#2583](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583), still open/draft at the latest API read
- Audited Product head: [`8c68656e4efcbb16e6cd952d4260f930e7a84f3d`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/8c68656e4efcbb16e6cd952d4260f930e7a84f3d)
- PR base observed: `lane/system-reader-selection-safety-20261210` at `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`
- Relevant workflow: [`Site Sections Menu Contract`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/8c68656e4efcbb16e6cd952d4260f930e7a84f3d/.github/workflows/site-sections-menu.yml)
- Relevant contract: [`reader-controls-residual-browser-contract.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/8c68656e4efcbb16e6cd952d4260f930e7a84f3d/scripts/reader-controls-residual-browser-contract.mjs)
- Audit-date/path label: `2026-12-01`; **QA execution date UNVERIFIED**.
- Scope: compare the exact workflow invocation and lockfile browser matrix with local exact-head runs; read the original failing attempt and latest retry; preserve bounded evidence. No Product source, test, workflow, dependency, PR, or release changes were made.

## Executive result

1. The exact Product head built successfully in the local isolated checkout.
2. The full residual contract passed locally in Chromium and WebKit, **1,568/1,568 checks per engine**, over 80 menu routes and six article routes, with mobile and desktop checks. The local runs were separate per-engine processes using custom adapters and non-CI browser versions; they are **not exact CI-runtime reproductions**.
3. Hosted CI run `51309712469`, attempt 1, failed at `Run full-site menu behavior contract`. The only retrieved annotation says “Process completed with exit code 1.” The visual and desktop-filter steps were skipped. The job log could not be retrieved.
4. The same hosted run, attempt 2, used the same Product SHA and passed the behavior contract, visual-geometry contract, desktop-filter contract, and proof-upload step. The current exact-head check-run API snapshot is **21 success, 2 skipped, 0 failure**.
5. Therefore, the check is green on the latest observed same-head hosted attempt, but the **cause of attempt 1 remains unknown**. A passing retry shows non-reproduction on attempt 2; it does not establish that attempt 1 was a flake, identify a product defect, or explain an environment failure. The CI job log and artifact payload were not accessible for either attempt. Attempt 2 was already running when this continuation first read the GitHub state; this audit only observed it and did not dispatch or rerun the workflow.

No new Product defect was established, no AuditRepo tracking row is proposed, and PR #2583 remains draft. Do not treat this bounded browser-gate result as owner visual acceptance, device/Safari acceptance, release approval, or whole-PR merge readiness.

## 1. Source identity and immutable inputs

The detached Product checkout used for local work was at exactly `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`; its tracked working tree was clean after the local build and tests. Source hashes:

| Input | SHA-256 |
|---|---|
| `.github/workflows/site-sections-menu.yml` | `7282869bb1914955c3450d5c068475e594834b152ee2cbe3638ac52981117145` |
| `scripts/reader-controls-residual-browser-contract.mjs` | `95f368ae470a1aac96e078d97072f6aac5b5a8209a4e1107ee0d6f3dd08545c6` |
| `package-lock.json` | `5fa7defa3c535c0d9a9f9d8d6f86575298dfa2a83fddd03a162550e121964cf8` |
| installed `playwright-core@1.62.1` `browsers.json` | `f306eed529599b1eaf2f8a85db9de2b23e1a3fe36c2b66434b7c9434fb627a99` |

The exact workflow, contract script, and browser manifest snapshots are preserved under `source/`. The Playwright and Playwright Core packages resolve to `1.62.1` in the Product lockfile.

## 2. Workflow invocation and lockfile-derived browser matrix

The audited workflow declares:

- GitHub-hosted `ubuntu-latest`, with a 35-minute job timeout; the OS image itself is not pinned.
- Checkout of `github.event.pull_request.head.sha || github.sha`, followed by an explicit `git rev-parse HEAD` identity test.
- Node `22.23.4`, `npm ci`, then `npx playwright install --with-deps chromium webkit`.
- The production-like build, source/cache-bust checks, and the nested Bible App shell check before browser tests.
- The behavior step sets `SOURCE_SHA` to the exact PR head, then runs `node scripts/reader-controls-residual-browser-contract.mjs` once. It does **not** override `READER_CONTROLS_BROWSERS`; the script default is the combined `chromium,webkit` matrix.
- On success, the same job runs the visual-geometry and desktop-filter browser contracts, then uploads the reports and screenshots.

The exact lockfile-installed Playwright `1.62.1` package's browser manifest declares Chromium revision `1234` / `151.0.7922.34` and WebKit revision `2336` / `26.5` for its standard Linux build. Those are the **lockfile-derived CI browser versions**, not versions independently printed in the unavailable hosted logs. The runner label `ubuntu-latest` is mutable, so the exact runner image and its OS package versions are not established here.

### CI attempt history

| Run attempt | Job ID | Behavior contract | Visual contract | Desktop filter | Latest reading |
|---|---:|---|---|---|---|
| 1 | `158505454784` | **FAIL** | Skipped | Skipped | One generic exit-code annotation; root cause unknown |
| 2 | `158737359399` | **PASS** | **PASS** | **PASS** | Same SHA; proof-upload step also passed |

Attempt 1 had previously been reflected in a 23-check exact-head state of 20 success, 2 skipped, and 1 failure. After attempt 2, the latest exact-head check list is 23 checks: 21 success, 2 skipped, 0 failure. Raw API snapshots and both job-step summaries are in `results/ci/raw/`; the normalized result is `results/ci/product-ci.json`.

### Immediate predecessor and runner comparison

The exact same menu-contract check passed on immediate predecessor `b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0` (run `51066156439`, job `157674674351`). GitHub's direct compare reports only one commit from that SHA to the audited head, changing `scripts/reader-share-browser-outcome-contract.cjs` by `+6/-2`. The menu workflow, residual browser contract, dependency lock, visual contract, filter contract, and Product source files were unchanged in that interval. This weakens a direct deterministic-change explanation in the menu-contract path; it does not prove that the first failure was environmental or flaky.

Actions metadata also reports three distinct runner identities for the predecessor and the two audited-head attempts, all carrying the same mutable `ubuntu-latest` label. The underlying runner image/version cannot be recovered from the unavailable logs, so this difference is an observed boundary, not a root-cause finding. These predecessor snapshots are preserved in `results/ci/raw/`.

`gh run view --log-failed` for attempt 1 and `gh run view --log` for attempt 2 both returned EOF from the Actions log receiver. The attempt-2 artifact metadata is available (2,288,348 bytes; upload step passed), but downloading the artifact payload redirected to a storage host outside the approved egress boundary and also returned EOF. No browser output, detailed check counts, or screenshots from hosted CI could therefore be inspected.

## 3. Local exact-head build and browser contract

### Build

Ran `npm ci` and `npm run strangler:build:production-like` against the exact Product SHA using isolated Node `22.23.4`. The build passed: 115 Astro pages, 1,087 legacy files copied, 119 CSP WASM assets verified, zero reported asset/projection drift, and a generated `dist` of 1,412 files / 144 MiB. Full output: `results/product-build.log`.

The dependency install completed with 378 packages; its npm audit summary reported 8 advisories (5 moderate, 3 high). Those advisories were not triaged as part of this browser-gate investigation.

### Engine-specific contract results

The same unmodified Product contract file was run twice, with `SOURCE_SHA=8c68656e4efcbb16e6cd952d4260f930e7a84f3d`, once using `READER_CONTROLS_BROWSERS=chromium` and once using `READER_CONTROLS_BROWSERS=webkit`:

| Local engine run | Playwright / browser | Contract result | Parity boundary |
|---|---|---|---|
| Chromium | Product Playwright `1.62.1`; external `@sparticuz/chromium@153.0.0`, browser `153.0.8010.0` | **1,568/1,568 PASS**; mobile + desktop | Custom ESM loader/adapter supplied an external executable and `--no-sandbox --disable-dev-shm-usage`; Chromium was not the lockfile browser revision `1234` / `151.0.7922.34`. |
| WebKit | Playwright `1.65.2`; WebKit revision `2388`, browser `27.2` | **1,568/1,568 PASS**; mobile + desktop | Separate Debian 12 WPE/software-Mesa install and adapter; neither Playwright `1.62.1` nor WebKit revision `2336` / `26.5` from the Product lockfile. |

Each report covers 80 menu routes and six article routes. The Product report JSON/Markdown and process output are saved separately under `results/chromium/` and `results/webkit/`. Nine Chromium route screenshots are in `results/chromium/screenshots/`.

The local commands ran each engine in a separate Node process; hosted CI runs both using the script's combined default matrix in one process. Local runs also bypassed the workflow's default Playwright launcher through the temporary adapters in `adapters/`. This leaves possible browser-version, sandbox, process-order, and runner-image differences. The exact hosted attempt-2 pass now provides the direct same-workflow evidence that the local runs could not.

A separate attempt to use Product Playwright `1.62.1` against the installed WebKit `27.2` runtime failed a compatibility smoke at `Emulation.setAuthCredentials`; the Product WebKit contract pass therefore used the compatible installed Playwright `1.65.2`. That smoke failure is a harness/runtime mismatch, not a Product contract failure. Its result is preserved at `results/webkit/playwright-1.62.1-compatibility.json`.

## 4. Browser capability and claim boundaries

- The local WebKit bundle passed its own 10-part runtime acceptance, 13 interaction checks, and dependency audit. It is a headless WPE/software-Mesa setup; the WebKit internal OS process sandbox is **not established** in this build. It does not support GPU, headful, physical-device, or mobile-Safari claims.
- The local official Playwright Firefox restore was blocked at the approved-egress boundary. The alternative `firefox-binary@60.7.0` could not launch because GTK libraries were missing. Firefox is not part of the Site Sections Menu workflow, so this does not change that workflow's Chromium/WebKit result.
- No screen-reader, real-device, owner visual-acceptance, live-site, release, or cross-engine parity claim is made beyond the bounded contract outcomes above.

## 5. Interpretation and follow-up

The first hosted failure is **not reproduced** by the same-SHA hosted retry, which passed all downstream contract steps. The run-1 cause remains unclassified because its logs were not available. Do not call it a proven flaky failure, a Product regression, or an environment-only defect without the missing output or another discriminating reproduction.

The next useful evidence, if the failure recurs, is the exact failed step's hosted stdout/stderr plus the uploaded `site-sections-menu-*` report artifact, preserving the runner's Playwright/browser version output. No further local browser substitution can establish parity with `ubuntu-latest` while the original hosted runtime details remain unavailable.

PR #2583 remains open/draft. This audit makes no Product change, merge, release, or owner-acceptance decision.

## 6. Timestamp provenance

The Product GitHub API snapshots and run metadata currently returned timestamp values on `2026-12-23`, later than the declared `2026-12-01` audit-date label. The values are preserved as raw source metadata, but this mismatch is not resolved here. The local QA execution date remains **UNVERIFIED**; no local execution time is inferred from the Product API timestamps or this directory name.
