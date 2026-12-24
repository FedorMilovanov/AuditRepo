# Desktop Commander remote result-persistence patch candidate

Target: wonderwhy-er/DesktopCommanderMCP, main (same relevant blobs as v0.3.9 at review time).

## Candidate behavior

- updateCallResult returns one of: confirmed, not_applied, unconfirmed, unknown, rejection_reported.
- status=0 or a rejected fetch is an ambiguous commit. Never send a second terminal PATCH.
- Preserve the historical text-only fallback only for the recognized deterministic HTTP 400 / SQLSTATE 22P05 JSONB rejection.
- If the tool already executed successfully but result persistence is uncertain, do not call reportToolCallFailure and do not write failed.
- Genuine tool-execution exceptions still use the existing failed-result path.
- Never re-execute a tool to recover its result.

## Exact source fingerprints reviewed

- src/remote-device/remote-channel.ts: 48789132b03c0a94e886a38827a584d732318ef
- src/remote-device/device.ts: 078a79b63e89be64c188ed93a3e9e85d941ff2ff
- test/test-transport-telemetry.js: b92e63db83fa0f855491bc83581f79a8298958e1

## Validation boundary

Standalone behavioral model: 10/10 PASS.
TypeScript helper strict compilation: PASS.
A guarded source patcher is attached to the ChatGPT conversation as dc-result-persistence-patch-candidate.zip; it is not included in this repository branch.

Not yet validated: applying against a full upstream checkout, upstream build/test suite, hosted DB semantics, Windows runtime, or production device. Do not treat this candidate as merged or deployed.
