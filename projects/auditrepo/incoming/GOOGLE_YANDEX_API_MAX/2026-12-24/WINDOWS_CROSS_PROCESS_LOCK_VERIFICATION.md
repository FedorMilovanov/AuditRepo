# Windows cross-process lock verification

Date: 2026-12-24. Device: DESKTOP-O3FDOA4. Synthetic temporary lock file only.

Executed three rounds. In each round two independent Python 3.11 child processes concurrently attempted to enter the existing `run_lock.exclusive()` context using the same synthetic lock file.

Results per round: exactly one process acquired the lock and exited 0; the other was denied with `RuntimeError('another collector is running')` and exited 1. All three rounds passed.

This independently confirms that the current `msvcrt.locking` implementation serializes independent processes on this Windows machine. It is suitable as the primitive for a dedicated `auth.lock`, provided lock ordering and all token writers are handled consistently.

Limitations: the test verifies the primitive, not integration with Google OAuth or the full collector process tree. It does not justify acquiring `collector.lock` inside the auth helper. A dedicated auth lock remains necessary to avoid nested collector-lock acquisition in known runpy call paths.

No production token, lock file, script, scheduled task, or provider API was touched.