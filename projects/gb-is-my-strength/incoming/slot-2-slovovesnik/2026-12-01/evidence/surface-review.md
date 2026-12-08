# Surface review: точечные проверки исходников

Product anchor: `b3b054c3126a1f15f3a4107764127584c44932c0`. Это source-only свидетельство, не представление live/dist или фактическое действие интерфейса.

## Нагорная II: статус одной проповеди в вводных поверхностях

[Head, строки 20–21, 33–34, 49–50](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/nagornaya/chast-2/NagornayaChast2PageHead.astro#L20-L50) в обычном, OG и Twitter description повторяет вопрос «Почему Матфей и Лука записали **одну проповедь** по-разному?». [Введение фактического MainShell](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/nagornaya/chast-2/NagornayaChast2MainShell.astro#L50-L57) ставит тот же вопрос как исходный.

При этом в [§VIII](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/nagornaya/chast-2/NagornayaChast2MainShell.astro#L207-L217) сравниваются одно событие, повторное обучение и литературная композиция. Первый вариант автор серии считает наиболее вероятным, **но прямо отмечает как реконструкцию**, а второй считает совместимым с историчностью. Вводные поверхности формулируют выбранную модель как предпосылку вопроса без её статуса. Это не опровержение одной проповеди и не требование отвергнуть авторское предпочтение. Редакторский риск: читатель сниппета/введения не получает той же оговорки, которую статья даёт позднее. Возможная формулировка вопроса: «Как соотносятся речи у Матфея и Луки и почему их записи различаются?»; в §VIII можно сохранить предпочтительную модель и её аргументы.

В поиске по intake и verified найдена известная QE-02 об **арамейской реконструкции Q2**; она относится к другому утверждению, хотя тема аккуратности реконструкций общая. Полная история дедупликации за пределами этих путей и runtime-представление не установлены.

## Статические head

[Таблица native-heads.tsv](native-heads.tsv): у 12 group-2 routes с непосредственно импортированным PageHead найдено по одному literal `title`, `meta name=description` и `link rel=canonical`; canonical равен `https://gospod-bog.ru` плюс маршрут. Это счёт только внутри именованного PageHead: добавление head-компонентов, рендер, дубли после сборки, 5 шаблонных MDX-маршрутов, текстовая и юридическая корректность не исследованы. Никакой `N/A` для 5 остальных не подразумевается.

## Literal image references

[Таблица literal-image-source.tsv](literal-image-source.tsv) содержит 70 вхождений, 38 разных literal URL; для каждого найден соответствующий файл либо в Product `public/images/`, либо в `images/`. В 15 из 17 маршрутов нашёлся хотя бы один такой literal; у двух — совпадений нет, **это не доказательство отсутствия изображения**. Проба ограничена напрямую импортированными MDX/Body/Head/MainShell, игнорирует вложенные импорты, вычисляемые URL и иные форматы. Наличие файла в исходнике не гарантирует его публикацию, корректный relative URL, HTTP, MIME, размеры, содержание изображения, alt-текст или права. Корневой `images/` включён как дополнительный источник, потому что [copy-legacy-to-dist.js](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/scripts/copy-legacy-to-dist.js#L58-L81) перечисляет его для production-like копирования; сама сборка не выполнялась.

## Оглавление «Тайн человеческого сердца»

[Таблица heart-toc-anchors.tsv](heart-toc-anchors.tsv): 64 literal `href` в выбранных шести оглавлениях (`novoe`, `religioznoe`, `iskushenie`, `skorb`, `dorozhki`, `tma`) по одному разу совпадают с literal `id` в соответствующем Body. [Конфиг](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/hardTextsSeriesConfig.ts#L540-L596) присваивает `partToc`, а [SeriesReaderChrome](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/SeriesReaderChrome.astro#L13-L25) получает конфиг и `pageId`. Поиск охватывает только перечисленные literal ID Body, не весь DOM или смысл/доступность UI. Остальные страницы серии не проверены.

## Related-карточки шести выбранных статей о сердце

[Проба](heart-related-probe.py), выполненная в Product root, прочитала шесть перечисленных в ней `Body.astro`, их literal секции «Читайте также» и через literal `Body.astro` import целевого route сопоставила минуты каждой карточки с единственным literal `data-pagefind-meta="readTime"` в целевом body. Из 12 карточек [таблицы](heart-related-minutes.tsv) 10 совпали и 2 отличаются: обе показывают 26 вместо source-значения 34 для `/articles/tma-na-serdce/` (ранее описанный D2, **не два новых дефекта**). Скрипт exit 0 означает успешное получение таблицы, не отсутствие расхождений; столбец `DIFF` несёт предметный результат. Он не проверяет реальную длительность, отображение, все карточки сайта и dynamic imports.

Воспроизведение: `python3 /path/to/evidence/heart-related-probe.py > /tmp/heart-related-minutes.tsv` (путь вывода вне Product).

## MDX head: пять маршрутов, выборочная цепочка source

Страницы двух pastor, одной apostasy и двух Genesis 6 напрямую передают MDX `frontmatter` соответствующим `PastorSeriesArticlePage`, `ApostasySeriesArticlePage`, `Genesis6ArticlePage`. Три общих shell передают `title`, `description`, вычисленный canonical в [`Seo.astro`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/seo/Seo.astro#L60-L81); последний выводит соответствующие теги. У двух pastor fallback canonical строится из `SITE.url` + `/articles/` + slug, у остальных frontmatter содержит явный canonical по своему route. Проверены соответствующие исходные значения, не compiled head.

Оба pastor shell берут OG-путь/alt из frontmatter; apostasy shell берёт `media.hero`/`media.alt` из [`apostasySeriesMedia.ts`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/apostasySeriesMedia.ts#L24-L28), Genesis 6 — `cover`/`coverAlt` из [`genesis6SeriesData.ts`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/genesis6SeriesData.ts#L46-L70), а не обязательно из frontmatter. В частности, у Петра/Иуды оба источника значений совпадают; это не универсальный контракт серии. `identify` подтвердил размер пяти локальных файлов, объявленных этими тремя shell: оба pastor OG и apostasy hero — 1200×630, две Genesis 6 cover — 1200×675. Существование исходного файла и размеры не подтверждают публикацию, права, содержание, поведение CDN или парсинг соцсетями.

## Выборка карточек Genesis 6 и минут пяти MDX-маршрутов

[`Genesis6Hub.astro`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/genesis6/Genesis6Hub.astro#L58-L63) строит опубликованные карточки из `GENESIS6_SERIES_ITEMS`: slug, краткий заголовок, description, minutes, cover/alt. Для выбранных `audit` и `angels` данные [здесь](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/genesis6SeriesData.ts#L46-L70). Краткое описание карточки «аудит Еноха» сохраняет различение согласия, фона, непроверенности и трудности согласования; описание карточки «Ангелы под мраком» помещает ангелов, древний мир, Потоп и суд в общую тему статьи. Это узкая смысловая сверка с MDX, а не внешняя верификация экзегетических тезисов. По source minutes в конфиге совпадают с frontmatter: 42 и 24 соответственно. Сам хаб не проверялся в браузере.

В [pastorSeriesConfig](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/pastorSeriesConfig.ts#L33-L70) минуты для двух маршрутов равны frontmatter 9 и 11; в [apostasySeriesConfig](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/apostasySeriesConfig.ts#L120-L125) для Петра и Иуды — 17 и в MDX тоже 17. Это сравнение конкретных конфигов, не всех карточек сайта и не измеренная продолжительность чтения. У Genesis 6 в конфиге `quiz: []` ([строка 132](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/_shared/series/genesis6SeriesConfig.ts#L127-L134)); это не доказательство полного отсутствия любого теста или quiz на этих маршрутах.

## Изображение пера в Гилле II: отдельная визуальная выборка

Вручную просмотрены локальные `images/gill-young-boy-shop.webp` и `images/gill-young-boy-shop-600w.webp`: оба изображают перо и чернильницу. Имя файла не следует считать содержательным описанием. [Body](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/gill-part2/GillPart2ArticleBody.astro#L130-L135) задаёт alt с пером/чернильницей и статическую подпись про инструменты, которыми Гилл написал комментарий; [MainShell](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/gill-part2/GillPart2MainShell.astro#L1-L10) подключает inline [ImageCorrections](https://github.com/FedorMilovanov/gb-is-my-strength/blob/b3b054c3126a1f15f3a4107764127584c44932c0/src/components/article-pilots/gill-part2/GillPart2ImageCorrections.astro#L7-L29), заменяющий подпись на явно символическую. Извлечённый `fetch_page` текст публичной страницы содержит символическую подпись; состояние исполнения JS извлекателем неизвестно. При отключённом или не сработавшем JS соответствие фактической разметки и степень буквальности статической подписи требуют отдельной проверки: пока **HOLD на прогрессивную деградацию**, не новый доказанный дефект. Средние размеры `900w` и `1200w`, права, происхождение, фотоисторическая точность и фактическое отображение не проверялись.

## Воспроизведение

Из корня Product с Python 3:

```sh
python3 /path/to/evidence/source-surfaces-probe.py heads > native-heads.tsv
python3 /path/to/evidence/source-surfaces-probe.py images > literal-image-source.tsv
python3 /path/to/evidence/heart-toc-probe.py > heart-toc-anchors.tsv
```

`source-surfaces-probe.py` читает соседний `route-census.tsv`; порядок его строк влияет на вывод. Скрипты читают исходники и печатают TSV, ничего не записывают в Product самостоятельно. Не интерпретировать пустую выборку как PASS. Ссылка на [`source-surfaces-probe.py`](source-surfaces-probe.py), ссылка на [`heart-toc-probe.py`](heart-toc-probe.py).
