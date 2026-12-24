# Local Sites Analytics code-path confirmation — 2026-12-24

**Execution context:** Desktop Commander account Milovi / Влад; DESKTOP-O3FDOA4 reported Online (agent 0.3.9). Local inspection was limited to a directory listing, the operational README, and one existing source file. No collection was run, no browser/Playwright was started, no scheduled task was touched, and no token/credential file was opened.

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

## 3. Shared OAuth helper and credentials boundary

The Google reader imports the `api` function from `authorize_and_probe.py`. That helper is the next source file to inspect for:
- exact scopes and token refresh behavior;
- HTTP timeout/retry/error handling;
- whether API errors are redacted before console output;
- whether tokens are read from the canonical local token store.

The helper read was not completed in this pass because the remote read operation remained pending/failed to store its result. Do not infer scopes from the endpoints alone. The local token filename and backup presence were visible in the directory listing, but no token or OAuth client JSON content was read, copied, printed or uploaded.

## 4. Safe operating policy retained

- Do not invoke `daily_run.py`, `collect_google_report.py`, `collect_yandex_report.py`, `geo_refresh.py --run`, or Task Scheduler merely to prove source code works.
- Existing report freshness and `last-run.json` are the intended health receipts; use `read_project_report.py {cake,school,poet,gb,youtube} --check` only when a current readback is purposeful and the workstation owner approves the load.
- Do not trigger duplicate API requests if a validated report already covers the requested window.
- Do not read token values or copy local credentials into AuditRepo.
- Keep Product source and Analytics collector ownership separate; no Product changes were made.

## 5. Updated evidence classification

| Provider surface | Direct source evidence | Historical live evidence | Current live authentication |
|---|---|---|---|
| Google Search Console | Confirmed | Confirmed in Sites Analytics reports | Not revalidated |
| GA4 Data API | Confirmed for Cake + Poet | Confirmed in Sites Analytics reports | Not revalidated |
| GA4 Admin API | Confirmed for dataStreams | accountSummaries inventory documented | Not revalidated |
| YouTube Data API | Confirmed | Reader PASS documented | Not revalidated |
| YouTube Analytics API | Confirmed | Reader PASS documented | Not revalidated |
| Yandex Webmaster / Metrica | Local files present; reader source not yet inspected in this pass | Direct official APIs historically verified in earlier handoff; Metrica counter 92195831 HTTP 200 in later report | Not revalidated |

## 6. Next narrow verification

1. Read only the first 100 lines of `authorize_and_probe.py` and the complete `collect_yandex_report.py`; no command execution.
2. Inspect `auth_health.py` source without opening token contents.
3. Compare code's declared scopes and error handling with the provider's current official documentation.
4. Only after owner approval and a low-load window, use the existing report health checks or one bounded read-only request. Do not create a replacement collector.
