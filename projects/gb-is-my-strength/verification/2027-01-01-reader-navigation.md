# Reader 14 · почему обзор и глава расходятся

1 января 2027 · Проверка кандидата [Product #2660](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2660) на [`37bf44b02958`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/37bf44b0295891e220064d1d5f215b09f1b26abe). База `432063d607300a99597cfe74584b48e1426ab8ce`. Статус — выпуск заблокирован. Это свидетельство по конкретной сборке. Применимость к опубликованному сайту и к следующей ревизии проверяется отдельно. MASTER не меняется.

## Разрыв в навигации

В реестре и локальной сборке совпали 116 маршрутов. На localhost в Chromium открыты 102 страницы при 1440 и 390 px, в сумме 204 загрузки. Исключены /app/, /karty/ с подразделами, /map/ и /rodosloviye/. На каждом запросе документа проверялась метка сборки. Во всех 79 настольных читателях найдены по одному #npUResearch и #npW57NotesDetails. В восьми сериях 73 главы с общей оболочкой и явной конфигурацией. Остальные шесть — отдельные статьи. Отдельный прогон 79 страниц подтвердил одну палитру на страницу и наличие панели действий с выделением. Число кнопок цвета — 5.

- [Реестр](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/scripts/lib/public-surface-registry.js#L187) и [доставка Reader](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/scripts/lib/reader-desktop-contract.js#L16) разделяют reading, landing и reference. 32 из 73 глав имеют тип article. Тип и роль не взаимозаменяемы.
- [Обзор](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/src/components/nagornaya/index/NagornayaIndexPageChrome.astro) дублирует меню. [Конфигурация](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/src/components/article-pilots/_shared/series/nagornayaSeriesConfig.ts) охватывает пять глав. У /nagornaya/seriya/ собственный HTML. В /nagornaya/istochniki/ и /nagornaya/nakhodki/ разные правила озвучивания. Автоматически приписывать всем страницам прогресс и озвучивание нельзя.
- Chromium и WebKit, 1920 и 390 px. Ссылка из обзора открывает часть I, ссылка на обзор возвращает старую оболочку. На компьютере A+ даёт 105%, в главе через API настроек выбрана сепия. При возврате оба значения сохранены. При 390 проверена только сепия. В 1920 px между правой границей панели и заголовком обзора 438 px.
- [Проверка макета](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/scripts/series-layout-browser-contract.mjs#L41) начинает с data-gill-v16, ограничивается минимумом 68 страниц и 7 серий, затем открывает представителя каждой и Гилла II. Из обзоров выбирает /hard-texts/ и /baptisty-rossii/. Проверять полное равенство списков и переходы по ссылкам, включая справку и обратные переходы.
- [Общая оболочка](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/src/components/article-pilots/_shared/series/SeriesReaderChrome.astro#L6) импортирует девять компонентов из gill-series. В [общем скрипте](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/research/reader-w57-pilot/assets/reader_universal_preview.js#L1220) зафиксированы шесть разделов Гилла II. [Редакторские пояснения](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/research/reader-w57-pilot/assets/reader_universal_preview.js#L1511) выбираются по адресу. Перенести эти данные в издания, сохранить проверку соответствия абзацев. Не вводить второй движок.

| Издание | Страниц | data-home-href после разрешения | Родители в навигации кроме главной | Сбои h1 в CI |
|---|---:|---|---|---:|
| Нагорная проповедь | 5 | /nagornaya/ | /nagornaya/ | 3 |
| Сердце | 24 | /hard-texts/ | /articles/ | 3 |
| Джон Гилл | 6 | /biografii/ | /biografii/ | 4 |
| Баптисты России | 10 | /baptisty-rossii/ | /baptisty-rossii/ | 0 |
| Отступники | 5 | /otstupniki/ | /otstupniki/ | 0 |
| Бытие 6 | 6 | /hard-texts/genesis-6/ | /hard-texts/ | 3 |
| Подросток за кадром | 7 | /podrostok-za-kadrom/ | /podrostok-za-kadrom/ | 6 |
| Пастырство | 10 | /pastor-series/ | /pastor-series/ | 2 |
| Отдельные статьи | 6 | /, /bible-history-archaeology/, /hard-texts/ | /articles/, /bible-history-archaeology/ | 2 |

Кнопки пяти цветов одинаковы на всех 79 страницах. В светлом режиме у 9 из 10 материалов «Пастырства» вычисленный фон #npUResearch равен `rgb(244, 242, 237)`. У /articles/diotrefy-nashego-vremeni/ фон `color(srgb 0.95451 0.960784 0.95902)`. Проверить замысел отдельного оформления и приоритет переменных темы. Это наблюдение не доказывает дефект контраста или потерю данных.

## Скачок после первого видимого кадра

На 1440 × 910 в изолированных профилях сервис-воркеры отключены, внешние запросы заблокированы. Измерена геометрия h1 через requestAnimationFrame с округлением до CSS px. При обычной загрузке на трёх страницах чтения в обоих браузерах последующего сдвига не обнаружено. При задержке reader_universal_preview.js на 1900 мс сдвиг воспроизведён в 6 из 6 опытов. [Таймер](https://github.com/FedorMilovanov/gb-is-my-strength/blob/37bf44b0295891e220064d1d5f215b09f1b26abe/scripts/lib/reader-desktop-delivery.js#L148) открывает промежуточный макет через 1400 мс или после взаимодействия. Это самостоятельный механизм на стороне сборки. Причина всех скачков на главной этим опытом не установлена.

| Движок | Страница | Первый видимый кадр, мс | Δx | Δy | Δширины |
|---|---|---:|---:|---:|---:|
| chromium | Часть IV | 1540 | -28 | 120 | -52 |
| chromium | Герменевтика | 1494 | 22 | 8 | -54 |
| chromium | Два съезда | 1519 | -28 | -5 | -42 |
| webkit | Часть IV | 1613 | -28 | 120 | -52 |
| webkit | Герменевтика | 1725 | 22 | 8 | -54 |
| webkit | Два съезда | 1572 | -28 | -5 | -42 |

Предлагаемый критерий — не более 1 CSS px после первого видимого кадра при неизменном размере окна. Задать финальную сетку до отображения. Отдельно проверить медленный и недоступный JS, ранний фокус, якорь, текст без JS и переход 1120 ↔ 1121. Не скрывать основной текст ещё дольше.

<details><summary>Сокращённая проверка для повторного запуска в Product с Playwright</summary>

Запустить из корня Product при работающем локальном сервере. Сверить метку сборки с ожидаемым SHA. Код 1 означает сдвиг, код 2 — недостаточно данных. Это сокращённый вариант измерения. В исходной записи дополнительно сохранялись скрытые кадры и состояние готовности.

```js
const { chromium, webkit } = require('playwright')
const origin = 'http://127.0.0.1:8267'
const paths = ['/nagornaya/chast-4/',
  '/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/',
  '/baptisty-rossii/dva-sezda-1884/']
;(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch()
    try {
      for (const path of paths) for (const delay of [0, 1900]) {
        const page = await browser.newPage({ viewport: {width: 1440, height: 910},
          serviceWorkers: 'block', reducedMotion: 'reduce' })
        let matched = 0
        await page.route('**/*', async route => {
          const url = new URL(route.request().url())
          if (url.origin !== origin) return route.abort()
          if (url.pathname.endsWith('/reader-desktop/reader_universal_preview.js')) {
            matched++
            await new Promise(resolve => setTimeout(resolve, delay))
          }
          await route.continue()
        })
        await page.addInitScript(() => {
          window.positions = []
          function frame() {
            const h = document.querySelector('main h1') || document.querySelector('h1')
            if (h && getComputedStyle(h).visibility === 'visible') {
              const {x, y, width} = h.getBoundingClientRect()
              const point = [x, y, width].map(Math.round)
              if (point.join() !== window.positions.at(-1)?.slice(1).join())
                window.positions.push([Math.round(performance.now()), ...point])
            }
            requestAnimationFrame(frame)
          }
          requestAnimationFrame(frame)
        })
        const res = await page.goto(origin + path, {waitUntil:'domcontentloaded'})
        await page.waitForTimeout(3300)
        const result = await page.evaluate(() => ({
          frames:window.positions, ready:document.body.classList.contains('np-w57-ready')
        }))
        console.log(engine.name(), path, res.headers()['x-gb-reader-local'], delay, result)
        if (!matched || !res.ok() || !result.ready || !result.frames.length) process.exitCode = 2
        else if (result.frames.some(f => f.slice(1).some((n,i) =>
          Math.abs(n - result.frames[0][i+1]) > 1))) process.exitCode ||= 1
        await page.close()
      }
    } finally { await browser.close() }
  }
})()
```

</details>

## Мобильная проверка

11 адресов × 2 ширины (320 и 390) × Chromium и WebKit. В 12 опытах с меню архива, источников и находок Tab оставался в меню, Escape вернул фокус. Это ограниченное свидетельство по [#2547](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2547). На /baptisty-rossii/ после прокрутки на 500 px одновременно видны блоки 60 и 96 px с перекрытием 8 px и кнопками 36 × 36, см. [#2545](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2545). В главе при 320 px нижняя полоса 62 px.

## Непройденные проверки кандидата

- [Shared Files Guard](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175219772/job/164666191101) — Пересечения файлов с другими PR. Сначала отделить одинаковые компоненты от расхождений и пересобрать производные файлы.
- [Scripture Occurrence Index Contract](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089731/job/164665776430) — Устарел data/scripture-search-index.json. Пересобрать из актуальных источников и сверить изменения.
- [Search Scripture Occurrence Runtime](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089286/job/164665771371) — Повтор того же расхождения индекса. Это не доказательство потери мест Писания.
- [Source Authority Contract](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089391/job/164665775373) — Пять глав не содержат прежний набор классов фона. Проверить светлую и тёмную тему по итоговым стилям.
- [Grok Hermeneutics Product Pilot](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089292/job/164665774754) — Повторяются четыре проверки управления, включая 44 px, два требования к старому кольцу скорости и доступность прокручиваемого блока.
- [Visual Parity Guard — pixel-diff](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089311/job/164665775139) — Все пять глав отвергнуты из-за двух маркеров прежней боковой панели. Сбой возникает ещё на проверке разметки.
- [Search Manifest Policy](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089747/job/164665776305) — Повтор проверки старых классов фона. После исправления общего ожидания заново пройти проверку поиска.
- [Site Sections Menu Contract](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089534/job/164665776426) — WebKit не увидел кнопку меню на /baptisty-rossii/dva-sezda-1884/. Сравнить момент первого отображения и готовую страницу.
- [TTS Download Consent](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089640/job/164665777344) — 166 из 168 сценариев прошли. Кнопка озвучивания не была видна на Герменевтике и статье о Лоусоне. Проверить при старте и после готовности.
- [Runtime Interactive Audit](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089337/job/164665776655) — В Chromium main скрыт на ширинах 1199, 1200 и 1201. В WebKit в сценарии series при 360 px есть выход за край на 12 px.
- [Print Paper Contract](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089706/job/164665777208) — 12 сообщений, включая служебную ссылку, ожидание старой кнопки, неполную проверку A4 и Letter и карточки примечаний. Повторить с JavaScript и без него.
- [Route Registry Validators](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089383/job/164665775495) — 23 разных адреса с невидимым h1 на 1440 px. Они отмечены в реестре ниже. Зафиксировать время первого видимого кадра и готовность.
- [Reader Controls Accessibility](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/53175089753/job/164665776877) — Размер скриптов, кнопки, кольцо скорости, ARIA, семантика таблицы в тёмном WebKit и две вкладки. Защитить данные пользователя при конфликте.

Одна проверка размеров учитывает скрипты за вычетом вспомогательного кода. Вторая ограничивает полные файлы. У highlights.js 26 715 байт при лимите 26 000, у reader-library-ranges.js 22 101 при 18 000. Сохранить измерение полных байтов. В двух вкладках не снимать защиту черновика для прохождения теста.

## Порядок интеграции

Сравнены 20 тематически близких PR. Семь меняют общие пути. Совпадение пути само по себе не доказывает конфликт.

| PR | Ревизия | Общих файлов | Совпало полностью | Различаются |
|---|---|---:|---:|---:|
| [#2669](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2669) | 8d8d76cce7 | 3 | 1 | 2 |
| [#2622](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2622) | 9377cbd9af | 16 | 7 | 9 |
| [#2668](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2668) | 69054bcd9d | 1 | 0 | 1 |
| [#2657](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2657) | 13dd18e330 | 18 | 7 | 11 |
| [#2633](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2633) | ef40002d59 | 3 | 0 | 3 |
| [#2664](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2664) | c8805eecee | 2 | 0 | 2 |
| [#2641](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2641) | b2616423d2 | 1 | 0 | 1 |

1. Оставить одного владельца общих модулей в #2660. В #2669 одинаковы адаптивные стили, различаются загрузчик и тест. Из #2622 и #2657 переносить только уникальное поведение с проверкой. В #2647 пять старых PageChrome уже не подключены у кандидата. Изменения содержимого нужно проверить в итоговой разметке.
2. Объединить меню и настройки по ролям. Включить в проверку оба обзора «Нагорной», обе страницы справки, пастырский обзор и пять остальных обзоров серий. На автоматизированном отрицательном примере блокировать возврат локальной панели.
3. Стабилизировать первый кадр. Пройти проверки видимости, якорей, двух вкладок, доступности, печати, индекса и размеров. Пересобрать общие производные файлы после объединения изменений. Сверить заново с итоговой ревизией.

Текущая проверка не заменяет визуальной приёмки всех тем, проверки реальных устройств и контроля опубликованного сайта.
