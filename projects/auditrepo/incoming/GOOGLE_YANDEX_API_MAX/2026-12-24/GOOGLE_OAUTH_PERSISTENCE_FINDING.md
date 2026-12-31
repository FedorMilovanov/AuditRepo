# Google OAuth refresh persistence — focused source finding

Date: 2026-12-24
Source inspected on DESKTOP-O3FDOA4: `%LOCALAPPDATA%\SitesAnalytics\authorize_and_probe.py`, lines 1–45, plus `auth_health.py` and `api_retry.py`.

## Confirmed control flow

- When `google-token.json` exists, the helper loads it with `Credentials.from_authorized_user_file(...)` and calls `ensure_ready(c, Request())`.
- `auth_health.ensure_ready()` refreshes expired credentials in memory and returns the credentials object; it does not serialize or persist it.
- In the existing-token branch, the inspected source proceeds to a status print after refresh and contains no persistence operation in the inspected lines.
- A separate first-time interactive authorization branch writes `c.to_json()` to `google-token.tmp` and replaces `google-token.json`. That is initial authorization persistence, not refresh persistence.
- The existing token values and OAuth client secret were not opened. No refresh, API request, consent flow, or credential write was executed.

## Reliability impact

If Google returns a refreshed access token and expiry in memory, but the refreshed state is not persisted, later processes may repeat refresh work while the stored expiry remains stale. This is an efficiency/reliability issue, not proof of invalid authorization.

## Safe remediation requirements

Do not patch the live helper yet. First create synthetic-credential unit tests in an isolated temporary directory. A later minimal fix should persist only after a successful refresh, use a same-directory temporary file and atomic replacement, retain restrictive file permissions/ACLs, handle concurrent writers, and leave the previous credential file intact on any failure. Never log, print, commit, or upload serialized credentials.

## Boundary

Source-level finding only. Current Google OAuth validity, refresh-token validity, and provider access were not tested. No production source, token, or scheduled task was changed.