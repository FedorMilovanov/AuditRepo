# Milovi Cake

- Source repo: `FedorMilovanov/Milovi_Cake`
- Production URL: https://milovicake.ru
- Main branch: `main`
- AuditRepo status: `active / 1 system verification lane + 1 owner decision (Milovi_Cake#223, #145)`

Current Product/CI/deploy truth remains in the source repository. AuditRepo records exact-anchor evidence and current necessary work; it does not mirror every Product commit.

## Current audit position — 2026-12-10

Current source and deployed production anchor: **FedorMilovanov/Milovi_Cake@1ad83fbc51c8553628f254e48fcbaa77247c222c**; public release.json independently returned the same SHA.

- **Milovi_Cake#223 — one active system verification lane.** Main's consent-aware loader had no exact-origin restriction. Existing Product PR [#226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) adds the canonical HTTPS origin gate and intercepted multi-origin tests. Current head at this report is **effd22319d50be1b04af02fc55a742d41dc9fbba**. The Pages-artifact guard rejects provider URL/ID literals and direct `gtag()`/`ym()` calls in published JS and inline HTML. The source-side `check()` path also applies the guard to each runtime HTML page returned by `collect_html()` and to the published JS inventory; the inline-HTML negative fixture currently exercises the helper directly rather than the full `check()` entry point. Bare calls and the `mygtag()` near-match still lack dedicated regression fixtures. All four fresh exact-head workflows are queued/pending after the latest test commit; no current-head PASS. No final QA certificate. Adjacent corporate UX PR #227 remains Draft at **43274b37577d138eeff2cdf307f394db09f3514c**; the previous Firefox fieldset assertion and stale www-host comment are fixed in source, but exact-head CI is queued. Rebase #227 only after #226 lands; then reconcile the consent-loader revision and SW cache and include both new corporate artifact tests in #226's fixed inventory. Do not merge or claim production repair until full QA, Pages artifact, live release identity and natural provider receipt are verified.
- **Milovi_Cake#145 — one owner decision.** Official Google URL Inspection API returned indexed-version results for eight pages. All eight are indexed/fetched with matching canonical; six mixed pages have Product rich-results FAIL caused by 14 variable/minimum-order Product nodes without offers/reviews/ratings, while the two dedicated product surfaces (Bento variants and Meringue) pass. Search Appearance remains 25 Product-snippet clicks / 631 impressions over 90 days (21/482 Meringue; 3/73 Wedding). The 2026-12-10 final Search Analytics query through Dec 9 returned no Dec 9 rows; the latest daily rows extend through Dec 7, so no post-crawl effect is yet established. Seven Offer nodes on mixed pages duplicate four unique priced products/variants on dedicated surfaces. GSC Wizard and Supermetrics connector paths are unavailable, but the existing direct Google OAuth Search Console API path works for URL Inspection and Search Analytics. Wait for finalized post-crawl data before removing markup. Do not invent stock, shipping, return policy, reviews or ratings.
- **Milovi_Cake#84 is closed** after the fixed settled-window evaluation; the evidence did not establish a durable causal copy effect. The supplementary Yandex export was sparse and was not used as a complete traffic census.
- **Milovi_Cake#100 is closed** as a bounded investigation disposition on 2026-12-09; this does not assert universal field p75 or every laboratory budget passed.
- The previous 2026-12-02 current-head report is retained as historical evidence, not a current backlog mirror. See the W25 report and closure ledger.

## Navigation

- `DOC_MAP.md` — fact ownership and placement rules.
- `verified/MASTER_BUG_MATRIX.md` — sole active current-work matrix.
- `verified/CLOSURE_LEDGER.md` — closed/superseded audit dispositions.
- `WORK_QUEUE.md` — non-defect follow-ups and measurement-first work.
- `reverify/CURRENT_HEAD_REVERIFY_2026-12-02_025b9b2.md` — latest current-HEAD reconciliation (`025b9b2`, merged PR `#200`).
- `reverify/CURRENT_HEAD_REVERIFY_2026-12-02_c02678a.md` — preserved same-day predecessor reconciliation.
- `verification/2026-12-10-sites-analytics-waves/REPORT.md` — current Sites Analytics, Google rich-results, local calendar and cross-project handoff evidence.
- `verification/2026-12-02-sable-current-head/REPORT.md` — historical defect admission and residual-preservation evidence.
- `incoming/SABLE/2026-12-02/` — raw SABLE intake, probes, overlap comments and claim boundaries; `evidence/current-025b9b2/` holds the exact merged-head runtime/source recheck.
- `reverify/CURRENT_HEAD_REVERIFY_2026-11-21_8c67865.md` — prior `8c67865d` verification.
- `reverify/REVERIFY_76675a2_2026-10-29_current-owners.md` — prior `76675a2` verification record.
- `verification/2026-09-12-seo-analytics-baseline/REPORT.md` — 2026-09-12 SEO/analytics baseline evidence.
