# Exact-head browser-gate audit — Product PR #2583

## Meta and scope

- Product repository: [`FedorMilovanov/gb-is-my-strength`](https://github.com/FedorMilovanov/gb-is-my-strength)
- Pull request: [#2583](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583); the original snapshot is pinned to the head below. A historical API snapshot later in this report recorded the PR open/draft at `4a28a196f220643f69d4acf8fb3b4bdb70fcde9a`; a separate latest read-only ref check records that PR as closed/merged (see §9).
- Original audited Product head: [`8c68656e4efcbb16e6cd952d4260f930e7a84f3d`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/8c68656e4efcbb16e6cd952d4260f930e7a84f3d)
- PR base observed: `lane/system-reader-selection-safety-20261210` at `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b` (unchanged in the current-head recheck)
- Relevant workflow: [`Site Sections Menu Contract`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/8c68656e4efcbb16e6cd952d4260f930e7a84f3d/.github/workflows/site-sections-menu.yml)
- Relevant contract: [`reader-controls-residual-browser-contract.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/8c68656e4efcbb16e6cd952d4260f930e7a84f3d/scripts/reader-controls-residual-browser-contract.mjs)
- Audit-date/path label: `2026-12-01`; **QA execution date UNVERIFIED**.
- Scope: compare the preserved workflow/API snapshots and recorded local exact-head browser reports; read the original failing attempt and saved retry; preserve bounded evidence. No Product source files are included in this AuditRepo package. The original external Product checkout and its status receipt are absent, so this package cannot independently establish that checkout's working-tree state.

## Executive result

1. The local production-like build result is **UNVERIFIED**: the referenced `results/product-build.log` is absent, and the generated `dist` is not part of this package. The build outcome and all local build metrics previously quoted are not independently supported here.
2. The preserved local Chromium and WebKit contract JSON reports each record **1,568/1,568 checks passing**, over 80 menu routes and six article routes. Their original stdout logs are absent. The runs were reported as separate per-engine processes using custom adapters and non-CI browser versions; they are **not exact CI-runtime reproductions**.
3. Hosted CI run `51309712469`, attempt 1, failed at `Run full-site menu behavior contract`. The only retrieved annotation says “Process completed with exit code 1.” The visual and desktop-filter steps were skipped. The job log could not be retrieved.
4. For the original `8c68656e4…` head, the same hosted run, attempt 2, used the same Product SHA and passed the build, behavior, visual-geometry, desktop-filter, and proof-upload steps according to the preserved job-step metadata. Its saved exact-head check-run API snapshot is **21 success, 2 skipped, 0 failure**; that is historical state, not the later head's status.
5. Therefore, the behavior check passed on the saved same-head hosted retry, but the **cause of attempt 1 remains unknown**. A passing retry shows non-reproduction on attempt 2; it does not establish that attempt 1 was a flake, identify a product defect, or explain an environment failure. The CI job log and artifact payload were not accessible for either attempt. Attempt 2 was already running when the prior capture read the GitHub state; this follow-up audit only inspected saved artifacts and did not dispatch or rerun the workflow.

No new Product defect is established by this bounded AuditRepo evidence recheck, and no tracking-row change is proposed here. The saved `4a28…` snapshot was nonterminal and recorded no owner visual acceptance. A later read-only recheck found PR #2583 closed/merged at `5291caf9…`; that lifecycle state does not retroactively turn this old-head package into Product-main browser acceptance, release approval, or owner visual sign-off. Current Product-main checks and manifest verification are recorded separately in §9 and the reconciliation report.

## 1. Source identity and immutable inputs

The local report JSON files identify Product SHA `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`, and the saved workflow and GitHub API snapshots refer to that same SHA. However, a local checkout identity/status receipt is not preserved, so the original Product checkout's exact revision and clean-tree claim are **reported, not independently established by this package**.

| Preserved input | SHA-256 |
|---|---|
| `.github/workflows/site-sections-menu.yml` | `7282869bb1914955c3450d5c068475e594834b152ee2cbe3638ac52981117145` |
| `scripts/reader-controls-residual-browser-contract.mjs` | `95f368ae470a1aac96e078d97072f6aac5b5a8209a4e1107ee0d6f3dd08545c6` |
| captured installed `playwright-core@1.62.1` `browsers.json` | `f306eed529599b1eaf2f8a85db9de2b23e1a3fe36c2b66434b7c9434fb627a99` |

The Product `package-lock.json` itself is not preserved. The initial capture recorded `5fa7defa3c535c0d9a9f9d8d6f86575298dfa2a83fddd03a162550e121964cf8`, but that digest cannot be recomputed here; lockfile identity/pin claims are therefore not independently verifiable from this package. The workflow, contract script, and browser-manifest snapshots are present under `source/` and their listed hashes can be checked with `verify_integrity.py`.

## 2. Workflow invocation and reported browser matrix

The audited workflow declares:

- GitHub-hosted `ubuntu-latest`, with a 35-minute job timeout; the OS image itself is not pinned.
- Checkout of `github.event.pull_request.head.sha || github.sha`, followed by an explicit `git rev-parse HEAD` identity test.
- Node `22.23.4`, `npm ci`, then `npx playwright install --with-deps chromium webkit`.
- The production-like build, source/cache-bust checks, and the nested Bible App shell check before browser tests.
- The behavior step sets `SOURCE_SHA` to the exact PR head, then runs `node scripts/reader-controls-residual-browser-contract.mjs` once. It does **not** override `READER_CONTROLS_BROWSERS`; the script default is the combined `chromium,webkit` matrix.
- On success, the same job runs the visual-geometry and desktop-filter browser contracts, then uploads the reports and screenshots.

The preserved `playwright-1.62.1-browsers.json` snapshot declares Chromium revision `1234` / `151.0.7922.34` and WebKit revision `2336` / `26.5` for that Playwright package's standard Linux build. The Product `package-lock.json` and hosted browser-version output are both absent, so the tie between that manifest and the exact hosted install is **reported, not independently verified**; treat these as intended-version metadata, not observed runtime versions. The runner label `ubuntu-latest` is mutable, so the exact runner image and its OS package versions are not established here.

### CI attempt history

| Run attempt | Job ID | Behavior contract | Visual contract | Desktop filter | Saved reading |
|---|---:|---|---|---|---|
| 1 | `158505454784` | **FAIL** | Skipped | Skipped | One generic exit-code annotation; root cause unknown |
| 2 | `158737359399` | **PASS** | **PASS** | **PASS** | Same SHA; proof-upload step also passed |

Attempt 1 had a saved 23-check exact-head state of 20 success, 2 skipped, and 1 failure. The saved post-retry exact-head list has 23 checks: 21 success, 2 skipped, 0 failure. Raw API snapshots and both job-step summaries are in `results/ci/raw/`; the normalized result is `results/ci/product-ci.json`. These are capture-time snapshots, not a live check of GitHub state.

### Immediate predecessor and runner comparison

The exact same menu-contract check passed on immediate predecessor `b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0` (run `51066156439`, job `157674674351`). GitHub's direct compare reports only one commit from that SHA to the audited head, changing `scripts/reader-share-browser-outcome-contract.cjs` by `+6/-2`. The menu workflow, residual browser contract, dependency lock, visual contract, filter contract, and Product source files were unchanged in that interval. This weakens a direct deterministic-change explanation in the menu-contract path; it does not prove that the first failure was environmental or flaky.

Actions metadata also reports three distinct runner identities for the predecessor and the two audited-head attempts, all carrying the same mutable `ubuntu-latest` label. The underlying runner image/version cannot be recovered from the unavailable logs, so this difference is an observed boundary, not a root-cause finding. These predecessor snapshots are preserved in `results/ci/raw/`.

`gh run view --log-failed` for attempt 1 and `gh run view --log` for attempt 2 both returned EOF from the Actions log receiver. The attempt-2 artifact metadata is available (2,288,348 bytes; upload step passed), but downloading the artifact payload redirected to a storage host outside the approved egress boundary and also returned EOF. No browser output, detailed check counts, or screenshots from hosted CI could therefore be inspected.

## 3. Local exact-head build and browser-contract evidence

### Build evidence gap

The initial narrative reported `npm ci` and `npm run strangler:build:production-like` on the local Product checkout, along with 115 Astro pages, 1,087 legacy files, 119 CSP WASM assets, zero asset/projection drift, and a 1,412-file / 144 MiB `dist`. On this self-audit, the referenced `results/product-build.log` was not found anywhere in the checkout or the available temporary workspace, and no generated `dist` or local checkout-status receipt is included. **The local build result and all of those metrics are UNVERIFIED and are withdrawn as verified findings.** The reported 378-package install and 8 npm advisories (5 moderate, 3 high) likewise lack preserved install/audit output and are not asserted here. This package did not synthesize replacement logs.

The saved CI job-step metadata separately records the production-like build step as successful in both hosted attempts. That supports only the hosted step conclusion; it does not restore the missing local build transcript or its reported statistics.

### Engine-specific contract reports

The preserved local contract JSON reports identify Product SHA `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` and one engine per report. The original stdout logs and a local checkout receipt are absent, so the recorded command/environment details below remain capture metadata rather than independently verified invocation evidence:

| Local engine run | Playwright / browser | Contract result | Parity boundary |
|---|---|---|---|
| Chromium | Local smoke JSON records Playwright `1.62.1` and Chromium `153.0.8010.0`; the environment snapshot records `@sparticuz/chromium@153.0.0` | **1,568/1,568 reported PASS**; JSON contains 1,568 true checks; mobile + desktop | Adapter source is preserved and uses an external executable plus `--no-sandbox --disable-dev-shm-usage`. The Product `package-lock.json` is absent, and the stdout log is missing; installed-package/command provenance is therefore only partly supported. The Chromium binary differs from the browser version declared by the captured Playwright 1.62.1 manifest. |
| WebKit | WebKit install receipt records Playwright `1.65.2`, revision `2388`, browser `27.2` | **1,568/1,568 reported PASS**; JSON contains 1,568 true checks; mobile + desktop | Runtime acceptance and dependency-audit JSON are preserved. The runtime differs from the browser matrix declared by the captured Playwright 1.62.1 manifest; the Product lockfile itself is absent. |

Each preserved report covers 80 menu routes and six article routes. Contract JSON/Markdown files are saved under `results/chromium/` and `results/webkit/`; nine Chromium route screenshots are under `results/chromium/screenshots/`. The referenced `results/chromium/menu-contract.log` and `results/webkit/menu-contract.log` files are missing; original per-engine stdout cannot be inspected.

The capture describes separate per-engine Node processes and temporary adapters, while hosted CI runs both engines using the script's combined default matrix in one process. The adapter source snapshots and distinct engine reports are preserved, but the absent local logs mean the exact invocation choreography is not independently confirmed. Browser-version, sandbox, process-order, and runner-image differences remain. The saved hosted attempt-2 metadata supplies same-workflow evidence on the same Product SHA, not a local build transcript.

A separate attempt to use Product Playwright `1.62.1` against the installed WebKit `27.2` runtime failed a compatibility smoke at `Emulation.setAuthCredentials`; the Product WebKit contract pass therefore used the compatible installed Playwright `1.65.2`. That smoke failure is a harness/runtime mismatch, not a Product contract failure. Its result is preserved at `results/webkit/playwright-1.62.1-compatibility.json`.

## 4. Browser capability and claim boundaries

- The preserved WebKit acceptance receipt records 10/10 runtime parts, 13/13 interaction checks, and a passing dependency audit for a headless WPE/software-Mesa runtime. Its source/provenance does **not** satisfy the independent immutable-source-pin gate tracked under W21; it is supplemental local test evidence, not W21 fresh-install acceptance. W21 source policy remains **BLOCKED**, W21 acceptance and W16-IA-001 remain **OPEN**, and the WebKit internal OS process sandbox is **NOT ESTABLISHED**. No GPU, headful, physical-device, or mobile-Safari claim follows.
- The local official Playwright Firefox restore was blocked at the approved-egress boundary. The alternative `firefox-binary@60.7.0` could not launch because GTK libraries were missing. Firefox is not part of the Site Sections Menu workflow, so this does not change that workflow's Chromium/WebKit result.
- No screen-reader, real-device, owner visual-acceptance, live-site, release, or cross-engine parity claim is made beyond the bounded contract outcomes above.

## 5. Interpretation and follow-up

The first hosted failure is **not reproduced** by the same-SHA hosted retry, which passed all downstream contract steps. The run-1 cause remains unclassified because its logs were not available. Do not call it a proven flaky failure, a Product regression, or an environment-only defect without the missing output or another discriminating reproduction.

The next useful evidence, if the failure recurs, is the exact failed step's hosted stdout/stderr plus the uploaded `site-sections-menu-*` report artifact, preserving the runner's Playwright/browser version output. No further local browser substitution can establish parity with `ubuntu-latest` while the original hosted runtime details remain unavailable.

The original saved PR API snapshot labels #2583 open/draft at `8c68656e4…`. Section 8 records a later historical observation that found the PR open/draft at `4a28a196…` with a nonterminal browser job; §9 separately records the latest merged-PR/current-main ref check. This evidence audit makes no Product source change, merge operation, release, or owner-acceptance decision.

## 6. Evidence-package self-audit

The initial `SHA256SUMS` listed three files that were not present: `results/product-build.log`, `results/chromium/menu-contract.log`, and `results/webkit/menu-contract.log`. Searches of the current checkout and available temporary workspace found no recoverable copies. Their stale checksum entries were removed; no replacement logs were fabricated. The local build and original local stdout claims above were downgraded accordingly. The preserved per-engine JSON/Markdown reports remain available, but their original process output is not.

Run `python3 verification/arena-browser-competency-gate-2026-12-01/verify_integrity.py` from the repository root to verify all listed file hashes and that every package file is listed exactly once. The manifest covers the README and report as well as the preserved JSON, screenshots, adapters, and source snapshots; only the manifest and verifier are excluded. This is a byte-integrity and inventory check, not proof of who produced the evidence or whether the reported runs can be reproduced.

## 7. Timestamp provenance

The saved Product GitHub API snapshots contain `2026-12-23`/`2026-12-24` source timestamps. They are preserved as source metadata; no local fetch or QA execution time is inferred from them. The local QA execution date remains **UNVERIFIED**.

## 8. Historical read-only API snapshot (exact head `4a28a196…`)

The normalized snapshot is preserved in `results/ci/pr-2583-head-recheck-4a28a196.json`. It is not a verbatim GitHub response, a rewrite of the `8c68656e4…` run artifacts, or a new local Product execution. Its source timestamps identify the readback as a December 24-era observation; this state is superseded by the current read-only revalidation in §9.

### Saved ref and hosted status at that observation

- At the saved observation, GitHub returned PR #2583 as **open/draft**, head `4a28a196f220643f69d4acf8fb3b4bdb70fcde9a`, base `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`. This head was four commits ahead of the formerly packaged `8c68656e4…` head and had nine paths changed in that delta. The complete commit and path lists are in the JSON snapshot.
- That snapshot recorded **23 check runs: 20 success, 2 skipped, 1 in progress, 0 failures**. The combined commit status was `pending` with zero status entries. `Chromium + WebKit full-site menu contract` and `interactive-audit` were successful on the observed head.
- The exact-head `Chromium + Firefox + WebKit Reader controls and real-asset contracts` job was **in progress** in the saved snapshot. Steps 21–24 were reported successful; step 25 (`Baptisty archival media real visual contract`) was in progress and step 26 (evidence upload) pending. This was a partial, nonterminal result, not a terminal full-matrix outcome.
- The saved source check recorded W38 CSS using warm pane/rule tokens. Its reported SHA-256 `b2b6217fd996434c84dab340f9008c004424dcc810e5528fb01deb62e5f6486b`, 155,288 bytes, matched that historical head's manifest. This verifies source/manifest identity for that file, not owner visual acceptance.

### Re-review of the midrange Share/Print concern

A PR comment on the earlier head raised a possible mismatch: the original Share/Print nodes move out of the series footer at 1121–1359px, while the browser contract was described as requiring the rail owner. I re-read the current exact-head source and its four-commit delta:

- `reader_universal_preview.js` reparents the existing native action nodes into `.np-u-narrow-series-actions` only for 1121–1359px, then restores those same nodes outside the interval; it does not manufacture cloned Share/Print controls.
- `reader-share-browser-outcome-contract.cjs` selects all `button[data-action="share"]` / `button[data-action="print"]` nodes, requires exactly one enabled, visible, in-viewport and hit-testable owner, and applies a 43.5px target floor to the midrange slot (31.5px for the compact native footer; 40px for other owners). The owner-width set includes 390, 1120, 1121, 1280, 1359, 1360 and 1440px.
- This resolves the apparent selector-parent mismatch at **source level** and gives the contract an explicit geometry model for the reparented owner. It did not by itself prove the cross-engine Share/Print matrix passed on that observed head: the encompassing Reader-controls browser job remained in progress in the saved snapshot.

### Acceptance boundary and stale-history correction

The saved review/comment snapshot returned no formal review and no affirmative owner visual acceptance. It recorded the PR as draft at that time. A newer Product ref read is recorded in §9; do not read the saved draft status as current. The older attempt-1 failure on `8c68656e4…` remains **UNRESOLVED**: later-head checks do not identify its cause. Do not convert later-head checks into evidence for that old failure or promote this historical snapshot to owner visual, device/Safari, or release acceptance. Its source timestamps are preserved as metadata only; neither a source timestamp nor this latest ref refresh establishes local QA execution time.

## 9. Current read-only Product ref revalidation — latest API refresh

This separate read-only check supersedes the saved `4a28…` PR lifecycle/check-state snapshot without rewriting historical run evidence. Product `main` is now `077097203acb57556fc18fbc50c70e0763cafb4c`, 285 commits beyond the #2583 merge `5291caf9b76a8ff94021127a8ea02ed3c3e5388e`. The current-main check-runs endpoint returned 61 completed runs: 24 success, 36 skipped, 1 failure, 0 queued, and 0 in progress. The failing run is `Promote exact readiness candidate`; this read does not establish its cause. Combined status is `pending` with 0 contexts, so this is not a fully green acceptance result.

The W57 manifest at this current Product-main SHA lists 12 assets; each exact source blob was fetched and its SHA-256 and byte length checked, with 12/12 matches. This establishes source identity only.

Separate from #2583, Product PR #2622 is open and draft at head `9377cbd9afe1412288bc29c718e75bfa10a47fe1`, based on current Product `main`. It is mergeable by the API but has `mergeable_state=unstable`; the latest head check-runs snapshot is 46 runs (42 success, 3 skipped, 1 in progress, 0 failures), with combined status `pending` and 0 contexts. The remaining in-progress run is `Chromium + Firefox + WebKit Reader controls and real-asset contracts`; the earlier `a4-paper`, full-site menu, and public-surface browser-matrix checks are successful on this newer head. No review or comment/owner visual sign-off was found. This PR-head activity is not a Product-main browser rerun for #2583, and the draft status is not promoted to acceptance.

W21 independent acceptance and W16-IA-001 remain **OPEN**. The saved older-head browser results do not close them. Detailed reconciliation and source endpoints are in [`verification/arena-main-reconciliation-2026-12-01/REPORT.md`](../arena-main-reconciliation-2026-12-01/REPORT.md) and its normalized JSON.
