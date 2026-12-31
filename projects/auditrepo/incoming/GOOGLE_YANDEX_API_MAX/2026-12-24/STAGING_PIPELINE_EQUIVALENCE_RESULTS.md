# SitesAnalytics staging pipeline — fixture equivalence and capture tests

Date: 2026-12-24. Windows DESKTOP-O3FDOA4. Synthetic fixtures only.

## Newly completed tests

- Built matching original/staged report-contract modules and ran `combine()` against complete synthetic Google/Yandex fixtures. Output matched after excluding only generated timestamp: PASS.
- Ran `publish()` in separate temporary directories using equivalent synthetic reports. Both returned success and emitted equivalent combined JSON after excluding only generated timestamp: PASS.
- Child collector wrapper test confirmed only allowlisted stdout lines are forwarded, including `SITES_AUTH_STATUS`; arbitrary sensitive stdout is discarded: PASS.
- Child stderr is not forwarded: PASS.
- Nonzero child exit suppresses stdout/stderr payload and raises a fixed sanitized error: PASS.
- Auth-health classification accepts all six documented fixed status codes after collector wrapper filtering: PASS.
- Combined report and anomaly console output sentinel tests: 3/3 PASS.

## Corrected test record

An initial publish-fixture attempt failed because the synthetic YouTube fixture omitted required column headers/rows, causing the contract to correctly reject it. The fixture was corrected to satisfy the production contract; the rerun passed both combine and publish equivalence. No product code change was needed for that fixture correction.

## Current staging coverage

- 11 Python modules compile.
- 14 earlier collector/API retry sentinel print tests pass.
- 3 combined/anomaly sentinel tests pass.
- Child stdout allowlist, stderr suppression, and failure suppression pass.
- Auth status classification compatibility 6/6 pass.
- Combine and publish fixture equivalence pass.

## Not yet certified

- Full Daily execution with mocked provider HTTP/OAuth boundary.
- Byte-for-byte equality for every individual Google/Yandex report section and anomaly JSON across a broader fixture matrix.
- Timeout and partial stdout handling.
- Traceback/error-body redaction under actual Google/Yandex client exception shapes.
- Runtime test of the entire staging copy through `daily_run.py`.

## Safety

Only synthetic fixture data and the isolated staging directory were used. No production source, OAuth token, report, historical log, scheduled task, or provider API was touched. Production deployment remains blocked pending the remaining tests.