# MAX Reader acceptance state — Product main vs separate PR heads

**Original status capture:** 2026-12-01 UTC (retained in the filename and source `sessionDate` field). This artifact also records GitHub API/source timestamps through 2026-12-29, including later reconciliations. Those timestamps are preserved as source metadata; they are not local QA execution times and do not establish event ordering.
**Scope:** read-only status reconciliation for the existing MAX Reader acceptance lane and the current Product-main genealogy anchor.
**Product mutation / local browser run:** none in this reverify.

## AuditRepo matrix baseline

- Assigned branch: `arena/644d5a58-auditrepo`, `HEAD=348b749ad5ca2fe0cd00f88374b83f7105a5411c`.
- Fetched `origin/main=689cf9e5a9d16b844e1cb0379a54813c6b965460` includes merged AuditRepo PR #889. GitHub compare reports the branch and `main` diverged (branch +8 / `main` +546); the local clone is shallow.
- The matrix/closure-ledger/alias refresh in this wave is path-scoped to the current verified layer and its referenced G09 evidence. It is not a full merge of AuditRepo `main`, and it does not alter Product sources.
- The two reviewed local divergences are reconciled against fetched `origin/main`: `incoming/arena-8533aa13/REGISTER.md` now matches upstream byte-for-byte, and the W34/W35 harness note includes the exact wave-36 addendum present upstream. No merge, rebase, commit, or push was performed.
- PR #889's G09 cycle-15 receipt is the Product-main scope witness at `077097203acb57556fc18fbc50c70e0763cafb4c`: the classic genealogy app is embedded below the landing page; the spatial-to-classic `replaceState` toggle does not exist on that Product-main anchor. The history-back row remains specific to Product #2536's branch, not a Product-main defect. The receipt explicitly claims no Product PASS and no row/arithmetic change. Its two frame hashes are recorded in the receipt.

## Product ref and check state

### PR #2583 — merged integration, not acceptance by itself

Product PR #2583 is closed and merged as `5291caf9b76a8ff94021127a8ea02ed3c3e5388e` (`2026-12-25T01:01:02Z` per the source payload). That proves integration only; it does not by itself establish the owner visual sign-off or a resulting-main rerun of the specific five-symptom Reader cohort.

### Current Product `main`

- SHA: `077097203acb57556fc18fbc50c70e0763cafb4c`.
- Saved check-run response in the original status capture for this main SHA: **65 total** — 25 success, 39 skipped, 1 failure, 0 queued/in progress. The failed run is `Promote exact readiness candidate` (source completion timestamp `2026-12-29T05:07:32Z`); this read does not establish its cause or attribute it to the Reader lane.
- Combined commit status is `pending` with **0 contexts**; it is not a fully green combined status.
- The API list includes a successful generic `Browser contract` check (source completion timestamp `2026-12-29T04:45:20Z`). That name alone does not establish a targeted rerun of the #2583 five-symptom/owner-visual cohort. This report did not run a Product-main browser test.

### Product PR #2622 — separate, still-draft candidate

- PR #2622 is **open/draft**, not merged. Head `9377cbd9afe1412288bc29c718e75bfa10a47fe1`; base is Product `main` `077097203acb57556fc18fbc50c70e0763cafb4c`; compare is +6 / −0. GitHub reports `mergeable=true`, `mergeable_state=clean` (PR `updated_at` source timestamp `2026-12-29T09:43:53Z`).
- The saved check-run response for its head was **46 total** — 43 success, 3 skipped, 0 failures, 0 queued/in progress. `Chromium + Firefox + WebKit Reader controls and real-asset contracts` completed success on this PR head (source completion timestamp `2026-12-29T10:47:21Z`). Combined status is `pending` with **0 contexts**. These are PR-head checks, not Product-main checks or owner visual acceptance.
- The current PR-files endpoint lists 25 changed files, including `reader_argon_first.css`, `ReaderIntegratedRailToggle.astro`, `ReaderMobileActions.astro`, and `reader_universal_preview.js`. The wave-36 source/block witness is anchored to the older PR head `f8daa4e08bc3558ec3a19b828666c795e41150b1` against base `4c46b1693e19cc81ee27bc84f00524d5fe154745`; it does **not** establish source/mechanism preservation on current head `9377cbd9…`. This reverify did not perform a current-head source or browser/visual review.
- Current PR review endpoints return 0 reviews and 0 review comments. There is one issue comment (#8171701018, by the repository owner, source timestamp `2026-12-29T02:26:30Z`). It assesses the older PR head `f8daa4e08bc3558ec3a19b828666c795e41150b1` against base `4c46b1693e19cc81ee27bc84f00524d5fe154745`, and explicitly says owner fixes/review plus remaining WebKit/physical-PDF acceptance are still needed. It predates `9377cbd9…`; do not treat its old-head findings as current-head reproduction or as visual sign-off.

## Matrix disposition and claim boundary

- Keep the existing `SYS-READER-MAX-PR2583-EXACT-HEAD-ACCEPTANCE` lane **OPEN**, with its identity/history explicitly separating merged #2583 from draft #2622. Mergeability, a generic Product-main browser check, and terminal PR-head check results (43 success / 3 skipped) are not owner visual acceptance or resulting-main verification.
- No new Product defect, closure, or owner decision is admitted by this metadata-only reverify. **Arithmetic is unchanged:** 38 direct + 3 improvements + 1 residual + 21 system lanes = **63 active work units**.
- This report asserts no Product-main visual/browser rerun of the #2583 cohort, no owner visual sign-off for current PR #2622 head, no full-green combined status, and no live/release acceptance.

## Post-snapshot reconciliation — later `origin/main` evidence and API read

The saved API capture above is retained as a historical snapshot. After fetching AuditRepo `origin/main`, the ref advanced from `689cf9e5a9d16b844e1cb0379a54813c6b965460` to `bc6e6d241ef6134b0da85ca316e57468e5499f95`; the new tree contains the W37 Reader package, the r53 MAX status package, and the G09 cycle-16 registry audit. This is a separate read-only reconciliation; no Product source was changed and no browser was run in this status task. The G09 cycle-16 audit registers three genealogy-family evidence tokens as historical `retired` dispositions using the exact fixed-current sections in `reverify/2026-10-28-genealogy-atlas-resulting-main.md`; it explicitly reports no Product behavior retest, no active-row/arithmetic change, and no fabricated new witness. The local alias registry now has 107 entries and matches the fetched `origin/main` registry exactly.

- Product branch `main` still resolves to `077097203acb57556fc18fbc50c70e0763cafb4c`. A later direct check-runs API read returned **70** runs (25 success / 44 skipped / 1 failure), all completed; the sole failure remains `Promote exact readiness candidate`. Combined status remains `pending` / 0 contexts. The earlier saved count (65) and r53's check-run count (61) are different snapshots; do not combine them or infer a Reader-specific failure.
- PR #2622 remains **open/draft**, head `9377cbd9afe1412288bc29c718e75bfa10a47fe1`, base `077097203acb57556fc18fbc50c70e0763cafb4c`, 25 changed files, mergeable/clean. The later direct check-runs read returned **46** runs (43 success / 3 skipped / 0 failure), all completed; its combined status is still `pending` / 0 contexts. Review endpoints returned 0 reviews and 0 review comments. R53/W37 snapshots recorded an earlier pending/in-progress check; the later read resolved it, but this is not owner visual acceptance and does not make the combined status green.
- PR #2583 remains a separate closed/merged integration at `5291caf9b76a8ff94021127a8ea02ed3c3e5388e`; that merge is not owner visual sign-off or resulting-main cohort acceptance.
- W37 supplies targeted probes on a local production-like build anchored to Product-main SHA `07709720`: HEADER-LABEL 8/8 on Chromium and 8/8 on WebKit. It is not a full F1–F5/five-symptom rerun, hosted/live test, or owner visual acceptance. Its raw WebKit F3 census records `studyHost=true` on `kak-hranit-serdce`; the report diagnoses this as a 2-second pre-cleanup transient and describes a 0–8-second time series, but the time-series data is not in the committed W37 receipts. Do not promote settled host-absence to `07709720`; keep the F3 counted-error result scoped to the W36 witness at `4c46b169` until a reproducible current-anchor receipt resolves it.
- W37 is a limited source witness of #2622 at `9377cbd9`. Its browser probes ran against a local build of Product-main SHA `07709720`, not on the PR head. The saved/current hosted PR-head Reader-controls contract is a separate successful check; it does not provide a targeted W57 fold re-measure or owner visual acceptance. The compare confirms the `readerDesktop` definition and five badge CSS rules are unchanged but reveals broader article-fold changes in `ReaderIntegratedRailToggle.astro`, including `article`/`nativeFold` props, toggle visibility/classes, `np-u-compact` state and the changed `canFold` branch. Full source/runtime re-review and owner visual acceptance remain open. Combined status is not fully green for either SHA.

## Sources

- AuditRepo compare: `https://api.github.com/repos/FedorMilovanov/AuditRepo/compare/689cf9e5a9d16b844e1cb0379a54813c6b965460...348b749ad5ca2fe0cd00f88374b83f7105a5411c`
- AuditRepo PR #889 and file list: `https://api.github.com/repos/FedorMilovanov/AuditRepo/pulls/889`, `https://api.github.com/repos/FedorMilovanov/AuditRepo/pulls/889/files`
- Product PR #2583: `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/pulls/2583`
- Product main branch pointer and checks/status: `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/branches/main`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/commits/077097203acb57556fc18fbc50c70e0763cafb4c/check-runs?per_page=100`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/commits/077097203acb57556fc18fbc50c70e0763cafb4c/status`
- Product PR #2622, changed files, compare, checks/status, reviews/comments: `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/pulls/2622`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/pulls/2622/files?per_page=100`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/compare/077097203acb57556fc18fbc50c70e0763cafb4c...9377cbd9afe1412288bc29c718e75bfa10a47fe1`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/commits/9377cbd9afe1412288bc29c718e75bfa10a47fe1/check-runs?per_page=100`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/commits/9377cbd9afe1412288bc29c718e75bfa10a47fe1/status`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/pulls/2622/reviews`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/pulls/2622/comments`, `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/issues/2622/comments`
- Owner issue comment (older #2622 head): `https://github.com/FedorMilovanov/gb-is-my-strength/pull/2622#issuecomment-8171701018`
- Product-main G09 scope receipt and frames: [`g09-main-anchor-07709720-2026-12-29.txt`](../incoming/ce1a1eed/2026-12-10/evidence/g09-main-anchor-07709720-2026-12-29.txt), `../incoming/ce1a1eed/2026-12-10/evidence/img/g15-main-landing-07709720.jpg`, `../incoming/ce1a1eed/2026-12-10/evidence/img/g15-main-mflk-07709720.jpg`.
- Later AuditRepo `origin/main` commit: `bc6e6d241ef6134b0da85ca316e57468e5499f95` (includes the W37, r53, and G09 cycle-16 packages).
- W37 targeted probes and source witness: [`FORENSICS-W37-HEADERLABEL-WEBKIT-AND-2622-REFRESH.md`](../incoming/arena-084415e4/2026-12-23/FORENSICS-W37-HEADERLABEL-WEBKIT-AND-2622-REFRESH.md), `../incoming/arena-084415e4/2026-12-23/evidence/w37/w37-probe-chromium.json`, `../incoming/arena-084415e4/2026-12-23/evidence/w37/w37-probe-webkit.json`, `../incoming/arena-084415e4/2026-12-23/evidence/w37/w37-source-and-probe-witness.json`.
- r53 read-only check snapshots: [`REPORT.md`](../incoming/arena-8533aa13/2026-12-29-r53/REPORT.md), `../incoming/arena-8533aa13/2026-12-29-r53/evidence/hosted-2622fix-and-main.txt`.
- G09 cycle-16 matrix/alias audit: `../incoming/ce1a1eed/2026-12-10/evidence/g09-matrix-audit-2026-12-29.txt`.
- Direct Product compare reviewed for Reader block changes: `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/compare/077097203acb57556fc18fbc50c70e0763cafb4c...9377cbd9afe1412288bc29c718e75bfa10a47fe1`; base-to-current-main code delta: `https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/compare/4c46b1693e19cc81ee27bc84f00524d5fe154745...077097203acb57556fc18fbc50c70e0763cafb4c`.
