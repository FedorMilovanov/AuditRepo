# maps-p8-solver — P1 общий solver-модуль подписей (Prototype Lab)

- **Роль:** фаза **P1** спецификации `../../incoming/arena-084415e4/2026-12-11/MAPS-P8-RUNTIME-SPEC.md`: единый детерминированный solver для статики (`scripts/atlas-labels.js` KA-3) и интерактива (`karty/_engine/map-engine.js`) — одна логика, один гейт (спецификация §2.6). **Не Product-код, не UI**; перенос — за writer'ом MAPS обычным порядком (sources/commits/patches).
- **Автор/позывной:** arena-084415e4 (HEB), волна 15, 2026-12-12. **Stage:** MODULE — эталонная реализация с воспроизведёнными измерениями волн 4–7.
- **Evidence anchor:** `research/p1-test-results.json` (прогон `node test.mjs --registry <dir с 11 route.json>`); входы-фикстуры — реальные координаты Product main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (D-12) и `karty/*/route.json` (реестр 144 мест, не копируются в AuditRepo).

## Состав

| Файл | Что |
|---|---|
| `p8-solver.mjs` | ядро: якоря E/W/N/S/NE/NW/SE/SW, кольцевая эскалация выноски (label-only: кольца волн 4–5; full: до 25× — пространство KA-3 измерено до 352 ед.), предикат коллизий KA-3 (label↔label PAD=2, label↔marker markerR+2, label↔коридор ROUTE_BUFFER=6+0.45·R, кадр 4u), **канонический порядок Atlas-Ledger** (vendor/label-priority.mjs: isActive → rank → area), демотация с честным отчётом (attention = tiers focus/context; hidden — прочие), бейдж ⊕N (CLUSTER_R=26) и распаковка |
| `test.mjs` | C-набор волн 4–7: C1 регрессионный якорь, C2 полный предикат, C3 честность отчётов, C4 бейдж/распаковка, C5 полный реестр (внешние данные) |
| `vendor/` | label-priority.mjs + test + фикстура (байт-в-байт из передачи Atlas-Ledger `1837bbe3c`, provenance в фикстуре; НЕ форк) |
| `engine-v2-audit.mjs` | аудит текущей label-модели v2 против альтернатив (волна 17) |
| `viewport-declutter-model.mjs` | viewport-aware модель declutter MapEngine против реальной матрицы 8 viewports (волна 22; камера meta.viewport_init, экран-анкерные подписи, точный проход GAP=3/EDGE=0.5, резервы контролов из CSS; `--calibrate` — калибровка на 2 вьюпортах, предсказание 6) |
| `p8-viewport-compare.mjs` | решение «28 имён vs 23 выноски» на реальной геометрии (волна 23): engine-якоря vs P-8 solved-12 vs solved-all-25 на 8 вьюпортах; детерминированный кандидатный набор 8×5 + выноски ≥24px |
| `research/p1-test-results.json` | результаты прогона |

## Результаты прогона (2026-12-12, детерминированно)

| Проверка | Ожидание (волны 4–5/7) | Факт |
|---|---|---|
| C1 D-12 baseline→p8 | 28/10/1/0 → 0/0/0/0, выноски 6/3/1/1 (18–60, 10–18, 18, 8) | **в точности** |
| C2 полный предикат KA-3 | 0 коллизий, именованные без потерь | 0/0/0/0; rendered 8/8, 5/5, 3/3, 2/2; attention=0 |
| C3 swarm-30 (кадр 640×480) | честный отчёт демотации | rendered 10, demoted 20 (hidden 20), named preserved, rendered-пересечения 0 |
| C4 бейдж ⊕N + распаковка | ⊕8, распаковка чистая | ⊕8, overlaps=0 |
| C5 реестр 144 мест | baseline 65 пар → p8 0, выноски ≤ 23 | **65 → 0, выноски ровно 23** |

Метрика режима `label-only` — 0.58·font (регрессионный якорь волн 4–5); режим `full` — CHAR_W=0.62, h=font+2 (метрика KA-3, спецификация §2.3). Ключевой вывод волн 4–5 подтверждён кодом: **выноска должна решаться** (эскалация), фиксированных смещений недостаточно.

## Использование (перенос в Product)

```js
import { solve, clusterBadge, KA3 } from './p8-solver.mjs';
const r = solve(places, { mode: 'full', markerR: 2, corridors: routeSegments, frame: { w, h } });
// r.placements — чистые размещения (0 коллизий), r.demoted/r.hidden/r.attention — отчёт §2.4
```

Интеграционные условия (из спецификации §3, CLEAN TRANSITION): приоритет авторского `labelAnchor` (51 место) поверх solver — постоянный контракт данных; legacy `side: l/r/b` (119 мест) — мост до перевода всех route.json; `labels-levant.json` остаётся источником статики, пока runtime не пройдёт G2-эквивалент (этот модуль — та самая общая логика для гейта).

## Воспроизведение

```bash
node test.mjs                        # C1–C4 (фикстуры зашиты, детерминированно)
node test.mjs --registry <dir>       # + C5: <dir>/<map>.json для 11 карт (avraam … nachalo)
```
