# SitesAnalytics Daily log capture — confirmed privacy exposure path

Date: 2026-12-24. Read-only source audit on DESKTOP-O3FDOA4.

## Correction to the earlier scheduler audit

The earlier finding that the Task Scheduler action has no explicit stdout/stderr redirection was correct but incomplete. The actual capture occurs inside `daily_run.py`.

## Confirmed source chain

1. `daily_run.py` creates `%LOCALAPPDATA%\SitesAnalytics\logs`.
2. It opens a timestamped `.log` file for writing.
3. It invokes `collect_combined_report.py` with `subprocess.run(..., stdout=f, stderr=subprocess.STDOUT, ...)`.
4. `collect_combined_report.py` invokes the Google and Yandex collector stages through `collector_stages.collect_stages`.
5. `collector_stages.py` uses `subprocess.run` without overriding stdout/stderr, so child collector output inherits the parent's redirected log stream.
6. The previously audited Google collector prints raw GSC rows, GA4 dimensions/metrics, web stream identifiers and YouTube metadata.

## Conclusion

Raw collector output is indeed captured in timestamped Daily log files. This is a confirmed local persistence path for private analytics values and identifiers. It is not evidence that the files were externally disclosed or accessed by an unauthorized party.

## Recommended response

- Stop printing raw rows, query strings, page URLs, dimension values, metric values, stream URIs, measurement IDs and channel titles from production collectors.
- Retain only fixed stage/status codes, project aliases, bounded row counts and sanitized error classes.
- Add stdout/stderr redaction tests using synthetic sensitive fixture values.
- Review log ACL and retention metadata without reading or uploading existing private log contents.
- Preserve report JSON outputs and existing collector contracts.

## Operational decision

No production code, scheduled task, log, report, or credential was changed in this audit. Do not delete existing logs blindly; first establish retention requirements and owner approval. Do not upload existing logs to GitHub.

## Related finding

`GOOGLE_COLLECTOR_LOG_REDACTION_AUDIT.md` identified the raw print statements. This document confirms the missing downstream capture path and supersedes the earlier uncertainty in `SITESANALYTICS_SCHEDULER_OUTPUT_AUDIT.md`.