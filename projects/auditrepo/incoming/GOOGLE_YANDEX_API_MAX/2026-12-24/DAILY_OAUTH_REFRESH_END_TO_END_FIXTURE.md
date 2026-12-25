# Daily → Combined → collector child → OAuth refresh end-to-end fixture

Date: 2026-12-24. Windows DESKTOP-O3FDOA4. Entirely synthetic, isolated temporary LOCALAPPDATA.

## Fixture design

Created a temporary SitesAnalytics tree with the real staged orchestration modules: `daily_run.py`, `collect_combined_report.py`, `collector_stages.py`, `report_contract.py`, `run_lock.py`, `auth_health.py`, `token_store.py`, `detect_anomalies.py`, and `ga4_report_quality.py`.

Fake Google/Yandex collector scripts emitted synthetic reports. The Google child loaded an expired synthetic credential, used `ensure_ready_and_persist()`, and wrote the refreshed synthetic token using the inherited parent-lock context. The Yandex and Google fixtures did not call any provider API.

## Results

- Full `daily_run.py --end 2026-12-20`: exit code 0.
- Expired synthetic credential changed to refreshed state and was persisted.
- Exactly one backup was created.
- Child did not reacquire parent-held Daily/Collector locks; no deadlock.
- Combined report published with no issues.
- Anomaly report created and referenced by `last-run.json`.
- `daily_run.py --check` returned success.
- No private sentinel output appeared in the captured Daily log.

## Regression matrix

Executed:

`python -m unittest -v test_auth_health test_auth_lifecycle test_token_store test_staging_redaction`

Result: 21/21 PASS.

Additional checks:

- `AuthorizedSession` installed constructor supports `refresh_status_codes`: PASS.
- Implicit 401 refresh disabled in staged auth session: PASS.
- All 18 staged Python modules compile: PASS.
- Active `collect_stages()` call-site audit: only `collect_combined_report.py` in production code; other occurrence is its test.

## Safety and limits

All credentials were synthetic and the fixture ran under a temporary LOCALAPPDATA root. No actual Google/Yandex API call, real OAuth token, production token, production report, schedule, or production source was touched. This proves the mocked end-to-end lock handoff and persistence path, not actual Google OAuth/provider behavior.

Production remains HOLD pending final review, PR CI, and a separately authorized live OAuth smoke test.

> **Superseded on 2026-12-24:** This earlier E2E result exercised the rejected parent-lock-marker design. It does not validate the dedicated `auth.lock` architecture. A later dedicated-lock fixture attempt failed on its first Google child; a subsequent Daily run passed only after the synthetic token had already been refreshed manually. Therefore a clean expired-token → Daily completion test for the corrected design remains OPEN. See [OAUTH_DEDICATED_LOCK_CORRECTION.md](OAUTH_DEDICATED_LOCK_CORRECTION.md).