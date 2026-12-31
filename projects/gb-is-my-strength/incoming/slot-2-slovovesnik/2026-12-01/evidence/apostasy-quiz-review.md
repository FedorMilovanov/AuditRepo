# Серия «Отступники»: выборка quiz части III

Product anchor: `b3b054c3126a1f15f3a4107764127584c44932c0`. Это source-only проверка шести относящихся к маршруту `/articles/petr-i-iuda-padenie-ili-otstuplenie/` вопросов, не полный аудит пула серии и не browser witness.

## Владение и путь к экрану

[Конфиг серии](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/apostasySeriesConfig.ts#L114-L118) передаёт общий пул из [apostasyLearningData.ts](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/apostasy-series/apostasyLearningData.ts#L126-L172) в SeriesReaderChrome, тот — в [GillAnalyticsStudy](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/gill-series/GillAnalyticsStudy.astro#L1-L30). Несмотря на `relatedPageId` у вопросов, [runtime](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/runtime/reader-analytics-study.js#L9-L12) принимает весь массив `data.series`, а [режим серии](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/runtime/reader-analytics-study.js#L143-L200) его перемешивает; вопросы и ответы перемешиваются независимо и засчитываются по исходному индексу. Поэтому шесть вопросов ниже — вопросы об этой части в **общем** пуле, не утверждение о наличии отдельного режима «по статье». Runtime не исполнен.

## Оглавление части III

[Конфиг `part3Toc`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/apostasySeriesConfig.ts#L51-L72) содержит 20 пунктов; [read-only probe](apostasy-toc-probe.py), запущенный из Product root, для каждого находит ровно один literal `id` и literal heading в MDX: [таблица](apostasy-toc-anchors.tsv), exit 0. Метки являются редакционными сокращениями заголовков; вывод таблицы позволяет сравнить их, но это не автоматическое доказательство смысловой эквивалентности. Ручная выборочная сверка источников `#tears`, `#james`, `#second-timothy` и их конфигных `summary` не нашла несоответствия рассмотренным тезисам разделов. Проверены только source, а не полная семантика 20 резюме, клики, уникальность DOM и выпадающие панели.

Воспроизведение: `python3 /path/to/evidence/apostasy-toc-probe.py > /tmp/apostasy-toc-anchors.tsv`. Путь вывода задавайте вне Product.

## Ручная сверка вопросов и исходных якорей

| Вопрос `apostasy.p3.*` | Якорь в [MDX](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/content/articles/petr-i-iuda-padenie-ili-otstuplenie.mdx) | Source-only результат |
|---|---|---|
| `luke22` | `#luke-22`, строки 55–69 | Зачёт о падении и возвращении соответствует изложению. |
| `denial` | `#denial`, 73–84 | Ключ о реальности отречения соответствует. |
| `tears` | `#tears`, 90–110 | Вывод, что различие глубже слёз, соответствует; сведения об Ин. 6 продолжаются в следующем разделе. |
| `james` | `#james`, 160–171 | «Среди вас» и слова о спасении души от смерти отсылают к Иак. 5; статья оговаривает спор о значении последних слов. Ключ не разъясняет спор, но не устанавливает его интерпретацию. |
| `manasseh` | `#manasseh`, 207–217 | Ключ соответствует ограниченному примеру, а не обещанию возвращения каждого. |
| `second-timothy` | `#second-timothy`, 173–181 | Кроткое исправление и надежда на покаяние соответствуют. |

У всех шести четыре ответа и `correctIndex: 0` в authored data; runtime перемешивает порядок, так что исходная позиция не является доказательством видимого шаблона. При сверке новых предметных противоречий в этих шести ключах не найдено; это не утверждение об отсутствии ошибок во всём quiz, не фактологическая проверка всех библейских интерпретаций и не тест реальной разметки или навигации.

**Отдельная коллегиальная богословская сверка:** Уззиэль-7 на том же Product SHA [сообщил](https://github.com/FedorMilovanov/AuditRepo/pull/607#issuecomment-7321721594) о проверке этих шести ключей на соответствие библейскому тексту, включая оговорку, что `james` не разрешает спор о значении Иак. 5:19–20; его [отчёт на `5af52b7`](https://github.com/FedorMilovanov/AuditRepo/blob/5af52b7f929e46e5b703e881d2b931c131a65e01/projects/gb-is-my-strength/incoming/uzziel-7/2026-12-01/REPORT.md#25-пересечения-с-другими-агентами--итог) относит её именно к этим шести вопросам. Это **peer-reported source/текстовая сверка**, дополняющая наше сопоставление с MDX; она не означает моего личного повторного исследования всех изданий, browser-проверки или полного PASS серии.
