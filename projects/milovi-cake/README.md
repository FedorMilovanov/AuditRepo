# Milovi Cake

- Source repo: `FedorMilovanov/Milovi_Cake`
- Production URL: https://milovicake.ru
- Main branch: `main`
- AuditRepo status: `active / 1 system verification lane + 1 owner decision (Milovi_Cake#223, #145)`

Current Product/CI/deploy truth remains in the source repository. AuditRepo records exact-anchor evidence and current necessary work; it does not mirror every Product commit.

## Current audit position — 2026-12-10

Current source and deployed production anchor: **FedorMilovanov/Milovi_Cake@1ad83fbc51c8553628f254e48fcbaa77247c222c**; public release.json independently returned the same SHA.

- **Milovi_Cake#223 - one active system-verification lane.** Main/live source anchor remains `1ad83fbc51c8553628f254e48fcbaa77247c222c`. Existing Product PR [#226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) is ready for review at exact HEAD `b3cf56a1a92fd64a6a43df0d2120f0e445cc43ab`. Menu Visual Proof passed. Browser compatibility has one WebKit storage-fault job passed and five jobs queued; Repository Hygiene and Cake Sanity are queued. The verified queue root cause was a dependent audit job left queued by `if: always()` after superseded QA cancellation; #226 now uses `if: !cancelled()`, preserving the audit after QA success/failure while skipping cancelled runs. Two orphaned historical audit jobs were cancelled; current exact-head jobs are real queued jobs, not pending zero-job runs. At the latest repo-wide snapshot, 17 Cake workflow runs were queued and one other branch's full Cake Sanity QA was in progress; this is observed queue pressure, not a proven platform or plan limit. No full QA certificate, merge, deploy or natural provider receipt yet. Adjacent corporate UX PR [#227](https://github.com/FedorMilovanov/Milovi_Cake/pull/227) remains Draft at `d1dc3ff1114cb2f06d5b001adf845ce7dba4c765`, still based on pre-#226 main. The six messenger channel/ink tokens are now defined in `corporate.css`; the earlier undefined-token finding is resolved on this head. Its tests cover the three channel identities, hover behavior, geometry and mobile-menu focus/scroll locking. Rebase #227 only after #226 lands; retain its two corporate `@pages-artifact` tests alongside #226's two LCP/origin cases, then validate the combined 20 shared cases across two Chromium projects plus two history controls (42 expected). Do not merge or claim production repair until full QA, Pages artifact, live release identity and natural provider receipt are verified.
- **Milovi_Cake#145 - one owner decision.** Official Google URL Inspection API returned indexed-version results for eight pages; all eight are indexed/fetched with matching canonical, while six mixed pages have Product rich-result errors on 14 variable/minimum-order Product nodes. The two dedicated product surfaces pass. Search Appearance remains 25 Product-snippet clicks / 631 impressions over 90 days (21/482 Meringue; 3/73 Wedding). The latest local W26 query (2026-12-10, final window Dec 1-9) repeats 25/631; daily rows extend only through Dec 7 and `dec9_rows` is empty. This is not a Product/Merchant enhancement report and an absent Dec 9 row is not zero traffic. GSC Wizard and Supermetrics connector paths remain unavailable, but the existing direct Google OAuth Search Console API path works for URL Inspection and Search Analytics. Wait for a finalized post-crawl window before removing markup. Do not invent stock, shipping, return policy, reviews or ratings.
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
