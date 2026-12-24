# Evidence package — GB Reader/W57 local audit on b9

**AuditRepo record date:** 2026-12-10, the controlling task date. Local build and browser evidence in this bundle is pinned to Product `b9f10dd8ce787dfea1adcc1eb8e48e0a6ac7b6c0`; it is not a live deployment or owner visual sign-off. Runtime was Headless Chromium `143.0.7499.0` / Playwright `1.62.1`, Node `22.23.4`. Firefox and WebKit were not run locally. The Chromium-only W57 and quiz scripts are temporary copies with the other-engine loops removed; Product source was not changed.

## Current remote readback (not a local rerun)

`product-live-status-refresh.json` records the exact GitHub API response for current Product refs/checks, lease, comparisons, workflow applicability, and annotations. The latest read returned Product `main@5427d47bc345c7d4cdccd7a6f28f16ceceed89ef`, `#2525@7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`, and `#2583@8c68656e4efcbb16e6cd952d4260f930e7a84f3d` stacked on #2525. The only commit between the locally audited b9 and current #2583 head changes `scripts/reader-share-browser-outcome-contract.cjs` (test contract only); no exact-8c local build or full local rerun is claimed.

On exact #2583 head 8c, the captured check-run rollup is **20 success / 2 skipped / 1 failure**: `interactive-audit` and the Chromium/Firefox/WebKit Reader Controls contract pass; `Chromium + WebKit full-site menu contract` fails. Its available annotation only reports process exit 1; the full failed log fetch returned EOF, so the cause is unresolved. The dedicated `Reader W57 pilot browser visual QA` workflow has no run on exact 8c; its `pull_request` base filter is `main`, while #2583 targets the #2525 lane. The #2525 Writer Lease is still active, generation 4, with retirement null. Other PRs #2561, #2536, and #2575 remain separate; see the snapshot for their exact heads and checks.

The controlling record date is 2026-12-10, while GitHub API timestamps in the refreshed responses include 2026-12-23. Exact refs and returned results are preserved, but the chronology cannot be reconciled; do not treat those timestamps as a reliable “as-of” date.

## Local evidence on exact b9

- `build-summary.md`: clean install and production-like build passed on b9 (115 pages, 74 Reader heads, 13 verified assets; zero build errors).
- `reader-controls-a11y-browser-contract.json/.md`: 82 cases / 597 checks / 597 PASS.
- `series-layout-browser-summary.json`: 98/98 Chromium checks across seven shared series families and two book landings, including 1121, 1359, and 1360 px.
- `targeted-breakpoint-quiz-audit.json`: 47 checks / 0 failures / 34 screenshots. Includes visible Analytics text and real rightmost-letter touch activation at widths 375/390/414/430, desktop W57 rail and ReaderState anchor/scroll checks, non-series route, and quiz-open article-tail checks.
- `w57-chromium-visual-qa-report.json`: 20 scenes / 22 original capture labels / 21 unique packaged JPEGs / 0 findings / 0 failures. One byte-identical 1440 px duplicate was canonicalized; see `screenshot-canonicalization.md`.
- `series-quiz-handoff-chromium.json`: 42/42 Chromium checks, including final Analytics card reachability above the open quiz dock at 900 px and 500 px desktop heights.
- `play-size-consistency-chromium.log`: 28/28 Chromium Play/rate geometry checks. The b9 runtime speed target is 28×44 CSS px at 375–460; the 28 px width remains an unresolved design/owner decision against the archived 44 px reference.
- The b9 final article tail probe passed 4/4 with quiz open at 1440×900 Light, 1366×768 Dark, 1440×500 Light, and 1440×400 Dark. The mobile modal was checked after Escape, which restores scroll; no claim is made that content obscured by an open modal is simultaneously reachable.
- `screenshots/targeted-chromium/` and `screenshots/w57-chromium/` contain named local b9 JPEGs; hashes are recorded in the corresponding JSON and `evidence-manifest.json`.

## Historical b9 share/print reproduction

`reader-share-outcome-chromium-reproduction.log` is **historical b9-only evidence**, not the current #2583 failure. Against b9 the local Chromium reproduction returned 29/41 PASS, 12 failures because the then-current helper required 40 px before 1360 px while native W57 rail controls measured 32×32 at 1121/1280/1359. The 8c test-only commit changes that helper threshold for `.gbs-rail-foot`; the current `interactive-audit` then passes. This does not waive owner/design acceptance of 32 px rail controls, and it does not explain or clear the separate current full-site menu failure.

`product-live-status-refresh.json` is the refreshed compact API evidence. The older `product-pr-*-rollup.json`, `product-main-to-b9-compare-summary.json`, `product-remote-refs.txt`, `product-reader-w57-workflow-runs.json`, `product-interactive-audit-{check-run,annotations,artifacts}.json`, and `product-checkpoint-5695-{check-runs,status}.json` remain historical snapshots; do not substitute them for the refreshed file. The saved checkpoint has zero check runs and zero combined statuses, which is absence of evidence, not a pass.

## Limits

No Firefox/WebKit local run, physical-device capture, public/live capture, or exact-8c local rebuild is included. The higher-priority `#2583` / `1afaf459` mobile screenshot and requested `#19071`/`#19062` captures were unavailable for paired comparison. Local screenshots are not substitutes for those owner references. No combined acceptance, visual approval, merge, or release is claimed.


## 2026-12-24 follow-up

The earlier note above that the full-site menu check remained failed is a historical snapshot. On the same Product #2583 head `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`, the previously failed job was rerun and passed (attempt 2); the refreshed exact-head rollup is 21 success / 2 skipped / 0 failure. The first-attempt cause remains unknown. Product #2583 is still open/Draft and stacked on #2525; no explicit owner visual acceptance was found. The 28×44 px speed target remains an owner/design decision, and the local build/browser evidence in this package remains pinned to b9. See the dated follow-up at the end of `../../2026-12-10-reader-w57-candidate-audit.md` for exact refs and boundaries.
