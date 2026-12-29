# Agent Audit Report — Product Reader checkpoint 5695c98 exact-head QA

## Meta

- Project: `gb-is-my-strength`
- Source repo: `FedorMilovanov/gb-is-my-strength`
- Agent: `arena/2906d1a0-auditrepo`
- Original intake date/path label: `2026-12-01` (UTC; retained without treating it as the QA run date)
- QA execution date: **UNVERIFIED** — temporary run logs, JSON outputs, screenshots, and an execution timestamp were unavailable in the resumed workspace.
- Preserved surrounding chronology (UTC; prior GitHub commit/PR metadata readback): Product checkpoint `5695c98b55e9135238b72a8b04366b366a58f5ff` was reported as authored/committed `2026-12-22T12:00:19Z`; this AuditRepo report was reported as first committed as [`abe402137eea24ec1cde35436b75cd00cbb62942`](https://github.com/FedorMilovanov/AuditRepo/commit/abe402137eea24ec1cde35436b75cd00cbb62942) at `2026-12-23T14:55:22Z`; PR [#781](https://github.com/FedorMilovanov/AuditRepo/pull/781) was reported opened at `2026-12-23T14:55:32Z` and merged at `2026-12-23T14:56:35Z` as `935677639d68c0c7fa9b183270b95eb6fb241077`. These are preserved metadata values, not a live re-query; they establish no local QA execution time.
- Audited branch/ref: `checkpoint/max-gb-reader-2525-2583-20261222`
- Audited anchor: Product commit [`5695c98b55e9135238b72a8b04366b366a58f5ff`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/5695c98b55e9135238b72a8b04366b366a58f5ff), tree `ee1f36d5c4ba3c295a3b195dda6579cfffae61f2`
- Reported environment: isolated Product checkout; Node `22.23.4`; npm lockfile dependency install (`npm ci --ignore-scripts`, 378 packages); Playwright `1.62.1`; Chromium `153.0.8010.0` for browser checks. The original run outputs and local checkout receipt are absent, so these values are not independently verifiable in this intake.
- Build mode: canonical project build, `npm run strangler:build`; local browser checks against the checkpoint build.
- Scope: historical report of exact-checkpoint build and Reader/W57 regression checks, reader controls, series layout, quiz accordion, series-quiz handoff, play-size contract, and W57 visual QA; raw results were not retained in this resumed workspace.
- Explicit exclusions: no Product changes; no live/production claim; no WebKit, Firefox, physical-device, screen-reader, or owner visual-acceptance claim.
- Signal class: historical Product verification evidence.
- Proof state: this historical report records PASS for the named local checks only; the raw build/test outputs are unavailable, so those outcomes are not independently reproducible here. Exact-checkpoint GitHub CI and cross-engine/owner acceptance remain unproven.
- Claim boundary: outcomes below apply only to Product `5695c98…`, not to current Product `main` or the current #2583 head.
- Preservation boundary: this report preserves the summarized outcomes and source anchors only; temporary run logs and screenshots were not available in the resumed workspace and are not represented as committed raw evidence.
- Semantic owner: Reader/W57 Product owners.
- Overlapping active owner/PR/branch check: Product #2525, #2583, and #2584 were read. No Product writes or PR operations were made.

## Summary

The historical intake reports local QA results for this exact checkpoint that were not recorded in AuditRepo `main` at the time of that reconciliation. It records a passing canonical build and listed source/browser checks, but the original output files are unavailable here. This is not an independently reproducible result, an exact-head CI pass, a cross-browser result, or owner acceptance. No new defect or active matrix row is proposed.

## 1. Checkpoint identity and current-ref boundary

- The exact Product commit is `5695c98b55e9135238b72a8b04366b366a58f5ff` (tree `ee1f36d5c4ba3c295a3b195dda6579cfffae61f2`). GitHub currently reports the Product branch `checkpoint/max-gb-reader-2525-2583-20261222` at that SHA.
- The prior GitHub API readback recorded **0 check runs** and a pending combined status with **0 statuses** for the exact commit. The local PASS results below must not be described as CI.
- The saved readback at the time of that reconciliation recorded Product `main` as `c0200e456a509fc445cf3243c86ef641698e2123`, **45 commits behind** this checkpoint according to the compare API; it recorded #2583 as open/draft at `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`, **three commits ahead**. It recorded #2525 as open/draft at `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b` and #2584 as an open docs-only review at `77d323d0c1e0c964eb6a6f27a6a12bd320e006f7`. These are historical API values, not a live re-query; none of those other refs is certified by this report.
- AuditRepo already contains adjacent mobile and Reader evidence on other anchors, including [`FOLLOWUP-MAX-CHANGES.md`](../../gb-mobile-touch-auditor/2026-12-22/FOLLOWUP-MAX-CHANGES.md) and [`CLOSING-NOTES.md`](../../gb-mobile-touch-auditor/2026-12-22/CLOSING-NOTES.md). Those records concern other Product heads; this report is limited to the exact `5695c98…` run and does not duplicate their later-head claims.

## 2. Exact-checkpoint local checks

| Check | Exact checkpoint source / command | Result |
|---|---|---|
| Canonical build | `npm run strangler:build` | **PASS** — 115 Astro pages built; 1,087 legacy files copied; seven non-blocking warnings in unrelated files. |
| W57 pilot verifier | [`research/reader-w57-pilot/verify.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/research/reader-w57-pilot/verify.mjs) | **PASS**. |
| Desktop delivery regression | [`scripts/reader-desktop-delivery-regression-test.js`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/reader-desktop-delivery-regression-test.js) | **PASS**. |
| W57 annotations regression | [`scripts/reader-w57-annotations-regression-test.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/reader-w57-annotations-regression-test.mjs) | **PASS**. |
| Reader controls accessibility contract | [`scripts/reader-controls-a11y-browser-contract.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/reader-controls-a11y-browser-contract.mjs) | **PASS — 82 cases / 597 checks**. |
| Series layout contract | [`scripts/series-layout-browser-contract.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/series-layout-browser-contract.mjs) | **PASS — 98/98**, Chromium. |
| W127 quiz accordion contract | [`scripts/reader-w127-quiz-accordion-browser-contract.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/reader-w127-quiz-accordion-browser-contract.mjs) | **PASS — 114/114**, Chromium-only temporary harness. |
| Series-quiz source handoff contract | [`scripts/series-quiz-source-handoff-browser-contract.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/series-quiz-source-handoff-browser-contract.mjs) | **PASS — 42/42**, Chromium-only temporary harness. |
| Play-size consistency | [`scripts/reader-play-size-consistency-browser-contract.cjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/reader-play-size-consistency-browser-contract.cjs) | **PASS — 28 checks, 0 failures**, Chromium-only temporary harness. |
| W57 visual QA | [`scripts/reader-w57-browser-visual-qa.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/5695c98b55e9135238b72a8b04366b366a58f5ff/scripts/reader-w57-browser-visual-qa.mjs) | Temporary Chromium-only run reported **27 scenes, 22 captures, 0 findings, 0 failures**; its report identified the checkpoint SHA. This is not owner visual acceptance. |

The original capture described the isolated Product checkout as free of tracked changes, but no checkout-status receipt is preserved to verify that statement. Some browser runs used temporary harness copies that restricted execution to Chromium; the reported counts establish no Firefox/WebKit coverage.

## 3. Interpretation and limits

- The compact Reader speed target measured **24×44 px** and passed the local hit-test contract. This is evidence for the tested hit area, not a finding that 24 px width is acceptable or unacceptable; that remains an owner/product decision.
- No new Product defect was established by these checks. No MASTER row or work-queue item is proposed from the results.
- Browser evidence used Chromium `153.0.8010.0` with Playwright `1.62.1`; it is not a physical-device, Safari/WebKit, Firefox, or assistive-technology result.
- The checkpoint's lack of GitHub checks is independently confirmed by the GitHub API readback, but the named PASS results are local execution only.
- The original logs were previously under `/tmp/gb-audit-context/`; the visual report and 22 captures were under `/tmp/arena-browser/w57-visual-qa-checkpoint-chromium/`. Those paths were absent when this resumed workspace was checked. Consequently, raw stdout, JSON result files, and images are not attached here; this limitation is explicit rather than hidden.

## 4. Recommended use

Retain this as historical, exact-anchor QA. Before using it as acceptance for any later candidate or live release, rerun the relevant checks against that exact new SHA and obtain the required browser-engine and owner visual witnesses. The supplemental follow-up package records #2583 at `8c68656…` and a later API refresh at `4a28a196…`; do not infer that either PR head, or Product `main`, passed this checkpoint run.

## 5. Separate, non-retroactive follow-up on Product PR #2583

A distinct exact-head browser-gate report for Product PR #2583 at `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` is preserved in [`verification/arena-browser-competency-gate-2026-12-01/REPORT.md`](../../../../../verification/arena-browser-competency-gate-2026-12-01/REPORT.md). Its original saved API/job snapshots record that the first hosted attempt failed at the behavior-contract step and a second attempt on the same SHA passed the behavior, visual-geometry, and desktop-filter steps; that historical follow-up did not recheck the then-live PR state. The evidence package now also includes an additive read-only refresh for later head `4a28a196f220643f69d4acf8fb3b4bdb70fcde9a`; its latest recorded hosted state remains nonterminal and does not replace the old-head snapshots. The first-attempt cause remains unresolved because hosted log retrieval returned EOF. Local contract JSON reports record 1,568 checks per engine, but original stdout and the Product package-lock are absent, so adapter invocation and the binding to the intended hosted browser matrix remain only partly supported.

This later-head result does not change the exact-checkpoint claims or preservation limitations above. The original checkpoint's QA execution date remains **UNVERIFIED**; the supplemental later-head package also flags a mismatch between the declared audit-date label and timestamps returned by the Product GitHub API.
