# Product #2583 browser-gate evidence

The original package is a bounded exact-head investigation of Product PR [#2583](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583) at head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`. Those original artifacts remain pinned to that SHA. A separate read-only API refresh for the later PR head `4a28a196f220643f69d4acf8fb3b4bdb70fcde9a` is appended below and preserved in `results/ci/pr-2583-head-recheck-4a28a196.json`; it does not replace historical raw evidence or establish local QA provenance. This package is separate from the historical checkpoint report at `projects/gb-is-my-strength/incoming/arena-2906d1a0/2026-12-01/`.

## Original evidence snapshot — Product head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`

- The preserved local Chromium and WebKit contract JSON reports each record **1,568/1,568 checks passing**. The capture describes separate custom-adapter runs, but the original stdout and checkout receipt are absent, so that invocation provenance is not independently confirmed. The local production-like build result is **UNVERIFIED**: its referenced `results/product-build.log` is absent, and the reported build metrics are not independently supported by the preserved package.
- Hosted CI attempt 1 failed at the behavior-contract step; its generic annotation and unavailable logs do not identify a cause.
- Hosted CI attempt 2 on that same SHA passed the build step, behavior contract, visual-geometry contract, desktop-filter contract, and proof-upload step according to the preserved job-step metadata. The saved exact-head list for that historical capture is **21 success, 2 skipped, 0 failure**; it is not current PR status.
- The same menu-contract check passed on immediate predecessor `b9f10dd8c`; the one-commit delta to `8c68656e4` changed only a separate share-outcome contract file. The original attempt-1 cause remains **unclassified**, not explained by local runs or the successful retry. The prior API snapshot's open/draft state and old check count are historical only.
- The local browser versions/launch paths differ from the reported hosted-version matrix. `environment.json` and `REPORT.md` spell out the parity boundary. The preserved WebKit receipt does not satisfy W21's independent immutable-source-pin gate: W21 source policy remains **BLOCKED**, W21 acceptance and W16-IA-001 remain **OPEN**, and WebKit's internal sandbox remains **NOT ESTABLISHED**.

## Historical API snapshot — later PR head `4a28a196…`

The following read-only observation was captured in a prior reconciliation whose historical evidence cutoff was `2026-12-01`. The saved GitHub payloads report event timestamps on `2026-12-24`; preserve those timestamps literally as source metadata only. They do not establish local QA execution time or current PR state. The normalized snapshot is preserved in `results/ci/pr-2583-head-recheck-4a28a196.json` and is not the current PR state.

- At that snapshot, PR #2583 was **open/draft** at head `4a28a196f220643f69d4acf8fb3b4bdb70fcde9a`, based on `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`. The PR was four commits ahead of the previously packaged `8c68656e4…` head; the exact commit list and nine changed paths are in the JSON snapshot.
- That snapshot recorded **20 success, 2 skipped, 1 in progress, 0 failures**; combined status was `pending` with no status entries. `Chromium + WebKit full-site menu contract` was success on the new head, while the Reader-controls job remained nonterminal. This is historical state, not terminal exact-head CI.
- A source-level recheck recorded the original Share/Print controls moving into `.np-u-narrow-series-actions` at 1121–1359 px and returning to the native footer outside that interval. The outcome contract required one live, hit-testable owner and checked the midrange target floor. This addressed the apparent owner/contract mismatch at source level; it did not establish a final browser result for every viewport.
- The same snapshot recorded the W38 popup warm pane/rule tokens and CSS SHA-256 `b2b6217f…` / 155,288 bytes matching that head's manifest. The hosted W38 step was success while its parent job remained in progress.
- The saved review/comment read had no formal review or affirmative owner visual acceptance. The old attempt-1 cause on head `8c68656e4…` remains **UNRESOLVED**; a later new-head success does not explain it.

## Current Product ref revalidation — latest API refresh

- Product PR #2583 remains **closed and merged** at `5291caf9b76a8ff94021127a8ea02ed3c3e5388e`. Current Product `main` is `077097203acb57556fc18fbc50c70e0763cafb4c`, 285 commits beyond the merge.
- The latest paginated Product-main check-runs read at `077097203acb57556fc18fbc50c70e0763cafb4c` returned 61 completed runs: 24 success, 36 skipped, 1 failure, 0 queued, and 0 in progress. The failing run is `Promote exact readiness candidate`; its cause was not established in this read. Combined status remains `pending` with 0 contexts. This is not a fully green acceptance result, Product-main browser rerun, or owner visual sign-off.
- Separate open/draft Product PR #2622 is at head `9377cbd9afe1412288bc29c718e75bfa10a47fe1`; its latest check snapshot has 42 success, 3 skipped, and 1 in-progress run, with 0 failures. This PR-head activity does not replace a browser rerun on Product `main` or establish owner visual sign-off.
- The current W57 manifest's 12 asset hashes and byte lengths match the corresponding blobs at Product `main` (12/12). No Product-main browser rerun or owner visual acceptance was established by this read-only ref check; see the current reconciliation report at [`verification/arena-main-reconciliation-2026-12-01/REPORT.md`](../arena-main-reconciliation-2026-12-01/REPORT.md).



## Evidence map

- `REPORT.md` — findings, comparison, caveats, and non-claims.
- `environment.json` — structured local/hosted environment comparison.
- `results/ci/product-ci.json` — normalized GitHub CI state for both attempts.
- `results/ci/raw/` — preserved historical GitHub API snapshots pinned to their captured SHAs. The separate normalized current-head recheck summary is `results/ci/pr-2583-head-recheck-4a28a196.json`; no signed download URLs are stored.
- `source/` — preserved workflow and Product contract snapshots labeled as the audited head, plus a Playwright 1.62.1 browser-revision manifest. The Product `package-lock.json` and a local checkout identity receipt are absent, so the snapshots do not independently prove a clean exact-head checkout.
- `results/chromium/` and `results/webkit/` — local contract JSON/Markdown reports and runtime receipts; the Chromium contract screenshots are under `results/chromium/screenshots/`. The original engine stdout logs are absent. The WebKit acceptance and interaction PNGs are not duplicated here; their identical canonical copies remain at `verification/arena-webkit-original-2026-12-13/results/webkit-acceptance.png` and `verification/arena-webkit-original-2026-12-13/results/interaction-viewport.png`.
- `adapters/` — the temporary adapter source snapshots reported as used for the local engine-specific runs.
- `verify_integrity.py` — repeatable SHA-256 and exact-inventory check. Run `python3 verification/arena-browser-competency-gate-2026-12-01/verify_integrity.py` from the repository root.
- `SHA256SUMS` — integrity hashes for all preserved evidence files, including this README and REPORT; only `SHA256SUMS` and `verify_integrity.py` are excluded. The package self-audit found no recoverable copies of `results/chromium/menu-contract.log`, `results/webkit/menu-contract.log`, or `results/product-build.log`; the obsolete checksum entries were removed, and no replacement logs were fabricated.

## Date/provenance caution

The directory date `2026-12-01` is a path label and historical evidence cutoff, not a verified QA execution date. Saved Product API payloads report GitHub timestamps on `2026-12-23`/`2026-12-24`; preserve them as source metadata only, without inferring local execution time or the session date from them. Neither those timestamps nor a later PR merge establishes the local QA execution date, which remains **UNVERIFIED**. Historical exact-head results, the nonterminal `4a28…` snapshot, and the latest merged-PR/current-main read are separate states.
