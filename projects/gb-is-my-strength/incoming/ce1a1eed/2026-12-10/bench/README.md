# bench — Dagre vs ELK на реальных фикстурах генеалогии GB

Воспроизводимый исследовательский харнесс пакета `incoming/ce1a1eed/2026-12-10`
(REPORT.md §2). **Research only** — не Product-зависимость, не Prototype Lab,
не визуальная приёмка.

## 1. Fetch фикстур из Product (данные в git не дублируются)

Все команды выполняются из каталога `bench/`.

Anchor: Product `FedorMilovanov/gb-is-my-strength` main
`850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (2026-12-10T10:45:05Z).
Ожидаемые blob SHA (проверяются после скачивания, `git hash-object`/API `.sha`):

```bash
mkdir -p data && cd data
GH="gh api repos/FedorMilovanov/gb-is-my-strength/contents"
$GH "data/genealogy/v2/publishable/persons.json?ref=850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5" \
  -H 'Accept: application/vnd.github.raw' > persons_pub.json        # 18a746e0…
$GH "data/genealogy/v2/publishable/relations.json?ref=850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5" \
  -H 'Accept: application/vnd.github.raw' > relations_pub.json      # a7a9ba0b…
$GH "data/genealogy/v2/persons.json?ref=850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5" \
  -H 'Accept: application/vnd.github.raw' > persons_raw.json        # 36625f01…
$GH "data/genealogy/v2/edges.json?ref=850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5" \
  -H 'Accept: application/vnd.github.raw' > edges_raw.json          # 0bec7ae7…
$GH "src/components/genealogy/publishableAdapter.mjs?ref=850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5" \
  -H 'Accept: application/vnd.github.raw' > publishableAdapter.mjs  # 8c526e86…
cd ..
```

## 2. Запуск

```bash
npm ci            # или npm install; пины: @dagrejs/dagre3.1.4, elkjs0.12.2
npm run bench           # bench.mjs  → results/results.json
npm run order-sweep     # order-sweep.mjs → results/order-sweep.json
```

Среда первичного прогона: Node v22.22.3, linux x64, 2 CPU, 3 GB RAM
(полный `bench` ≈50 с). Узлы всегда 172×112 (`theme.ts`); параметры Dagre —
точно как в `src/components/genealogy/layout.ts` (TB, ranksep 88, nodesep 56,
marginx 80, marginy 100); ELK — layered, те же spacing/padding.

## 3. Что проверяет инструмент перед каждым прогоном

`bench.mjs` выполняет self-test с тремя контролами и падает с exit 2 при
провале:

1. позитивный: два независимых ребра, пересекающихся в точке → ровно 1;
2. отрицательный: пара рёбер с общим концом → 0 (общие концы исключены);
3. касание (конец на середине другого сегмента) → 0 (неправильное пересечение).

Результат записывается в `results.json → meta.instrument_selftest`.

## 4. Метрики и их границы

- `crossings_routed` — пересечения отрезков реальных полилиний (dagre: его
  points; ELK: sections startPoint/bendPoints/endPoint), пары рёбер с общим
  концом исключены; один пара-контакт =1.
- `crossings_center` — те же пары, но по прямым «центр→центр»: не зависит от
  схемы маршрутизации, сопоставим между движками.
- `bbox` / `node_overlaps` / `time` (медиана5 или3 запусков) /
  `deterministic_same_input`.
- **Порядок входа:** каждый движок прогоняется на5 порядках (input, reversed,
  три seeded-shuffle); одиночный прогон не является доказательством — движки
  чувствительны к порядку (REPORT §2, P1).
- Геометрические метрики ≠ визуальное качество и ≠ приёмка. F3 — стресс, не
  допущенные данные продукта.

## 5. Файлы

- `bench.mjs` — основное сравнение (3 фикстуры ×2 движка ×5 порядков).
- `order-sweep.mjs` — порядки входа на F1 (детерминированные, генеалогически
  осмысленные: input / alpha-id / bfs-roots / generation-then-input).
- `results/results.json`, `results/order-sweep.json` — первичный артефакт
  пакета (коммитится; `data/` и `node_modules/` — нет).
