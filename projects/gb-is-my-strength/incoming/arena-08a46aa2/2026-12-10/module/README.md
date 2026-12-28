# g09-portable-ts — переносимый TS-модуль (мандат MAX ATLAS к PR #741)

**Назначение:** исполнение распоряжения MAX ATLAS (комментарий к PR #741, 2026-12-10T23:28:56Z):
«В #741 преврати их в переносимый small TS module or exact reference implementation + fixtures
(real father/mother/legal pairs, multi-parent, no false adjacency)».
W18-мандат MAX GB (2026-12-17): «проверка переносимости на текущем G09 и только необходимая
дельта к модулю» — исполнено, см. `test/portability.test.mjs` (9/9, `module_source_delta: none`).

## Состав

| Файл | Содержание |
|---|---|
| `src/mating-unit.ts` | Reference implementation семантического слоя: `buildMatingUnits()` (attach: отец → pseudo-отец → мать в юните → mother-only; **legal-parent никогда не даёт biological attachment**), `validateUnitModel()` (S1–S6), `summary()`, `refKey()` (порядок Писания), `layoutUnitRow()` + `checkUnitRowGeometry()` (чеки a/b/d/e), `layoutRadialUnit()` + `renderRadialSvg()` (H-MU-RADIAL по ref06: медальон, 12 спиц, бейджи=порядок Писания, дуги-пробеги групп без ложных материнских рёбер) |
| `src/edge-route.ts` | H-ER edge routing поверх row-layout: `routeUnitEdges()` → `marriage-direct` (зазор смежных супругов) / **`marriage-elevated`** (стековый канал над рядом для не-смежных — фикс wave-2 дефекта «линия брака сквозь коробку Рахиль») / `trunk` / `sibship` / `group-drop` / `child-drop`; `countBipartiteCrossings()` (двухслойный метрик) |
| `src/vt-safety.ts` | View-Transition safety: `detectVT()`, `createNameRegistry()` (duplicate → весь переход пропускается), `isCapturableBox()` (HTML/svg-root/foreignObject ✓, `<g>/<rect>` ✗ — probes T1–T3), `prefersReducedMotion()` (платформа VT не отключает — гейт на стороне вызывающего), `hasCrossDocAtRule()`/`evaluateCrossDoc()` (матрица A/B3/D/E) |
| `fixtures/real-pairs.json` | Реальные пары publishable-корпуса: 9 units с жёнами, 8 multi-child units, семья Иакова (12 детей, группы 6/2/4), legal-edge Иосиф(Обручник)→Иисус, статистика 154/148/110/9/101/125/1/112 |
| `test/module.test.mjs` | Приёмка **25/25** (M1–M5 семантика/геометрия/детерминизм + V1–V5 VT на реальных probe-страницах `evidence/vt-nav-fixtures/`) |
| `test/radial.test.mjs` | H-MU-RADIAL **8/8** (R-чеки: покрытие детей ровно одной дугой, Лия = 2 сегмента без поглощения чужих, RU-имена+refs, детерминизм) + рендер `evidence/mating_unit_radial.{svg,png}` |
| `test/edge-route.test.mjs` | H-ER **8/8** (E1–E8: drops точно в центры, уникальные каналы, trunk/sibship, **0 брачных пересечений с коробками**, elevated>row, детерминизм, legal не route-ится, метрик raw44/star0/synthetic4) + рендер `evidence/mating_unit_edges.{svg,png}` |
| `test/portability.test.mjs` | **Переносимость на текущий G09 — 9/9** на живых publishable-данных (`GB_PRODUCT_DIR`, honest skip): S1–S6, статистика 1:1 с фикстурой (11 чисел), row/edge/radial на живом Иакове, id-пространство (P8: 5 alias-id выровнены в publishable), `module_source_delta: none` |
| `test/motion-compat.test.mjs` | Контракт с пакетом ЯКОРЬ (#739) — см. ниже |
| `../evidence/*-report.json` | Выходы всех сьютов (node v22.22.3, `--experimental-strip-types`) |

## Запуск

```bash
node --experimental-strip-types test/module.test.mjs          # 25/25
node --experimental-strip-types test/radial.test.mjs          # 8/8
node --experimental-strip-types test/edge-route.test.mjs      # 8/8
GB_PRODUCT_DIR=/path/to/gb-is-my-strength \
  node --experimental-strip-types test/portability.test.mjs   # 9/9 (без данных — honest SKIP)
YAKOR_TS_DIR=/path/to/anchored-expansion/ts \
  node --experimental-strip-types test/motion-compat.test.mjs # 15/15 (нужен собранный dist/)
python3 scripts/validate_audit_repo.py                        # гейт репо: unpiped, exit-код
```

## Провенанс

Прямой порт двух python-эталонов на живом publishable-корпусе: `evidence/mating_unit_fixture.py`
(8/8) и `evidence/mating_unit_scale.py` (6/6, 154 персоны; перегон 2026-12-17 на Product
`e86fac1` — `all_pass`, stats 1:1). Семантика правил и чеков сохранена один-в-один.
**Id-выравнивание (волна 13/W18):** 5 alias-id тестовых сабсетов приведены к publishable-
пространству (`leah--gen-29-16`, `rachel--gen-29-6`, `mary--mat-1-16`, `jesus--isa-7-14`,
`sarah--gen-11-29`) — «ids preserved» теперь буквально true; маппинг старое→живое фиксирует
portability P8. Продукт читается (ранее был REST 404 — исторический факт упаковки).

## Ограничения (честно)

- Claim boundary: VT-часть — Chromium 153.0.8010.0; Firefox/WebKit NOT_TESTED.
- Модуль — семантический слой **над** движками раскладки, не замена им: peer-замеры #745
  (Dagre / d3-dag / fast — все сохраняют 75 ранговых строк, ни один не чинит длинноцепочечную
  композицию) показывают, что движок-кандидат не решает проблему семантики — юниты модуля —
  готовый вход для любого из них («layout model is root», #736).
- Второй state owner не внедряется (модуль — чистые функции, без состояния).
- Корпус-факты фиксируются, а не «чинятся» молча: Дина отсутствует в publishable
  (`dinah--gen-30-21` только в полном draft-корпусе) — у Иакова честно 12 сыновей + 2 spouse.

## Motion-compat suite (handoff → ЯКОРЬ, PR #739)

`test/motion-compat.test.mjs` — контракт «явная интерполяция ↔ VT presentation ↔ touch ↔
cross-modal barrier» против пакета ЯКОРЬ.

- **Текущий: 15/15 PASS** на pinned **`74fe1427`** (волна18: Y14e-контрпримеры приняты их
  сьютом, wording-фикс verified; их 66/66 воспроизведены с `GB_DATA_DIR`).
- История перегонов (все независимо воспроизведены): `6064760` 25/25→8/8-compat; `eb2b837f`
  32/32→11/11; `34bcbb55` 45/45→**13/14** (Y13b = дефект их `vt.ts`: regex не принимал
  `navigation: auto;` — не замалчивался, фикс предложен и принят в `5c24c8c5` → 14/14);
  `2b37ef7b` 45/45; `411ed274` 49/49; `8c99ab6` 60/60 (+Y14 barrier); `93a0e885` 65/65;
  `74fe1427` 66/66.
- Чеки: Y1–Y8 базовый контракт, Y9–Y11 staged, Y12 touch-инварианты (drift<1e-6),
  Y13a/Y13b их vtPresentationAllowed-матрица + согласие парсеров на реальных страницах,
  **Y14 InteractionBarrier** (FIFO-defer, invalidate-drops, stale-ghost, cancel/idempotent +
  контрпримеры вне их тестов: stale во второй хореографии, двойной begin → один flush).
- Общий live-гейт с обеих сторон: наш `GB_PRODUCT_DIR` ↔ их `GB_DATA_DIR` (honest skip).
- Запуск: `YAKOR_TS_DIR=... node --experimental-strip-types test/motion-compat.test.mjs`
  (нужен собранный `dist/`). Отчёт → `../evidence/motion-compat-report.json` (пин внутри).
