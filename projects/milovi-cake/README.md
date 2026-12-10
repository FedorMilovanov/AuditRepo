# Milovi Cake

- Source repo: `FedorMilovanov/Milovi_Cake`
- Production URL: https://milovicake.ru
- Main branch: `main`
- AuditRepo status: `active / 1 system verification lane + 1 owner decision (Milovi_Cake#223, #145)`

Current Product/CI/deploy truth remains in the source repository. AuditRepo records exact-anchor evidence and current necessary work; it does not mirror every Product commit.

## Current audit position — 2026-12-10

Current source and deployed production anchor: **FedorMilovanov/Milovi_Cake@1ad83fbc51c8553628f254e48fcbaa77247c222c**; public release.json independently returned the same SHA.

- **Milovi_Cake#223 — one active system verification lane.** Main's consent-aware loader had no exact-origin restriction. Existing Product PR [#226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) adds the canonical HTTPS origin gate and intercepted multi-origin tests. Current head at this report is **bce414cdbfce30f68b0f051df705dba2bb1631cc**. It also adds source and Pages-artifact guards against direct `gtag()`/`ym()` calls outside the consent loader, with negative fixtures for corporate.js and sw.js. Previous d5c11abe/d356be7a runs were superseded by further commits under the workflow's cancel-in-progress policy, not test assertion failures; four fresh exact-head workflows were queued/pending. No final QA certificate. Adjacent corporate UX PR #227 remains Draft, with its Firefox fieldset assertion and stale www-host comment outstanding; rebase it only after #226 lands. Do not merge or claim production repair until full QA, Pages artifact, live release identity and natural provider receipt are verified.
- **Milovi_Cake#145 — one owner decision.** Official Google URL Inspection API returned indexed-version results for eight pages. All eight are indexed/fetched with matching canonical; six mixed pages have Product rich-results FAIL caused by 14 variable/minimum-order Product nodes without offers/reviews/ratings, while the two dedicated product surfaces (Bento variants and Meringue) pass. Search Appearance shows 25 Product-snippet clicks / 631 impressions over 90 days, including 21/482 on Meringue and 3/73 on Wedding. Seven Offer nodes on mixed pages duplicate four unique priced products/variants on dedicated surfaces. Search Analytics is final only through Dec 8, while the latest indexed inspection is Dec 9; wait for post-crawl data before removing markup. Do not invent stock, shipping, return policy, reviews or ratings.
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
