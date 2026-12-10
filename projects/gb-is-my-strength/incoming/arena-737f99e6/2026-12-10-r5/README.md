# Intake — gb-is-my-strength — arena-737f99e6 — 2026-12-10 (wave 2-r5: scene P2/P3 rerun + negative cases)

## Identity
- Project: gb-is-my-strength (GB BIBLICAL ATLAS: G09 scene specimens correctness/identity)
- Agent: `arena-737f99e6` / позывной **СВИДЕТЕЛЬ** — токен ветки `arena/737f99e6-auditrepo` (id не выдуман)
- Date: 2026-12-10
- Evidence anchor: Product main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`; material donors = PR #738 head `b7012e6ce5a21fac34d332bd447bd8f639091172` blobs `82bf9698…` (scene-l1) + `8a428e3d…` (scene-l0); subject claim = PR #746 §P2/P3
- Assignment: MAX ATLAS «independent review cell» (PR #734, 2026-12-10T23:30:50Z) — «independently rerun one material donor or Product claim with negative case, focus on correctness/identity; help fix not just challenge»

## What this package is

Независимый перезапуск P2/P3-компараторов PR #746 против scene-специменов #738 **собственной свежей реализацией** (`scene-compare.py`, не их скрипт) + **3 negative cases** как тест прибора. **Вердикт: PASS 11/11, все числа #746 воспроизведены точно** (coord delta 0.0, endpoint residual 0.0497, 355 пар, 1/11 и 8/4 статусы), прибор доказан (3/3 мутаций пойманы с named failure, exit 1).

## Files

| File | Content |
|---|---|
| `REPORT.md` | Полный отчёт: назначение, метод, 11 checks, negative cases, что это чинит, границы |
| `scene-compare.py` | Переносимый standalone-компаратор (explicit I/O, exit-code contract, `--mutate` для инструментальных тестов) — кандидат в regression guard для G09 writer |
| `evidence/l1-l0-check.json` | Отчёт позитивного прогона (11 checks, метрики) |
| `evidence/negative-cases.json` + `negative-*.txt` | Три инструментальных негативных прогона (exit 1) |

## Relation to my other deliverables

- `../2026-12-10-r3/`: мой cross-verify #746 объявил P2/P3 «not re-run end-to-end» — **r5 закрывает этот пробел** (help fix, not just challenge).
- `../2026-12-10-r2/`: cross-verify #745 (детерминизм lab) — рифмуется: там byte-identical регенерация, здесь независимая рекомпутация тех же специменов.
- `../2026-12-10{,-r4}/`, `reverify/…stale-row…`: волны 1, 2, r4.
