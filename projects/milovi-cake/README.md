# Milovi Cake

- Source repo: `FedorMilovanov/Milovi_Cake`
- Production URL: https://milovicake.ru
- Main branch: `main`
- AuditRepo status: `active / 1 system verification lane + 1 owner decision (Milovi_Cake#223, #145)`

Current Product/CI/deploy truth remains in the source repository. AuditRepo records exact-anchor evidence and current necessary work; it does not mirror every Product commit.

## Current audit position — 2026-12-10

Current source and deployed production anchor: **FedorMilovanov/Milovi_Cake@1ad83fbc51c8553628f254e48fcbaa77247c222c**; public release.json independently returned the same SHA.

- **Milovi_Cake#223 — analytics-origin release gate.** Main/live is `80e847de1f4d393f0ee5dae42512e369f14c5144` (PR #228) and is deployed: the exact live `release.json` witness matched; production smoke passed 48 required/informational checks with 0 warnings; privacy returned HTTP 200 and a true 404. This release does **not** contain #226's analytics-origin guard. Product PR [#226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) is open at exact HEAD `1d77ecde67927af729b03d186a2873509231ef57`, Repository Hygiene, Menu Visual Proof and Browser Compatibility PASS; Cake Sanity IN PROGRESS at W53. Do not merge until all exact-head checks finish green. Adjacent PR [#227](https://github.com/FedorMilovanov/Milovi_Cake/pull/227) remains Draft at `f6d1795dabdb812f53a89f5f0927d099199cf631` (20 ahead / 2 behind at W53). The prior Firefox failure on superseded head `ebf7a677` was traced to the test leaving the pointer over WhatsApp after its reduced-motion probe; W50 adds pointer reset plus a `:hover` assertion and waits for element-targeted transitions. This is test-only; production CSS/JS are unchanged. W52 strengthens the idle-background assertion. Repository Hygiene PASS; Cake Sanity and Browser Compatibility were cancelled to avoid synthetic analytics traffic before origin-guard integration. Integrate #227 only after #226 lands; preserve #226's `20261209r01` consent loader, #227's corporate assets `corporate.css?v=20261210r03` / `corporate.js?v=20261210r01`, advance the SW cache once to `r214`, and combine 20 shared cases / 42 expected Pages-artifact cases. Keep #223 open until exact-head QA, merge/deploy, live release proof and a later natural GA4 `hostName` observation all exist.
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
