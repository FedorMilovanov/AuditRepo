# Windows OAuth persistence preflight — verified results

Date: 2026-12-24. Device: DESKTOP-O3FDOA4. All tests used synthetic files only.

## Existing auth-health unit tests

Executed with the installed Python 3.11 interpreter from the SitesAnalytics directory: `python -m unittest -v test_auth_health`.

Result: 6 tests passed, 0 failed. Covered valid credentials, successful in-memory refresh, missing refresh token, invalid_grant classification, transport failure classification, and diagnostic classifier behavior. These tests do not test token-file persistence.

## Windows same-directory atomic replace and ACL

On a synthetic file in a newly created temporary directory, `os.replace` succeeded. `icacls` rule output was captured before and after replacement and matched. This demonstrates preservation of the synthetic file's inherited ACL in this test directory; it does not prove the production token ACL or all Windows security descriptor edge cases.

## Concurrent writer reproduction

12 threads synchronized on a barrier attempted replacement of the same synthetic destination without a lock. Result: 6 PermissionError failures (WinError 5), valid final JSON, no leftover temp files. This is a confirmed reproduction of a Windows concurrent-replace race.

Then the same 12-thread workload serialized through one in-process `threading.Lock`. Result: 0 errors, valid final JSON, no leftover temp files.

Important limitation: a Python threading.Lock only coordinates threads in one process. It does not serialize multiple independent Python processes or scheduled task instances. A production fix must use the existing collector lock or a suitable cross-process lock, and must avoid nested/reentrant deadlock. The existing lock's scope and lifecycle still need inspection.

## Corrected interpretation of earlier experiment

A previous concurrent test printed PASS despite worker-thread exceptions because it did not collect thread exceptions. That result is superseded and must not be used. The barrier-based test above captures and counts exceptions explicitly.

## Decision

Do not modify production yet. First inspect the full `authorize_and_probe.py` and the existing collector-lock implementation/call graph. Then add persistence tests with synthetic credentials: serialization/write/replace failure leaves old file unchanged; temp cleanup; same-directory replace; ACL check; same-process and cross-process writer serialization; lock timeout/recovery. Only then implement a minimal persistence helper under the established lock.

## Safety boundary

No production token contents were read or changed. No OAuth refresh or provider API call was made. No production source, scheduled task, or report was modified.