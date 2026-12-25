# SitesAnalytics staging redaction — reproducible regression tests

Date: 2026-12-24. Windows DESKTOP-O3FDOA4.

Added `test_staging_redaction.py` inside the isolated staging directory and ran `python -m unittest -v test_staging_redaction`.

Result: 6/6 PASS:

1. Strict full-line allowlist accepts only approved fixed events and rejects sensitive suffixes.
2. Child stderr and unknown stdout are discarded.
3. Nonzero child exit suppresses stdout/stderr payload and raises a sanitized error.
4. Timeout partial stdout/stderr is suppressed.
5. YouTube timeout retry behavior remains intact; sensitive partial output is suppressed.
6. All six supported fixed auth status codes pass through the allowlist and remain classifiable by `auth_health.classify_log`.

## Critical fix captured

The original staging allowlist used `startswith()`, which could have forwarded sensitive data appended to a safe-looking prefix. It has been replaced with strict `re.fullmatch()` patterns. A malicious suffix on a safe-looking GSC, OAuth, API HTTP, YouTube, or report event is rejected.

## End-to-end mocked Daily checks

Separate synthetic fixture runs passed:

- Daily success path: exit 0, combined report with no issues, anomaly report generated, `last-run.json` successful, and `daily_run.py --check` successful.
- Seven sensitive sentinel values were absent from the persisted Daily log.
- Daily auth failure path: exact fixed `AUTH_REQUIRED_INVALID_GRANT` marker was forwarded and classified; private exception output was suppressed.
- A malicious auth marker with an appended sentinel was rejected in full and did not cause false classification.
- Report `combine()` and `publish()` fixture equivalence passed after correcting the initial fixture to include the required GA4 streams list.

## Boundaries

All tests used temporary LOCALAPPDATA roots, fake collector scripts, and synthetic report payloads. No Google/Yandex API calls, real credentials, production reports, production logs, scheduled tasks, or production source files were touched.

Actual provider integration and OAuth token persistence remain unverified. Production rollout remains blocked.