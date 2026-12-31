# Волна 57 (r55) — LIVE MAIN MATRIX: admission `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED` — седьмой main-head подряд без успешного деплоя, все completed-failure красные на одном job `Promote exact readiness candidate`; матрица актуализирована в MAIN (63→64 units)

**Anchor:** AuditRepo MAIN `90cfd007d` (Merge #898); Product MAIN `6bc57ac44278699898bb8bca739a5b6462beefb1`. **Evidence:** `evidence/deploy-chain.txt` (свежие runs/jobs API-выгрузки этой волны); governed @`6bc57ac4` — `2026-12-29-r54/evidence/governed-main-6bc57ac4.txt`; контекст — волны r49–r54 этой лайны.

### 1. Практический результат волны: новая системная строка матрицы

По прямому API-измерению этой волны: последние семь deployable-head'ов Product main не дали ни одного успешного `Deploy to GitHub Pages`:

| head | run | исход | красный job |
|---|---|---|---|
| `fcf0510df` | 52272290174 | failure | Promote exact readiness candidate |
| `2c0a9bb7` | 52287415286 | failure | Promote exact readiness candidate |
| `475e575d3` | 52339319830 | failure | Promote exact readiness candidate |
| `4c46b1693` | 52384233755 | cancelled | — |
| `2d3ea41d4` | 52445982225 | failure | Promote exact readiness candidate |
| `077097203` | 52450994680 | failure | Promote exact readiness candidate |
| `6bc57ac44` | 52513883625 | **failure** (завершился во время волны) | Promote exact readiness candidate |

Последний успешный деплой — run 51993192221 @`67426ef82` (2026-12-26); live-указатель последний раз верифицирован на этом релизе 2026-12-28 (fetch №7, волна 54), main с тех пор продвинулся ≥139 коммитов. Все пять completed-failure по jobs-API красны на **единственном** job — локализация стабильна на семи head'ах. Governed-пары при этом прямым пересчётом целы на каждом head'е: затык — в promotion-шаге пайплайна, не в контенте. Историческое закрытие `SYS-STRICT-NATIVE-PUBLICATION-COMPLETION` (12 успешных деплоев прошлой эпохи) не переоткрывается — это fresh admission по ledger-конвенции («re-open requires a fresh admission with reproduced … at»).

**Внесено в этот же PR:** строка `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED` в `## SYSTEM VERIFICATION LANES`, счётчики summary (63→64 active, 20→21 systems) и заголовок секции, датированная нота в Current state, admission-запись в `CLOSURE_LEDGER.md`. `MATRIX_ID_ALIASES.json` не тронут: каноническая активная строка alias-записи не требует.

### 2. Заодно актуализировано без изменения строк

- **PR #2622:** head `9377cbd9` финально зелёный (32/32 runs, checks 43S/3sk/0F — paginated-пересчёт волны 56 совпал с readback владельца), но **BEHIND** текущего main `6bc57ac44` → перед merge нужен rebase MAX'а и повторный прогон. Строк Reader не касаюсь: кандидат не влился, wave-37 нота уже свидетельствовала механизмы на `9377cbd9`.
- **Governed @`6bc57ac44`** прямым пересчётом целы (r54 evidence).
- **Live-fetch** из песочницы недоступен четвёртую волну (HTTP 000) — граница наблюдения, не продуктовый сигнал; в строке честно помечен последний verified pointer.

### 3. Граница closure новой строки

Диагноз `Promote exact readiness candidate` требует job-логов (API даёт пустые summaries, egress песочницы логи не отдаёт) — причину не атрибутирую. Closure boundary строки: успешный деплой на текущем main + live `current.json` == promoted release + governed-пересчёт на promoted head.

### 4. Метод

LIVE MAIN MATRIX: SHA обоих MAIN получены с remote; матрица/ledger прочитаны из `origin/main`, а не из локального checkout (дерево загрязнено чужими файлами — работа в изолированном клоне); перед интеграцией матрица будет пере-сверена с актуальным MAIN. Ни одна закрытая/поглощённая строка не возобновлена; Product READ-ONLY.
