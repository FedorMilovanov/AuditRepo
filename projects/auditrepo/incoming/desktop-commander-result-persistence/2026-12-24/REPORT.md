# Report — Desktop Commander remote result-persistence

## Finding

### Technical detail

Evidence: upstream `remote-channel.ts` and `device.ts` show the result PATCH is awaited after tool execution; PostgREST fetch failures can carry status 0, and the previous code could issue a second terminal write. The relevant current source candidate is anchored at commit `e93f852341686781decf87857b48b506cec12b6d`.

The original client code treated PostgREST errors as deterministic failures. With Supabase JS 2.90.0, a rejected fetch can be normalized into a resolved PostgREST response with `status: 0`; a response may be lost after the server has committed. The previous fallback could then issue a second terminal `failed` PATCH. A separate caller catch could also report a persistence error as a tool-execution failure after the tool had already returned successfully.

A fresh reproduction occurred during this investigation on Windows 11 / Desktop Commander 0.3.9: the device remained listed Online while Remote Desktop Commander returned `Result could not be stored (TypeError: fetch failed)` for result retrieval on `read_process_output` and `read_file`.

## Implementation

Actual four-file source proposal in upstream PR #1176:

1. `src/remote-device/remote-channel.ts` — typed persistence outcomes; status 0, rejected fetch, 5xx and other ambiguous outcomes never trigger a second terminal PATCH; preserve only the known deterministic HTTP 400 / SQLSTATE 22P05 text-only fallback.
2. `src/remote-device/device.ts` — distinguish successful execution followed by uncertain persistence from genuine tool-execution failure; do not write `failed` or rerun the tool.
3. `test/test-transport-telemetry.js` — cover status 0 before/after commit, HTTP 502, rejected fetch, count 0/null, and lost fallback response.
4. `test/test-remote-transport.js` — cover thrown and returned unknown persistence outcomes after successful execution.

Telemetry capture errors are awaited and swallowed so they cannot create unhandled rejections or alter the persistence outcome.

## Validation

Windows 11 / Node 22.23.1, clean fork checkout:
- `npm run build` — PASS, exit code 0.
- `npm run test:transport:telemetry` — PASS, exit code 0.
- `node test/test-remote-transport.js` — PASS, exit code 0, 0 failing tests.

A later test-only mock cleanup rerun could not be verified because the Remote Desktop Commander result retrieval itself failed with `TypeError: fetch failed`. That failure is recorded as UNKNOWN, not PASS.

Fork-only full coverage workflows:
- #51624916477 — prior head `d37e85fcf98bcf77852c0273bfe565eb0560b242`, Ubuntu and Windows running.
- #51625416669 — latest head `e93f852341686781decf87857b48b506cec12b6d`, Ubuntu and Windows running.

## Safety boundary and open gates

This is client-side safety containment, not transport repair or result recovery. An ambiguous row is left unresolved for backend timeout/reconciliation. Hosted terminal-state, RLS and timeout behavior remain unconfirmed.

PR #1176 is open and ready for upstream review. Official upstream CI has a Codespell `action_required` status; the repository's test workflow requires a maintainer `/test windows` comment for contributor PRs. No production Desktop Commander installation or hosted database was changed. Do not merge or deploy before full-suite results, maintainer review, and backend contract confirmation.
