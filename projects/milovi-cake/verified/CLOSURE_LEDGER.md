# Closure Ledger — Milovi Cake

## 2026-09-12 — suburb sitemap freshness authority

- Scope: all generated suburb landing pages and sitemap freshness metadata.
- Signal class: Product + release/discovery contract.
- Exact anchor: Product `main@b65c5329e1c8a7bedf366697074db98e277fee42`.
- Result: closed.
- Source-repo evidence: authoritative per-suburb `lastmod` moved into `prigorody/_cities.csv`; fail-closed sync/check added to QA.
- Regression witness: GitHub CI green before merge.
- Live evidence: exact Pages release SHA verified; all 14 live suburb timestamps checked; IndexNow/Bing/Yandex submission succeeded.
- Detailed evidence: `../verification/2026-09-12-seo-analytics-baseline/REPORT.md`.

## 2026-11-21 — Current-HEAD reconciliation (`main@8c67865d`)

- Scope: `MC-WEBKIT-RESILIENCE-001` (closed), `MC-LIGHTHOUSE-TBT-DIVERGENCE-001` (superseded/narrowed into `MC-MOBILE-PERF-BUDGET-001` for `Milovi_Cake#100`), and `Milovi_Cake#82` (closed Product tracking item).
- Signal class: Product + release/runtime/CI reconciliation.
- Exact anchor: Product `main@8c67865d37e79f2772558f90c231f3aa2d604fc5` (PR #182, head `ccb2972f40b238f772558f90c231f3aa2d604fc5`, merged `2026-11-21T12:04:28Z`).
- Results:
  - `MC-WEBKIT-RESILIENCE-001`: **closed (`fixed-current`)** and retired from MASTER. Former owner PR #107 (`9d623c0d`) merged `2026-10-30`; PR #181 (`174524cc`) eliminated the test-harness WebKit overload in `cart-accessibility` and `gallery-lightbox`; on PR #182 (`ccb2972f`, [run 44895761496](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/44895761496)) all 4 WebKit jobs and 2 Firefox jobs completed `success` (the `if: failure() || cancelled()` diagnostic job `WebKit native process investigation` skipped).
  - `MC-LIGHTHOUSE-TBT-DIVERGENCE-001`: **aliased/narrowed to `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`)**. CI `Lighthouse` ([run 44904067510](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/44904067510)) and `Lighthouse artifact` ([run 44904067569](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/44904067569)) both passed `success` on `8c67865d`, while non-blocking live LCP warnings (`/` `3157.17 ms`, `/meringue-roll/` `2868.61 ms`) and `/` artifact max TBT (`1574 ms`) remain under `#100` per explicit owner policy against closing on green CI alone.
  - `Milovi_Cake#82`: closed `completed` by `FedorMilovanov` on `2026-11-05T16:06:43Z`; removed from `../WORK_QUEUE.md`.
- Detailed evidence: `../reverify/CURRENT_HEAD_REVERIFY_2026-11-21_8c67865.md`.

## 2026-12-05 — catalog attributes and offline navigation identity

- Exact resulting Product: `8f18a7999a90dcbdf39f7001ec6de9772b7c1a53`; [#207](https://github.com/FedorMilovanov/Milovi_Cake/pull/207) merged as `0809529545ff49d4d0b8f1f064c0b317b85c04ef`, [#208](https://github.com/FedorMilovanov/Milovi_Cake/pull/208) merged as the resulting release.
- `MC-CATALOG-ATTR-ESCAPE-001`: **fixed-current / retired**. Existing HTML escaper applied to three active name-attribute sinks plus the latent variant sink; exact resulting source [renderCatalog](https://github.com/FedorMilovanov/Milovi_Cake/blob/8f18a7999a90dcbdf39f7001ec6de9772b7c1a53/js/main.js#L272). Resulting-main browser test asserts all 15 routes in Chromium desktop (45 complete image alts, 30 complete accessible arrow names, no malformed attributes, all 15 headings), home/suburb representative mobile, and actual regular/maxi switching. Original [SABLE](../verification/2026-12-02-sable-current-head/REPORT.md) and [PROBIT #651](https://github.com/FedorMilovanov/AuditRepo/pull/651) observations remain historical.
- `MC-OFFLINE-NAVIGATION-IDENTITY-001`: **fixed-current / retired**. [Resulting SW](https://github.com/FedorMilovanov/Milovi_Cake/blob/8f18a7999a90dcbdf39f7001ec6de9772b7c1a53/sw.js#L103) serves exact cached request or explicit no-store 503; no unrelated home fallback. Real Chromium desktop/mobile [offline test](https://github.com/FedorMilovanov/Milovi_Cake/blob/8f18a7999a90dcbdf39f7001ec6de9772b7c1a53/tests/service-worker.spec.js#L41) passed cached home/gallery, uncached valid and nonexistent route 503 without cache poisoning, online reconnection 404/200. Historical [synthesis](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md) retained.
- Exact candidate workflows: #207 5/5 success; #208 4/4 success. Resulting-main [Pages build/QA job](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/47437634567/job/145406769579) independently inspected: both named tests passed on Chromium desktop/mobile, 889 total browser tests passed, artifact audit 33 HTML documents. [Live verification job](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/47437634567/job/145422786420): exact SHA matched, 46 transport/content smoke checks OK, zero informational warnings, privacy 200 and true 404. This is exact-source browser CI + verified release deployment, not a fresh live DOM/offline browser session run by MAX. The old cached client outside this release is not separately certified.

## 2026-12-05 — suburb story contrast

- `MC-SUBURB-STORY-CONTRAST-001`: **fixed-current / retired**. Product [#209](https://github.com/FedorMilovanov/Milovi_Cake/pull/209), exact candidate `0aa1841a9ed2e16696961a05e506254724cdd370`, 5/5 workflow runs SUCCESS; resulting released main `f991a29f5b24219a41f145097f9930d8525e586d`.
- [Exact CSS](https://github.com/FedorMilovanov/Milovi_Cake/blob/f991a29f5b24219a41f145097f9930d8525e586d/css/mc-2026.css#L2020): story body and lead now consume existing `--text-muted` / `--text` semantic theme tokens rather than mobile-menu-only fallbacks. [Exact browser test](https://github.com/FedorMilovanov/Milovi_Cake/blob/f991a29f5b24219a41f145097f9930d8525e586d/tests/landing-smoke.spec.js#L1670) asserts 3 paragraphs, settled opacity 1 and contrast ≥4.5:1 across 14 suburb routes × 2 themes (84 paragraph samples) in Chromium desktop, plus 2 routes × 2 themes (12 samples) in Chromium mobile; original Gatchina CTA checks remain. Both target tests passed in [resulting-main build/QA](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/47470466539/job/145517540764), full suite 889 passed, 33 HTML artifact audit. [Live verification](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/47470466539/job/145525020450) exact SHA matched, 46 smoke checks OK and zero warnings. No independent new live browser contrast census claimed. Historical [CINNABAR evidence](../incoming/cinnabar/2026-12-02/REPORT.md) and [synthesis](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md) retained.
- Remains independent: `SYS-MC-THEME-STATE-AUTHORITY` (browser chrome/resolved state), capacity, progressive enhancement and mobile performance. No blanket accessibility closure.
