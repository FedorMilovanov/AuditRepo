# Report — Desktop Commander remote result-persistence

## Finding

### Technical detail

Evidence: upstream `remote-channel.ts` and `device.ts` show the result PATCH is awaited after tool execution; PostgREST fetch failures can carry status 0, and the previous code could issue a second terminal write. The relevant current source candidate is anchored at commit `178002243c56c276ee33453742f9055dc001a13c`.

The original client code treated PostgREST errors as deterministic failures. With Supabase JS 2.90.0, a rejected fetch can be normalized into a resolved PostgREST response with `status: 0`; a response may be lost after the server has committed. The previous fallback could then issue a second terminal `failed` PATCH. A separate caller catch could also report a persistence error as a tool-execution failure after the tool had already returned successfully.

A fresh reproduction occurred during this investigation on Windows 11 / Desktop Commander 0.3.9: the device remained listed Online while Remote Desktop Commander returned `Result could not be stored (TypeError: fetch failed)` for result retrieval on `read_process_output` and `read_file`.

## Implementation

Actual four-file source proposal in upstream PR #1176:

1. `src/remote-device/remote-channel.ts` — typed persistence outcomes; status 0, rejected fetch, 5xx and other ambiguous outcomes never trigger a second terminal PATCH; preserve small text-only fallbacks only for known deterministic HTTP 400 / SQLSTATE 22P05 and HTTP 413 rejections; both fallback payloads omit the rejected result.
2. `src/remote-device/device.ts` — distinguish successful execution followed by uncertain persistence from genuine tool-execution failure; do not write `failed` or rerun the tool.
3. `test/test-transport-telemetry.js` — cover status 0 before/after commit, HTTP 502, rejected fetch, count 0/null, and lost fallback response.
4. `test/test-remote-transport.js` — cover thrown and returned unknown persistence outcomes after successful execution.

Telemetry capture errors are awaited and swallowed so they cannot create unhandled rejections or alter the persistence outcome. Arbitrary backend/exception messages are excluded from telemetry and console logs; telemetry uses a fixed outcome, HTTP status, and a validated short code.

## Validation

Windows 11 / Node 22.23.1, clean fork checkout:
- `npm run build` — PASS, exit code 0.
- `npm run test:transport:telemetry` — PASS, exit code 0.
- `node test/test-remote-transport.js` — PASS, exit code 0, 0 failing tests.

A later test-only mock cleanup rerun could not be verified because the Remote Desktop Commander result retrieval itself failed with `TypeError: fetch failed`. That failure is recorded as UNKNOWN, not PASS.

Targeted CI:
- #51627268646 — head `ae2d309`; targeted tests PASS on Ubuntu and Windows.
- #51628287624 — head `bbb05f4`; targeted tests PASS on Ubuntu and Windows.
- Latest head `178002243c56c276ee33453742f9055dc001a13c`: targeted run #51633504877 queued/running on Ubuntu and Windows.

### Local Windows full-suite test stage

On preceding source head `0fb3e2c`, the Windows coverage test stage completed 272 modules: 269 passed, 3 failed. A path-limited `git diff origin/main...HEAD` confirmed that the failing tests and related source/workflow files are unchanged by this PR:
- `test-powershell-profile.js`: four Windows PowerShell 5.1 checks allow a `net` command despite a profile alias to `net.exe`; PowerShell 7 passes those cases. This may be a separate command-guard/security issue.
- `test-release-alpha-promotion.js`: its Node regular expression does not match the CRLF checkout of `.github/workflows/release.yml`; the same pattern matches LF content.
- `test-runner-arguments.js`: the nested threadpool repro inherits `UV_THREADPOOL_SIZE=16`, which that repro explicitly requires to be unset.

These are outside the persistence patch and are not changed here. The integration stage passed 5/5 tests; the package/MCPB telemetry-load repro also passed its npm tarball install/import and MCPB bundle import checks. The overall local coverage command was still in its separate repro phase at the time of this note; no final command exit code is claimed. Full-suite acceptance remains open until latest-head coverage is green or maintainers explicitly disposition the unrelated failures.

### GitHub full coverage

- Superseded runs #51624916477, #51625416669, #51627273354, #51628292111, #51633243846, #51633374037 and #51633522664 were cancelled after candidate changes or to prioritize targeted validation.
- Latest-head full coverage has not yet been re-dispatched; targeted run #51633504877 is prioritized first.

A separate upstream report, issue #1054, describes calls completing on the device while results never reach one client, including repeated `still running` responses and recovery after restarting the bridge. That is a result-delivery/bridge symptom, not evidence that the database write failed. This PR #1176 is intentionally narrower: it prevents unsafe terminal overwrites after uncertain persistence and does not claim to repair delivery or recover lost results.

## What the public repository documents about retention

The upstream `docs/mqtt-doorbell.md` further states that a successful claim requires a returned row, recovery scans only unexpired `pending` calls, and `tool_call_completed` is emitted before result persistence. It explicitly warns that device completion alone does not confirm the result was saved. Therefore the client must not equate execution success with persisted delivery, and the documented reconnect recovery path does not pick up a row that remains `executing`.

The upstream README states that terminal `mcp_remote_calls` rows are eligible for deletion shortly after completion (after one minute), with a one-hour creation-time backstop. This documents retention/cleanup, not a recovery contract: it does not establish how an `executing` row is transitioned after an ambiguous write, whether late completion writes are rejected, or the effective hosted RLS/terminal-state compare-and-set rules. Those remain maintainer/backend questions.

## Safety boundary and open gates

This is client-side safety containment, not transport repair or result recovery. An ambiguous row is left unresolved for backend timeout/reconciliation. Hosted terminal-state, RLS and timeout behavior remain unconfirmed.

PR #1176 is open and ready for upstream review. Official upstream CI has a Codespell `action_required` status; the repository's test workflow requires a maintainer `/test windows` comment for contributor PRs. No production Desktop Commander installation or hosted database was changed. Do not merge or deploy before full-suite results, maintainer review, and backend contract confirmation.
