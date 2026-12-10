# Optional Work Queue — Milovi Cake

This file is not a second bug matrix. Closed work is removed; only settled-data or provider-dependent follow-ups remain.

## GSC Product snippets / Merchant listings reconciliation

- Product issue: `Milovi_Cake#145` (`open`, created `2026-11-06`).
- Triggered by 2026-10-28 Google Search Console enhancement notifications (`Product` objects missing `offers`/`review`/`aggregateRating` for rich-result eligibility, and missing `availability` in `offers`).
- `tests/test_schema_contract.py` intentionally guards honest markup (per-kg custom cakes omit a fixed total `Offer`, single-item bento/meringue-roll offers omit unverified `InStock`, and external/non-visible reviews are never aggregated).
- **2026-12-10 provider recheck:** GSC Wizard `get_account_info` returns `payment_required / subscription_required`; Supermetrics Google Search Console (`GW`) reports `NOT_AUTHENTICATED`. No current Product/Merchant report, affected URL list, counts or validation state was read. The local SitesAnalytics collector is a separate OAuth path; its last documented successful collection is 9 Dec, not a fresh 10 Dec readback. The previously used Desktop Commander link reports its device offline, so no current private collector report was inspected.
- **Next check:** after the owner restores one existing GSC provider path, read the current Product snippets / Merchant listings reports (exact affected URLs and validation state) and compare deployed JSON-LD against `main`; never invent fake stock, ratings, or fixed prices to silence warnings. See [Product #145 recheck](https://github.com/FedorMilovanov/Milovi_Cake/issues/145#issuecomment-7575112492).

## Analytics-origin post-deploy verification

- Product issue: `Milovi_Cake#223` (`open`); implementation remains in the single active [PR #226](https://github.com/FedorMilovanov/Milovi_Cake/pull/226). This queue entry is only the future measurement step, not a second implementation lane.
- After #226 is merged and deployed, verify the exact live `release.json` SHA and production smoke first. Then wait for a settled GA4 window and inspect the `hostName` dimension for new `localhost`, `127.0.0.1` or preview-host traffic.
- Historical test-host sessions must not be deleted or mistaken for new post-fix traffic. Do not close #223 on merge, mocked tests or release identity alone; require the natural post-deploy host-segmented observation.

## Post-deploy recrawl/indexing follow-up

- Latest verified [Deploy](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48396934575) on `main@1ad83fbc51c8553628f254e48fcbaa77247c222c` succeeded; live `release.json` independently matched the exact SHA. Production smoke passed **48/48** required/informational checks with **0 warnings**; production release smoke confirmed privacy HTTP 200 and a true 404.
- Earlier [IndexNow](https://github.com/FedorMilovanov/Milovi_Cake/actions/runs/48005370872) delivery of 29 URLs received HTTP 200/200/202; this is a delivery receipt for the earlier release, not proof of indexing or current-release recrawl.
- **Next check:** once GSC provider access is restored, verify URL Inspection / sitemap download state after recrawl without rewriting healthy indexable pages prematurely.
