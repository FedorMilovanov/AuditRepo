# SitesAnalytics Daily log capture hardening — expanded staging verification

Date: 2026-12-24. Windows device DESKTOP-O3FDOA4. Staging only.

## Newly discovered log sources

The earlier redaction patch did not cover all persisted output. Further source inspection found:

- `collect_combined_report.py` printed per-project combined click totals and the full `out['issues']` list.
- `detect_anomalies.py` printed each alert's project, metric, direction and percentage change.
- `collector_stages.py` inherited child stdout/stderr directly into the Daily log. Even if ordinary print calls are redacted, an unhandled traceback or API exception can expose response text, request labels or identifiers.

These are additional privacy paths, so the first staging patch alone was not sufficient for deployment.

## Expanded staging changes

Extended the isolated staging copy with `report_contract.py`, `detect_anomalies.py`, `daily_run.py`, and `auth_health.py` (no production files changed).

- Combined report stdout now emits project status only, not click totals.
- Report failure stdout emits issue count, not issue strings. Full report JSON remains unchanged.
- Anomaly stdout emits alert count only. The private local anomaly JSON remains unchanged.
- `collector_stages.py` now invokes child collectors with captured stdout/stderr. It forwards only allowlisted fixed event prefixes and discards all child stderr. On failure it emits a fixed stage/error event and raises a sanitized exception without chaining the original error text.
- The allowlist explicitly preserves `SITES_AUTH_STATUS: <fixed-code>` so `daily_run.py` can continue to classify authentication failures.

## Verification

- All 11 staged Python modules compile: PASS.
- Original collector print-expression sentinel tests: 11/11 PASS.
- API retry redacted event tests: 3/3 PASS.
- Combined report and anomaly output sentinel tests: 3/3 PASS.
- Child stdout allowlist test with synthetic sensitive lines: PASS.
- Child stderr suppression test: PASS.
- Child failure stdout/stderr suppression test: PASS.
- Authentication status classification compatibility: 6/6 PASS.
- Non-auth log classification: PASS.

## Remaining test gaps

- The complete Daily → combined collector → all child collectors → report combine/publish → anomaly pipeline has not yet been executed with a fully mocked API boundary.
- Byte-for-byte report JSON equivalence still needs fixture-based validation.
- Timeout partial-output behavior and all API/library traceback variants require explicit tests.
- Verify `subprocess.run(capture_output=True, text=True, encoding='utf-8', errors='replace')` against the project's minimum supported Python version; current local interpreter is Python 3.11.
- Confirm that every expected fixed auth status marker is actually emitted by the staged auth failure paths and forwarded by the allowlist.

## Safety boundary

All changes remain under `%LOCALAPPDATA%\SitesAnalytics\_staging_stdout_redaction_20261224`. No production source, token, report, historical log, scheduled task, or provider API was touched. Do not deploy until the remaining integration and report-equivalence tests pass.