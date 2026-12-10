# Genealogy / MAPS evidence intake — 2026-12-10

## Identity

- Project: `gb-is-my-strength`
- Source repo: `FedorMilovanov/gb-is-my-strength`
- AuditRepo branch: `arena/e550618b-auditrepo`
- Date: `2026-12-10`
- Product source anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
- AuditRepo base/current starting anchor: `2055b6bcf824547896bff55b2b16b699d9b92793`
- Research source anchor inspected for surrounding direction: `78f2341f7a735628c9aec0f120472407f9c6eaed`
- Environment: Node `v22.22.3`; transient `elkjs@0.12.2`; transient `@dagrejs/dagre@3.1.3`
- Report type: source-audit / engineering research / visual-reference recovery
- Signal class: Product architecture and source-boundary research
- Proof state: bounded subclaims are reproduced by source/probe; production visual acceptance remains `UNPROVEN`

## Scope and boundaries

This intake covers only:

- GENEALOGY: the current publishable relation topology, semantic zoom drift, owner reference composition, and a bounded family-unit routing experiment;
- MAPS: the existing `MapEngine`, its authored-versus-generated path behavior, route archetype boundaries, coordinate-family preservation, and owner reference composition.

Product and Research were read-only. No Product file, Research file, AuditRepo MASTER, WORK_QUEUE, Product branch, or live route was changed. This is not a Product implementation, not a new engine proposal for MAPS, and not an owner visual acceptance.

## Files in this folder

- `REPORT.md` — source-grounded findings, exact anchors, classifications, limitations, and next validation wave.
- `evidence/layout-probe-source.cjs` — rerunnable layout probe source; it reads Product JSON from an external checkout/path and does not copy that data into AuditRepo.
- `evidence/layout-probe-output.jsonl` — exact output from two deterministic runs per model/engine at the recorded Product anchor.
- `evidence/map-source-census.cjs` — rerunnable route/path census source; it reads external Product route JSON and MapEngine source.
- `evidence/map-source-census.json` — exact current-anchor route census output.

## Verifier notes

- The family-unit result is a **candidate mechanism**, not a gold Product layout. It is strong enough to justify a bounded owner-directed fixture, not a default dependency or a runtime migration.
- The negative ELK result is intentionally retained: the tested direct 2-source/4-target extended edge failed with `java.lang.IllegalArgumentException: Passed edge is not 'simple'.` This is a verified negative for that tested shape, not proof that every ELK hyperedge configuration fails.
- Reference images were opened from the Product tree at the recorded SHA. The report records visual observations, but no pixel diff, browser candidate, or owner sign-off is claimed.
- No current MASTER row is proposed by this raw intake. Promotion, if needed, requires verifier synthesis, current owner decision, and an exact Product validation plan.
