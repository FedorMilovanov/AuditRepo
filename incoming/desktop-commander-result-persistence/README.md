# Desktop Commander remote result-persistence safety fix

Upstream: [wonderwhy-er/DesktopCommanderMCP](https://github.com/wonderwhy-er/DesktopCommanderMCP)
Target release under investigation: 0.3.9
Owner fork: [FedorMilovanov/DesktopCommanderMCP](https://github.com/FedorMilovanov/DesktopCommanderMCP)
Implementation branch: `fix/ambiguous-result-persistence-20261224`
Upstream contribution: [PR #1176](https://github.com/wonderwhy-er/DesktopCommanderMCP/pull/1176)
Original report: [Issue #1109](https://github.com/wonderwhy-er/DesktopCommanderMCP/issues/1109)

## Candidate behavior

- `updateCallResult` returns `confirmed`, `not_applied`, `unconfirmed`, `unknown`, or `rejection_reported`.
- PostgREST `status: 0`, a rejected fetch, HTTP 5xx, and other ambiguous responses do not trigger a second terminal PATCH.
- Preserve the historical text-only fallback only for the known deterministic HTTP 400 / SQLSTATE 22P05 JSONB rejection.
- If a tool has already executed successfully but result persistence is uncertain, do not call the tool-execution failure reporter and do not write `failed`.
- Genuine tool-execution exceptions retain the existing `failed` path.
- Never re-execute a tool to recover its result.
- Persistence telemetry failures are swallowed and cannot create unhandled rejections or change the persistence outcome.

## Source fingerprints

The two files below are byte-identical between upstream `main` and tag `v0.3.9`; the device file differs elsewhere, but the patched call-site block is identical.

- `src/remote-device/remote-channel.ts`: `48789132b03c0a94e886a38827a584d732318ef7`
- `src/remote-device/device.ts` main: `078a79b63e89be64c188ed93a3e9e85d941ff2ff`
- `src/remote-device/device.ts` v0.3.9: `876f3ad80cf9f228187dd8cdb2c7b36b747824`
- `test/test-transport-telemetry.js`: `b92e63db83fa0f855491bc83581f79a8298958e1`
- `test/test-remote-transport.js`: `4fcfb9f837c195bb22df93c1b6884c8916a3cbc2`

## Validation evidence

### Confirmed on Windows 11 / Node 22.23.1

- `npm run build`: PASS, exit code 0.
- `npm run test:transport:telemetry`: PASS, exit code 0.
- `node test/test-remote-transport.js`: PASS, exit code 0; 0 failing tests.

The targeted tests were run on the clean fork checkout. A later test-only mock cleanup rerun had an unconfirmed tool-result retrieval because the installed 0.3.9 Remote Desktop Commander itself returned `Result could not be stored (TypeError: fetch failed)`. This is a fresh reproduction of the incident, not a test assertion failure.

### Full suite

Fork-only validation workflow `.github/workflows/validate-result-persistence.yml` runs the full coverage suite and targeted tests on Ubuntu and Windows, with telemetry disabled and dependency lifecycle scripts suppressed.

- Run #51624916477: prior candidate head `d37e85fcf98bcf77852c0273bfe565eb0560b242`; running.
- Run #51625416669: latest candidate head `e93f852341686781decf87857b48b506cec12b6d`; running.

The helper workflow exists only in the owner fork and is not part of upstream PR #1176.

## Current safety boundary

This is client-side safety containment, not a transport repair or result-recovery worker. Ambiguous writes are left unresolved; backend timeout/reconciliation owns their eventual state. The hosted backend's terminal-state, RLS, and timeout contract is not yet confirmed.

The PR is open and ready for review. Upstream CI currently reports Codespell `action_required`; the upstream repository requires a maintainer `/test windows` comment for contributor PRs. No production Desktop Commander installation or hosted database has been changed.

Do not merge or deploy until the latest full suite, upstream maintainer review, and backend contract review are complete.
