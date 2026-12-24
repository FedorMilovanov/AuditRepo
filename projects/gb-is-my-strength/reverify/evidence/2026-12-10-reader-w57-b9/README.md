# Evidence package — GB Reader/W57 local audit on b9

**AuditRepo record date:** 2026-12-10, the controlling task date. Local build and browser evidence in this bundle is pinned to Product `b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0`; it is not a live deployment or owner visual sign-off. Runtime was Headless Chromium `143.0.7499.0` / Playwright `1.62.1`, Node `22.23.4`. Firefox and WebKit were not run locally. The Chromium-only W57 and quiz scripts are temporary copies with the other-engine loops removed; Product source was not changed.

## Current remote readback (not a local rerun)

`product-live-status-refresh.json` preserves the earlier API read and appends `latest_w57_readback` with current refs/checks, lease, workflow applicability, owner comments, and verification boundaries. Current Product `main` is `1a9b1ecc492639e521ecacff04434e5443861110`, #2525 is `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`, and #2583 is `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`. The b9→8c source delta is one test-helper file only. This evidence package’s local build/screenshots remain b9-bound; separate AuditRepo R24/R25 receipts record an exact-8c build with three local Chromium menu contracts passing and source-marker re-verification for the five fixes plus W57 rail. R24 could not run local WebKit; hosted same-head attempt 2 passed WebKit.

On exact #2583 head 8c, the current GitHub check-run read is **21 success / 2 skipped / 0 failures**. The full-site menu job failed on attempt 1, then attempt 2 at the same SHA passed behavior, visual geometry, and desktop filter (including hosted WebKit). R28 independently rechecked the one-file b9→8c source delta and the retry record. The same-head pass/fail difference is observed run-level non-determinism; the Product owner says one retry does not establish the cause or a statistical flakiness rate, and the first-attempt cause remains unknown. R24’s local exact-8c Chromium menu reproduction passed its behavior/geometry/filter legs; local WebKit was unavailable. The dedicated hosted W57 visual-QA workflow has no run on exact 8c because its pull-request base filter is `main` while #2583 targets #2525’s lane. The active generation-4 Writer Lease remains on #2525. The current matrix still holds `GBS-READER-OWNER-VISUAL-BATCH` open for explicit owner visual acceptance.

The controlling record date is 2026-12-10, while GitHub API timestamps in refreshed responses include 2026-12-23 and 2026-12-24. Exact refs and returned results are preserved, but the chronology cannot be reconciled; do not treat those timestamps as a reliable “as-of” date.

## Local evidence on exact b9

- `build-summary.md`: clean install and production-like build passed on b9 (115 pages, 74 Reader heads, 13 verified assets; zero build errors).
- `reader-controls-a11y-browser-contract.json/.md`: 82 cases / 597 checks / 597 PASS.
- `series-layout-browser-summary.json`: 98/98 Chromium checks across seven shared series families and two book landings, including 1121, 1359, and 1360 px.
- `targeted-breakpoint-quiz-audit.json`: 47 checks / 0 failures / 34 screenshots. Includes visible Analytics text and real rightmost-letter touch activation at widths 375/390/414/430, desktop W57 rail and ReaderState anchor/scroll checks, non-series route, and quiz-open article-tail checks.
- `w57-chromium-visual-qa-report.json`: 20 scenes / 22 original capture labels / 21 unique packaged JPEGs / 0 findings / 0 failures. One byte-identical 1440 px duplicate was canonicalized; see `screenshot-canonicalization.md`.
- `series-quiz-handoff-chromium.json`: 42/42 Chromium checks, including final Analytics card reachability above the open quiz dock at 900 px and 500 px desktop heights.
- The prior exact-b9 Play/rate geometry run is recorded as 28/28 Chromium checks. The raw `play-size-consistency-chromium.log` is not present in this bundle; see the adapted assertion source `harness/play-size-chromium-only.cjs`. The b9 runtime speed target is 28×44 CSS px at 375–460; the 28 px width remains an unresolved design/owner decision against the archived 44 px reference.
- The b9 final article tail probe passed 4/4 with quiz open at 1440×900 Light, 1366×768 Dark, 1440×500 Light, and 1440×400 Dark. The mobile modal was checked after Escape, which restores scroll; no claim is made that content obscured by an open modal is simultaneously reachable.
- `screenshots/targeted-chromium/` and `screenshots/w57-chromium/` contain named local b9 JPEGs; hashes are recorded in the corresponding JSON and `evidence-manifest.json`.

## Historical b9 share/print reproduction

`reader-share-outcome-chromium-reproduction.log` is **historical b9-only evidence**, not a current #2583 failure. The prior audit recorded 29/41 PASS and 12 failures because the then-current helper required 40 px before 1360 px while native W57 rail controls measured 32×32 at 1121/1280/1359. The raw log is not present in this bundle; the adapted harness source is `harness/reader-share-chromium-only.cjs`. The 8c test-only commit changes that helper threshold for `.gbs-rail-foot`; current `interactive-audit` passes. This does not waive owner/design acceptance of 32 px rail controls or diagnose attempt 1 of the separate full-site menu job, which failed once and passed on same-head attempt 2.

`product-live-status-refresh.json` is the refreshed compact API evidence. The older `product-pr-*-rollup.json`, `product-main-to-b9-compare-summary.json`, `product-remote-refs.txt`, `product-reader-w57-workflow-runs.json`, `product-interactive-audit-{check-run,annotations,artifacts}.json`, and `product-checkpoint-5695-{check-runs,status}.json` remain historical snapshots; do not substitute them for the refreshed file. The saved checkpoint has zero check runs and zero combined statuses, which is absence of evidence, not a pass.

## Limits

The full local Reader build/screenshots included here are b9-only; this package has no local Firefox/WebKit or exact-8c Reader-suite rerun. Independent AuditRepo R24 separately records an exact-8c build and three passing local Chromium menu contracts (its sandbox lacked WebKit). The higher-priority `#2583` / `1afaf459` mobile screenshot and requested `#19071`/`#19062` captures were unavailable for paired comparison. Local screenshots are not substitutes for owner references. No combined acceptance, visual approval, Product merge, or release is claimed.


## 2026-12-24 follow-up

The attempt-1 failure is a historical snapshot, not a current red check. On the same Product #2583 head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`, attempt 2 passed; the refreshed exact-head rollup is 21 success / 2 skipped / 0 failures. The pass/fail difference establishes observed run-level non-determinism; the first-attempt cause and any statistical flakiness rate remain unknown. Product #2583 is still open/Draft and stacked on #2525; no explicit owner visual acceptance was found. The 28×44 px speed target remains an owner/design decision, and the local build/browser evidence in this package remains pinned to b9. See the Product readback section in `../../2026-12-10-reader-w57-candidate-audit.md` for exact refs and boundaries.

`product-live-status-refresh.json` preserves the earlier snapshot and appends `latest_w57_readback` with refreshed refs, lease state, exact-head check counts, menu retry steps, and independent R24–R28 receipts; earlier top-level fields remain historical. [`auditrepo-pr786-live-verification.json`](auditrepo-pr786-live-verification.json) records AuditRepo PR #786 exact-path/blob/ancestry/review/check reconciliation: 92 head-side paths; the 43 stale-base residuals include 42 same-blob paths and one `REGISTER.md` updated on main by the separate R29 wave; all 16 main-side paths since the merge-base are disjoint from the 92 PR paths. The assigned branch was ordinarily merged with current main `c00ac180` in commit `8d962fab`; the final net set remains 92 additions.

## AuditRepo PR #786 — post-publication readback for `d5713f0`

The exact post-push GitHub read recorded PR #786 open, non-Draft, and unmerged at `d5713f075b885940744f5cf328a583a02dea20d3`, based on `main@c00ac180b7fbf6655d0c588ecef68ca42d8bbe22`. The server compare was 22 ahead / 0 behind with 92 added paths; mergeability was `true` / `clean`. Both required workflows passed on that exact head: [validate run 51485768126](https://github.com/FedorMilovanov/AuditRepo/actions/runs/51485768126) and [preflight run 51485768109](https://github.com/FedorMilovanov/AuditRepo/actions/runs/51485768109). No issue comments, inline comments, formal reviews, assignees, or requested reviewers were present at readback. Full fields are preserved in [`auditrepo-pr786-live-verification.json`](auditrepo-pr786-live-verification.json).

This is a readback of the pre-self-audit head `d5713f0`, not of a later follow-up commit. The follow-up commit that corrects the stale prepublication status in the companion report needs fresh checks on its exact SHA; these `d5713f0` results are not transferable. This AuditRepo evidence PR does not grant Product approval: Product #2583 remains **HOLD** pending explicit owner visual acceptance.
