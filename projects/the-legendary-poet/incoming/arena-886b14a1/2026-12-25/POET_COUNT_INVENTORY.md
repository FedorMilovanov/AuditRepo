# TLP — инвентаризация поэтов в репозитории (2026-12-25)

Объект: `FedorMilovanov/TheLegendaryPoet` HEAD `267d40f6` (клон `/tmp/tlp`), локальная сборка `dist/`, браузер Chromium 153.0.8010.0.

## Итог: 16 поэтов

Все источники дают одно и то же множество из 16 поэтов:

| Источник | Что считалось | Результат |
|---|---|---|
| `src/data/library/*.ts` (файлы поэтов, без `index.ts` и `musicTracks.ts`) | файлы с `id:` | 16 |
| `src/data/library/index.ts`, массив `poets` | записи | 16 |
| `src/data/runtime/poetRuntimeIndex.generated.ts`, массив `poets` | записи (5 прямых + 11 из `supplementaryPoets[0..10]`) | 16 |
| `src/data/runtime/supplementaryPoets.generated.ts`, `supplementaryPoetIds` | id | 11 (все входят в 16) |
| `dist/sitemap.xml`, `/poets/<slug>/` | уникальные slug | 16 (+ хаб `/poets/`, всего 17 `loc`) |
| Страница `/poets/` в браузере, счётчик «Найдено гениев» без фильтра | число | 16 |
| `/ratings/`, «поэтов в таблице» | число | 16 |

Множество совпадает: `fyodor-tyutchev, vladimir-mayakovsky, alexander-pushkin, mikhail-lermontov, boris-pasternak, afanasy-fet, nikolay-gumilev, sergei-yesenin, anna-akhmatova, alexander-blok, marina-tsvetaeva, osip-mandelstam, valery-bryusov, nikolay-nekrasov, konstantin-simonov, aleksey-konstantinovich-tolstoy`.

Прочие числа, которые легко спутать с поэтами:
- `canonicalPoemCount = 115` (стихи, `poetRuntimeIndex.generated.ts`).
- 13 записей каталога (`catalog.json`, из прошлого прохода) относятся к материалам, не к поэтам.
- 10 ключей `poetMuseumMeta.ts` и 10 поэтов в `poetConnections`: это метаданные, не полный список.

## Проверка «заглушек» биографий (11 поэтов)

Наблюдение: в `supplementaryPoets.generated.ts` для 11 поэтов `shortBio === fullBio` (стаб 182–345 символов). В `library/` полные биографии 1.7–5.0 тыс. символов.

Проверено в собранном сайте:
- `PoetDetailPage.tsx:60-72`: для `supplementaryPoetIds` страница сначала показывает базовую запись (стаб), затем `loadSupplementaryPoet` подгружает полную. При ошибке показывается плашка «Не удалось загрузить полный корпус стихов и биографию. Показана резервная подборка».
- Браузер, `/poets/alexander-pushkin/`: полный текст биографии («родился 26 мая (6 июня) 1799 года…») присутствует; стаб в теле есть как короткая цитата вверху (`poet-bio-intro`).
- Браузер, `/poets/vladimir-mayakovsky/`: полный текст присутствует, стаба нет (у прямых поэтов стабов нет).
- Вывод: **не дефект на нормальном пути**. Стаб виден как вступительная цитата и как резервный текст при сбое загрузки. Записываем как проектное решение, не строку матрицы.
- Ограничение: проверен один поэт с полным текстом из 11 (Пушкин), Цветаева не проверена по фразе из `library/`. Полный обход 11 страниц не делался.

## Границы
- Сеть: продакшен недоступен из песочницы; проверена только локальная сборка.
- Chromium 153.0.8010.0 only.
- Пустые слоты в массивах, дубликаты id и редиректы не проверялись отдельно (проверка `validate-poet-authority` в CI покрывает совпадение стабов).
