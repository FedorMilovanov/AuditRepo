# Google + Yandex API surface catalog — 2026-12-24

This is a research routing catalog for the global API MAX inventory. It records applicability and current evidence, not a declaration that credentials are configured.

## Google

| API / surface | What it is useful for | Auth / access gate | Repository evidence at this checkpoint | Next verification |
|---|---|---|---|---|
| Search Console API | Search performance, sitemap submission, URL inspection | OAuth 2.0; property-level permission and API quota | Direct local reader confirmed in %LOCALAPPDATA%/SitesAnalytics/collect_google_report.py via authorize_and_probe.py; calls official webmasters/v3/sites/{site}/searchAnalytics/query for Cake, School, Poet, GB and the GB legacy property. Historical read success recorded. GSC Wizard currently refuses calls due to subscription_required; Supermetrics GSC was previously NOT_AUTHENTICATED. | Revalidate the existing local OAuth route and property permissions; do not build a replacement. |
| Analytics Data API (GA4) | Reports, events, channel and conversion analytics | OAuth 2.0 or service account with property access; Data API token/concurrency quotas | Direct local reader confirmed in %LOCALAPPDATA%/SitesAnalytics/collect_google_report.py via authorize_and_probe.py; runReport called for Cake and Poet only. School/GB GA4 access is not established. Browser gtag loaders in sites are not this API. | Reuse existing reader; later inspect OAuth scopes/refresh health and validate property access. Do not build another client. |
| Analytics Admin API | GA4 accounts/properties/streams/configuration | OAuth 2.0; separate Admin API quotas; some methods Alpha | Local Sites Analytics reader calls Analytics Admin API dataStreams for the two known GA4 property IDs; historical accountSummaries inventory is recorded in AuditRepo. Do not infer access to other accounts. | Reuse the existing Admin API reader for inventory/stream checks; do not add a separate client. |
| YouTube Data API | Channel/video/playlist inventory and authorized metadata operations | API key for public data; OAuth for private channel data and writes | Direct client confirmed at video-channel-manager/src/video_channel_manager/platforms/youtube/client.py; InstalledOAuthFlow in oauth.py uses PKCE, state and offline refresh with youtube.readonly by default; ProjectQuotaGuard is wired to the client. VCM separately supports a guarded writer with youtube.force-ssl. One canonical client only. | Verify current main implementation and local token/refresh health after workstation reconnect. |
| YouTube Analytics API / Reporting API | Private channel metrics and bulk reports; revenue requires additional monetary scope and permissions | OAuth 2.0; yt-analytics.readonly; monetary scope for revenue | Direct local reader confirmed in %LOCALAPPDATA%/SitesAnalytics/collect_google_report.py via authorize_and_probe.py; calls youtubeanalytics.googleapis.com/v2/reports for channel metrics and creatorContentType. VCM separately owns YouTube Data API metadata operations. | Reuse existing reader; later inspect OAuth scopes and current bounded report receipt. |
| Google Ads API | Campaign, keyword, conversion and account reporting/management | OAuth 2.0; access level now assigned to Google Cloud project | No repository-owned direct client confirmed; Supermetrics/GSC Wizard connectors are separate. | Check for existing account/Cloud project only if ads analytics or management is required. |
| Google Business Profile APIs | Manage business locations, reviews, posts and profile data | OAuth 2.0 scope business.manage; API access application approval; verified active profile and website prerequisites | No direct client found. Business listings, map links and structured data are not API use. | Assess Milovi Cake business profile needs; apply only if approved access and an actual automation requirement justify it. |
| Merchant API | Merchant Center accounts, products, inventory, diagnostics and reports | OAuth 2.0 or service account; developer registration; per-method quota groups | No direct client found. Schema.org Product markup is not Merchant API. | Assess only if a Merchant Center account is actively used. Prefer current Merchant API over legacy Content API for new work. |
| Indexing API | Notify Google of eligible page changes | OAuth 2.0; restricted supported page types (not general-purpose website sitemap submission) | No direct client found. Existing IndexNow is not Google Indexing API. | Verify supported page types and eligibility before considering; ordinary cake/content pages are not presumed eligible. |
| Drive API | Files, permissions, exports and change tracking | OAuth 2.0 or service-account access where supported; Drive API quota units | Research's SOURCE_LIBRARY/tools/audit_google_drive_chatgpt_upload_links.py checks public OpenAI/Google documentation URLs only. scripts/audit_drive_ledger.py is offline and consumes a saved Drive connector snapshot; mirror scripts record connector upload_file operations. No repository-owned direct Drive REST/OAuth client was confirmed. Connected Google Drive app is a separate connector integration. | Inspect Research helper and whether it uses Drive API, connector export, or link parsing. |
| Sheets API | Spreadsheet read/write and batch operations | OAuth 2.0; per-minute project/user quotas | No repository-owned direct Sheets API client confirmed; connected Google Sheets app is separate. | Do not build a second client where connector workflows suffice. |
| Docs API | Document read/write and batch updates | OAuth 2.0; per-minute project/user quotas | No repository-owned direct Docs API client confirmed; connected Google Docs app is separate. | Reuse connected Drive/Docs workflows unless code automation is required. |
| Slides API | Presentation read/write | OAuth 2.0; per-minute project/user quotas | No repository-owned direct Slides API client confirmed; connected Google Slides app is separate. | Reuse connected Drive/Slides workflows unless code automation is required. |
| Maps Platform | Maps, Places, Geocoding, Routes and related services | API key, enabled API, key restrictions and active billing; per-SKU pricing/free caps | No direct client confirmed. GB's main atlas engine renders SVG geometry and loads route/base-geography resources via configurable same-origin URLs; this is a project-owned map engine, not Google Maps Platform. Other sites have map links/schema, not a Google Maps client. | Only assess if a product feature requires provider-backed geocoding/places/routes; do not replace the existing GB SVG engine with a provider API. Estimate SKU costs first. |
| OAuth / Google Identity | Shared authorization foundation | OAuth client, narrow scopes, consent/verification and refresh-token policy | VCM owns a documented installed-app PKCE flow; other integrations need their own owner/source confirmation. | Inventory OAuth client IDs by project metadata only; never export secrets. |
| Gemini API / Google GenAI SDK | Generative AI requests, multimodal file analysis and generation | API key or supported Google auth depending on product/model; project quotas, data handling and file lifecycle | Direct SDK client confirmed in `sermon_MP3_bot/bot.py`: `google-genai`, env var `GEMINI_API_KEY`, model `gemini-3.1-flash`, Files upload/get/delete and `models.generate_content`. Uploaded-file cleanup currently appears only on the success path; async function uses synchronous polling sleep. Baptist has a separate browser-side Gemini candidate. `baptist2` has a legacy SDK dependency but no runtime source. `mp3telegrambot` also declares `google-genai`, but its Gemini integration is explicitly excluded by owner instruction and is not being inspected or changed. | Preserve separation by project; inspect data retention, file cleanup, API key server-side handling, SDK version/model availability and async blocking. Do not touch MP3Bot Gemini. |

### Material current Google changes

- Google Ads API developer tokens were sunset on 2026-09-09. Access levels are now attached to the Google Cloud project used by the OAuth client/service account. New projects start with Test access; Explorer, Basic and Standard have different production/operation limits. Never assume a historical developer-token record describes current project access.
- Merchant API is the current modular Merchant Center API; it requires authenticated OAuth/service-account identity and developer registration. Do not start a new Content API integration without checking the current migration/deprecation status.
- YouTube Data API quota is project-shared. Default limits include 10,000 units/day for most methods, with separate search.list and videos.insert buckets; VCM's approved 110,000-unit grant is project-specific and must be checked in the Cloud Console.
- YouTube Analytics/Reporting APIs are OAuth-only. Revenue reporting needs the monetary scope and corresponding content-owner/channel permissions.
- Google Business Profile API access is gated by a separate application process; a zero QPM quota means access has not been granted.
- Google Maps Platform is pay-as-you-go by SKU, with per-SKU monthly free usage caps; an active billing account is required for production API usage.

## Yandex

| API / surface | What it is useful for | Auth / access gate | Repository evidence at this checkpoint | Next verification |
|---|---|---|---|---|
| Yandex Webmaster API | Site lists, verification, indexing statistics, diagnostics and supported site operations | Registered OAuth application/client ID and OAuth 2.0 user token; user ID in resource paths; Webmaster OAuth guide lists webmaster:hostinfo and webmaster:verify for its sample application and requires a partner agreement/client ID. Webmaster guide's sample flow says six months; general OAuth lifetime depends on selected rights. Local reader's effective token scopes remain unverified. | Direct local REST reader confirmed in %LOCALAPPDATA%/SitesAnalytics/collect_yandex_report.py: GET /v4/user, /hosts, and per-host search-queries/all/history for Cake, School, Poet and GB. Historical direct API success recorded. Token comes from Yandex_APP_METRIC in MP3Bot .env; no value read. | Owner to confirm shared token/app scopes. Official Webmaster OAuth quickstart lists `webmaster:hostinfo` and `webmaster:verify`, while this reader only performs GET operations; confirm the minimum provider-required scope set and avoid unnecessary verification/write permissions if not required. Metrica reader needs `metrika:read` only. Then revalidate live auth. |
| Yandex Metrica API | Reports, counter settings, goals, permissions and raw Logs API data | OAuth token in Authorization header; read-only scope metrika:read; separate Management/Reports/Logs quotas. | Direct local Reports API reader confirmed in %LOCALAPPDATA%/SitesAnalytics/collect_yandex_report.py: stat/v1/data, visits/users/pageviews, accuracy=full, six aliases. Same Yandex_APP_METRIC token setting as Webmaster; historical HTTP 200 unsampled result for Maps counter only. | Owner to confirm shared token/app scopes; later revalidate counters selectively, do not infer all counters accessible. |
| Yandex Direct API | Advertising campaigns and reports | Yandex OAuth token; API app registration; advertiser/agency points and concurrent-request limits | No direct client confirmed. | Only investigate if a real Direct account/campaign reporting need exists. |
| Yandex Business | Business profile/listing information and management | Determine supported current API/product access and account role before implementation | Milovi Cake and other sites contain business listing links/IDs; not evidence of API access. | Prefer current owner-authorized workflow; verify API availability and terms before any integration. |
| Yandex Maps API | Maps, geocoding, routing and place functionality | Product-specific API key and usage terms/limits | No direct client confirmed. GB atlas uses project-owned SVG maps and same-origin route/base-geo resources; Milovi Cake uses a Yandex Maps business listing URL. Neither is Yandex Maps API usage. | Evaluate only against concrete provider-backed feature requirements and cost/terms. |
| Yandex Cloud API | Cloud resource/service management | IAM/OAuth or service-account credentials; cloud roles and service-specific quotas | No direct client confirmed. | Check local CLI/config only after workstation reconnect and if an actual Cloud dependency exists. |
| Yandex Disk API | File storage and synchronization | OAuth token with Disk scopes; per-method/rate constraints | No direct client confirmed. | Check whether any project uses Disk as a source/backup; otherwise not a priority. |
| IndexNow (Yandex endpoint) | URL change notifications | Site key published at keyLocation; host ownership proof | Existing submitters in Milovi Cake, TLP, School and GB. This is a separate protocol, not Webmaster API. | Verify endpoint receipts and workflow release guards; no need to replace working implementations. |
| Yandex LiveDub via vot-cli-live | Third-party live voice translation | CLI's own service/auth mechanism | mp3telegrambot invokes third-party `vot-cli-live`; not proven to be a public Yandex API client. | Audit CLI provenance, version, authentication and service terms; keep distinct from public Yandex APIs. |

## Browser analytics and project-owned map distinction

- Milovi Cake has one centralized browser analytics loader, `js/consent-analytics.js`, for GA4 Measurement ID `G-94ZZ5B8YNY` and Yandex Metrica counter `106945185`. Its source contract forbids provider scripts/IDs and direct gtag/ym calls in other runtime files. This is a consent-gated browser tag integration, not OAuth reporting API access.
- Milovi School configures optional `PUBLIC_GA_ID` and `PUBLIC_YANDEX_METRIKA_ID` through `src/components/AnalyticsConsent.astro` and the public consent loader. This is likewise browser measurement, not GA4 Data API or Metrica Reports API.
- The Legendary Poet's `src/utils/analytics.ts` owns optional Google/Yandex browser tags and only initializes them after explicit consent. Again, not a reporting API client.
- GB's `karty/_engine/map-engine.js` builds the atlas using SVG and local route/geography resources. The generic engine accepts resource URLs, but the inspected IShod wrapper sets `baseGeoUrl: 'base.svg'`; no Google Maps or Yandex Maps SDK/API origin is present in the examined runtime. Treat map-engine resources separately from provider map services.

## Official documentation used

- YouTube Data API overview and quota: https://developers.google.com/youtube/data/getting-started and https://developers.google.com/youtube/data/determine_quota_cost
- YouTube Data API authorization: https://developers.google.com/youtube/data/guides/authentication
- YouTube Analytics/Reporting authorization and scopes: https://developers.google.com/youtube/reporting/guides/authorization
- Google Analytics Data API quotas: https://developers.google.com/analytics/devguides/reporting/data/v1/quotas
- Google Analytics Admin API: https://developers.google.com/analytics/devguides/config/admin/v1
- Google Ads access levels / developer-token sunset: https://developers.google.com/google-ads/api/docs/api-policy/developer-token and https://developers.google.com/google-ads/api/docs/api-policy/access-levels
- Merchant API overview and quotas: https://developers.google.com/merchant/api/overview and https://developers.google.com/merchant/api/guides/quotas-limits/quotas
- Google Business Profile OAuth and prerequisites: https://developers.google.com/my-business/content/implement-oauth and https://developers.google.com/my-business/content/prereqs
- Drive, Sheets, Docs and Slides quotas: https://developers.google.com/workspace/drive/api/guides/quotas ; https://developers.google.com/workspace/sheets/api/limits ; https://developers.google.com/docs/api/limits ; https://developers.google.com/slides/api/limits
- Maps pricing: https://developers.google.com/maps/billing-and-pricing/pricing
- Yandex Webmaster API overview and OAuth: https://yandex.com/dev/webmaster/doc/en/ and https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth
- Yandex Metrica API OAuth and quotas: https://yandex.com/dev/metrika/en/intro/authorization and https://yandex.com/dev/metrika/en/intro/quotas
- Yandex Direct OAuth and points: https://yandex.ru/dev/direct/doc/en/concepts/auth-token and https://yandex.ru/dev/direct/doc/en/concepts/units

## Evidence labels

- **Source found:** a file, workflow or documented integration candidate exists.
- **Direct client confirmed:** source code demonstrably calls the provider's official API.
- **Auth configured:** local credential metadata exists and maps to the correct account/project/scopes.
- **Live read passed:** a bounded provider GET returned expected data with the exact identity.
- **Production used:** current workflows/production evidence show it is actually used.
- **Unknown / blocked:** required source, account access, token or current provider response is unavailable.

Do not collapse these states. A verification HTML file, browser analytics tag, IndexNow key, third-party CLI, MCP connector or manually exported CSV is not a direct API client.


## Connected intermediary / MCP connector inventory — 2026-12-24

This section records connector account metadata only. Connectors are intermediary integrations, not repository-owned API clients; no source rows or private metrics were requested.

### Windsor.ai

- Connected GA4: 2 properties/accounts — Milovi Cake and The Legendary Poet.
- Connected Search Console: 5 properties — Cake, Poet, Gospod Bog, and two legacy GB article URL properties.
- Connected YouTube: 1 account. Connector metadata explicitly says this login is read-only and cannot read/change comments, upload videos, or change videos/playlists. This is distinct from VCM's direct OAuth client.
- Available but zero connected accounts: Google Ads, Google Merchant, Google Business Profile, Yandex Metrica. No Yandex Webmaster or Yandex Direct account appeared in the connector catalog returned for this team.

### Supermetrics

- Authenticated sources: Google Analytics (GAWA) and Google PageSpeed Insights (PSI).
- Not authenticated: Google Ads (AW), Google Merchant Center (GMC), Google Business Profile / Google My Business (GMB), Google Search Console (GW), YouTube advertising/public sources (YT2/YTPD), Yandex.Direct (YAD) and Yandex.Metrica (YAM).
- These statuses describe Supermetrics' own connector authorization, not the user's direct Google/Yandex OAuth tokens. In particular, Supermetrics GSC is not authenticated even though Windsor Search Console has five connected properties and the local Sites Analytics collector has its own direct GSC client.

### Access boundary

- Only connector metadata and authentication-status labels were read. No accounts were connected, disconnected, reauthorized or modified; no login/authorization URLs were opened; no campaigns, posts, products, locations or other external data were changed.
- Do not infer a provider API permission from a connected connector. For example, the Windsor YouTube connector's read-only restriction is separate from VCM's direct YouTube OAuth scope and project quota.


### Google GenAI SDK — current documentation cross-check

- Official Google Gen AI Python SDK docs confirm `google-genai`, `from google import genai`, and `genai.Client(api_key=...)` / `GEMINI_API_KEY` as supported Developer API usage. The SDK README describes `client.models.generate_content()` as the legacy interface that remains supported for existing code; Interactions API is now the standard interface for new code. Do not treat this as an immediate breaking migration requirement.
- Official Gemini Files API documentation states uploaded files are stored for 48 hours, with up to 20 GB per project and a 2 GB maximum per file. Thus the sermon bot's missing delete-on-error path can leave temporary files consuming storage/exposure window until automatic expiry, but does not imply indefinite retention.
- The sermon bot hardcodes `gemini-3.1-flash`. This exact model ID does not appear in the current published Google AI Studio model catalog (updated 2026-12-24); the published stable sibling is `gemini-3.1-flash-lite`, and the preview text model is `gemini-3-flash-preview`. Treat the configured ID as unverified/likely stale; do not silently substitute another model. A bounded authenticated model/API probe or owner confirmation is needed to establish whether this endpoint is available to the bot's project.
- Official references: https://googleapis.github.io/python-genai/ ; https://ai.google.dev/gemini-api/docs/models ; https://ai.google.dev/gemini-api/docs/files .


## Live collector checkpoint — 2026-12-24

- The existing Sites Analytics daily run on 2026-12-24 completed with `status=ok`, `exit_code=0`, no error; its combined schema-2 report for 2026-12-20 was fresh and accepted. The standard read-only `daily_run.py --check` returned `scheduled_ok=true`.
- Read-only report-consumer checks returned PASS/current data present for Cake, School, Poet, GB and YouTube.
- The collector's acceptance contract validates the required Google and Yandex source sections before publishing the new combined report; an accepted run therefore confirms the configured GSC, GA4, YouTube and Yandex Webmaster/Metrica collection path completed for that report window. This does not certify unrelated accounts/properties or provider write permissions.
- The separate GEO AI refresh is not included in this PASS: its scheduled attempt raced the daily run and recorded `DAILY_NOT_HEALTHY`; recovery attempt status remains under investigation.


### Additional read-only GEO refresh

- Google Search Console: the existing GEO AI refresh calls `webmasters/v3/sites/{site}/searchAnalytics/query` with `scope=generativeAi`, final data, for Cake, School, Poet and GB. It validates 20 response combinations (previous totals; current total/page/country/device) and reconciliation.
- GA4 Data API: the existing GEO AI referral reader calls `analyticsdata.googleapis.com/v1beta/properties/{property}:runReport` for Cake and Poet, current/previous windows, with sessionSource/sessionMedium/landingPage detail reconciled to totals and sampling/thresholding/data-loss rejected.
- 2026-12-24 manual recovery after the scheduled race completed `REFRESH_PASS`; requested exactly `gsc` and `ga4`; the follow-up check returned `HEALTH_PASS`. This is a fresh direct live read confirmation for these two API paths. No provider writes were made.


### Yandex least-privilege note

- Official Metrica docs distinguish `metrika:read` (statistics/counter metadata) from `metrika:write` (counter changes and data uploads). The local Reports API reader needs read access only; no write/import scopes should be granted for this job.
- The Yandex Webmaster OAuth quickstart currently lists `webmaster:hostinfo` and `webmaster:verify` for its sample application. The local collector uses only GET endpoints (`/user`, `/hosts`, search-query history) and does not verify/add hosts. Confirm the provider's actual minimum permission requirements for these read methods before assuming `webmaster:verify` is necessary; do not broaden scopes without evidence.
- Sources: https://yandex.com/dev/metrika/en/intro/authorization ; https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth .


### Supermetrics GA4 account reconciliation

- Supermetrics GAWA account discovery returned exactly two properties: Milovi Cake and The Legendary Poet. These names match the two connected GA4 properties returned by Windsor.ai. No additional GA4 property was surfaced by these two connector accounts.
- Account identifiers and login emails were not written to the public registry. This corroborates connector-level property coverage only; it does not replace the direct Sites Analytics OAuth reader or certify every metric/query permission.


## Provider access, quota and practical-use checkpoints — 2026-12-24

### Google Ads API

- Current access is assigned to the Google Cloud project; Google Ads developer tokens were sunset 2026-09-09. New projects start with Test access (test accounts only, 15,000 operations/day), may apply for Explorer (production access, 2,880 production operations/day; 15,000 test), Basic (15,000/day test and production), and Standard (unlimited daily operations, still subject to hourly/service system limits).
- Standard access also requires a permissible-use classification (e.g. reporting-only vs ad management vs keyword research). Do not assume a generic OAuth scope alone grants campaign mutation capability.
- Current org evidence: no repository-owned Ads API client found; Windsor Google Ads connector has no connected accounts; Supermetrics AW is NOT_AUTHENTICATED. No Ads access level or OAuth grant was tested.
- Source: https://developers.google.com/google-ads/api/docs/api-policy/access-levels .

### Google Merchant API

- Quotas are method/quota-group based with daily and rolling per-minute limits, surfaced through `quotas.list`; limits vary by method group and account. A list call counts once regardless of returned rows; each HTTP batch member counts separately. Default product and sub-account updates are limited to twice per day. Daily quotas reset at 12:00 UTC.
- Content API for Shopping is sunset 2026-08-18; use Merchant API for new integrations. No repository-owned Merchant API client found; Windsor connector has zero connected accounts and Supermetrics GMC is NOT_AUTHENTICATED.
- Source: https://developers.google.com/merchant/api/guides/quotas-limits/quotas ; https://developers.google.com/merchant/api/overview .

### Google Business Profile APIs

- Access requires an organization account, a verified and active Business Profile managed for at least 60 days, a website representing that business on the profile, and approval through Google's API access form. In Cloud Console, 0 QPM means not approved; 300 QPM means approved. Business Information API default is 300 QPM, with method-specific daily limits (e.g. create/search 300 QPD; update location 10,000 QPD).
- OAuth scope: `https://www.googleapis.com/auth/business.manage`; this scope can modify location data, posts and reviews, so do not request it unless a concrete write-capable product feature is authorized.
- No repository-owned GBP client found; Windsor Google My Business connector has no connected accounts and Supermetrics GMB is NOT_AUTHENTICATED.
- Sources: https://developers.google.com/my-business/content/prereqs ; https://developers.google.com/my-business/content/limits ; https://developers.google.com/my-business/content/implement-oauth .

### Yandex Direct API

- Requires Yandex OAuth app registration, the `direct:api` access grant, a separately submitted and approved Direct API access request, user consent, and a per-user OAuth token. `passport:business` is additionally needed for organization usernames. Tokens authorize management of real advertising data, so treat them as high-impact credentials.
- Maximum five simultaneous requests per advertiser. Daily API units are dynamic per advertiser/agency and campaign activity; each response exposes `Units` (spent/remaining/daily limit). Do not assume a fixed universal daily request quota.
- No direct repository client confirmed; Supermetrics YAD is NOT_AUTHENTICATED and no Windsor Yandex Direct connection surfaced. Do not connect or write without owner approval and explicit use case.
- Sources: https://yandex.com/dev/direct/doc/en/concepts/access ; https://yandex.com/dev/direct/doc/en/concepts/auth-token ; https://yandex.com/dev/direct/doc/en/concepts/units .

### Yandex Webmaster API

- OAuth guide lists `webmaster:hostinfo` and `webmaster:verify` for the sample application. The local collector only uses GET endpoints; confirm whether both scopes are provider-required for the specific read methods before assuming verification access is needed.
- The API returns `429` for both daily quota exhaustion and too-many-requests conditions. A per-site reindex quota is available via `/recrawl/quota`; no single universal per-user request quota was found in the reviewed docs. The current user's site-list cap is documented as 1,703 hosts.
- The existing local collector's 2026-12-24 accepted run and GEO refresh provide live read evidence; no reindex/write endpoint was called.
- Sources: https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth ; https://yandex.com/dev/webmaster/doc/en/reference/errors ; https://yandex.com/dev/webmaster/doc/en/reference/host-recrawl-quota-get .

### Yandex Metrica API

- Read-only scope: `metrika:read`; write scope `metrika:write` enables counter changes and data uploads and is not needed by the current reader.
- Quotas documented: 30 requests/sec per source IP, 3 parallel requests per user, 5,000 requests/user/day, 200 Reports API requests per user per rolling 5 minutes, and separate Logs API limits (10 requests/sec). Daily quota resets at 00:00 GMT. Avoid bursty reports; existing client retry is bounded but does not implement a dedicated user-level rate scheduler.
- Existing local reader's accepted daily run confirms the configured Reports API path; Supermetrics YAM is NOT_AUTHENTICATED and Windsor Yandex Metrica has zero connected accounts.
- Sources: https://yandex.com/dev/metrika/en/intro/authorization ; https://yandex.com/dev/metrika/en/intro/quotas .


## Additional Yandex surfaces: Disk, Cloud, Business and Maps

### Yandex Disk REST API

- Official REST API exists for user-authorized file listing, metadata, upload/download and sharing workflows; OAuth access token is required. WebDAV is a separate interface.
- No repository-owned Disk API client, OAuth scope, scheduled task or connected Yandex Disk connector was found in the 19-repository path/manifest scan. Research's Drive work is Google connector-based, not Yandex Disk.
- Applicability: only if a project explicitly needs user-controlled Yandex storage; not a replacement for existing Drive connector or local canonical archives.
- Source: https://yandex.com/dev/disk/rest/ .

### Yandex Cloud API

- Official services use IAM tokens in `Authorization: Bearer`; service accounts can obtain tokens via IAM API. API keys are scoped to service-account permissions and may have explicit expiry. Default API-key scopes are broad across multiple Cloud products unless explicitly constrained; least-privilege scope and expiry are recommended.
- No repository-owned Yandex Cloud SDK/client, service account, IAM token path or Cloud automation was confirmed in the scan. The existing Sites Analytics Yandex token is Yandex OAuth for Webmaster/Metrica, not Yandex Cloud IAM.
- Sources: https://yandex.cloud/en/docs/compute/api-ref/authentication ; https://yandex.cloud/en/docs/iam/concepts/authorization/api-key ; https://yandex.cloud/en/docs/iam/concepts/users/service-accounts .

### Yandex Business and Yandex Maps

- Yandex Business is the business profile management service. A general standalone public Business REST API was not confirmed in this review. Yandex Direct has a `businesses.get` method for profiles associated with the authenticated Direct user/ad account; that is not a general Business management API.
- Yandex Maps offers separate commercial APIs: JavaScript maps, geocoder, organization search, static maps, tiles, distance matrix/routes and SDKs. Commercial usage is license/prepayment based, and products are quota/billing-separated. Organization Search has per-day request tiers and prohibits storing/modifying returned data under the basic license. Free Maps API use is restricted to publicly accessible projects; storage/reuse of API data is prohibited without the appropriate paid license, and required Yandex attribution/"Open in Maps" UI must remain visible.
- GB's project-owned SVG atlas is not a Maps API client. Cake's Yandex Maps business listing link is not API usage. No Yandex Maps key/SDK/client or Business API client was confirmed.
- Sources: https://yandex.com/dev/direct/doc/en/businesses/get ; https://yandex.com/dev/commercial/doc/en/concepts/geosearch ; https://yandex.com/maps-api/tariffs ; https://yandex.com/dev/commercial/doc/en/ .


## Google Search Console, GA4 and YouTube quota controls

### Search Console API

- Search Analytics QPS/QPM quotas: 1,200 QPM per site and per user; 40,000 QPM and 30,000,000 QPD per Cloud project. Other resources have separate per-user/project limits. Search Analytics also has short-term 10-minute and long-term daily load quotas; page/query grouping and long date ranges are more expensive. A query returns at most 25,000 rows per page and 50,000 rows/day per search type. The current Sites Analytics collector uses bounded windows and limited dimensions; avoid repeated identical expensive queries.
- Source: https://developers.google.com/webmaster-tools/limits ; https://developers.google.com/webmaster-tools/v1/how-tos/all-your-data .

### GA4 Data API

- Standard property Core quotas: 200,000 tokens/property/day, 40,000/property/hour, 14,000/project/property/hour, 10 concurrent requests/property, 10 server errors/project/property/hour, and 120 potentially-thresholded requests/property/hour. Analytics 360 has higher limits. Token cost varies with rows, columns, filters and date range. Daily quotas reset midnight Pacific Time. Requests can set `returnPropertyQuota=true` to return current quota state.
- The current collector rejects sampling/thresholding/data-loss and validates source/detail reconciliation. It does not currently request `returnPropertyQuota` in the reviewed source; adding it is optional telemetry, not a prerequisite for correct reads.
- Source: https://developers.google.com/analytics/devguides/reporting/data/v1/quotas .

### YouTube Data and Analytics APIs

- YouTube Data API default project quota is 10,000 units/day for most endpoints, plus separate 100 calls/day buckets for `search.list` and `videos.insert`. Method costs vary (e.g. `channels.list` 1 unit, captions download 200, video insert 100). All requests including invalid ones cost at least one unit. The VCM project has a separate owner-recorded 110,000 units/day grant through 2027-05-23; do not confuse that with the default quota or remaining balance.
- YouTube Analytics API: each request counts as one unit; report data may be limited for small cohorts/demographic/geographic/traffic-source values. No additional quota grant is assumed for the Sites Analytics token.
- Sources: https://developers.google.com/youtube/data/determine_quota_cost ; https://developers.google.com/youtube/analytics/data_model .


### Search Console API release — generative AI and platform properties (2026-12-09)

- Google added `scope=generativeAi` to Search Analytics API on 2026-12-09. It returns clicks, impressions and CTR for generative AI features; supported search types are `web`, `webMultimodal` and `discover`; historical data begins 2026-05-18. Query-level breakdown and average position are not returned for this scope. The existing Sites Analytics GEO collector already uses `scope=generativeAi` and has a fresh live read receipt from 2026-12-24.
- Search Console API also added platform properties for YouTube, Instagram, TikTok and X. `sites.list` / `sites.get` can return `sc-creator-profile:` properties with a `platformProperty` object containing platform and handle. The current collector's configured inventory is website properties only; platform-property discovery has not yet been run. This is a potential extension for verified owner-controlled social profiles, not an assumption that they are already accessible.
- Official sources: https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms ; https://developers.google.com/webmaster-tools/v1/searchanalytics/query .


### VCM YouTube quota buckets — implementation cross-check

- VCM's quota runbook records the approved 110,000 shared units/day grant for Cloud project 1067074369047 through 2027-05-23, but separately tracks the `search.list` and `videos.insert` daily buckets (approved Console snapshot: 100 each) and `video batch get stats` bucket. The 110,000 shared-unit grant does not replace these method-specific buckets.
- `ProjectQuotaGuard` uses one SQLite journal keyed by Cloud project number across channel aliases; it accounts each attempt and fails closed on confirmed project quota exhaustion. The tests cover the separate method-cost buckets, concurrency, reset at Pacific midnight and no cross-project confusion. This is a local estimate/guard, not Google's live remaining quota.
- Do not interpret the VCM grant as an available allowance for Sites Analytics or any other Google Cloud project.


### OAuth scope boundary confirmed for the local Sites Analytics token

The four persisted scopes are all read-only and cover only Search Console, GA4 Analytics, YouTube Data and YouTube Analytics. This token is not authorized for Google Ads, Merchant Center, Business Profile, Drive, Sheets, Docs, Slides, Maps or Indexing APIs. Do not reuse it for those APIs; each requires its own applicable OAuth grant/consent or service identity. VCM's separate writer uses its own YouTube OAuth token with `youtube.force-ssl`; it is not the Sites Analytics token.


## Google Workspace REST API quotas and connector billing model

### Drive API

- REST quota is resource-unit based: 1,000,000 units/minute/project and 325,000 units/minute/user/project. A 1 TiB/day/project egress cap is documented but not yet enforced. Upload limits: 750 GB/user/day across My Drive/shared drives; maximum single file 5 TB. There is no fixed daily REST request-count cap while per-minute quotas are respected. Method cost varies by operation; read methods are typically 5 quota units. Rate errors may be 403 or 429 and require exponential backoff.
- Since 2026-05-01, Workspace API quotas have changed; Google Workspace Standard Tier is no-charge, while Scaled Tier adds billing thresholds. Standard Tier limits take effect for all projects by 2027-04-01; until then existing higher quotas may continue but cannot be increased after 2026-11-24 without Scaled Tier or an eligible internal-use exception.
- Google Drive MCP server is a separate API surface: Standard Tier daily cap 5,000 requests/project/product; Scaled Tier MCP billing begins from the first successful HTTP 2xx call on 2027-04-01 (no daily no-charge allowance). Do not assume ChatGPT's connected Drive connector has the same project/tier without confirming its backing Cloud project.
- Source: https://developers.google.com/workspace/drive/api/guides/quotas ; https://developers.google.com/workspace/guides/quota-pricing .

### Sheets API

- Standard REST quotas: 300 read requests/minute/project and 60/user/project; 300 write requests/minute/project and 60/user/project. No daily request cap if minute quotas are respected. Recommended payload <=2 MB; requests processing longer than 180 seconds time out. API use is free; on 429 use truncated exponential backoff.
- Sheets MCP server has its own Standard Tier 5,000 requests/day/project/product; this is separate from REST request limits and any ChatGPT connector quota.
- Source: https://developers.google.com/workspace/sheets/api/limits ; https://developers.google.com/workspace/guides/quota-overview .

### Docs API

- Standard REST quotas: 3,000 read requests/minute/project and 300/user/project; 600 write requests/minute/project and 60/user/project. Rate limit responses are generally 429; use truncated exponential backoff.
- Docs MCP server is separately limited to 5,000 requests/day/project/product on Standard Tier.
- Source: https://developers.google.com/workspace/docs/api/limits ; https://developers.google.com/workspace/guides/quota-pricing .

### Slides API

- Standard REST quotas: 3,000 read requests/minute/project and 600/user/project; 300 expensive thumbnail reads/minute/project and 60/user/project; 600 write requests/minute/project and 60/user/project. API REST use is free within quota.
- Slides MCP server is separately limited to 5,000 requests/day/project/product on Standard Tier.
- Source: https://developers.google.com/workspace/slides/api/limits ; https://developers.google.com/workspace/guides/quota-pricing .

### Integration classification

- The user's connected Google Drive/Sheets/Docs/Slides tools are connector integrations; no repository-owned direct REST/OAuth client for these APIs was confirmed in Research or the 19-repository path/manifest scan. Research's Drive audit/ledger workflows use connector operations and offline snapshots.
- The Workspace REST quotas above are official provider defaults, not measured account usage. MCP daily caps/billing apply only if the underlying project uses Google's Workspace MCP servers; do not assume the connected ChatGPT app's backing project/tier.


## Yandex API quota and authorization details — official documentation review (2026-12-24)

### Yandex.Metrica
- OAuth token is sent in the `Authorization: OAuth <token>` header. The API includes separate Management, Reporting, Logs and Data Import surfaces; a read-only analytics client should use only reporting/read access and must not inherit write permissions unnecessarily.
- Standard documented API limits: 30 requests/sec per source IP (10/sec for Logs API); 3 concurrent requests per Yandex user login; 5,000 API requests/day per user; Reports API `/stat/v1/data/` capped at 200 requests per 5 minutes per user. HTTP 429 indicates a quota block. Limits are counted separately for method groups, including `client_read`, `client_write` and `report_read`; therefore a reporting quota cannot be inferred from management usage alone.
- Yandex.Metrica Pro advertises expanded per-tag limits, including up to 20,000 daily Reports API requests versus 5,000 standard, 100 GB Logs API export per request versus 10 GB, and higher goals/segments. Do not assume Pro is active on this account.
- Sources: https://yandex.com/dev/metrika/en/intro/quotas ; https://yandex.com/dev/metrika/en/intro/authorization ; https://yandex.ru/support/metrica/en/pro/quotas .

### Yandex.Webmaster
- Current documentation is API v4.1; v3.2 and earlier are no longer supported. Requests use `https://api.webmaster.yandex.net/`, user ID is required for user resources, and authorization is `Authorization: OAuth <token>`.
- OAuth application must be registered for Webmaster API. Documented scopes for site information and verification are `webmaster:hostinfo` and `webmaster:verify`; token lifetime documented as six months. Actual granted scopes for the shared local token remain unverified and must not be inferred from configuration alone.
- Per-host/per-access quota can be inspected read-only via `GET /v4/user/{user-id}/hosts/{host-id}/pro/limits`. This is the preferred source for account-specific limit values rather than hardcoding a generic global quota.
- Sources: https://yandex.ru/dev/webmaster/doc/ru/tasks/how-to-get-oauth ; https://yandex.ru/dev/webmaster/doc/en/reference/domain-limits ; https://yandex.ru/dev/webmaster/doc/en/ .

### Practical implications for existing Sites Analytics reader
- Keep Metrica reporting calls within the 200-per-5-minute per-user ceiling and 5,000/day ceiling unless the account's Pro status and current quota endpoint prove a higher allowance. Limit parallel requests to 3 per Yandex login and treat 429 as a bounded backoff condition.
- Before changing the shared token's location, scopes or owner, verify which registered Yandex OAuth client issued it and which local projects consume it. Never print or store the token itself in diagnostics.


### Yandex.Disk REST API
- Official REST API is OAuth-based and uses `Authorization: OAuth <token>`; supports disk metadata, resource listing, file upload/download, public resources and access management. WebDAV is a separate compatible surface, not the same REST client.
- Published API terms (2026-02-27) state that usage above 40 requests/second may be restricted or discontinued. This is a service-wide terms threshold, not a promise of per-user sustained throughput. Apply lower concurrency, pagination and backoff; use only the minimal Disk scopes required by the specific operation.
- Sources: https://yandex.ru/dev/disk/rest/ ; https://yandex.ru/legal/disk_api/en/ .

### Yandex Maps Platform
- Not a single uniformly free API: JavaScript Maps, Geocoder, Tiles, Static Maps, Organization Search, Geosuggest, Distance Matrix, Routes, MapKit and Locator are separately metered/licensed products. The official pricing page lists a Free JS API tier up to 2.5M requests/year; commercial plans and overages vary by product, region, license and data-storage rights. Never assume that a website's visible Yandex map implies an API key or a paid license owned by this project.
- The current service terms specify up to 30 requests/second for HTTP Tiles and 1,000 Geocoder requests/day on the stated free terms. Geocoder output is restricted to use within Yandex Maps/approved panorama display; do not cache or republish coordinates into third-party map products unless the applicable license permits it.
- Sources: https://yandex.com/maps-api/tariffs ; https://yandex.ru/legal/maps_api/en/ ; https://yandex.com/dev/commercial/doc/en/concepts/faq .

### Yandex Cloud IAM and service APIs
- Cloud resource APIs use IAM authentication; send an IAM token as `Authorization: Bearer <IAM_token>`. Yandex Cloud supports Yandex ID, federated, local and service accounts. Prefer a least-privilege service account for unattended workloads; avoid embedding service-account keys in source, config files or environment variables where workload identity/metadata-based credentials are available.
- IAM quotas are cloud/organization-specific and can be inspected/managed through Quota Manager; published limits include per-cloud service-account and API-key counts. Do not treat these IAM resource quotas as request-rate limits for every Yandex Cloud service.
- Sources: https://yandex.cloud/en/docs/iam/concepts/authorization/index ; https://yandex.cloud/en/docs/iam/concepts/limits ; https://yandex.cloud/en/docs/security/standard/authentication .


## Search Console platform properties + generative AI API update — official Google docs, 2026-12-24

Google announced on 2026-12-09 that platform properties are supported by the existing Sites API and Search Analytics API. The supported platform identifiers are `youtube`, `instagram`, `tiktok`, and `x`. `sites.list` returns each property as a `siteEntry`; platform properties use a `siteUrl` beginning `sc-creator-profile:` and may include `platformProperty.platform` and `platformProperty.handle`. The exact returned `siteUrl` must be passed unchanged as `siteUrl` to `searchanalytics.query`. `sites.list` requires `https://www.googleapis.com/auth/webmasters.readonly` or the broader `webmasters` scope. The existing Sites Analytics Google token metadata already records `webmasters.readonly`; therefore no scope expansion is needed for discovery.

The platform-property Search Analytics API coverage includes Search, Discover and News. Generative AI performance is requested with optional `scope=generativeAi`; supported search types include `web`, `webMultimodal`, and `discover` (confirm exact API enum spelling from the live reference before implementation). The response contains clicks, impressions and CTR, but not average position; query-level breakdowns are not available. Google documents historical data from 2026-05-18 for generative AI data. Platform-property history starts from the date each property was verified. Platform properties cannot be added or deleted through the API; ownership/verification is a manual Search Console flow and availability is still gradually rolling out.

Official sources:
- https://developers.google.com/search/blog/2026/12/search-console-api-ai-platforms
- https://developers.google.com/webmaster-tools/v1/sites/list
- https://developers.google.com/webmaster-tools/v1/sites
- https://developers.google.com/webmaster-tools/v1/searchanalytics/query
- https://support.google.com/webmasters/answer/17148418
- https://developers.google.com/search/docs/monitor-debug/analyze-social-video-content

Operational rule: first call the existing authenticated `sites.list` reader once, enumerate only already-authorized properties, and record redacted property metadata (`siteUrl`, permissionLevel, platform, handle). Do not add/verify/delete properties or alter OAuth scopes. If one or more `sc-creator-profile:` entries exist, make at most one bounded query per relevant property only after confirming current report coverage; do not blindly query every property.


### API enum spelling correction
The Search Analytics API reference explicitly spells the supported multimodal search `type` as `webMultimodal` (not `webMultimedia`). Generative AI `scope=generativeAi` is supported for `type=web`, `type=webMultimodal`, and `type=discover`. `googleNews` and `news` are separate API types and are not listed as supported for `generativeAi`. The API reference also marks legacy `searchType` as deprecated in favor of `type`. This exact enum spelling supersedes any earlier draft wording.
Source: https://developers.google.com/webmaster-tools/v1/searchanalytics/query (checked 2026-12-24).


## Repository-wide negative-search evidence limitation

A supplementary GitHub code search was run for `google.ads`, `google-ads`, `googleads.googleapis.com`, `businessprofile.googleapis.com`, `merchantapi.googleapis.com`, and `content.googleapis.com` across the owner namespace. It returned no matches, but the repository inventory shows most relevant repositories are not indexed for code search (including AuditRepo, gb-is-my-strength, bible-bot and several private repositories). Therefore those empty search results are **not evidence of absence**. Existing statements such as "no direct client confirmed" mean only that no client was found in the specific source paths inspected during this wave; they do not establish that no integration exists elsewhere in the owner's repositories or local workstation. A definitive negative finding requires a bounded tree/file inventory of each relevant repository or an indexed local search, with credentials excluded.


## Yandex VOT LiveDub — existing third-party integration in MP3Bot (not a public official Yandex developer API)

A complete recursive tree inspection of `FedorMilovanov/mp3telegrambot` found an existing Yandex VOT integration, separate from the excluded Gemini work:
- `services/yandex_live_dub.py` launches a Node helper and supports OAuth token aliases `VOT_API_TOKEN` / `YANDEX_OAUTH_TOKEN`.
- `vot_helper/vot_live.mjs` uses `@vot.js/node` `VOTClient({ apiToken })`, invokes `translateVideo`, `translateVideoCache`, `requestVtransFailAudio`, and `requestVtransAudio`; it classifies auth-required status and confirms the cloning cache is finished before accepting Live Voices output.
- `vot_helper/package.json` pins the dependency range to `^2.4.12`; the lockfile resolves 2.4.12. Contract tests explicitly enforce major 2 because 3.x moved methods to `client.provider.*`; CI smoke tests are intended to catch API drift.
- `.env.example` instructs the operator to obtain a token through a third-party VOT login/redirect service using the VOT OAuth client, then place the access token in the local environment. No live token, `.env`, runtime process or account was inspected.
- This is **not** Yandex Webmaster, Metrica, Direct, Disk, Cloud, or a documented public Yandex developer API. It is an unofficial community client for Yandex VOT/LiveDub service protocol. The upstream `FOSWLY/vot.js` README says it is for research purposes only, not intended for commercial use, and not affiliated with Yandex/rightsholders. The MP3Bot repo's `OWNER.md` classifies Yandex LiveDub as third-party technology.

### Owner decision / risk

1. Confirm whether the MP3Bot LiveDub use is personal/non-commercial or falls within the upstream's stated non-commercial restriction. Do not assume either way.
2. Confirm which Yandex OAuth app appears in the Yandex account's granted-apps list, the actual scopes and revocation path. The current `.env.example` flow obtains a token for the VOT OAuth client, not a separately evidenced owner-created OAuth app. Do not call it an owner-controlled OAuth integration.
3. Keep the token secret and local. The helper passes it via child environment/SDK, not a repository literal. Do not print or commit it.
4. Do not upgrade `@vot.js/node` to 3.x as a routine dependency bump: current repository contract deliberately pins 2.x due provider-method migration. Any migration needs a dedicated compatibility port and smoke/contract tests.
5. No MP3Bot source, dependency, token, process or configuration was changed in this audit. Gemini integration remains excluded exactly as instructed.

Sources: upstream project README https://github.com/FOSWLY/vot.js (research-only / non-commercial disclaimer); package release listing https://www.npmjs.com/package/%40vot.js/node (current upstream version 3.1.0); Yandex OAuth token guidance https://www.yandex.ru/dev/id/doc/en/access ; Yandex OAuth app registration https://www.yandex.ru/dev/id/doc/en/register-api .


## Source-code confirmation: Yandex website analytics vs Webmaster API and VCM OAuth — 2026-12-24

A second focused read of production source in the owner repositories establishes these distinctions:

- `FedorMilovanov/Milovi_Cake/js/consent-analytics.js`: loads Google Analytics (`googletagmanager.com/gtag/js`) and Yandex Metrika (`mc.yandex.ru/metrika/tag.js`) only after explicit visitor consent. This is browser measurement-tag integration, not a GA4 Data API or Metrica Reporting API OAuth client. The consent code includes event/LCP collection; no OAuth or server-side reporting API client is shown in this file.
- `FedorMilovanov/TheLegendaryPoet/src/utils/analytics.ts`: same broad category, optional GA4/Metrika browser tags behind explicit consent; environment variables hold measurement IDs, not provider API OAuth credentials.
- `FedorMilovanov/Milovi_School/src/components/AnalyticsConsent.astro`: passes public measurement IDs into the site's consent loader. This is not a reporting API client.
- `FedorMilovanov/gb-is-my-strength/docs/refactor-2026/YANDEX_WEBMASTER_SEO_CONTRACT_2026.md`: operational SEO checklist and references (canonical, sitemap, indexation, Metrika). `scripts/lib/metrika-fixture-core.mjs` strictly matches browser tag/pixel URLs and uses local fixtures to keep tests from reaching a real provider. These are not evidence of a direct Yandex Webmaster REST or Metrica Reporting API client. A focused source search for `api.webmaster.yandex.net`, `YANDEX_WEBMASTER_TOKEN`, and `metrika.yandex.net/stat` returned no indexed matches; repository code-search indexing is incomplete, so absence is not proven.
- `FedorMilovanov/video-channel-manager/src/video_channel_manager/platforms/youtube/oauth.py`: explicit Google OAuth desktop PKCE flow with default `youtube.readonly` scope; supports exchange, refresh, revoke and refresh-token storage in VCM's local secret store. It is the YouTube Data API credential path, not Search Console/GA4. Its `docs/youtube-oauth.md` says app External Testing can issue refresh tokens with limited lifetime for sensitive scopes; production/publishing status should be reviewed for durable personal use. Never reuse this token for other Google APIs unless new scopes are explicitly authorized.
- VCM Instagram/Facebook token lifecycle is a distinct Meta Graph API credential contract, not Google/Yandex.

Confidence: direct source confirmation for the listed browser tags and VCM YouTube OAuth; no claim of global absence for uninspected files or local workstation code.


## Yandex OAuth/API requirements — official documentation cross-check, 2026-12-24

This confirms the precise owner action if direct Webmaster or Metrica reporting is later required:

- Yandex Webmaster API uses an OAuth application registered in Yandex OAuth. Official authorization instructions (RU page) specify the `webmaster:hostinfo` and `webmaster:verify` access permissions for the documented setup, a user authorization flow, and an access token that is valid for six months. API requests use `Authorization: OAuth <token>`. `GET /v4/user` discovers the token owner's user ID; `GET /v4/user/{user-id}/hosts` lists the sites. The API docs also describe partner/application terms; confirm current eligibility/terms for the intended use before creating an app. Sources: https://yandex.ru/dev/webmaster/doc/ru/tasks/how-to-get-oauth ; https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth ; https://yandex.com/dev/webmaster/doc/en/reference/hosts ; https://yandex.com/dev/webmaster/doc/en/ .
- Yandex Metrica Reporting API uses Yandex OAuth permission `metrika:read` for reading reports and counter metadata. An API-access app may combine this with other Yandex service API scope groups; do not assume a separate app is required. `metrika:write` is not needed for read-only reporting and must not be requested. Reports endpoint: `GET https://api-metrika.yandex.net/stat/v1/data`; API token sent as `Authorization: OAuth <token>`. Sources: https://yandex.com/dev/metrika/en/intro/authorization ; https://yandex.com/dev/metrika/en/stat/openapi/data .
- Metrica published quotas include 200 report requests per 5 minutes per user, 3 concurrent requests per user, and 5,000 total requests/day per user; avoid high fan-out and batch reports. Source: https://yandex.com/dev/metrika/en/intro/quotas .
- Browser Metrika tags in the public sites are distinct from the separate local Sites Analytics Metrica Reporting API client. No token value or registered-app metadata was accessed in this audit. Do not reuse the MP3Bot VOT token for Webmaster/Metrica: VOT is a separate third-party OAuth client/protocol. Webmaster and Metrica themselves may share a Yandex API-access app if its registered scopes include both.

Read-only bootstrap, if explicitly approved later: register/identify the owner's Yandex OAuth app, request only the required read scopes (`webmaster:hostinfo` if host listing/info only; add `webmaster:verify` only if verification-state reads are needed; `metrika:read` for Metrica reports), authorize the intended Yandex account, store token in approved secret storage, and run a single bounded GET. Never request write permissions for reporting.


## Superseding correction — local Sites Analytics direct APIs are confirmed, including Yandex Webmaster + Metrica

**This section supersedes the earlier provisional statements in this catalog that no Yandex Webmaster/Metrica OAuth client or direct API reader had been confirmed.** A prior local-source evidence document in this same PR (`LOCAL_SITES_ANALYTICS_CODE_PATHS.md`) records actual Windows source inspection and identifies these direct clients:

- `%LOCALAPPDATA%\\SitesAnalytics\\collect_yandex_report.py` uses `https://api.webmaster.yandex.net/v4/user`, then `/hosts`, then `/hosts/{host_id}/search-queries/all/history` for four aliases (Cake, School, Poet, GB), with bounded current/prior 30-day windows and clicks/impressions indicators.
- The same Yandex reader uses `https://api-metrika.yandex.net/stat/v1/data` for six aliases/counters (Cake, School, Poet, GB, GB legacy, Maps), requesting visits/users/pageviews for bounded current/prior 30-day windows.
- The reader loads the setting `Yandex_APP_METRIC` from MP3Bot's local `.env` and reuses it for both Webmaster and Metrica. This is a source-level configuration dependency; no `.env` content, actual token value, effective scopes, or current token validity was inspected. Do not confuse `Yandex_APP_METRIC` with the separate MP3Bot VOT LiveDub variables `VOT_API_TOKEN` / `YANDEX_OAUTH_TOKEN`.
- Historical live evidence is positive: earlier handoff records direct official Webmaster reads; Metrica counter 92195831 (Maps) returned HTTP 200 and unsampled results. This does not prove all six counters or all current sites are healthy.
- The separate superseding workstation checkpoint records Google token scopes metadata only (`webmasters.readonly`, `analytics.readonly`, `youtube.readonly`, `yt-analytics.readonly`) and successful 2026-12-24 refresh in memory. It does **not** establish the scopes/effective validity of the shared Yandex token.

Accordingly: Yandex Webmaster and Metrica are **direct API clients confirmed; historical live reads evidenced; current Yandex auth/scopes unverified**. The next step is not to create an app or client. It is to inspect only redacted token metadata/owner app scopes on an idle workstation, then a single low-load read if needed and approved. Do not rotate, duplicate, relocate or repurpose the shared token in this audit.


### Yandex Webmaster least-privilege nuance and app approval
The existing local `collect_yandex_report.py` only performs GET operations for user identity, host listing and search-query history. Do not automatically request `webmaster:verify` merely because the generic Webmaster authorization guide lists it alongside `webmaster:hostinfo`; first verify the exact permission needed for these read-only endpoints and inspect the already-authorized app's existing permissions. Never add write/verification permissions without a concrete approved feature. The Yandex Webmaster developer portal states that developers must accept its terms, register the client application, and wait for request confirmation/unique ID before API use. Yandex OAuth's general app-registration guide says token lifetime depends on requested permissions; the six-month duration in the Webmaster-specific guide is a guide-specific value, not a universal Yandex token guarantee. API-access app type is distinct from an end-user login app. Sources: https://yandex.com/dev/webmaster/ ; https://yandex.com/dev/id/doc/en/register-client ; https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth .


## Superseding Yandex OAuth app/token model correction — 2026-12-24

The earlier wording that Webmaster and Metrica necessarily require separate OAuth applications was too categorical and is superseded here. Yandex OAuth's current official app-registration documentation distinguishes end-user login apps from **API access** apps. API access apps are designed for developer-owned service data and have no limit on the number of Yandex service API scope groups. Therefore one correctly registered API-access app can in principle request multiple API scope groups, potentially including both Webmaster and Metrica; do not create duplicate apps unless provider constraints or the existing app's configuration actually require it. Source: https://yandex.com/dev/id/doc/en/register-client .

The local reader's shared `Yandex_APP_METRIC` setting may therefore be intentional and technically valid, but this is not yet proven: we have not read the app's registered scopes or the token's non-secret metadata. Verify whether the existing app is API-access type and whether its permissions include the minimum required for both GET-only readers. For Metrica reports, `metrika:read` is sufficient; do not request `metrika:write`. Official Metrica FAQ states tokens are automatically renewed every year and become invalid if unused for one year. Webmaster's dedicated OAuth guide describes a six-month token for its sample flow, while general Yandex OAuth docs say token lifetime depends on selected rights and may be reduced by adding scopes. These statements must not be collapsed into one assumed lifetime for a mixed-scope token. Sources: https://yandex.com/dev/metrika/en/intro/authorization ; https://yandex.com/dev/metrika/en/faq ; https://yandex.com/dev/id/doc/en/concepts/ya-oauth-intro ; https://yandex.com/dev/webmaster/doc/en/tasks/how-to-get-oauth .

**Updated next action:** inspect only app type, registered scope names, token `expires_in`/issued metadata if safely available, and owner/account identity through approved UI/API metadata. Do not print token values, create another app, change scopes, rotate, duplicate or move the token. If the current token is a mixed-scope API-access token with required GET scopes, preserve it.


## Google OAuth refresh persistence — existing low-risk reliability improvement

The existing local Sites Analytics checkpoint records that `google-token.json`'s persisted access-token expiry is 2026-12-09, while accepted API runs on 2026-12-24 prove that `google.auth` successfully refreshed the credentials in memory. `auth_health.ensure_ready()` does not persist the refreshed object. Consequently each fresh collector process can repeat the refresh because the disk copy retains the expired timestamp. This is not a current outage and does not invalidate the historical successful reads.

Official `google-auth` Python credentials implement `to_json()` to serialize the current credential object, and the refreshed object updates its access token/expiry in memory. The application must explicitly save the serialized object if it wants the new expiry persisted. Source: https://google-auth.readthedocs.io/en/latest/reference/google.oauth2.credentials.html ; implementation: https://github.com/googleapis/google-auth-library-python/blob/main/google/oauth2/credentials.py .

Recommended future focused change (not performed in this research PR): only after a successful refresh, atomically replace the authorized-user JSON using a same-directory temporary file, restrictive inherited/explicit ACLs, flush/close, then atomic replace; preserve existing file permissions and a recoverable backup; ensure concurrent collector processes cannot overwrite newer credentials; never log serialized JSON or token fields. Add tests for refresh success, no-op when token valid, refresh failure leaves original file untouched, atomic-write failure rollback, permission preservation, and concurrent lock behavior. Do not edit the live token file manually or trigger an OAuth flow to solve this persistence issue.
