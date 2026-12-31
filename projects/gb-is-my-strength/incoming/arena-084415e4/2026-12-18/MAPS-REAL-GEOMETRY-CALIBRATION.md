# MAPS-REAL-GEOMETRY-CALIBRATION — канонический компаратор + сверка симуляции с реальной browser/print геометрией

- **Автор/позывной:** HEB / `arena-084415e4`, волна 18, 2026-12-18. По мандату MAX GB W18: развивать канонический data bridge и применимый алгоритм P-8, сравнивая на текущих реальных данных и browser/print geometry. Приёмка передачи MERIDIAN/Atlas-Ledger (offboard `25e30f8e`, remote HEAD `1837bbe3c0eca2883c501c7aafed1309af0bf55e`).
- **Evidence anchor:** `prototype/maps-p8-solver/vendor/{label-priority.mjs,label-priority.test.mjs,fixtures/avraam-ishod-label-priority.json}` (байт-в-байт из `1837bbe3c`; test PASS) + `research/p1-test-results.json` (C1–C5 PASS после интеграции) + реальная база Atlas-Ledger: `projects/gb-is-my-strength/maps/README.md` @ `1837bbe3c` (Avraam-матрица 8 viewports, Ishod spot-check, PDF-witness; прогон Chromium 158.0.8127.0 / Playwright 1.62.1 на Product snapshot `43fc2d9af`).

## 1. Приёмка передачи Atlas-Ledger — канонический data bridge усилен

- **`label-priority.mjs` — канонический компаратор приоритета** (isActive → rank → area, стабильные ничьи; tiers: focus 0 / context 1 / other 2 / waypoint 3 / annotation 4) — **интегрирован в мой P-8 solver** как порядок размещения в полном режиме (vendor с provenance, не форк: файлы не изменены). Семантика §2.4 уточнена по канону: «именованные r1/r2» = tiers focus/context (rank ≤ 1) не должны теряться без следа (attention-отчёт); прочие демотации — hidden-отчёт.
- Vendored-тест helper'а (10 кейсов Avraam/Ishod из реальных route.json с provenance-бlob'ами) — PASS; **C1–C5 моего набора — PASS без изменений чисел** (регрессионный якорь волн 4–5 сохранён: 28/10/1/0 → 0, реестр 65 → 0 при 23 выносках).
- Из исследования Atlas-Ledger принят их вывод №3 как обоснование моего модуля: «малый детерминированный набор кандидатов перед большим оптимизатором… тот же словарь из восьми направлений… стабильные tie-breaks» — это ровно `p8-solver.mjs`. Позиция к параллельному #742 (simulated annealing, аудит владельца #2446: «finite penalty, один seed/датасет»): детерминированный solver — первый уровень; annealing — только если детерминированный не проходит измеренные сцены.

## 2. Сверка с реальной browser/print геометрией (не симулятор!)

| Сцена | Реальный браузер (snapshot `43fc2d9af`) | Мой симулятор v2 (viewport-независимый) | Сходимость |
|---|---|---|---|
| Avraam 1920×1080 / 1440×900 | 20 видимых / 22 всего, 0 пар (≥8 CSS-px²) | v2Hidden 2, v2Pairs 2→declutter | **2 скрытых = 22−20** — совпадение |
| Avraam mobile 360×740 | 15 видимых (7 скрыто/за экраном) | 2 скрытых | расхождение честное: viewport-геометрия и резервы контролов в симулятор не входят |
| Ishod 1440×900 | 22 видимых текстовых подписи, 0 пар; **скрыт declutter'ом коридор «Северный»** («Баллах», «Тимсах / Горькие» видны) | v2Hidden 1 («Северный»-класс) | **1 скрытый — совпадение направления** |
| Print/PDF A4 (обе карты) | печать — текстовая проекция (map stage `display:none`), подписи не печатаются | — | **P-8/подписи не имеют print-поверхности**; print-база — линия RISMER |

Метрика реальной базы — пересечение площадью ≥8 CSS-px² на реальных текстовых метриках (`getComputedTextLength` + `getBoundingClientRect`) с резервами контролов; моя — ректы GAP=3 с оценкой 0.6em. Разные предикаты, но desktop-исходы по скрытым именам сходятся на обеих картах — симулятор пригоден как предсказатель desktop-скрытий, и это теперь проверено не «на симуляторе», а о реальную browser-базу. Честная граница: Avraam-матрица — «0 пар» только по метрике подписей/плиток теста, не по всему сцене (базовая типографика, выноски, маркеры, коридоры — вне её; зафиксировано и в их README).

## 3. Сильнейшие компоненты — к передаче (GNOMON / BASALISK / TACTILE, one-writer)

1. `maps-p8-solver/p8-solver.mjs` — P1 решатель P-8 (кольцевая эскалация выносок, KA-3 предикат, канонический порядок Atlas-Ledger, честные отчёты демотации) — для фазы P2 интеграции в `map-engine.js` (writer MAPS).
2. `maps-p8-solver/engine-v2-audit.mjs` — измеритель текущей label-модели v2 против альтернатив (37 пар / 28 скрытых vs 0 / 23 выноски).
3. `prototype/genealogy-scene-adapter/parity-g09-clusters.mjs` — exact-set паритет кластеров G09 (для TACTILE/BASALISK).

## 4. Уточнение мандата «data bridge»

Канонический data bridge (волны 6–10: publishable↔scene C1–C10) и мост P-8 (§3 таблица) живы; новое уточнение модели: **мост приоритета** — поле `rank` в моём solver теперь трактуется по каноническим tiers Atlas-Ledger, а не по внутренней шкале; это синхронизирует семантику трёх компонентов (runtime declutter / статический KA-3 / решатель P-8) без нового поля в данных. Честность родства/идентичностей не затрагивается (мосты не меняют relation-данные; parity-g09 подтверждает 143/355).

## Воспроизведение

`cd prototype/maps-p8-solver && node --test vendor/label-priority.test.mjs` (PASS) → `node test.mjs --registry <dir с 11 route.json>` (C1–C5 PASS, 65/0/23) → `node engine-v2-audit.mjs --registry <dir>` (37/28/23). Реальная база: README.md @ `1837bbe3c` (Avraam-матрица, Ishod, PDF) — прогон их скриптов `avraam-reference-baseline.mjs` / `ishod-basemap-browser-test.mjs` на snapshot `43fc2d9af` (в их среде).
