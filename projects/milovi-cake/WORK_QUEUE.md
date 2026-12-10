# Optional Work Queue — Milovi Cake

This file is not a second bug matrix. Closed work is removed; only settled-data or provider-dependent follow-ups remain.

## GSC Product snippets / Merchant listings reconciliation

- Product issue: `Milovi_Cake#145` (`open`, created `2026-11-06`).
- Triggered by 2026-10-28 Google Search Console enhancement notifications (`Product` objects missing `offers`/`review`/`aggregateRating` for rich-result eligibility, and missing `availability` in `offers`).
- `tests/test_schema_contract.py` intentionally guards honest markup (per-kg custom cakes omit a fixed total `Offer`, single-item bento/meringue-roll offers omit unverified `InStock`, and external/non-visible reviews are never aggregated).
- **2026-12-10 provider recheck:** GSC Wizard `get_account_info` returns `payment_required / subscription_required`; Supermetrics Google Search Console (`GW`) reports `NOT_AUTHENTICATED`. No current Product/Merchant report, affected URL list, counts or validation state was read. The local SitesAnalytics collector is a separate OAuth path; W25 records a successful manual 10 Dec run and 5/5 project-reader checks, but this is not the GSC Product enhancement report and must not be treated as one.
- **Next check:** after the owner restores one existing GSC provider path, read the current Product snippets / Merchant listings reports (exact affected URLs and validation state) and compare deployed JSON-LD against `main`; never invent fake stock, ratings, or fixed prices to silence warnings. See [Product #145 recheck](https://github.com/FedorMilovanov/Milovi_Cake/issues/145#issuecomment-7575112492).

## Analytics-origin post-deploy verification

- Product issue: `Milovi_Cake#223` (`open`); [PR #226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226) merged at `2776f50efacc4658cf21fc144bf7c20c1c6cc60b`, candidate 4/4 PASS. [Deploy 48507145750](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48507145750) completed SUCCESS (3/3 jobs); exact live release `2776f50e` proven at 09:32:03Z. Measurement receipt remains outstanding. This is post-merge measurement work, not a second implementation lane.
- Before any fresh #227 browser QA, integrate #226's canonical-origin runtime guard and localhost test-harness provider interception. Cancelled pre-integration runs are not certification; do not retry an unsafe old head.
- Exact live `release.json` SHA and production smoke are verified. Use 12:33 Moscow as the first full post-witness event minute; inspect settled GA4 `hostName` data for positive natural canonical receipt and new `localhost`, `127.0.0.1` or preview-host traffic. The early query had no post-boundary rows; this is inconclusive, not a pass.
- W31 direct API observation (10:05:26Z) retrieved all 44 report rows; no post-boundary rows yet, including no positive canonical receipt. Late pre-boundary events are not post-fix contamination. W56 local acceptance evaluator proposes full Moscow-local days Dec 11–13, interim eligibility Dec 15, complete-window eligibility Dec 17. Require unfiltered date/hostname/eventName, exact row completeness, no sampling/thresholding/other-row loss, canonical page_view every day and no positive noncanonical/unattributed events. Empty or incomplete observations cannot PASS. Verify intervening deployments and guard continuity; the existing daily collector remains unchanged. [W56 evidence](https://github.com/FedorMilovanov/Milovi_Cake/issues/223#issuecomment-7582423157).
- Historical test-host sessions must not be deleted or mistaken for new post-fix traffic. Do not close #223 on merge, mocked tests or release identity alone; require the natural post-deploy host-segmented observation.

## Post-deploy recrawl/indexing follow-up

- Historical verified [Deploy](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48490388342) on `main@80e847de1f4d393f0ee5dae42512e369f14c5144` (PR #228) succeeded. The exact live `release.json` independently matched that SHA; the exact Pages artifact audit and live-release smoke passed; production smoke reported **48 required/informational checks OK, 0 warnings**, privacy HTTP 200 and a true 404. This #228 snapshot is superseded by the verified #226 production release `2776f50e` (deploy 48507145750, 48 checks OK, 0 warnings, privacy 200, true 404).
- Earlier [IndexNow](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48005370872) delivery of 29 URLs received HTTP 200/200/202; this is a delivery receipt for the earlier release, not proof of indexing or current-release recrawl.
- **Next check:** once GSC provider access is restored, verify URL Inspection / sitemap download state after recrawl without rewriting healthy indexable pages prematurely.
