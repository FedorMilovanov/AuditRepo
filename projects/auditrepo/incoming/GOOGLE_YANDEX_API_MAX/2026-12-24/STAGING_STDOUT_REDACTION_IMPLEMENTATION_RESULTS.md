# SitesAnalytics stdout redaction — staging implementation results

Date: 2026-12-24. Device: DESKTOP-O3FDOA4. Staging directory: `%LOCALAPPDATA%\SitesAnalytics\_staging_stdout_redaction_20261224`.

## Scope

Created a new isolated staging directory and copied seven Python modules only: `collect_google_report.py`, `collect_yandex_report.py`, `authorize_and_probe.py`, `api_retry.py`, `collector_stages.py`, `collect_combined_report.py`, and `ga4_report_quality.py`. No credentials, report JSON, logs, or production source files were copied.

Applied output-only edits to the staging copies of the three collector/auth modules and `api_retry.py`:

- Google GSC output now reports row counts, not query/page rows.
- GA4 output now reports row counts, not dimension/metric values.
- GA4 stream output now reports counts, not display names, URIs or measurement IDs.
- Yandex Webmaster output now reports status and day count, not raw totals or host IDs/URLs.
- Yandex Metrica output now reports status/sampled flag, not raw totals.
- Google inventory output reports counts, not property URLs, resource IDs or names.
- YouTube inventory/probe output reports counts, not channel IDs, titles or raw rows.
- Auth output no longer reports refresh-token presence.
- `api_retry.py` no longer prints caller-supplied request labels; it emits fixed event names, HTTP status, attempt number and exception class.

## Verification

- All seven staged Python modules compiled successfully.
- Static redaction checks: 7/7 PASS.
- Exact AST-extracted print-expression tests with synthetic sensitive payloads: 11/11 PASS.
- API retry event tests with synthetic sensitive request labels: 3/3 PASS.
- Total synthetic stdout checks: 14/14 PASS.
- Diff review confirms all changes in the three primary staged files are limited to print statements; no report assembly, API request, schema, return value, or persisted JSON logic changed.

## Important limitation

This is a staging-only implementation and synthetic expression test. The complete collector pipeline was not executed because it would access the production token and external Google/Yandex APIs. End-to-end report equivalence, stdout/stderr capture integration, and Daily scheduled execution remain unverified. The staging code must not be copied over production until dedicated integration tests with mocked APIs and synthetic credentials are added.

## Next stage

Add an isolated harness that runs the staged collector entry points with mocked `api_retry`/`runpy` responses and synthetic payloads, captures stdout/stderr, and compares generated JSON against unmodified fixture outputs. Verify `daily_run.py` still classifies auth status and errors correctly. Then review the complete `collect_combined_report.py`, `collector_stages.py`, and `daily_run.py` orchestration path before any deployment.

## Safety boundary

Production scripts, credentials, reports, logs, scheduled tasks, and provider connections were not changed or invoked.