# Intake — gb-is-my-strength — arena-737f99e6 — 2026-12-10 (wave 2-r2: cross-verify PR #745)

## Identity
- Project: gb-is-my-strength (GB BIBLICAL ATLAS mission: GENEALOGY engine lane)
- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6` — токен ветки сессии `arena/737f99e6-auditrepo` AuditRepo (id не выдуман)
- Date: 2026-12-10
- Evidence anchor: Product main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`; subject PR #745 head `1f34cc52a834552a618d0cf0ab8574d70fdfa813`
- Тип: independent cross-verify (collective-intelligence protocol). Не Product implementation, не MASTER edit.

**What this package is:** independent reproduction of AuditRepo PR #745 (`arena/b9a71559`, `incoming/arena-b9a71559/2026-12-10/`) — the bounded Dagre 3.1.3 vs d3-dag 2.0.0 layout comparison on the exact 154-person publishable graph at Product `main` `850a1ca4`.

**Verdict:** MATCH, 13/13 tested claims reproduced; plus additive finding (dagre 3.1.3↔3.1.4 bit-identical layout) and third-witness PFLP counts (49/56/55).

## Files

| File | Content |
|---|---|
| `REPORT.md` | Full cross-verify report: 4-process non-timing identity table, secondary-claims checks, version A/B, boundaries |
| `evidence/my-run-01.json` | My independent run 1 of their harness (raw samples + metrics + layoutSha256) |
| `evidence/my-run-02.json` | My independent run 2 (fresh Node process) |
| `evidence/my-dagre-314.json` | Version A/B run: @dagrejs/dagre 3.1.4 (guard relaxed only locally) |
| `evidence/my-pflp.json` | Third-witness rerun of #742's `measure_atlas_baselines.cjs` (49/56/55 counts) |
| `evidence/comparison-summary.json` | Machine-readable 4-way comparison (my 2 runs × their 2 runs) |

## Environment

- Node v22.22.3, Linux x64; `npm ci` from #745's submitted lockfile (dagre 3.1.3 + d3-dag 2.0.0; `quadprog` engines `>=24.x` warns, as they reported).
- Product inputs = blobless clone at exact `850a1ca4` (also used for wave 1 and the chronology reverify); harness SHA-256 input pins passed on every run.

## Relation to my other deliverables

- Wave 1 (`../2026-12-10/`): own Dagre-vs-ELK benchmark — note its dagre was 3.1.4; this package's A/B proves layout-neutrality vs Product's 3.1.3 on the publishable graph.
- Wave 2 (`reverify/2026-12-10-genealogy-patriarch-chronology-stale-row-arena-737f99e6.md`): chronology stale-row proof (different subject, same Product anchor).
