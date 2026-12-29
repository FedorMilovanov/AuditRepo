# Local Sites Analytics code-path confirmation — 2026-12-24

**Execution context:** Desktop Commander account Milovi / Влад; DESKTOP-O3FDOA4 reported Online (agent 0.3.9). Local inspection was limited to a directory listing, the operational README, and two existing reader source files plus the first 55 lines of the Google OAuth helper. No collection was run, no browser/Playwright was started, no scheduled task was touched, and no token/credential file was opened.

## 1. Canonical local store

The local operational store is:
`%LOCALAPPDATA%\SitesAnalytics\`

The directory contains:
- `collect_google_report.py`
- `collect_yandex_report.py`
- `authorize_and_probe.py`
- `auth_health.py`
- `daily_run.py`
- `read_project_report.py`
- `api_retry.py`
- `report_contract.py`
- `OPERATIONS.md`
- private reports, backups and logs
- `google-token.json` and a dated backup (file presence only; contents were not accessed)

The operational README confirms one canonical daily task, `SitesAnalytics-Daily`, at 09:00 Windows local time, and an independent optional GEO refresh task at 10:00. It explicitly instructs agents to read existing reports rather than request duplicate reports and prohibits publishing private metrics, source reports, tokens, authorization files or logs.

## 2. Google API client source confirmed

Source read: `%LOCALAPPDATA%\SitesAnalytics\collect_google_report.py` (71 lines).

The script loads a shared `api` function from the existing `authorize_and_probe.py` helper and calls official endpoints directly. It does not instantiate a second independent OAuth client.

### Search Console API
- Host: `www.googleapis.com`
- Path: `/webmasters/v3/sites/{site}/searchAnalytics/query`
- Five site aliases in the reader: `cake`, `school`, `poet`, `gb`, `gb_legacy`.
- For each alias, requests bounded current and previous 30-day windows, final data, web search type and rowLimit 100; it separately asks for up to 10 current top-page rows.

**Classification:** direct official API client confirmed from source; historical live reads are documented in the existing Sites Analytics report. Current OAuth scopes/token validity were not revalidated in this pass.

### Google Analytics Data API (GA4)
- Host: `analyticsdata.googleapis.com`
- Method: `v1beta/properties/{property}:runReport`
- Two explicitly configured properties: Cake and Poet. No School/GB GA4 property access is implied.
- Metrics: sessions, activeUsers, engagedSessions, screenPageViews.
- Bounded hostName exact-match filter; separate total, source/medium and landing-page reports; top 20 rows; quality receipt validated before saving.

**Classification:** direct official Data API client confirmed from source; historic successful read evidence exists for the two known properties. Current OAuth scope and live auth are unverified.

### Google Analytics Admin API
- Host: `analyticsadmin.googleapis.com`
- Method: `v1beta/properties/{property}/dataStreams`
- The script records web stream display name, default URI and measurement ID in the private report/console.

**Classification:** direct official Admin API client confirmed from source. Earlier accountSummaries inventory is separately documented in the existing AuditRepo handoff.

### YouTube Data API
- Host: `www.googleapis.com`
- Method: `youtube/v3/channels` with `mine=true` and `part=snippet`.

### YouTube Analytics API
- Host: `youtubeanalytics.googleapis.com`
- Method: `v2/reports`, channel scope `channel==MINE`.
- Metrics: views, estimatedMinutesWatched, averageViewDuration, subscribersGained, subscribersLost.
- Separate `creatorContentType` dimension report captures format mix.

**Classification:** direct official YouTube Data and YouTube Analytics clients confirmed from source. Historical reader PASS is recorded in AuditRepo; current scopes and live auth were not checked.

## 3. Yandex API reader source confirmed

Source read: `%LOCALAPPDATA%\SitesAnalytics\collect_yandex_report.py` (64 lines). This reader uses the same bounded `api_retry.read_json` helper as the Google path.

### Yandex Webmaster API
- Base: `https://api.webmaster.yandex.net/v4/user`.
- It first GETs the current user resource, then `/hosts`, and resolves four configured site aliases (Cake, School, Poet, GB) by host URL.
- It calls `/hosts/{host_id}/search-queries/all/history` for current and previous 30-day windows, requesting `TOTAL_SHOWS` and `TOTAL_CLICKS` indicators.

**Classification:** direct official REST client confirmed from source. Earlier Sites Analytics handoff records historical successful direct reads. Current live OAuth authorization was not tested.

### Yandex Metrica Reports API
- Endpoint: `https://api-metrika.yandex.net/stat/v1/data`.
- It requests visits, users and pageviews with `accuracy=full` for six aliases: Cake, School, Poet, GB, GB legacy and Maps.
- Current and previous 30-day windows are bounded; successful results retain totals and sampled flag.

**Classification:** direct official Reports API client confirmed from source. AuditRepo records historical HTTP 200 and unsampled results for the Maps counter; do not infer every configured counter is currently accessible.

### Cross-repository credential coupling — MP3Bot `.env`
The source reads only the environment setting named `Yandex_APP_METRIC` from the MP3Bot project's local `.env` file and reuses that token for both Webmaster and Metrica requests. No `.env` content or token value was opened. This is a real configuration dependency between Sites Analytics and the MP3Bot working directory, not evidence that Gemini is part of this API mission.

**Risk / owner decision:** do not move, duplicate or rotate this token as part of this research. Confirm with the owner whether the shared location is intentional, which OAuth application/scopes it represents, and which service owns rotation. The current reader's single token must be valid for both API families; source alone does not prove its effective scopes. If the owner later chooses to decouple it, do so through a reviewed change with an explicit migration and rollback plan.

## 4. Shared Google OAuth helper and credentials boundary

The Google reader imports the `api` function from `authorize_and_probe.py`. The first 55 lines were inspected and establish the declared Google scopes and token-refresh path:
- Scopes: `webmasters.readonly`, `analytics.readonly`, `youtube.readonly`, `yt-analytics.readonly`.
- Reads the existing `google-token.json` through Google Auth `Credentials.from_authorized_user_file` and calls the existing `auth_health.ensure_ready` helper for refresh/health handling.
- Uses `AuthorizedSession` and delegates HTTP behavior to `api_retry.read_json`.
- If token is missing and invoked as a script, it searches Downloads for a desktop OAuth client whose project ID is `sites-analytics-517200`, then starts an installed-app PKCE flow and requires a refresh token.
- The client ID, token values and credential file contents were not accessed or copied. The project ID and scope names are source metadata, not proof of current token validity.

The source read confirmed declared scopes and token-refresh handling, but no API request was executed and no current token was loaded. The local token filename and backup presence were visible in the directory listing, but no token or OAuth client JSON content was read, copied, printed or uploaded.

## 5. Shared transport and authentication-health safeguards

Source read: `api_retry.py` (36 lines) and `auth_health.py` (22 lines).

- HTTP retries are limited to three attempts and only for 429, 500, 502, 503 and 504; `Retry-After` is honored with a 20-second cap, otherwise exponential delay is capped at 8 seconds.
- Connect/read timeouts and connection failures are classified by exception class; non-retryable HTTP errors return immediately. Response bodies are not printed by the helper.
- Operational logs print a caller-supplied label, HTTP status, attempt number and network exception class; they do not log the request URL, authorization header, token, or provider response body.
- Google refresh health requires a refresh token, refreshes expired credentials and distinguishes missing token, invalid grant, refresh failure and network unavailability. Exceptions are converted to fixed status codes without propagating raw error payloads.

This is source-level confirmation of bounded retry and redacted diagnostics, not a live authentication check or a proof that every caller labels requests safely.

## 6. Safe operating policy retained

- Do not invoke `daily_run.py`, `collect_google_report.py`, `collect_yandex_report.py`, `geo_refresh.py --run`, or Task Scheduler merely to prove source code works.
- Existing report freshness and `last-run.json` are the intended health receipts; use `read_project_report.py {cake,school,poet,gb,youtube} --check` only when a current readback is purposeful and the workstation owner approves the load.
- Do not trigger duplicate API requests if a validated report already covers the requested window.
- Do not read token values or copy local credentials into AuditRepo.
- Keep Product source and Analytics collector ownership separate; no Product changes were made.

## 7. Updated evidence classification

| Provider surface | Direct source evidence | Historical live evidence | Current live authentication |
|---|---|---|---|
| Google Search Console | Confirmed | Confirmed in Sites Analytics reports | Not revalidated |
| GA4 Data API | Confirmed for Cake + Poet | Confirmed in Sites Analytics reports | Not revalidated |
| GA4 Admin API | Confirmed for dataStreams | accountSummaries inventory documented | Not revalidated |
| YouTube Data API | Confirmed | Reader PASS documented | Not revalidated |
| YouTube Analytics API | Confirmed | Reader PASS documented | Not revalidated |
| Yandex Webmaster | Direct REST reader confirmed; uses Yandex_APP_METRIC from MP3Bot .env; scopes/current auth not revalidated | Direct official API historically verified in earlier handoff | Not revalidated; owner to confirm shared credential ownership/scopes |
| Yandex Metrica | Direct Reports API reader confirmed; six site/counter aliases; same shared token setting | Maps counter 92195831 HTTP 200, unsampled | Not revalidated; do not assume all counters accessible |

## 8. Next narrow verification

1. Inspect `api_retry.py` and `auth_health.py` source for bounded retry behavior, response redaction and refresh health; do not open token contents.
2. Confirm with the owner whether Sites Analytics is intentionally dependent on the Yandex token stored in MP3Bot's local `.env`, and confirm the registered OAuth app's scopes.
3. Compare code's declared scopes and error handling with the provider's current official documentation.
4. Only after owner approval and a low-load window, use the existing report health checks or one bounded read-only request. Do not create a replacement collector.


## 9. GEO read-only API refresh — source and live result

- `research_gsc_ai_w04.py`: official Search Console `searchAnalytics/query` with `scope=generativeAi`, final state, four properties (Cake, School, Poet, GB), 20 validated response combinations across previous/current windows and total/page/country/device dimensions.
- `research_ai_referrals_w03.py`: official GA4 Data API `properties/{id}:runReport`, Cake and Poet properties, previous/current windows, totals plus sessionSource/sessionMedium/landingPage detail; validates timezone, sampling/thresholding/data-loss and detail-to-total reconciliation.
- GEO scheduler dependency: Daily 09:00 +03:00 and GEO 10:00 +03:00 both use `StartWhenAvailable=True`; after delayed availability they started simultaneously and GEO observed Daily unhealthy 33 seconds before Daily finished. Scheduled GEO wrote `DAILY_NOT_HEALTHY` and made no API requests.
- Recovery: after `daily_run.py --check` returned `scheduled_ok=true`, one manual `geo_refresh.py --run` completed with `REFRESH_PASS`, requested `gsc` and `ga4`, no failure, exit 0 in 25.92s. Follow-up `geo_refresh.py --check` returned `HEALTH_PASS` with common end 2026-12-20.
- Existing `test_geo_refresh.py` baseline is 17/17 PASS. The attempted surgical source edit to add bounded waiting did not complete through Desktop Commander; file remained unchanged on last read. No scheduler configuration or source was changed. Backups `geo_refresh.py.bak-20261224` and `test_geo_refresh.py.bak-20261224` exist locally.


## 10. Effective Google OAuth metadata and refresh proof

- Read only the non-secret metadata fields `scopes` and `expiry` from the local `google-token.json`; no token/client/refresh-token values were read. Persisted declared scopes are exactly `webmasters.readonly`, `analytics.readonly`, `youtube.readonly`, `yt-analytics.readonly`. Persisted access-token expiry is `2026-12-09T14:49:30.211185Z`.
- `auth_health.ensure_ready()` requires a refresh token and refreshes expired credentials in memory, but it does not persist the refreshed credentials back to the token file. The 2026-12-24 accepted Daily and GEO API runs therefore prove the existing refresh path still succeeded despite the persisted access-token expiry being in the past; the exact refresh-token value and current validity metadata were not read.
- Consequence: each new process will likely repeat one OAuth refresh while the on-disk expiry remains stale. This is not a current outage; consider an atomic, permission-preserving token-file update only if a future focused change adds tests and protects credential-file permissions. No token file was modified.


## Superseding source-state correction — 2026-12-24

The older sections above describe an earlier interim checkpoint. They are retained as historical evidence, but they are superseded by the later live workstation result recorded in `REPORT.md`: `geo_refresh.py` and `test_geo_refresh.py` were deployed transactionally to the production Sites Analytics directory, with timestamped backups; the production-path regression suite passed 19/19; a cache-only run wrote `CACHE_PASS` with `requested=[]`; a subsequent `--check` accepted it as `HEALTH_PASS`. Scheduler definitions and provider credentials were not changed. Do not rely on earlier statements saying the source was unchanged, the fix was only proposed, or the cache-only runtime path had not been verified.

The new Google Search Console platform-property feature is a separate, not-yet-live-verified investigation. The Desktop Commander inventory call `b9503f43-76ac-4147-94ce-5d351623226f` was still pending at the last poll; do not repeat it or start another workstation scan until that exact call is resolved. No property list was returned in this wave.
