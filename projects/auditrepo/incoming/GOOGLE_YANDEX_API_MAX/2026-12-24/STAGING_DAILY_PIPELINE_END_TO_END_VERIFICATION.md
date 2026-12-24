# SitesAnalytics Daily pipeline — end-to-end mocked verification

Date: 2026-12-24. Windows DESKTOP-O3FDOA4. All data synthetic; isolated temporary LOCALAPPDATA roots.

## Critical hardening discovered during integration

The initial staging `collector_stages.py` used `startswith()` allowlisting. This was insufficient: a child could emit a line beginning with a safe marker followed by sensitive text, and the complete line would be persisted. Replaced it in staging with strict full-line regular-expression allowlisting, including enumerated project/report labels, numeric counts/statuses, and exact fixed auth status codes.

Tested malicious suffixes appended to GSC, OAuth, API HTTP, YouTube and report markers: 5/5 rejected. Four valid event lines were accepted: 4/4.

## End-to-end Daily success path

Built a temporary SitesAnalytics tree with staged orchestration modules and fake Google/Yandex collector scripts. The fake collectors generated synthetic report JSON containing sensitive sentinel values and emitted both safe events and malicious output. No provider API or real credential was used.

Results:

- `daily_run.py` completed with exit code 0.
- Combined report schema valid and `issues` empty.
- Anomaly report created.
- `last-run.json` recorded successful run.
- `daily_run.py --check` returned success.
- Daily log contained 14 lines and none of seven sentinel values.
- A malicious line `SITES_AUTH_STATUS: AUTH_REQUIRED_INVALID_GRANT PRIVATE_EXCEPTION_SENTINEL` was rejected as a whole; no false auth classification.

## End-to-end auth failure path

Ran a separate synthetic Daily fixture where the Google child emitted the exact fixed marker `SITES_AUTH_STATUS: AUTH_REQUIRED_INVALID_GRANT`, then a private exception sentinel and exited nonzero.

Results:

- Exact auth status marker forwarded.
- Private exception line suppressed.
- `daily_run.py` classified `last-run.json.error` as `AUTH_REQUIRED_INVALID_GRANT`.
- Yandex stage was not started after Google failure.

## Timeout and retry behavior

- `TimeoutExpired` carrying partial stdout/stderr with sensitive sentinels: both suppressed; fixed timeout error emitted.
- Existing YouTube retry behavior: timeout retried once; successful retry safe event forwarded; timeout partial output and stderr suppressed.

## Report equivalence

Previously completed synthetic `report_contract.combine()` and `publish()` equivalence checks passed after excluding only generated timestamps. The first attempted fixture was rejected by the contract because GA4 streams were omitted; the fixture was corrected and the rerun passed. This was a fixture issue, not a production code failure.

## Current verification summary

- 11 staged Python modules compile.
- Collector/API redaction expression tests: 14/14 PASS.
- Combined/anomaly sentinel tests: 3/3 PASS.
- Strict allowlist malicious suffix rejection: 5/5 PASS; valid event acceptance: 4/4 PASS.
- Daily success pipeline: PASS.
- Daily `--check`: PASS.
- Daily auth failure classification: PASS.
- Timeout partial output suppression: PASS.
- YouTube retry behavior: PASS.
- Combine/publish fixture equivalence: PASS.

## Remaining boundaries

- These tests validate a mocked Daily orchestration and synthetic report contract, not actual Google/Yandex API integration.
- No test justifies using real OAuth credentials until the separate token persistence race and auth lock design are implemented and verified.
- Full production source rollout, historical log remediation, retention policy, and CI certification remain outstanding.

## Safety

All code changes and test runs remained in the staging tree or isolated temporary directories. Production source, token, reports, historical logs, scheduled task, and external provider APIs were not modified or accessed.