# Production API inventory checkpoint — 2026-12-26

## Scope and evidence rules
Read-only review of the production SitesAnalytics source on DESKTOP-O3FDOA4, its latest successful scheduled run, the merged Google/Yandex API surface catalog, and current connected-account metadata from Windsor.ai and Supermetrics. No provider credentials, token values, account settings, campaigns, products, or permissions were changed. No connector was authorized.

Evidence labels: **direct client confirmed** means local source calls an official API; **live read passed** means a recent production run completed that API stage; **connector connected** is intermediary account metadata only; **not connected** does not prove that no provider account exists.

## Production direct API map

| Provider surface | Production source / operation | Evidence and status |
|---|---|---|
| Google Search Console API | `%LOCALAPPDATA%\SitesAnalytics\collect_google_report.py`; Search Analytics query for Cake, School, Poet, GB and GB legacy property | Direct client confirmed; live read passed |
| Google Analytics Data API (GA4) | Same reader; `runReport` for Cake property 537251354 and Poet property 547331637 | Direct client confirmed; live read passed for two properties only |
| Google Analytics Admin API | Same reader; `dataStreams` for Cake and Poet | Direct client confirmed; live read passed for two properties only |
| YouTube Data API | Same reader; `channels.list(mine=true)` | Direct client confirmed; live read passed |
| YouTube Analytics API | Same reader; channel metrics and `creatorContentType` reports | Direct client confirmed; live read passed |
| Yandex Webmaster API v4 | `collect_yandex_report.py`; `GET /v4/user`, `/hosts`, and per-host search-query history for Cake, School, Poet and GB | Direct client confirmed; live read passed |
| Yandex Metrica Reporting API | Same reader; `GET /stat/v1/data`, visits/users/pageviews for six configured aliases | Direct client confirmed; live read passed |

Latest verified production receipt:
- Daily run 2026-12-25 21:01:28Z: status `ok`, exit 0; Google Sites, YouTube and Yandex stages all `COLLECTOR_STAGE_OK` on attempt 1; `REPORT PASS []`.
- Combined Report: schema 2, end date 2026-12-22, fresh; Anomaly Report exists.
- GEO: `HEALTH_PASS`, `CACHE_PASS`, `due=false`, `missing_current=[]`. This was a cache-health result, not a new GEO provider API request.
- Google token expiry advanced from `2026-12-09T14:49:30.211185Z` to `2026-12-25T22:01:28.653938Z`; exactly one new token backup was created, its SHA-256 matched the pre-refresh token backup, and the current token hash changed. No token values were exposed.

## Google Ads and Merchant Center

- No repository-owned Google Ads API client was confirmed in the inspected source inventory; the production SitesAnalytics collector contains GSC, GA4, GA4 Admin and YouTube endpoints, not Google Ads endpoints.
- No repository-owned Merchant API or legacy Content API client was confirmed.
- This does not establish that the owner has no Google Ads or Merchant Center accounts in Google products. Provider-side account existence and Google Cloud project access level were not inspected.
- Windsor.ai metadata: `google_ads` has no connected accounts; `google_merchant` has no connected accounts.
- Supermetrics metadata: Google Ads (`AW`) is `NOT_AUTHENTICATED`; Google Merchant Center (`GMC`) is `NOT_AUTHENTICATED`.
- No connector login, account connection, API app creation, credential rotation, scope change, campaign read/write or Merchant product change was attempted.

## Connected intermediary inventory

Windsor.ai:
- Google Analytics 4: two connected properties — Milovi Cake (537251354) and The Legendary Poet (547331637).
- Search Console: five connected properties — Cake, Poet, Gospod Bog and two legacy GB article URL properties.
- YouTube: one connected account. Its connector note restricts comments, uploads, and video/playlist changes. This restriction is separate from the local YouTube API reader and VCM OAuth.
- Google Ads: no connected account.
- Google Merchant: no connected account.
- Yandex Metrica: no connected account.

Supermetrics:
- Google Analytics (GAWA): `AUTHENTICATED`.
- Google PageSpeed Insights (PSI): `AUTHENTICATED`.
- Google Ads (AW): `NOT_AUTHENTICATED`.
- Google Merchant Center (GMC): `NOT_AUTHENTICATED`.
- Google Search Console (GW): `NOT_AUTHENTICATED`.
- Yandex.Direct (YAD): `NOT_AUTHENTICATED`.
- Yandex.Metrica (YAM): `NOT_AUTHENTICATED`.

Connector statuses describe only each intermediary's own connection. They do not negate the direct local API clients and successful production reads.

## Yandex credential boundary

The local Yandex reader loads `Yandex_APP_METRIC` from the existing MP3TelegramBot `.env` and uses it for both Webmaster and Metrica. The credential value and effective OAuth scopes were not read. Successful production collector stages prove the current credential was accepted for the requests made in this run; they do not reveal the full granted-scope set or registered app owner. Do not duplicate, relocate, rotate, or replace this credential. Do not reuse the separate VOT LiveDub token.

## Next bounded work

1. Preserve existing direct Google and Yandex readers; do not build duplicate clients.
2. If Google Ads or Merchant reporting is required, first establish whether the owner has an active account and which Google Cloud project owns it. Then inspect project-level access and existing OAuth app metadata without exposing secrets. Google Ads API access levels are project-bound; do not assume an old developer-token record remains applicable.
3. For Merchant Center, confirm an active account and current Merchant API developer registration before considering a connector or code path. Do not start a new legacy Content API integration.
4. Keep Yandex token/app scope inspection read-only. Only consider consent changes if the exact missing scope is proven and explicitly approved.
5. Keep connector integrations separate from repository-owned direct clients; do not connect accounts merely to make connector status green.

## Related records
- Merged AuditRepo PR #807: Google/Yandex API surface catalog and OAuth lifecycle research.
- Latest production acceptance comment on PR #807 records Daily/GEO status and Google token refresh receipt, 2026-12-26 00:28 MSK.

## Current Google Ads and Merchant API onboarding rules (checked 2026-12-26)

Official documentation checked after the initial inventory:

- Google Ads developer tokens were sunset on **2026-09-09**. API access levels are now managed by the Google Cloud project that owns the OAuth client (or service account), not by the former developer-token record. New projects start with Test access; Explorer access enables production-account requests up to 2,880 operations/day. A Google Ads manager account is no longer required merely to start API development. The Google Ads API Overview in Google Cloud Console is the current place to enable the API and apply for access. Do not start a new integration by requesting a legacy developer token through the old API Center.
  - Official: https://developers.google.com/google-ads/api/docs/api-policy/access-levels
  - Official sunset FAQ: https://developers.google.com/google-ads/api/docs/api-policy/developer-token
  - Official onboarding announcement (2026-09-10): https://developers.google.com/ads/blog/posts/2026/09/new-onboarding-experience-for-google-ads-api
- Merchant API requires an existing production Merchant Center account and a dedicated Google Cloud project. The project must be registered with the Merchant Center account using `registerGcp`; registration is one-time per Google Cloud project. Registration requires an eligible Merchant Center account and a verified homepage for ordinary merchant accounts. The registering user must authenticate as the account being registered (a separate parent/manager identity cannot register a subaccount). The API developer role created by registration does not by itself grant every product/account permission.
  - Official registration: https://developers.google.com/merchant/api/guides/quickstart/registration
  - Official authorization overview: https://developers.google.com/merchant/api/guides/authorization/overview

Operational consequence: first establish whether the owner has a real Ads customer account and/or Merchant Center production account, and identify the correct Google login and Cloud project. Only then assess whether an existing OAuth client can be safely reused or whether a dedicated project is needed. No onboarding, project creation, consent, registration, or account linking was performed during this review.
