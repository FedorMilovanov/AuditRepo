# Milovi Cake

- Source repo: `FedorMilovanov/Milovi_Cake`
- Production URL: https://milovicake.ru
- Main branch: `main`
- AuditRepo status: `active / 1 system verification lane + 1 owner decision (Milovi_Cake#223, #145)`

Current Product/CI/deploy truth remains in the source repository. AuditRepo records exact-anchor evidence and current necessary work; it does not mirror every Product commit.

## Current audit position — 2026-12-10

Current source and deployed production anchor: **FedorMilovanov/Milovi_Cake@1ad83fbc51c8553628f254e48fcbaa77247c222c**; public release.json independently returned the same SHA.

- **Milovi_Cake#223 - one active system-verification lane.** Main/live production remains `1ad83fbc51c8553628f254e48fcbaa77247c222c`. Product PR [#226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) is OPEN at exact HEAD `b3cf56a1a92fd64a6a43df0d2120f0e445cc43ab`; Menu Visual Proof is SUCCESS; Cake Sanity full QA is now IN PROGRESS; Browser Compatibility has one WebKit pass, one Firefox job in progress and four jobs queued; Repository Hygiene remains queued. W39 changed the dependent audit job from `if: always()` to `if: !cancelled()`; the current QA run is exercising that fix, but exact Pages artifact audit and remaining browser checks are not yet complete. Corporate PR #227 remains Draft at `cdeb13f8cc6420a0aab5ad0d20b48672425f5cb3`. W14 per-button text-boundary and W18 worst-case sheen-contrast assertions are present; static cross-check clears 4.5:1 in both themes. W12 keyboard-focus animation assertion remains outstanding. The new Cake Sanity run is pending with zero jobs because old run `48478794709` still has a queued dependent audit after its QA was cancelled; the stale run must be cancelled before the new run can start. After #226 lands, rebase #227 and reconcile consent-loader/SW revisions and the 20 shared tests / 42 Pages-artifact cases. Do not claim production repair until full QA, Pages artifact, live release identity and natural provider receipt are verified.
- **Milovi_Cake#145 - one owner decision.** Official Google URL Inspection API returned indexed-version results for eight pages; all eight are indexed/fetched with matching canonical, while six mixed pages have Product rich-result errors on 14 variable/minimum-order Product nodes. The two dedicated product surfaces pass. Search Appearance remains 25 Product-snippet clicks / 631 impressions over 90 days (21/482 Meringue; 3/73 Wedding). The latest local W26 query (2026-12-10, final window Dec 1-9) repeats 25/631; daily rows extend only through Dec 7 and `dec9_rows` is empty. This is not a Product/Merchant enhancement report and an absent Dec 9 row is not zero traffic. GSC Wizard and Supermetrics connector paths remain unavailable, but the existing direct Google OAuth Search Console API path works for URL Inspection and Search Analytics. Wait for a finalized post-crawl window before removing markup. Do not invent stock, shipping, return policy, reviews or ratings.
- **Milovi_Cake#84 is closed** after the fixed settled-window evaluation; the evidence did not establish a durable causal copy effect. The supplementary Yandex export was sparse and was not used as a complete traffic census.
- **Milovi_Cake#100 is closed** as a bounded investigation disposition on 2026-12-09; this does not assert universal field p75 or every laboratory budget passed.
- The previous 2026-12-02 current-head report is retained as historical evidence, not a current backlog mirror. See the W21–W26 report and closure ledger.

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
