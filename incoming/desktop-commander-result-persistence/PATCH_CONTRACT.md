# Result persistence contract

## Typed outcomes

| PostgREST response | Outcome | Terminal fallback |
|---|---|---|
| error=null, count=1 | confirmed | no |
| error=null, count=0 | not_applied | no |
| error=null, count=null | unconfirmed | no |
| status=0 / fetch rejected | unknown | never |
| HTTP 400 + SQLSTATE 22P05 on completed result write | rejection_reported only if text-only failed receipt is confirmed | narrowly allowed |
| other HTTP/server errors | unknown unless backend contract proves deterministic rejection | no |

## Caller separation

1. A tool-execution exception occurs before a successful result exists: the existing failed-result write remains valid.
2. A tool has returned successfully but result persistence fails or is ambiguous: record persistence uncertainty only. Do not call the tool-execution failure reporter, do not send a second terminal failed PATCH, and do not rerun the tool.

## Required regression tests

1. Successful one-row update.
2. Known deterministic PostgreSQL 22P05 rejection; preserve text-only fallback.
3. PostgREST status=0 before commit; exactly one PATCH.
4. Commit applied but response lost; completed row remains completed, exactly one PATCH.
5. count=0 is surfaced as not_applied.
6. count=null is surfaced as unconfirmed.
7. Rejected fetch promise is surfaced as unknown, no fallback.
8. HTTP 5xx after possible commit is surfaced as unknown, no fallback.
9. Fallback receipt response lost; no recursive retry.
10. Genuine tool-execution exception still writes failed exactly once.

## Acceptance

- Build succeeds.
- npm run test:transport:telemetry passes.
- Full upstream CI passes.
- Maintainer confirms or documents hosted terminal-state / RLS semantics.
- Windows validation confirms no tool re-execution and no completed-to-failed overwrite.
