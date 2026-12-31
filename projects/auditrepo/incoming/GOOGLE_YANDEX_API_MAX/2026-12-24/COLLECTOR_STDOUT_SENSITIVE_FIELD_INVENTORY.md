# SitesAnalytics collector stdout — sensitive field inventory

Date: 2026-12-24. Source inspection only; no logs or report payloads read.

## Confirmed raw output sites

### collect_google_report.py

- `GSC_RESULT`: emits full Search Console `rows` objects, including query/page dimensions and clicks/impressions.
- `GA4_RESULT`: emits raw dimension values (including landing pages and source/medium) and metric values.
- `STREAM`: emits GA4 stream display name, default URI and measurement ID.
- `YOUTUBE_FORMAT`: fixed status marker only; safe.
- `REPORT_SAVED`: emits a local report path; not analytics payload, but unnecessary operational detail.

### collect_yandex_report.py

- `HOSTS`: emits Yandex host IDs and host URLs.
- `WEBMASTER`: emits raw totals and day counts for each site/window.
- `METRIKA`: emits visit/user/pageview totals and sampled flag.
- `REPORT_SAVED`: emits local report path.

### authorize_and_probe.py

- GSC inventory emits site URLs and permission levels.
- GA4 inventory emits property resource IDs and display names.
- GA4 probe emits raw sessions/users/pageviews values.
- YouTube inventory emits channel IDs and titles.
- YouTube Analytics emits raw rows.
- `AUTH: token available; refresh token present: <bool>` is a low-risk boolean, but token state should not be logged unnecessarily.
- `SITES_AUTH_STATUS` and fixed error classes are needed by `daily_run.py` classification and should remain stable.

### api_retry.py

- Emits request labels, HTTP status, retry attempt, and exception class. Labels currently include project aliases and some report labels. No response bodies or authorization headers are printed.
- Keep fixed event codes, status, attempt and exception class; avoid free-form labels if future callers can pass sensitive text.

## Capture path

`daily_run.py` redirects collector stdout/stderr to timestamped files. The combined collector starts Google/Yandex subprocesses without overriding stdout/stderr, so all listed output is persisted in daily logs.

## Safe replacement contract

Replace payload-bearing output with fixed structured events only, for example:

- `GSC_RESULT project=cake window=current rows=12` (count only; never query/page values).
- `GA4_RESULT project=poet report=landing rows=10` (count only; never dimensions or metrics).
- `STREAM project=cake streams=1` (no URI, display name or measurement ID).
- `YWM_HOSTS count=4` (no host IDs or URLs).
- `WEBMASTER_RESULT project=gb window=current status=200` (omit raw totals if policy treats them as private; use row/day counts only).
- `METRIKA_RESULT project=cake window=current status=200 sampled=false` (omit totals).
- `GSC_INVENTORY count=5`, `GA4_INVENTORY count=8`, `YOUTUBE_INVENTORY channels=1`.
- `GA4_PROBE rows=1`, `YOUTUBE_PROBE rows=1`.

Do not alter report JSON contents or the return values consumed by report assembly. Keep stable `SITES_AUTH_STATUS: <fixed-code>` markers so health classification continues to work.

## Required tests before rollout

Use synthetic payloads containing unique sentinel strings such as `SENSITIVE_QUERY_SENTINEL`, `private.example/path`, `G-PRIVATE123`, `PRIVATE_CHANNEL_TITLE`, and `PRIVATE_PROPERTY_NAME`. Capture stdout/stderr for every collector and assert none of the sentinel values appear, while expected fixed event codes, row counts, status codes, and report files remain correct. Add a test proving auth status classification still recognizes each fixed status marker.

## Safety and decision

No production source, scheduled task, report, log, token, or API connection was modified. Do not delete historical logs as part of this source change. Implement redaction in a staging copy first, run the existing test suite plus new sentinel tests, then deploy the minimal verified patch.