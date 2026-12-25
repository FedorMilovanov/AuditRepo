# OAuth refresh lifecycle — regression results

Date: 2026-12-24. Windows DESKTOP-O3FDOA4. Staging only.

## Fixes

- Added `auth_health.ensure_ready_and_persist()`: refreshes expired credentials and persists the resulting credentials through `token_store`; does not rewrite still-valid credentials.
- Daily holds `daily.lock`; Combined Report holds `collector.lock`; `collector_stages` passes an internal lock-context marker to the child collector processes. The child persists under the locks already owned by its parent instead of reacquiring them and deadlocking.
- Standalone OAuth and migration paths do not set the marker and therefore acquire `daily.lock` then `collector.lock` themselves.
- `AuthorizedSession` is configured with `refresh_status_codes=()` so an unexpected HTTP 401 cannot silently trigger an in-memory-only refresh. Proactive refresh is performed before API calls and persisted. A late 401 fails closed rather than silently rotating a token that was not saved.

## Verification

Ran four suites together using Python 3.11 in the isolated staging directory:

`python -m unittest -v test_auth_health test_auth_lifecycle test_token_store test_staging_redaction`

Result: 21/21 PASS:

- Existing auth health/classification: 6 tests.
- New lifecycle and lock handoff: 4 tests.
- Token persistence and cross-process concurrency: 5 tests.
- Strict log redaction: 6 tests.

Additional checks:

- `AuthorizedSession` installed library signature supports `refresh_status_codes`: PASS.
- All 18 staged Python modules compile: PASS.
- The only production code paths setting `SITES_ANALYTICS_LOCKS_HELD` are the collector-stage environment propagation and the OAuth child reading it. The third grep match is the regression test.
- Direct synthetic check: expired credentials refresh and persist exactly once; valid credentials are not rewritten.
- Direct synthetic check: all three collector children receive the lock context.
- Direct synthetic check: credential persistence succeeds while the parent already owns both locks, without reacquiring them.

## Scope and limitations

No real Google OAuth refresh, provider API request, real credential access, or production mutation was performed. The tests validate helper behavior and the lock handoff contract with synthetic credentials and mocked child processes. A complete end-to-end Daily → Combined → collector fixture with a fake refresh transport remains to be run.

Production remains HOLD. Do not merge or deploy based on these mocked results alone.

> **Superseded on 2026-12-24:** The test results above validate the rejected parent-lock-marker design and must not be used as current acceptance evidence. The corrected dedicated `auth.lock` design has a separate 25-test regression result and cross-process refresh test documented in [OAUTH_DEDICATED_LOCK_CORRECTION.md](OAUTH_DEDICATED_LOCK_CORRECTION.md).