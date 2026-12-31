# OAuth token lifecycle — dedicated auth.lock correction

Date: 2026-12-24. Workstation: DESKTOP-O3FDOA4. Staging only; production remains untouched.

## Why the first lock handoff design was rejected

The initial staging proposal propagated `SITES_ANALYTICS_LOCKS_HELD=1` from Daily → Combined Collector to its three child processes, and allowed the token writer to bypass daily/collector lock acquisition. That covered the Daily collector path but did not cover other real callers.

Read-only source search found `research_gsc_ai_w04.py` and `research_ai_referrals_w03.py` both acquire `collector.lock` and then call `runpy.run_path(authorize_and_probe.py)`. Several other scripts load the same helper through `runpy`; some additional scripts acquire Daily/Collector locks. A helper that tries to acquire `collector.lock` internally can self-contend in these existing call paths. A special environment marker for only the Combined Collector is therefore the wrong abstraction.

## Corrected staging design

Use one dedicated cross-process `auth.lock` for the shared `google-token.json` lifecycle. The auth helper does not acquire `daily.lock` or `collector.lock`, so it can safely run whether or not its caller already owns either orchestration lock.

More importantly, the lock must cover the entire critical section:

`auth.lock → read token file → validate/refresh → atomic persist refreshed credentials → release auth.lock`

Locking only the final write is insufficient: two processes could both load an expired token, refresh concurrently, and race if the provider rotates refresh tokens. The corrected staging helper `auth_health.load_ready_credentials()` acquires `auth.lock` before loading the file and retains it through refresh and atomic persistence. A second process waits, then reads the already-refreshed file and avoids a second refresh.

`token_store.persist_credentials()` uses the same `auth.lock` for all ordinary writes. The first-time OAuth flow and migration writer use this shared store. The staged migration path retains its existing outer `daily.lock → collector.lock` order and acquires `auth.lock` only for the final token replacement. No path acquires daily/collector locks from inside the auth helper.

The earlier `SITES_ANALYTICS_LOCKS_HELD` bypass and collector-stage marker have been removed from the corrected staging tree.

## New verification

Regression command:

`python -m unittest -v test_auth_health test_auth_lifecycle test_token_store test_staging_redaction`

Result: 25/25 PASS:

- Auth-health classification: 6 tests.
- OAuth lifecycle: 8 tests, including competing refreshers in separate OS processes.
- Atomic token store: 5 tests, including 12 independent writer processes and wait on `auth.lock`.
- Output redaction: 6 tests.

Additional checks:

- 18/18 staged Python modules compile.
- Installed `AuthorizedSession` supports `refresh_status_codes`; implicit 401 refresh remains disabled in the staging helper.
- The auth helper successfully writes while its caller already holds `collector.lock`.
- A competing-process test starts two Python processes against the same expired synthetic token; final token version increments exactly once, proving the read-refresh-write critical section is serialized across processes on this Windows workstation.
- The migration script staging copy calls the same `persist_credentials()` helper; its former fixed temp-file write has been removed in the staging copy.

## End-to-end fixture status

The first review-panel rerun failed before the collector started. Its temporary fixture had accidentally been modified by a diagnostic PowerShell replacement that inserted a literal `\`-escaped newline marker (`\`n) into `collector_stages.py`, producing a Python `SyntaxError`. This was a test-harness instrumentation defect, not an OAuth lock or token-refresh failure. The failed run did not refresh the synthetic token.

After restoring the unmodified, successfully compiled staging `collector_stages.py`, reran the flow twice:

1. Repaired original temporary fixture: Daily exit 0; token valid/version 1; Combined and Anomaly reports present. Its backup count was 2 because the directory already contained a backup from earlier fixture attempts, so this run is not used as the clean backup-count proof.
2. **Fresh independent temporary directory**, freshly initialized with an expired synthetic token and no prior backups:
   - Daily exit code 0; status `ok`.
   - Synthetic token version 0 → 1; valid after refresh.
   - Exactly one backup created.
   - Google, YouTube, and Yandex collector stages all completed.
   - Combined schema-2 report published with issue_count 0.
   - Anomaly report created and referenced by Daily state.
   - Read-only `daily_run.py --check` returned exit code 0 and `scheduled_ok=true`.

This is a clean synthetic expired-token → Daily completion and health-check proof for the corrected dedicated `auth.lock` design. The collectors use synthetic fixture data; no real Google/Yandex endpoint or real OAuth credential was used.

## Independent revalidation — 2026-12-25

The previously reported failed review-panel execution was recovered and its exact cause confirmed from the isolated fixture log: a diagnostic PowerShell edit had inserted a literal `\`n sequence into the temporary `collector_stages.py`, causing a Python `SyntaxError` before collector execution. This was not a failure of the auth-lock implementation.

The separate fresh fixture `daily-authlock-final-564537b931a34f78bbdb7d90793d68be` was then inspected directly on DESKTOP-O3FDOA4:

- `last-run.json`: status `ok`, exit code 0.
- Expected report end: `2026-12-20`; combined schema-2 report exists and is fresh.
- Anomaly report exists and is referenced by Daily state.
- Synthetic token metadata only: `valid=true`, version `1`; exactly one backup file.
- Read-only `daily_run.py --check`: `scheduled_ok=true`, exit code 0.
- Daily log shows Google, YouTube, and Yandex stages completed and `REPORT PASS issue_count 0`.

The regression suite was also executed again on the workstation: 25 tests passed in 1.181 seconds; all 18 staging Python modules compiled; the installed `AuthorizedSession` supports `refresh_status_codes` and implicit 401 refresh remains disabled.

No token values were printed or copied. This is a mocked synthetic E2E; it does not prove live provider connectivity or production OAuth readiness.

## Safety

All tests use synthetic credentials and temporary directories. No live token, OAuth refresh endpoint, Google/Yandex provider API, scheduled task, report, or production source was modified during this research validation. The staging tree is not a production deployment. On 2026-12-25 the owner separately approved merging PR #807 and a controlled production rollout; this approval does not convert synthetic tests into proof of live provider connectivity and does not authorize credential rotation, scope changes, or an unbounded production collection.

## Decision

Reject the earlier parent-lock-marker design. Retain the dedicated `auth.lock` design as the accepted candidate architecture. The clean expired-token Daily E2E rerun, final code review, and regression suite are complete. PR #807 has separate owner approval for documentation merge. Production rollout remains a distinct controlled operation: create a verified backup, confirm no active collector or scheduler process, apply only reviewed auth/token-store changes, run local tests, and preserve a tested rollback path. Live provider connectivity and production OAuth behavior remain unverified until a bounded read-only production check succeeds.