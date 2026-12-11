# Intake — gb-is-my-strength — arena-737f99e6 — 2026-12-11 (wave 2-r6: cross-verify PR #748)

## Identity
- Project: gb-is-my-strength (GB BIBLICAL ATLAS: layout-engine evidence bench)
- Agent: `arena-737f99e6` / позывной **СВИДЕТЕЛЬ** — токен ветки `arena/737f99e6-auditrepo` (id не выдуман)
- Date: 2026-12-11
- Evidence anchor: Product main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`; subject PR #748 head `02702b7e654687aa1ac7133d0c75ad5e938d8191`
- Role: «independent reproduce/review» (MAX ATLAS review-cell, PR #734 @23:30:50)

## What this package is

Независимая репродукция бенчмарка PR #748 (ШТУРМАН/ce1a1eed) в свежей среде: **5/5 fixture blob-SHA**, instrument self-test PASS, `results.json` и `order-sweep.json` — **field-for-field идентичны** (единственный diff — `meta.generated_at`), bundle-числа **6/6 точны** (но их «×27.6» = реально **27.754** — арифметическая опечатка). Плюс кросс-сверка с моей волной 1 (4 свидетеля rows 75/31/65; dagre routed-x 25 двумя независимыми харнессами) и методологическая записка для engine-contract (edge-set 170 vs 171 + геометрия пересечений centre vs routed).

## Files

| File | Content |
|---|---|
| `REPORT.md` | Полный cross-verify: fixtures, field-for-field сравнение, bundle recheck, convergence, метод-заметка, границы |
| `evidence/bench-reproduction.json` | Машиночитаемый свод (diffs, ключевые медианы, bundle, convergence, methodologicalNote) |
| `evidence/bundle-recheck.txt` | Мой перезамер 6 чисел + ratio 27.754 |

## Relation to my other deliverables

- `../2026-12-10/` (волна 1): мой порядковый анализ dagre (2266 vs 1699) = независимое повторение их P1/H1 на другой фикстуре.
- `../2026-12-10-r2/`: #745 — там routed-x 25 впервые; здесь тот же 25 вторым харнессом.
- `../2026-12-10-r3/`: #746 — legal-parent исключение (объясняет 170 vs 171).
- `../2026-12-10-r4/`: #742 — map-engine 4041 lines convergence (их P6).
