# DOC MAP — bible-bot

Canonical model: `../../AUDITREPO_OPERATING_MODEL.md`.

| Fact | Owner |
|---|---|
| Source, tests, `render.yaml`, Telegram/Mongo lifecycle | `FedorMilovanov/bible-bot` |
| Live Render service settings, deploys, logs, metrics | Render control plane |
| Current verified necessary work | `verified/MASTER_BUG_MATRIX.md` |
| Significant current evidence | `verification/` / `reverify/` |
| Optional future work | `WORK_QUEUE.md` |

The former Render settings mismatch is closed by Product issue #128. Do not rewrite healthy readiness endpoints to compensate for a new platform mismatch without a fresh live witness; if one appears, open a bounded current check instead of reviving the retired row.

## Arena tooling (W17, 2026-12-14)

For reusable Arena environment instructions, start at [AuditRepo README](../../README.md), then [Environment & Capability Guide](../../references/ARENA_AGENT_MASTER_PROMPT.md) §5.2 and [Capability Matrix](../../references/CAPABILITY_MATRIX.md). Keep project-specific constraints in this file; dated wave reports are evidence and navigation, not a second set of instructions.
