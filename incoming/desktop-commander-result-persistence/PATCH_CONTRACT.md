# Result persistence contract

## Typed outcomes

| PostgREST response | Outcome | Terminal fallback |
|---|---|---|
| error=null, count=1 | confirmed | no |
| error=null, count=0 | not_applied | no |
| error=null, count=null | unconfirmed | no |
| status=0 / fetch rejected | unknown | never |
| HTTP 5xx / gateway error | unknown | never |
| HTTP 400 + SQLSTATE 22P05 on completed result write | rejection_reported only if text-only failed receipt is confirmed | narrowly allowed |
| other HTTP/server errors | unknown unless backend contract proves no commit | no |

## Caller separation

1. A tool-execution exception occurs before a successful result exists: the existing failed-result write remains valid.
2. A tool has returned successfully but result persistence fails or is ambiguous: record persistence uncertainty only. Do not call the tool-execution failure reporter, do not send a second terminal failed PATCH, and do not rerun the tool.
3. Telemetry capture failure must not create an unhandled rejection or alter the persistence result.
4. An ambiguous row is left for backend timeout/reconciliation; this client patch does not claim to recover it.

## Required regression tests

1. Successful one-row update.
2. Known deterministic PostgreSQL 22P05 rejection; preserve text-only fallback.
3. PostgREST status=0 after commit; exactly one PATCH and completed row remains completed.
4. PostgREST status=0 before commit; exactly one PATCH and outcome remains unknown.
5. HTTP 502 after possible commit; no fallback.
6. Rejected fetch promise; no fallback.
7. count=0 is surfaced as not_applied.
8. count=null is surfaced as unconfirmed.
9. Fallback receipt response lost; no recursive retry.
10. Genuine tool-execution exception still writes failed exactly once.
11. Persistence exception after successful tool return does not call failure reporter.
12. Returned unknown persistence outcome does not call failure reporter.

## Acceptance

- TypeScript build succeeds.
- `npm run test:transport:telemetry` passes.
- `node test/test-remote-transport.js` passes.
- Full coverage suite passes on Windows and Ubuntu (plus official upstream CI).
- Maintainer confirms or documents hosted terminal-state / RLS / timeout semantics.
- Windows validation confirms no tool re-execution and no completed-to-failed overwrite.
- Do not install on the production device or claim task completion until the above checks and review are complete.
