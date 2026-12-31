# MASTER BUG MATRIX — Milovi Cake

> SSOT for current verified necessary work only.

## Current state

| Field | Value |
|---|---:|
| Active work units | **2** |
| Direct current defects | **0** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **0** |
| System verification lanes | **1** |
| Owner decisions | **1** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 0

| ID | Current problem | Boundary | Evidence |
|---|---|---|---|

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why |
|---|---|---|

## NARROWED RESIDUALS — 0

| ID | Current residual | Next boundary | Evidence |
|---|---|---|---|

## SYSTEM VERIFICATION LANES — 1

| ID | Verified work package | Next boundary |
|---|---|---|
| MC-ANALYTICS-ORIGIN-001 | Restrict GA4/Метрика provider initialization, LCP and public lead-goal transport to exact canonical production origin. Product #223; #226 MERGED `2776f50efacc4658cf21fc144bf7c20c1c6cc60b`; **Wave 16 reverify `2026-12-30` @ `main@5db70778f8` (`PR #258`, `#227` merged `2026-12-12`):** `js/consent-analytics.js` (`lines 14, 123, 169, 222, 535, 557`) continues enforcing `var productionOrigin = location.origin === 'https://milovicake.ru'`; `13/13` static/security audits (`audit:analytics`, `audit:js`, `audit:a11y`, `audit:release`, `audit:security` = 0 vulnerabilities, etc.), `166/166` Python contract tests, and `34/34` Node SW/precache contracts pass, and `5db70778` hosted workflows (`Deploy to GitHub Pages`, `Production Smoke`, `Lighthouse`, `Repository hygiene`, `IndexNow notification`) are `success`. | Deployment and production smoke PASS; inspect settled natural GA4 `hostName` receipt (requiring positive canonical receipt and no noncanonical contamination, complete unfiltered rows, zero positive noncanonical/unattributed events, and guard continuity across releases). No closure on merge alone. Evidence: `verification/2026-12-10-sites-analytics-waves/REPORT.md`, `verification/2026-12-30-wave16-mc-main-5db70778-reverify/REPORT.md`. |

## OWNER DECISIONS — 1

| ID | Missing decision |
|---|---|
| MC-GSC-PRODUCT-SEMANTICS-001 | Decide whether to retain Product markup on mixed landing pages despite indexed rich-result errors or limit Product markup to dedicated product surfaces and use CollectionPage/ItemList links on mixed pages. **Wave 16 source recheck `2026-12-30` @ `main@5db70778f8`:** `index.html` JSON-LD `ItemList` emits `6` `Product` nodes (`2` with `Offer`: *Бенто-торт*, *Меренговый рулет*; `4` without `Offer`: *Бисквитный торт на заказ*, *3D Торт*, *Пирожное Павлова*, *Капкейки на заказ*; `0` `aggregateRating`). Wait for finalized GSC post-crawl rows before removing markup. Preserve dedicated surfaces and do not invent total prices, reviews, ratings, stock, shipping details or return policy. Product #145; evidence: `verification/2026-12-10-sites-analytics-waves/REPORT.md`, `verification/2026-12-30-wave16-mc-main-5db70778-reverify/REPORT.md`. |

## Current disposition

**2026-12-30 Wave 16 (`main@5db70778f8d4fa2906fd7b2798c20b21bcb3a259`, `PR #258`):** reconciled `MASTER_BUG_MATRIX.md` against current Product `main`. The 2026-12-10 PR queue is superseded: `PR #227` (`fix/corporate-messenger-visual-loop`) merged `2026-12-12T07:01:07Z`, followed by `#228`–`#258` through `2026-12-28`; open PRs are `#260` (Dependabot `npm-safe-updates`), `#259`, and `#253`. Hosted `5db70778` runs (`Deploy to GitHub Pages`, `Production Smoke`, `Lighthouse`, `Repository hygiene`, `IndexNow notification`) are `success`. Local `audit_wave16_mc_facts.mjs` passed `13/13` static/security audits (`0` npm audit vulnerabilities), `166/166` Python contract tests, and `34/34` Node SW/precache contracts (`tests/pages-browser-inventory.contract.cjs` requires installed `@playwright/test`). Active arithmetic stays **2 units** (`1` system + `1` owner decision). Evidence: [`verification/2026-12-30-wave16-mc-main-5db70778-reverify/REPORT.md`](../verification/2026-12-30-wave16-mc-main-5db70778-reverify/REPORT.md).

Historical snapshot (superseded by W53 and Wave 16): 2026-12-10 W26/W42: production remains `1ad83fbc51c8553628f254e48fcbaa77247c222c`. Product #223 PR #226 is OPEN at exact HEAD `b3cf56a1a92fd64a6a43df0d2120f0e445cc43ab`: Menu Visual Proof SUCCESS; Cake Sanity full QA IN PROGRESS; Browser Compatibility has one WebKit pass, one Firefox job in progress and four jobs queued; Repository Hygiene guard remains queued. W39 fixed the dependent audit lifecycle (`if: always()` → `if: !cancelled()`); the current Cake Sanity run is exercising it, but exact Pages candidate audit and remaining browser checks are not yet complete. No full certificate, merge or deployment. Corporate PR #227 remains Draft at `cdeb13f8cc6420a0aab5ad0d20b48672425f5cb3`. W14 per-button text-boundary coverage and W18 worst-case sheen contrast assertions are present; static cross-check clears 4.5:1 in both themes. W12 keyboard-focus animation assertion remains a test-evidence gap. The old run `48478794709` has QA cancelled but dependent audit job `148932235556` still queued; new-head Cake Sanity `48483285071` is pending with zero jobs. This old run must be cancelled before #227's new run can start; no concurrency bypass. After #226 merges, rebase #227 and reconcile 20 shared tests / 42 Pages-artifact cases. Keep #223 open until exact live release identity, production smoke and natural hostname-segmented provider receipt exist.

Local Sites Analytics W26/W42: full unittest discovery **52/52 PASS** across six modules; all five project readers PASS; `daily_run.py --check` reports `scheduled_ok=true`, with report/anomaly generation timestamps aligned. The collector run completed exit 0 at 2026-12-10 04:55:30 UTC. The actual unattended `SitesAnalytics-Daily` task then ran at **09:00:01 +03:00** (06:00:01 UTC), Task Scheduler result **0**, next run 2026-12-11 09:00 +03:00. `last-run.json` confirms `status=ok`, `exit_code=0`, fresh report through 2026-12-06, schema v2 and anomaly file present. This now proves the scheduled execution; the earlier 06:46 invocation was manual. The latest local archive `research-20261210T045619Z.zip` contains 131 manifest-listed files (49 report JSON, 74 Python); all 131 per-file SHA-256 values match, no manifest paths are missing, and ZIP CRC reports no corrupt entry. The ZIP has 132 entries including the root manifest. SHA-256: `435c1890b6f1f1dfd2318b9fc8a1d5a7d0ad281d1f74fb0ca4bfba2c01e13988`. No OAuth token or client-secret file is present; the migration helper is source code only. Same-device only; not off-device disaster recovery.

The YouTube `creatorContentType` breakdown explains the channel-wide average-duration shift primarily by a change in Shorts/VOD mix; VOD average duration moved only about 4%. The daily detector emits `creatorContentType_mix` as `investigate`, not a quality defect, when the Shorts view-share shift reaches its threshold. Raw private traffic totals are intentionally not copied here.

GSC Product evidence remains unchanged: all eight inspected URLs are indexed/fetched with matching canonicals; six mixed pages have rich-result errors on 14 variable/minimum-order Product nodes, while two dedicated surfaces pass. Do not remove mixed-page markup until finalized post-crawl evidence exists. Yandex Maps counter 92195831 returned HTTP 200 in both comparison windows with `sampled=false`. The currently authorized GA4 account exposes only Milovi Cake and The Legendary Poet properties; missing School/GB GA4 fields are unavailable, not zero.

2026-12-10 W24: local Sites Analytics daily-report calendar corrected after proving the checker changed its expected date at midnight although the Windows task starts at 09:00 local with a 10-minute execution limit. Before 09:10, the previous report remains current unless the new run has already attempted; failed early attempts are not hidden. Full local Sites Analytics unittest discovery passed 48/48 tests across six test modules, including the seven calendar regressions; all five project readers and current health check also passed. Local-only operational scripts were backed up; no Product source files changed. See the same W25 report.

2026-12-09 MAX SOLO: retired `MC-CART-CAPACITY-AUTHORITY-001` on merged and published [Product #222](https://github.com/FedorMilovanov/Milovi_Cake/pull/222), exact resulting release `1f885befe465603755ac9c5a827a2ace046234c9`. All four candidate workflows SUCCESS; resulting-main 945 browser cases PASS, 30/30 Pages artifact cases and 46 production smoke checks with 0 informational warnings; exact LIVE SHA verified. Active 1→0. See [closure ledger](CLOSURE_LEDGER.md#2026-12-09--cart-identity-and-final-root-contracts). No mandatory verified technical work remains in this MASTER; distinct corporate development and SEO observation remain outside it. This is bounded technical acceptance, not proof of universal absence of defects, physical-device acceptance or field performance budgets.

2026-12-09 MAX SOLO: retired `MC-MOBILE-PERF-BUDGET-001` from mandatory work after [Product #100](https://github.com/FedorMilovanov/Milovi_Cake/issues/100) closed completed and the bounded terminal DevTools batch found no repeatable specific LCP runtime cause. This is a scope/evidence disposition, not a claim that every laboratory budget or field p75 passes. See [closure ledger](CLOSURE_LEDGER.md#2026-12-09--terminal-performance-disposition). Active 2→1. Cart identity remains active until #222 is integrated and published; its existing compatible order acceptance is preserved. No new speculative performance campaign.

2026-12-08 MAX SOLO E26: retired `SYS-MC-RELEASE-EVIDENCE-INTEGRITY` and `SYS-MC-SW-CACHE-LIFECYCLE` on merged Product #219, exact published release `1fc606301efdef8bf2c7f3de2033a58232a74a5d`; 7/7 required PR contexts, resulting release 939 source browser tests passed (65 conditional skips), 30/30 exact Pages cases, 46 live smoke checks without informational warnings, exact live SHA independently confirmed, IndexNow delivery accepted separately. [Independent ASTRO acceptance](https://github.com/FedorMilovanov/Milovi_Cake/issues/218#issuecomment-7509606656). See [closure ledger](CLOSURE_LEDGER.md#2026-12-08--release-evidence-and-sw-cache-lifecycle). Active 4→2; cart owner policy and #100 performance remain distinct. No independent live browser session, owner UI sign-off, real-device or field p75 claim.

2026-12-07 MAX SOLO: retired theme-state authority on merged #212 and exact current release CI; see [closure ledger](CLOSURE_LEDGER.md#2026-12-07--theme-state-authority). Admitted two distinct verified technical roots and bounded cart identity within the existing commercial lane. Current count 3→4 is one real closure plus two new necessary system roots, not product completion. See [verification package](../verification/2026-12-07-max-technical-reconciliation/REPORT.md). All ten Product candidates remain unmerged; no new production claim.

2026-12-05 MAX SOLO: Product #210/#211 are merged and published together as `a6971addc50690d1371c65a9d32e26a08b2d08a1`. Retired `SYS-MC-PROGRESSIVE-ENHANCEMENT-CONTENT` after exact current source/test readback and resulting-main Chromium desktop/mobile acceptance: all five certificate cards visible without JS with native image links, normal modal keyboard/focus behavior; gallery direct inventory 28 photos/16 videos matches data owner in no-JS/main-module/data-module failure, truthful counters and normal hydrated grid. Full candidate 891 tests PASS, 33 HTML artifact audit, exact live SHA and 46 smoke checks OK. See [closure ledger](CLOSURE_LEDGER.md#2026-12-05--gallery-and-certificates-progressive-enhancement). CI-mediated browser evidence and verified deployment identity; no new independent live DOM run. Remaining capacity, mobile performance and theme-state authority are separate.

2026-12-05 MAX SOLO: Product #209 merged and released as `f991a29f5b24219a41f145097f9930d8525e586d`. Retired `MC-SUBURB-STORY-CONTRAST-001` after exact current source and resulting release CI readback: theme-aware ink tokens, all 14 suburb routes in both themes in Chromium desktop, two representative routes in mobile; all three story paragraphs per route pass 4.5:1. Full candidate 889 browser tests PASS, 33 HTML artifact audit, live exact SHA and 46 smoke checks OK. See [closure ledger](CLOSURE_LEDGER.md#2026-12-05--suburb-story-contrast). CI-mediated browser evidence plus verified published identity, not a new independent live DOM run. Remaining theme-state authority is distinct; do not retire it.

2026-12-05 MAX SOLO: Product #207 and #208 are merged and released together at `8f18a7999a90dcbdf39f7001ec6de9772b7c1a53`. Retired two repaired direct roots from MASTER after inspecting exact resulting-source, target browser tests, exact release candidate QA (889 passed) and live SHA/transport verification (46 checks, 0 warnings). Catalog names and offline navigation identity are now historical closures; see [closure ledger](CLOSURE_LEDGER.md#2026-12-05--catalog-attributes-and-offline-navigation-identity). This is CI-mediated browser evidence on the resulting release source plus live release identity, not an independent browser run against production by MAX. Contrast #209 remains an unmerged candidate; capacity, theme, progressive enhancement and performance remain active.

2026-12-04 W15: Product `bc72c68d2b922c4f601f0b73936beea9d9200b1b` advances from `209ca4b7` only by merged meringue performance work; no changed certificate/gallery/story CSS owners. Current source was fetched directly; independent browser results are the merged CINNABAR/LATTICE/ANVIL witnesses, not a new MAX browser run. Admitted one local contrast defect and one progressive-enhancement content work package with separate acceptance boundaries. No new Product mutation; existing theme and offline findings remain separate.

2026-12-04 MAX SOLO: exact Product `209ca4b7f2663ad3bed0322a53629d1471f06380` source confirms both current catalogue attribute interpolation and the calculator/cart capacity divergence. [PROBIT W22](https://github.com/FedorMilovanov/AuditRepo/pull/651) independently reports the same 45/30/75/15 catalogue census and bounds the second sink as latent; MAX source inspection corroborates the mechanism, not a new browser run. Capacity is admitted from merged LATTICE synthesis addenda 1–2 and current source; no new Product mutation, runtime or live certification. The mobile performance residual remains open. Same-head source check of offline navigation and theme authority corroborates merged independent runtime witnesses at `025b9b2`: exact compare shows two intervening commits and eight changed files, none in service worker, shared theme JS or suburb hub; homepage still has both OS-scoped metas. No new browser run claimed. Offline gallery content and other PWA candidates are not counted separately in this wave.

The 2026-12-02 SABLE current-head pass at Product `025b9b241c0d51156157f54f7f65320918dc7179` (merged PR `#200`) admits one bounded direct defect, `MC-CATALOG-ATTR-ESCAPE-001`. Evidence is clean-checkout local rendered DOM and independent CDP accessibility-tree names on `/` and all 14 suburb catalogs plus exact source (45 truncated image alts/names, 30 truncated arrow names, 75 malformed attributes, 15 correct headings). Exact-current Pages deployment `8234699753` and CI live-release/transport-smoke succeeded for `025b9b2`; SABLE's direct production fetch failed, so production rendered DOM remains unobserved. The owner reports TBT improvement from PR `#200` but explicitly keeps `#100` open for LCP/field-p75 acceptance; SABLE's raw A/B artifact remains unread after three download failures.

The 2026-09-12 suburb sitemap-freshness root and `MC-WEBKIT-RESILIENCE-001` (closed across PRs `#107`, `#181`, and `#182` at `main@8c67865d37e79f2772558f90c231f3aa2d604fc5`) remain closed and absent from MASTER.

`MC-LIGHTHOUSE-TBT-DIVERGENCE-001` is reconciled into `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`): CI `Lighthouse` workflows are green, while strict owner mobile LCP/TBT budgets remain unproven in cold runs and field CrUX.

Product issue `#82` closed `completed` on `2026-11-05`. Product #84 closed after the settled-window evaluation on 2026-12-09; see CLOSURE_LEDGER.md. Product #145 moved from optional queue to the single current owner-decision row after official URL Inspection evidence on 2026-12-10.

## Terminal rule

Admit a row only after exact-current evidence proves mandatory work. Solved work leaves this matrix in the same closure wave.
