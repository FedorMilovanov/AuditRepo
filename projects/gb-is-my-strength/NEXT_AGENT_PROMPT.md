# GB project context — legacy NEXT AGENT compatibility entrypoint

This file is retained for older agents and links. It is **not** a global exact-authority mirror and must not be updated after every Product commit. For a fresh Arena session, an ordinary owner assignment and current project rules suffice; apply the common principles in [ARENA_CORE_PROMPT.md](../../references/ARENA_CORE_PROMPT.md). Use this file as the GB project read-first map and scope context, not a second universal prompt.

## Read first

1. [`../../AUDITREPO_OPERATING_MODEL.md`](../../AUDITREPO_OPERATING_MODEL.md)
2. [`DOC_MAP.md`](./DOC_MAP.md)
3. [`verified/MASTER_BUG_MATRIX.md`](./verified/MASTER_BUG_MATRIX.md) — current verified necessary work only
4. [`verified/SYSTEM_THEMES.md`](./verified/SYSTEM_THEMES.md) — causal context when the selected work is systemic
5. [`WORK_QUEUE.md`](./WORK_QUEUE.md) — optional/unproven improvements only; it is not an active-backlog authority

The MASTER is read before `WORK_QUEUE.md`. Optional work must not displace verified current work merely because it appears earlier in a compatibility prompt.

## Before Product work

- choose one current MASTER unit, or an owner-selected optional Work Queue item when no verified repair is being taken;
- read only the historical evidence needed for that selected scope;
- inspect the current Product owner, open PRs and applicable rules directly in `FedorMilovanov/gb-is-my-strength`;
- current-check the selected claim on one exact Product anchor before mutation;
- classify the result using the canonical current-check outcomes in `PROJECT_META.yml`;
- use checks proportionate to the diff and claim.

A historical/raw/suspected row is not repair authority. A Product repair requires a current confirmed problem with a bounded semantic owner.

`scripts/` in Product carries the gates that decide what counts as verified, so an AuditRepo auditor does not commit to it. A repair there is **proposed** with the exact diff and the mutation that should fail before it; the Product owner applies it. This applies to any file whose purpose is to decide pass/fail, not only `scripts/`.

## AuditRepo update rule

Update AuditRepo only when classification, evidence, selected priority, system understanding, owner decision or closure materially changes.

Do **not** update this file solely to copy:

- latest Product HEAD;
- rollback SHA;
- workflow run IDs;
- artifact digests;
- branch inventory;
- every newly merged independent PR.

## Closing work

Any bounded scope is allowed:

- one small finding;
- a duplicate cluster;
- a route package;
- one systemic root and absorbed symptoms;
- a full verification/repair wave;
- a no-fix owner disposition.

Prefer a compact `verified/CLOSURE_LEDGER.md` entry. Create a separate `reverify/` document only for disputed, systemic, security/live/rights or historically valuable evidence.

## Current optional directions

See [`WORK_QUEUE.md`](./WORK_QUEUE.md) only for optional work. The queue is owner-controlled and may be changed, reordered or left empty; it does not outrank the active MASTER.
