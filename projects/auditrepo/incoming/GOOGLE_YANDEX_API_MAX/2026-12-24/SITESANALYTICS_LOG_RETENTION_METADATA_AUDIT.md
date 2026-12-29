# SitesAnalytics private log retention — metadata-only audit

Date: 2026-12-24. Read-only inspection.

## Evidence

- `daily_run.py` creates timestamped log files under `%LOCALAPPDATA%\SitesAnalytics\logs`.
- The source opens each new log with mode `w` and redirects collector stdout/stderr into it.
- No retention, rotation, or cleanup logic appears in the complete 114-line `daily_run.py` source.
- Metadata-only directory listing found 25 timestamped `.log` files dated 2026-12-09 through 2026-12-24.
- No existing log file contents were opened, parsed, copied, uploaded, or modified.

## Assessment

Daily creates persistent local collector logs and the inspected runner does not implement a retention policy. Combined with the confirmed raw collector output path, this creates an ongoing local data-retention exposure. It does not establish external disclosure, unauthorized access, or the actual sensitivity of every retained line.

## Recommended remediation

1. First change collector output to fixed, redacted status events and test that fixture queries, page URLs, metric values, stream identifiers and channel titles never reach stdout/stderr.
2. Add a documented retention policy for future logs (owner-approved age/size limit) and enforce it safely without deleting active logs.
3. Review the log directory ACL and backup/sync coverage using metadata only.
4. Do not bulk-delete historical logs until owner approves retention and any legal/audit needs.

## Boundary

No log contents were read. No logs, credentials, reports, scheduler tasks, or production source files were changed.