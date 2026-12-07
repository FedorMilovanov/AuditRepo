# MASTER BUG MATRIX — Milovi Cake

> SSOT for current verified necessary work only.

## Current state

| Field | Value |
|---|---:|
| Active work units | **4** |
| Direct current defects | **1** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **1** |
| System verification lanes | **2** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 1

| ID | Current problem | Boundary | Evidence |
|---|---|---|---|
| `MC-CART-CAPACITY-AUTHORITY-001` | Calculator 10 kg biscuit / 15 kg 3D versus cart 20 kg; addCartQty does not enforce the same commercial limit. Also reserve empty fill/decor slots before a known biscuit: A1 synthetic identity controls reproduce collisions; normal UI frequency is unproven. | One commercial integrity lane: owner confirms capacity semantics and authorizes protected cart-key repair under AGENTS §3.7. Preserve prices, quantities, explicit fields, legacy ambiguous orders and bulk piece products. Prove real restore/merge/edit/handoff and boundaries; never invent biscuit or commercial cap. | [Original multi-witness synthesis](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md); [current source](https://github.com/FedorMilovanov/Milovi_Cake/blob/1dd8e6720cf0dfba8d0c2c2b8331e9ec69b49264/js/main.js); [A1 candidate](https://github.com/FedorMilovanov/Milovi_Cake/issues/218#issuecomment-7491280863); [reconciliation](../verification/2026-12-07-max-technical-reconciliation/REPORT.md) |

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why |
|---|---|---|

## NARROWED RESIDUALS — 1

| ID | Current residual | Next boundary | Evidence |
|---|---|---|---|
| `MC-MOBILE-PERF-BUDGET-001` | [#100](https://github.com/FedorMilovanov/Milovi_Cake/issues/100) remains OPEN. Both Lighthouse matrices on current release `1dd8e672` pass workflow gates; LCP median 8/9 routes within 2500 ms (home live 2519.3 / artifact 2514.3 ms). Gatchina live median/max 2463.8/3605.0 ms; home max TBT live/artifact 1306/925.5 ms; TBT medians 9/9 within budget. Field CrUX p75 unproven. | Restore exact W525 strict LHR/trace pairing, integrate D2a release witness; one bounded DevTools batch home/Gatchina/order, 3 repeats each, no blocklist. Controlled A/B only for evidenced cause; otherwise record residual and stop speculative runtime edits. Preserve accepted P100 guard and budgets; no new speculative hiding. | [live](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/47675859706), [artifact](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/47675859607), [#100 terminal plan](https://github.com/FedorMilovanov/Milovi_Cake/issues/100), [reconciliation](../verification/2026-12-07-max-technical-reconciliation/REPORT.md) |

## SYSTEM VERIFICATION LANES — 2

| ID | Verified work package | Next boundary |
|---|---|---|
| `SYS-MC-RELEASE-EVIDENCE-INTEGRITY` | Exact-current QA/release evidence has proven false-green seams: inverted grep misses forbidden assets, raw substring 404 metadata checks, retries can hide flakes, source-only browser QA misses transformed Pages runtime, visual proof can mutate its own head, IndexNow failure conflates proven publication with notification. Duplicate full PR QA and unsafe branch deletion belong to the same control-plane repair package, not independent user-visible bugs. | Integrate B1/B2/B3/C1/C2/C3a/C3b in the single #218 lane; preserve all seven required contexts, exact merge build, genuine negative controls, actual Pages browser matrix and visual review. Strict base settings unproven; no protection relaxation or unverified deletion. [Current evidence and candidate boundaries](../verification/2026-12-07-max-technical-reconciliation/REPORT.md); [implementation tracker](https://github.com/FedorMilovanov/Milovi_Cake/issues/218). |
| `SYS-MC-SW-CACHE-LIFECYCLE` | Current SW activation deletes foreign caches, lookup crosses cache namespaces, background writes lack lifetime binding, quota rejection and Range precedence reproduced in isolated handler controls (original 3/17, candidate 17/17). No production incident claimed. | Integrate D1; preserve exact route/query, 503, atomic update, existing offline and native media. Real source and Pages browser acceptance mandatory; no performance gain claimed. [Exact SW](https://github.com/FedorMilovanov/Milovi_Cake/blob/1dd8e6720cf0dfba8d0c2c2b8331e9ec69b49264/sw.js), [D1](https://github.com/FedorMilovanov/Milovi_Cake/issues/218#issuecomment-7493740067), [reconciliation](../verification/2026-12-07-max-technical-reconciliation/REPORT.md). |

## OWNER DECISIONS — 0

| ID | Missing decision |
|---|---|

## Current disposition

2026-12-07 MAX SOLO: retired theme-state authority on merged #212 and exact current release CI; see [closure ledger](CLOSURE_LEDGER.md#2026-12-07--theme-state-authority). Admitted two distinct verified technical roots and bounded cart identity within the existing commercial lane. Current count 3→4 is one real closure plus two new necessary system roots, not product completion. See [verification package](../verification/2026-12-07-max-technical-reconciliation/REPORT.md). All ten Product candidates remain unmerged; no new production claim.

2026-12-05 MAX SOLO: Product #210/#211 are merged and published together as `a6971addc50690d1371c65a9d32e26a08b2d08a1`. Retired `SYS-MC-PROGRESSIVE-ENHANCEMENT-CONTENT` after exact current source/test readback and resulting-main Chromium desktop/mobile acceptance: all five certificate cards visible without JS with native image links, normal modal keyboard/focus behavior; gallery direct inventory 28 photos/16 videos matches data owner in no-JS/main-module/data-module failure, truthful counters and normal hydrated grid. Full candidate 891 tests PASS, 33 HTML artifact audit, exact live SHA and 46 smoke checks OK. See [closure ledger](CLOSURE_LEDGER.md#2026-12-05--gallery-and-certificates-progressive-enhancement). CI-mediated browser evidence and verified deployment identity; no new independent live DOM run. Remaining capacity, mobile performance and theme-state authority are separate.

2026-12-05 MAX SOLO: Product #209 merged and released as `f991a29f5b24219a41f145097f9930d8525e586d`. Retired `MC-SUBURB-STORY-CONTRAST-001` after exact current source and resulting release CI readback: theme-aware ink tokens, all 14 suburb routes in both themes in Chromium desktop, two representative routes in mobile; all three story paragraphs per route pass 4.5:1. Full candidate 889 browser tests PASS, 33 HTML artifact audit, live exact SHA and 46 smoke checks OK. See [closure ledger](CLOSURE_LEDGER.md#2026-12-05--suburb-story-contrast). CI-mediated browser evidence plus verified published identity, not a new independent live DOM run. Remaining theme-state authority is distinct; do not retire it.

2026-12-05 MAX SOLO: Product #207 and #208 are merged and released together at `8f18a7999a90dcbdf39f7001ec6de9772b7c1a53`. Retired two repaired direct roots from MASTER after inspecting exact resulting-source, target browser tests, exact release candidate QA (889 passed) and live SHA/transport verification (46 checks, 0 warnings). Catalog names and offline navigation identity are now historical closures; see [closure ledger](CLOSURE_LEDGER.md#2026-12-05--catalog-attributes-and-offline-navigation-identity). This is CI-mediated browser evidence on the resulting release source plus live release identity, not an independent browser run against production by MAX. Contrast #209 remains an unmerged candidate; capacity, theme, progressive enhancement and performance remain active.

2026-12-04 W15: Product `bc72c68d2b922c4f601f0b73936beea9d9200b1b` advances from `209ca4b7` only by merged meringue performance work; no changed certificate/gallery/story CSS owners. Current source was fetched directly; independent browser results are the merged CINNABAR/LATTICE/ANVIL witnesses, not a new MAX browser run. Admitted one local contrast defect and one progressive-enhancement content work package with separate acceptance boundaries. No new Product mutation; existing theme and offline findings remain separate.

2026-12-04 MAX SOLO: exact Product `209ca4b7f2663ad3bed0322a53629d1471f06380` source confirms both current catalogue attribute interpolation and the calculator/cart capacity divergence. [PROBIT W22](https://github.com/FedorMilovanov/AuditRepo/pull/651) independently reports the same 45/30/75/15 catalogue census and bounds the second sink as latent; MAX source inspection corroborates the mechanism, not a new browser run. Capacity is admitted from merged LATTICE synthesis addenda 1–2 and current source; no new Product mutation, runtime or live certification. The mobile performance residual remains open. Same-head source check of offline navigation and theme authority corroborates merged independent runtime witnesses at `025b9b2`: exact compare shows two intervening commits and eight changed files, none in service worker, shared theme JS or suburb hub; homepage still has both OS-scoped metas. No new browser run claimed. Offline gallery content and other PWA candidates are not counted separately in this wave.

The 2026-12-02 SABLE current-head pass at Product `025b9b241c0d51156157f54f7f65320918dc7179` (merged PR `#200`) admits one bounded direct defect, `MC-CATALOG-ATTR-ESCAPE-001`. Evidence is clean-checkout local rendered DOM and independent CDP accessibility-tree names on `/` and all 14 suburb catalogs plus exact source (45 truncated image alts/names, 30 truncated arrow names, 75 malformed attributes, 15 correct headings). Exact-current Pages deployment `8234699753` and CI live-release/transport-smoke succeeded for `025b9b2`; SABLE's direct production fetch failed, so production rendered DOM remains unobserved. The owner reports TBT improvement from PR `#200` but explicitly keeps `#100` open for LCP/field-p75 acceptance; SABLE's raw A/B artifact remains unread after three download failures.

The 2026-09-12 suburb sitemap-freshness root and `MC-WEBKIT-RESILIENCE-001` (closed across PRs `#107`, `#181`, and `#182` at `main@8c67865d37e79f2772558f90c231f3aa2d604fc5`) remain closed and absent from MASTER.

`MC-LIGHTHOUSE-TBT-DIVERGENCE-001` is reconciled into `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`): CI `Lighthouse` workflows are green, while strict owner mobile LCP/TBT budgets remain unproven in cold runs and field CrUX.

Product issue `#82` closed `completed` on `2026-11-05`. Measurement/GSC wait-for-signal items `#84` and `#145` remain in `../WORK_QUEUE.md`, not MASTER defects.

## Terminal rule

Admit a row only after exact-current evidence proves mandatory work. Solved work leaves this matrix in the same closure wave.
