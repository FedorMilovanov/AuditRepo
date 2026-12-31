# Google collector — diagnostic output and privacy audit

Date: 2026-12-24
Local source inspected: `%LOCALAPPDATA%\SitesAnalytics\collect_google_report.py` (71 lines).

## Confirmed output behavior

The collector prints raw GSC query rows to stdout (`GSC_RESULT ... r.get('rows', ...)`). It also prints GA4 dimensions and metric values, including source/medium and landing-page rows, and prints web stream names, URIs and measurement IDs. YouTube channel titles and analytics response data are also handled in the same collector; some report fields are written to local JSON.

## Risk assessment

If Task Scheduler or another supervisor persists stdout/stderr to logs, raw search queries, landing pages, traffic source labels, analytics values, channel metadata and stream identifiers may be retained outside the intended private report file. The source inspection alone does not establish that the scheduler captures these messages or where logs are stored. Therefore this is a confirmed verbose-output exposure surface, not a confirmed external disclosure.

## Recommended minimal remediation

- Replace raw row/value prints with fixed status messages and counts.
- Log only project alias, stage, date window, status class and row count; avoid raw query text, page URLs, dimensions, metrics, channel titles, stream URIs and measurement IDs.
- Keep detailed reports only in the existing private report directory with existing access controls.
- Add tests that assert representative sensitive fixture values never appear in stdout/stderr.
- Preserve existing report contracts and failure behavior; do not alter collectors until scheduled log destinations and retention are inspected.

## Boundary

Read-only source audit. No collector, scheduler, report, log, credentials or production file was modified. No API calls were made.