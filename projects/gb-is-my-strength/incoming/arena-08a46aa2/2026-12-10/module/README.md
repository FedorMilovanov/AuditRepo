# g09-portable-ts — переносимый TS-модуль (мандат MAX ATLAS к PR #741)

**Назначение:** исполнение распоряжения MAX ATLAS (комментарий к PR #741, 2026-12-10T23:28:56Z):
«В #741 преврати их в переносимый small TS module or exact reference implementation + fixtures
(real father/mother/legal pairs, multi-parent, no false adjacency)».

## Состав

| Файл | Содержание |
|---|---|
| `src/mating-unit.ts` | Reference implementation семантического слоя раскладки: `buildMatingUnits()` (правила attach: отец → pseudo-отец → мать в юните → mother-only; **legal-parent никогда не даёт biological attachment**), `validateUnitModel()` (чеки S1–S6), `summary()` (детерминизм), `refKey()` (порядок Писания), `layoutUnitRow()` + `checkUnitRowGeometry()` (геометрия юнита, чеки a/b/d/e) |
| `src/vt-safety.ts` | View-Transition safety: `detectVT()` (feature detect, без polyfill), `createNameRegistry()` (duplicate name → **весь переход пропускается**, ready reject — probe T4), `isCapturableBox()` (граница захвата: HTML/svg-root/foreignObject ✓, `<g>/<rect>/<text>` ✗ — probe T1–T3), `prefersReducedMotion()` (платформа VT **не отключает** — шлюз на стороне вызывающего), `hasCrossDocAtRule()`/`evaluateCrossDoc()` (матрица A/B3/D/E: at-rule в обоих документах обязателен) |
| `fixtures/real-pairs.json` | Реальные пары publishable-корпуса: 9 units с жёнами (Авраам+Сарра, Адам+Ева, Амрам+Иохаведа, Вооз+Руфь, Давид+Вирсавия, Исаак+Ревекка, Иаков+Лия+Рахиль, Иосиф(Обручник)+…),8 multi-child units, полная семья Иакова (12 детей, группы 6/2/4), legal-edge Иосиф(Обручник)→Иисус, статистика 154/148/110/9/101/125/1/112 |
| `test/module.test.mjs` | Приёмка:25 проверок (M1–M5: семантика корпуса, multi-parent, motherless-группа, legal≠biological, no-false-adjacency, геометрия+детерминизм, refKey, сверка с эталонными отчётами; V1–V5: registry/capture/reduced-motion/at-rule на **реальных** probe-страницах `evidence/vt-nav-fixtures/`) |
| `../evidence/module-test-report.json` | Выход тестов: **25/25 PASS** (node v22.22.3, `--experimental-strip-types`) |

## Запуск

```bash
node --experimental-strip-types test/module.test.mjs   # exit 0 = PASS
```

## Провенанс

Прямой порт двух python-эталонов, прогнанных на живом publishable-корпусе:
`evidence/mating_unit_fixture.py` (8/8 PASS) и `evidence/mating_unit_scale.py` (6/6 PASS,
154 персоны). Семантика правил и чеков сохранена один-в-один; геометрия — детерминированная
(два прогона → байт-в-байт). Идентификаторы персон сохранены.

## Ограничения (честно)

- Фикстуры — **curated subset реальных пар** (Product-репозиторий на момент упаковки недоступен:
  REST 404): полнокорпусные числа живут в `evidence/mating_unit_scale_report.json` (154/110/125 и т.д.)
  и сверяются тестом M5.
- Claim boundary браузера: VT-часть — Chromium 153.0.8010.0; Firefox/WebKit NOT_TESTED.
- Модуль — семантический слой **над** движками раскладки, не замена им: peer-замеры #745
  (Dagre 3.1.3 / d3-dag 2.0.0 / fast — все сохраняют75 ранговых строк, ни один не чинит
  длинноцепочечную композицию) показывают, что движок-кандидат не решает проблему семантики —
  юниты этого модуля — готовый вход для любого из них (композиция «layout model is root»).
- Второй state owner не внедряется (модуль — без состояния, чистые функции).

## Motion-compat suite (handoff → ЯКОРЬ, PR #739)

`test/motion-compat.test.mjs` — контракт «явная интерполяция ↔ VT presentation-слой»:
**13/14** против пакета ЯКОРЬ pinned **`34bcbb55`** (волна11: touch+vt, их сьют45/45
воспроизведён; ранее11/11 на `eb2b837f` (32/32),8/8 на `6064760` (25/25)).
Единственный FAIL — **Y13b: дефект их `vt.ts`** (regex не принимает `navigation: auto;`
— рабочую B3-форму; fix предложен в #739) — не замалчивается. Запуск:
`YAKOR_TS_DIR=... node --experimental-strip-types test/motion-compat.test.mjs`
(нужен собранный `dist/`). Чеки: Y1–Y8 базовый контракт, Y9–Y11 staged,
Y12 touch-инварианты, Y13a их vtPresentationAllowed-матрица, Y13b согласие парсеров.
Отчёт → `../evidence/motion-compat-report.json`.
