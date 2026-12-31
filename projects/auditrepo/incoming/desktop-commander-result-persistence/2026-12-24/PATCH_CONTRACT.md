# Patch contract — result persistence

## Typed outcomes

| PostgREST response | Outcome | Terminal fallback |
|---|---|---|
| error=null, count=1 | confirmed | no |
| error=null, count=0 | not_applied | no |
| error=null, count=null | unconfirmed | no |
| status=0 / fetch rejected | unknown | never |
| HTTP 5xx / gateway error | unknown | never |
| HTTP 400 + SQLSTATE 22P05 on completed result write | rejection_reported only if text-only failed receipt is confirmed | narrowly allowed |
| HTTP 413 (Request Entity Too Large) | rejection_reported only if small text-only fallback is confirmed | narrowly allowed |
| other HTTP/server errors | unknown unless backend contract proves no commit | no |

## Caller separation

1. A tool-execution exception before a successful result exists may use the existing failed-result write.
2. If the tool returned successfully but persistence fails or is ambiguous, record uncertainty only. Do not call the tool-execution failure reporter, do not send a second terminal failed PATCH, and do not rerun the tool.
3. Telemetry capture failure must not create an unhandled rejection or alter the persistence result.
4. Ambiguous rows are left for backend timeout/reconciliation; the client patch does not claim to recover them.

## Required regression tests

1. Successful one-row update.
2. Deterministic PostgreSQL 22P05 rejection; preserve text-only fallback.
3. Status 0 after commit; exactly one PATCH and completed row remains completed.
4. Status 0 before commit; exactly one PATCH and outcome remains unknown.
5. HTTP 502 after possible commit; no fallback.
6. Rejected fetch promise; no fallback.
7. count=0 surfaced as not_applied.
8. count=null surfaced as unconfirmed.
9. Fallback receipt response lost; no recursive retry.
10. Genuine tool-execution exception writes failed exactly once.
11. Persistence exception after successful tool return does not call failure reporter.
12. Returned unknown persistence outcome does not call failure reporter.

## Privacy and fallback payload checks

- Arbitrary PostgREST error messages and exception text must not appear in telemetry or console logs.
- Normalized error codes are accepted only when they match `[A-Z0-9_]{1,32}`.
- The 22P05 and 413 fallback writes must omit the original `result` property and contain only a short fixed `error_message`.

## Acceptance

- TypeScript build succeeds.
- `npm run test:transport:telemetry` passes.
- `node test/test-remote-transport.js` passes.
- `node test/test-transport-tool-call-telemetry.js` passes with separate expected and recorded payload snapshots.
- Full coverage suite passes on Windows and Ubuntu, plus official upstream CI.
- Maintainer confirms or documents hosted terminal-state / RLS / timeout semantics.
- Windows validation confirms no tool re-execution and no completed-to-failed overwrite.
- Do not install on production or claim completion until checks and review are complete.
