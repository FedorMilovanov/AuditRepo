# Product #2583 browser-gate evidence

A bounded exact-head investigation of Product PR [#2583](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583), head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`. This is supplemental evidence, separate from the historical checkpoint report at `projects/gb-is-my-strength/incoming/arena-2906d1a0/2026-12-01/`.

## Bottom line

- The production-like build and the residual browser contract passed locally on the exact Product SHA. Chromium and WebKit were run separately through custom adapters: **1,568/1,568 checks per engine**.
- Hosted CI attempt 1 failed at the behavior-contract step; its generic annotation and unavailable logs do not identify a cause.
- Hosted CI attempt 2 on the same SHA passed the behavior contract, visual-geometry contract, desktop-filter contract, and proof-upload step. The latest exact-head check-run read is green (**21 success, 2 skipped, 0 failure**).
- The same menu-contract check passed on immediate predecessor `b9f10dd8c`; the one-commit delta to `8c68656e4` changed only a separate share-outcome contract file. The original failure remains **unclassified**, not explained by local runs or by the successful retry. PR #2583 remains open/draft; this is not an owner-acceptance or merge-readiness statement.
- The local browser versions/launch paths differ from the lockfile-derived hosted versions. `environment.json` and `REPORT.md` spell out the parity boundary.

## Evidence map

- `REPORT.md` — findings, comparison, caveats, and non-claims.
- `environment.json` — structured local/hosted environment comparison.
- `results/ci/product-ci.json` — normalized GitHub CI state for both attempts.
- `results/ci/raw/` — raw GitHub API snapshots (run attempts, jobs, current checks, PR, failure annotation, artifact metadata, and predecessor compare/check state). No signed download URLs are stored.
- `source/` — exact workflow and Product contract snapshots from the audited commit, plus the Playwright 1.62.1 browser-revision manifest.
- `results/product-build.log` — local production-like build output.
- `results/chromium/` and `results/webkit/` — exact-head local contract reports/logs and runtime receipts; the Chromium contract screenshots are under `results/chromium/screenshots/`.
- `adapters/` — the temporary adapter source snapshots used for the local engine-specific runs.
- `SHA256SUMS` — integrity hashes for the evidence files (excluding the checksum file itself).

## Date/provenance caution

The directory date `2026-12-01` is a path label, not a verified QA execution date. GitHub API responses preserved here report timestamps on `2026-12-23`, later than the system-declared audit date. Treat those timestamp strings as source metadata only; execution chronology remains **UNVERIFIED**. The run-attempt numbers and reported check conclusions are kept separate from that timestamp issue.
