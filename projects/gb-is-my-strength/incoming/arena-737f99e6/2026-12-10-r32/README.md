# R32 · CSS v4 parser review — negative controls

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Role: AUDIT / RED TEAM; Project: `gb-is-my-strength`.
- Date: 2026-12-10.
- AuditRepo base: `13da592e8ec17838eef0bc4c0beb00f7721c1fd6` (post-#883).
- Evidence anchor: Product read-only commit `475e575d387399f5a846abfe44b98f1610378f2d`; validator blob `b4be42b05fad16aeb1430aaee45cf979ec65c095`; exact v4 validator SHA-256 `eecd2027d03f3fd95908932dcc50cc91d8b79c14e9dc2756de47ff1e58b40d0c`.
- Scope: isolated temporary copies only. Product, foreign research and the shared MASTER matrix are read-only.

## Files

- `REPORT.md` — parser-review method, real-root results, negative witnesses and disposition.
- `evidence/css-v4-parser-review.json` — source integrity, exact validator identity, raw fixture/probe results and open requirements.

## Method

Archive the exact Product commit without checkout, verify its blob IDs and SHA-256 values, reconstruct only the validator from the recorded v4 transformation, and verify the resulting validator hash. Run the original contract control, real roots and ten synthetic parser probes against both validators. The review is same-agent source-gate evidence, not independent acceptance.

## Status

The parser review is complete with negative findings. CSS v4 remains **EXPERIMENTAL / NOT ACCEPTED**. Owner review of the `18.0→18.6` baseline simulation and independent negative-control acceptance remain open; no Product or shared MASTER edit was made.
