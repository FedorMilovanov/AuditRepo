# Official API changes requiring ecosystem checks — 2026-12-24

This note records material provider-side changes discovered during the cloud-only research pass. It does not assert that any affected legacy client exists in the owner's repositories.

## 1. Google Ads API: developer token sunset

Google's current official documentation states that developer tokens were sunset on 2026-09-09. API access levels are now attached to the Google Cloud project that owns the OAuth client ID or service account. Existing code may continue sending the old header, but it is ignored. A new Cloud project starts with Test access; production access must be requested from that project's Google Ads API Overview.

Important current distinctions:
- Test access: test accounts only, 15,000 operations/day.
- Explorer: production accounts allowed, up to 2,880 operations/day.
- Basic / Standard: higher production capabilities; Standard operation ceiling is unlimited, subject to service-specific limits.
- Permissible use can separately restrict features even where an access level is granted.
- A previously approved but unused token may not have transferred its access level to a Cloud project.

**Ecosystem action:** no Google Ads API client has been confirmed in the repository source scan. If one is found later, identify the OAuth client's Cloud project and current access level; do not rely on a stored developer-token string or old API Center screenshot.

Official sources:
- https://developers.google.com/google-ads/api/docs/api-policy/developer-token
- https://developers.google.com/google-ads/api/docs/api-policy/access-levels

## 2. Google Content API for Shopping: sunset completed

Google's official deprecation page states:
- Content API for Shopping v2.1 sunset: 2026-08-18.
- Progressive service degradation began 2026-09-01; requests without an extension can return HTTP 410 Gone.
- Extension request form cutoff: 2026-12-11.
- Full endpoint decommissioning is expected in early 2027, subject to Google's updates.

The current Merchant API is the migration target. It is modular, uses resource names, supports OAuth 2.0 or service accounts, and has quota groups with daily and per-minute limits. Default product/sub-account update caps are two updates per day; quotas may change.

**Ecosystem action:** the first repository-wide source search did not surface a direct Content API or Merchant API client. If a hidden client is found, check its endpoint host/version before use. Do not start a new Content API integration. If Merchant Center automation is actually needed, design only the required Merchant API sub-API and verify its current quota group.

Official sources:
- https://developers.google.com/shopping-content/guides/deprecation-and-sunset
- https://developers.google.com/merchant/api/overview/
- https://developers.google.com/merchant/api/guides/quotas-limits/quotas

## 3. Yandex Webmaster API: official OAuth and resource model

Current official documentation describes Webmaster API v4.1 as a REST API over HTTPS using JSON/XML. It requires an identified user, a registered OAuth application/client ID, an OAuth token, and the user ID in resource paths. Documented scopes include webmaster:hostinfo and webmaster:verify for the described access flow. The Webmaster-specific Russian authorization guide says the sample token is valid for six months. The general Yandex OAuth documentation clarifies that actual token lifetime depends on the selected access-right type; treat six months as the Webmaster guide's sample flow, not a universal Yandex token lifetime.

**Ecosystem action:** the older Sites Analytics report explicitly records direct read-only Yandex Webmaster API verification. The later sparse supplementary export is separate evidence. On the next low-load local verification, recover the exact current auth/refresh path and read-only methods used; do not replace the historical implementation without inspecting it.

Official sources:
- https://yandex.com/dev/webmaster/doc/ru/
- https://yandex.com/dev/webmaster/doc/ru/tasks/how-to-get-oauth

## 4. Yandex Metrica API: quotas worth encoding in a client

Official documentation currently lists:
- 30 API requests/second per IP;
- 10 Logs API requests/second per IP;
- 3 concurrent requests per user login;
- 5,000 requests/day per user login;
- Reports API: 200 requests per 5 minutes per user login.
- Quota groups are separated by method family; a 429 response identifies the exceeded quota class.

The API exposes Management, Data Import, Reports and Logs API surfaces. Logs API has separate data-volume constraints: current documentation lists 10 GB total prepared/downloaded log data per tag, at most one year per request, and current-day data is unavailable because it may be incomplete. Yandex says 99% of sessions conclude within three days, so very recent log windows may be incomplete. Do not conflate browser Metrica tag delivery with OAuth API report collection.

**Ecosystem action:** existing collector already has bounded retry behavior and historically successful Metrica reads. When source can be inspected later, ensure 429 handling is quota-aware and never loops retries; preserve per-user concurrency and daily budgets.

Official sources:
- https://yandex.com/dev/metrika/en/intro/quick-start
- https://yandex.com/dev/metrika/en/intro/quotas

## 5. VCM YouTube Data API — grant correction

The VCM runbook already records the approved 110,000 shared units per Pacific day for Cloud project 1067074369047, effective for six months from 2026-11-24 through 2027-05-23 inclusive. The documented local guard is a conservative estimate and does not prove Google's actual remaining balance. The runbook says to reuse the repository-owned client, coordinate aliases under the same project, avoid repeated quota probes, and stop on provider quota refusals.

**Ecosystem action:** retain this existing grant/client. Do not call the old 10,000-unit default the current grant, do not treat 110,000 as current remaining, and do not route around quota controls by changing projects/accounts.

Source:
- video-channel-manager/docs/operations/youtube-shared-project-quota.md


## 6. Google Business Profile API access is gated

Google requires an Organization account, an active verified Business Profile managed for at least 60 days, and a website representing the business on that profile before requesting API access. Quota 0 QPM means the project has not been approved; approved Basic access currently reports 300 QPM for Business Information API, with per-method daily limits. OAuth scope `business.manage` is powerful and supports both read and write operations.

**Ecosystem action:** Windsor and Supermetrics expose GBP connectors but neither currently has a connected GBP account. No repository-owned direct client was found. Do not start an application or request the broad write scope until the owner decides a concrete feature and confirms the profile eligibility.

Official sources:
- https://developers.google.com/my-business/content/prereqs
- https://developers.google.com/my-business/content/limits
- https://developers.google.com/my-business/content/implement-oauth

## 7. Yandex Direct API: app approval and dynamic unit budgets

Yandex Direct requires app registration with the `direct:api` access permission, a separate API-access request and approval, acceptance of the Direct API user agreement, and user consent/OAuth token. The token grants access to manage actual advertising content; it is not a harmless reporting-only token. The API permits at most five simultaneous requests per advertiser. Daily units are dynamically assigned based on advertiser/agency campaign activity and are reported in the `Units` response header; there is no universal fixed daily request count.

**Ecosystem action:** no direct repository client or connected Yandex Direct account was confirmed. Supermetrics Yandex.Direct is NOT_AUTHENTICATED. No app registration, access request, token or campaign action was attempted.

Official sources:
- https://yandex.com/dev/direct/doc/en/concepts/access
- https://yandex.com/dev/direct/doc/en/concepts/auth-token
- https://yandex.com/dev/direct/doc/en/concepts/units


## 8. Yandex Maps commercial licensing and data-retention constraints

Yandex Maps API products are separately licensed and billed (JavaScript/geocoder, Organization Search, Static API, MapKit, routing/distance matrix, etc.). Organization Search basic license prohibits storing or modifying returned data. Free API use is limited to publicly accessible projects; the Yandex attribution and "Open in Maps" button must remain visible. The GB Atlas uses a project-owned SVG engine and local route/geography resources, so introducing Yandex Maps would add a new recurring license and data-use constraints without a demonstrated feature need.

Official sources:
- https://yandex.com/dev/commercial/doc/en/concepts/geosearch
- https://yandex.com/maps-api/tariffs
- https://yandex.com/dev/commercial/doc/en/

## 9. Yandex Cloud authentication model

Yandex Cloud APIs use IAM Bearer tokens. Service accounts can obtain short-lived IAM tokens, while API keys are service-account credentials that can be restricted by scope and validity. The Cloud API key docs list a broad default scope set when no explicit scopes are supplied; create narrowly scoped, expiring keys only where a concrete service requires them. This is separate from Yandex OAuth tokens used by Webmaster/Metrica.

Official sources:
- https://yandex.cloud/en/docs/compute/api-ref/authentication
- https://yandex.cloud/en/docs/iam/concepts/authorization/api-key
- https://yandex.cloud/en/docs/iam/concepts/users/service-accounts
