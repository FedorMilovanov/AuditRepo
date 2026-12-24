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

The first dedicated-lock Daily fixture attempt failed because the synthetic fake credential refreshed its backing JSON but did not update its own in-memory `refresh_token` attribute; the test's post-refresh assertion then failed. This was a fixture defect, not an OAuth lock failure.

After correcting the fake credential, reran from a fresh expired synthetic token through the real staged Daily → Combined → collector orchestration:

- Daily process exit code: 0.
- Synthetic credential version: 0 → 1; refresh persisted.
- Exactly one backup file created.
- Google, YouTube, and Yandex collector stages all completed.
- Combined schema-2 report published with issue_count 0.
- Anomaly report created and referenced by Daily state.
- Parent Daily/Collector locks and dedicated auth lock coexisted without deadlock.

A separate follow-up `daily_run.py --check` invocation did not return a retrievable Desktop Commander result because of a remote transport failure; do not count that check as verified in this fixture.

This is a clean synthetic expired-token → Daily completion test for the corrected design. It does not call real Google/Yandex endpoints or validate a real OAuth refresh token.

## Safety

All tests use synthetic credentials and temporary directories. No live token, OAuth refresh endpoint, Google/Yandex provider API, scheduled task, report, or production source was modified. The staging tree is not a production deployment. No PR merge is authorized by these results.

## Decision

Reject the earlier parent-lock-marker design. Retain the dedicated `auth.lock` design as the candidate architecture, subject to the clean expired-token Daily E2E rerun, final code review, CI, and explicit owner approval before any production change.