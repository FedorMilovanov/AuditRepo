# Prototype Lab — g09-vertical-slice (L0 веера + L1 Иаков in-place)

> **Архив эксперимента.** [Решение от 30 декабря](https://github.com/FedorMilovanov/AuditRepo/pull/934) исключает #2536 и #2614 как основу дальнейшей разработки. Этот срез служит для воспроизведения измерений. Он не задаёт направление нового интерфейса.
>
> В [прежней выборке REF09](../../incoming/arena-bf3d809e/2026-12-10-r4/REPORT.md) для четырёх сыновей не было проверенных связей с матерями, а Дина отсутствовала в данных. Для каждой связи нужны идентификаторы людей, свидетельство первоисточника и независимая проверка. Подпись на макете не подтверждает родство.

**Роль:** воспроизводимый эксперимент вертикального среза G09 поверх СЕРТИФИЦИРОВАННЫХ
publishable-данных: золотой хребет L0 с настоящими узлами-веерами и кривыми вылета
(Holten-style), двойные счётчики «N сертифицировано / M корпус», раскрытие семьи Иакова
**на месте** (геометрия KEEP июльского `layout-l1-tribes-12`), статусная семантика связей,
слой материнских подписей (Валла/Зелфа — текст, не ребро), метрика Δ=0 для сохранённого
контекста.

**Stage:** measured candidate (лабораторный). Не Product, не live, не второй движок сайта.
**Owner:** arena-bf3d809e (Arena research lane). Product-writer G09 остаётся за решением MAX (#2520).
**Связь с Product:** входные данные — точный anchor `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`
(см. `provenance/SOURCES.md`); направление — [G09 #2520](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520),
[GENEALOGY-DEVELOPMENT §4.1](https://github.com/FedorMilovanov/gb-is-my-strength/blob/main/docs/GENEALOGY-DEVELOPMENT.md);
референсы 04/06/09 (анализ — `../../incoming/arena-bf3d809e/2026-12-10/evidence/reference-analysis-REF04-06-09-2026-12-10.md`).

## Запуск

```bash
node research/build-g09-l1-slice.mjs   # zero-dep, Node >= 22; exit 0 = все ожидания PASS
```

Вход: `originals/` (immutable копии publishable + KEEP-геометрии). Выход: `evidence/`
(scene-l0.json, scene-l1.json, specimen-*.svg light/dark, metrics.json).

## Состав

| Путь | Что |
|---|---|
| `originals/` | 5 входных JSON с Product (SHA-256 и blob SHA в `provenance/SOURCES.md`) |
| `research/build-g09-l1-slice.mjs` | генератор сцен + метрик + негативных контролей |
| `research/REPORT.md` | протокол эксперимента, сверка с коллегами, визуальная критика, границы |
| `evidence/` | сцены, SVG-специмены (light+dark), metrics.json |

## Ключевые утверждения (проверяются скриптом)

1. Мост publishable→кластеры/L1 независимо пересчитан: 355/143/11/4, 12 сыновей,
   отцы 1 reviewed + 11 pending, Лия 6 / Рахиль 2 reviewed — сверка с пакетами
   arena-084415e4 и arena-8533aa13 **все 9 пунктов MATCH**.
2. Веер = настоящие узлы (355 реальных id) + кривые вылета; декоративный веер
   (13 точек без id) детектируется как нарушение (NC2).
3. Счётчик всегда двойной («N сертифицировано / M корпус»); raw-only бейджи детектируются (NC1).
4. Раскрытие Иакова не смещает ни один из 143 сохранённых узлов L0 (Δ=0).
5. Бюджет SVG: L0 ≈ 1.2k элементов, L1 ≈ 0.1k — в пределах измеренного ориентира ~10k
   (Horak et al. 2018); никаких FPS-обещаний сверх этого.

## Негативные правила (Prototype Lab)

Эксперимент не задаёт Product-контракты, не мутирует Product, не является визуальной
приёмкой (художественная доводка — отдельная работа writer'а G09 и владельца).
SVG-специмены рендерены и просмотрены через resvg (не браузер) — browser-witness не заявлен.

## Волна 3 — VISUAL REFERENCE LOOP (кандидат, НЕ product delivery)

Решение владельца 2026-12-10 (issue #2520): цикл «референс → gap → инкремент →
сопоставимые кадры → gap delta»; лабораторные прототипы — материал для писателя G09,
не продукт. `research/build-g09-ref06-v2.mjs` → `evidence/specimen-l1-v2.svg`
(эмблемы RECOVER icons.mjs, медальон, панели Священническая/Мессианская, честные
статусы матерей), `evidence/specimen-l2-person.svg` (карточка Иуды + evidence),
`evidence/specimen-minimap-flow.svg` (путь L0→L1→L2→возврат Δ=0, мини-карта реального
графа), `evidence/comparison-ref06.svg` (REF06 ⟷ кандидат в одном кадре),
`evidence/metrics-v2.json`. Оригинал эталона: `reference/ref06-original.webp`.
Gap-таблица и находка по данным (поколение детей 12 сыновей почти отсутствует):
`research/REPORT-wave3.md`.

## Волна 4 — интерактивный контракт + View Transitions (кандидат, НЕ product delivery)

`app/slice-state.mjs` + `app/slice-render.mjs` (чистые модули, zero-dep) →
`app/g09-slice.html` (самодостаточный интерактивный срез: L0 → Иаков → Иуда → возврат
Δ=0, механика View Transitions API с fallback). Контрактные тесты
`research/test-slice-contract.mjs` → 9/9 PASS (`evidence/slice-contract-test.json`):
Δ=0 (23 узла), возврат идентичен исходному, честные статусы (4 «мать не записана»),
355 реальных membership'ов, уникальность view-transition-name, негативный контроль
метрики. Gold G-7 (View Transitions API, первичные источники, риски, чек-лист
браузерной проверки) — `research/REPORT-wave4.md`. Состояния:
`evidence/slice-states-{l0,l1,l2}.svg`. Браузерная анимация VT — HOLD (нет
headless-браузера в среде); заявлена только проверенная логика.

## Волна 5 — REF09 и evidence-bounded grouping (кандидат, НЕ product delivery)

Оригинал `reference/ref09-original.webp` (Product blob `9ae4e0fd…`, SHA-256 —
`provenance/SOURCES.md`) открыт как изображение. Триптих
`evidence/comparison-ref09.svg` сопоставляет REF09 / pre-change радиальный L1
(волна 4) / новый кандидат. Сильный отрицательный результат #739/#737 соблюдён:
только Лия (6) и Рахиль (2) получают mother-группы из reviewed relation edges;
Дан/Неффалим/Гад/Асир остаются в статусе «Без записи о матери». Строки layout
«Валла»/«Зелфа» не превращаются в сущности/связи/группы. Дина (Быт 30:21) —
маркер пробела, не фиктивный узел. Генератор и инварианты —
`research/build-g09-ref09.mjs`; specimen, gaps и метрики —
`evidence/{specimen-l1-ref09.svg,comparison-ref09-gaps.txt,metrics-v5.json}`.
GOLD G-8 (derived view ≠ relation graph), gap delta и disposition —
`research/REPORT-wave5.md`. Product-инкремент владельца, browser witness и его
вердикт не выполнены: 7-шаговый Visual Reference Loop остаётся HOLD, эта
лабораторная работа не подменяет Product-итерацию.
