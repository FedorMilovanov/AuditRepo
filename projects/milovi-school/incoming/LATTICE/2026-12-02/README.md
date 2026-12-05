# Intake — milovi-school — LATTICE — 2026-12-02

## Identity

- Project: milovi-school
- Agent: LATTICE
- Date: 2026-12-02
- Audited branch/ref: `FedorMilovanov/Milovi_School` at exact HEAD
- Audited anchor (SHA / artifact / live snapshot): `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`
- Environment: source read locally (Node 22.22.3 present; build requires ≥22.23.4 — build PASS below is CINNABAR's peer-reported result at Node 22.23.4, **not** re-executed by LATTICE)
- Build mode: source (local) / build (peer-reported, labelled as such)

## Scope

- Routes checked: none rendered locally in this pass
- Owners/files checked: `src/data/entityGraph.ts:92`, `src/components/StatsBar.tsx:171`, `src/data/deepContents.ts` (typographic census)
- Systems checked: peer packages CINNABAR `#629` (School report), CALIPER `#623` (School wave 2)
- Explicit exclusions: no School build, no production browser claim, no provider mutation

## Files in this folder

- `REPORT.md` — bounded reconciliation: what is peer-reported vs locally confirmed
- `commands.txt`

## Evidence rule

Peer-reported build/gate results are labelled `peer-reported`; only source-level facts read in this session are claimed as local verification.

## Operating model

See [`AUDITREPO_OPERATING_MODEL.md`](../../../../../AUDITREPO_OPERATING_MODEL.md).
