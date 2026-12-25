# OAuth refresh lifecycle and Daily → Collector lock handoff

Date: 2026-12-24. Windows DESKTOP-O3FDOA4. Staging only.

## Newly discovered lifecycle defect

`collect_google_report.py` imports `authorize_and_probe.py` with `runpy`. That module loads `google-token.json`, calls `auth_health.ensure_ready()`, and refreshes an expired credential in memory. Before this pass, the refreshed credentials were not persisted. A successful refresh could therefore be lost at process exit.

## Lock ownership finding

`daily_run.py` owns `daily.lock` while running the combined collector. `collect_combined_report.py` owns `collector.lock` while running the staged Google/YouTube/Yandex child processes. A child attempting to reacquire those same locks would wait on locks held by its parent.

## Staging changes

1. Added `auth_health.ensure_ready_and_persist()`: it calls the existing refresh classifier and persists only when credentials were expired and refreshed. Valid credentials are not needlessly rewritten.
2. Extended `token_store.persist_credentials(..., locks_held=False)`. Standalone OAuth/migration paths acquire `daily.lock` then `collector.lock`; an orchestrated collector child can write under the parent's already-held locks without attempting to reacquire them.
3. `collector_stages.collect_stages()` now passes `SITES_ANALYTICS_LOCKS_HELD=1` to its three child processes. This marker is only set by the orchestration layer after Combined Report has acquired the collector lock while Daily owns its lock.
4. Staging `authorize_and_probe.py` uses `ensure_ready_and_persist()` and passes the parent-lock context to the shared store.
5. Configured `AuthorizedSession(..., refresh_status_codes=())` so an unexpected 401 cannot silently refresh credentials only in memory. Normal proactive refresh happens before API collection and is persisted through the shared store. If a token unexpectedly expires during a long collection, the request fails rather than silently losing a second refresh.

## Direct verification performed

- Expired synthetic credentials: refresh called once and shared persistence called once.
- Valid synthetic credentials: no refresh and no unnecessary write.
- All three collector child stages receive the parent-lock marker.
- Token write with both parent-owned locks held completes without attempting lock reacquisition.
- Existing `test_staging_redaction.py`: 6/6 PASS.
- Existing `test_token_store.py`: 5/5 PASS, including 12 independent writer processes, backup integrity, atomic replacement failure, path containment, and lock wait.
- All staged Python modules compiled after the lifecycle changes.

## Important caveats

- The lifecycle helper tests use synthetic credentials and mocks; no Google OAuth refresh request was sent.
- The 401 behavior is intentionally fail-closed. A 401 during collection will fail that collection and require the next run/operator action; it will not silently refresh without persistence.
- The `SITES_ANALYTICS_LOCKS_HELD` environment marker is an internal orchestration contract. Before production rollout, audit all callers of `collect_stages()` and ensure it is only invoked while both parent locks are actually held. Standalone callers must not set the marker.
- No production file, real token, lock, report, schedule, or historical log was modified.

## Remaining

Run a complete synthetic Daily → Combined → child process fixture with an expired mock credential and a fake refresh transport; assert that the new credential is atomically persisted exactly once, the API requests use the refreshed credential, and no lock deadlock occurs. Then audit every `collect_stages()` caller, execute the entire regression suite, and obtain CI. Production remains HOLD.

> **Superseded on 2026-12-24:** The `SITES_ANALYTICS_LOCKS_HELD` parent-lock-marker design described above was rejected after auditing GEO Research and other `runpy` callers that already hold `collector.lock`. Do not implement or rely on that design. The corrected candidate is documented in [OAUTH_DEDICATED_LOCK_CORRECTION.md](OAUTH_DEDICATED_LOCK_CORRECTION.md): a dedicated `auth.lock` covering token read → refresh → atomic persist. Production remains unchanged.