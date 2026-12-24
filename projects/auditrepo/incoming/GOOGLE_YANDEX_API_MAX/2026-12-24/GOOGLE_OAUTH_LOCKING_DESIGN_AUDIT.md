# Google OAuth persistence — locking and call-graph design audit

Date: 2026-12-24. Source-only inspection on DESKTOP-O3FDOA4.

## Full authorize_and_probe.py findings

- Existing-token path loads `google-token.json`, calls `ensure_ready(c, Request())`, and immediately continues to construct `AuthorizedSession(c)`. It neither persists a refreshed credential nor holds a lock around load/refresh/write.
- First-time interactive authorization writes to a fixed `google-token.tmp` and replaces the token file. This path also has no lock and uses a fixed temp filename.
- `api()` currently returns only `r.get('data', {})`, discarding status/error envelope information.
- The module performs token handling at module execution time. Several scripts load its `api` function with `runpy.run_path`, so loading the module can also trigger credential loading/refresh. This side effect must be preserved or deliberately refactored with careful compatibility tests.

## Existing lock mechanism

`run_lock.py` uses Windows `msvcrt.locking(..., LK_NBLCK, 1)` on byte zero of a lock file. The `exclusive(path)` context manager is cross-process (not merely a threading lock), fails immediately with `RuntimeError('another collector is running')` on contention, and releases in `finally`.

`collect_combined_report.py` holds `collector.lock` around report collection. `research_gsc_ai_w04.py` also holds `collector.lock` before loading `authorize_and_probe.py` via `runpy.run_path`. Therefore adding `collector.lock` acquisition inside the auth helper would cause nested acquisition / self-contention in known call paths.

`migrate_personal_oauth.py` is a separate token writer: it holds `daily.lock` then `collector.lock`, and directly backs up and replaces `google-token.json`. It currently does not share a dedicated token-write lock with the auth helper.

## Recommended minimal design — not implemented

1. Introduce a dedicated `auth.lock` for the token file, separate from `collector.lock` and `daily.lock`.
2. Acquire `auth.lock` around the complete read → refresh → serialize → atomic replace sequence. Do not acquire `collector.lock` from inside the auth helper.
3. Use a unique same-directory temporary file, flush and fsync, then `os.replace`; clean temporary files on all failures. Preserve inherited ACL by same-directory creation; still validate with a controlled Windows fixture.
4. Ensure every token writer, including `migrate_personal_oauth.py`, uses the same `auth.lock` around backup/write/replace. Keep existing outer lock order (`daily.lock` then `collector.lock` then `auth.lock`) consistent; never acquire these in reverse order.
5. Handle lock contention with a bounded wait/timeout rather than immediate opaque failure, but preserve fail-closed behavior and never silently use stale credentials after a failed refresh.
6. Replace fixed `google-token.tmp` with unique temp files to avoid collisions between first-time auth processes.
7. Add tests for multi-process contention, serialization/write/replace failures, prior-file preservation, ACL equality, temp cleanup, and import/runpy compatibility.

## Windows experiment status

- Existing auth-health unit tests: 6/6 PASS.
- Unlocked 12-thread replacement: confirmed WinError 5 race.
- Same-process threading lock: 0 errors in the synthetic test, but insufficient for multiple processes.
- Synthetic same-directory replacement preserved `icacls` output.
- A three-round cross-process test using the existing `run_lock.exclusive` was started, but its remote call had not returned at the time this note was prepared. Cross-process lock behavior is therefore not yet independently certified by this experiment, despite the source using `msvcrt.locking`.

## Decision and safety boundary

No production code changed. No token contents were read, refreshed, or written. No Google API request was sent. The stored token was previously found not valid; do not invoke refresh until the persistence implementation and tests are complete. This document is a design audit, not a production fix.