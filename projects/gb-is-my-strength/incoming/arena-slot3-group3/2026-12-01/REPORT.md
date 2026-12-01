# Аудит группы 3 (слот 3): редакционная и разметочная сверка 16 маршрутов

## Agent

- Agent: arena-slot3-group3 (agent name assigned for this pass: `arena-slot3-group3`)
- Date: 2026-12-01
- Audited product anchor: `b3b054c` (`Merge pull request #2407 …`, Product `main`)
- AuditRepo anchor: `f7d8b98` (base of `arena/89ae9b06-auditrepo`)
- Mode: static source + built-`dist` reading; no Product mutation, no push to Product
- Proof state: **PASS** for every claim below, reproducible with the archived scripts in `evidence/`
- Browser tier: **not used**. No live-JS claim is made anywhere in this report.
- Status: `raw`

## Meta

| Поле | Значение |
|---|---|
| Объект | 16 маршрутов = группа 3 слота 3 |
| Знаменатель | 82 (пересчитан из `data/route-search-policy.json`: 75 series-article + 6 article + 1 translation) |
| Метод | прямое чтение `dist/**/index.html` + `src/**` ; HTMLParser с пропуском `hidden`/`aria-hidden`/`script`/`style` |
| Воспроизводимость | `evidence/*.py`, `evidence/*.json`; команды указаны у каждой находки |
| Внешние источники | нет; всё проверено по локальному корпусу |

### Границы этого отчёта

Проверено и **чисто** (не филиится, см. §3): цитаты Писания, внутренние ссылки, отсутствие битых путей,
pagefind-индекс, sitemap/ownership-паритет, нумерация сердечной серии, кардинальность.
Проверено и **не подтвердилось как дефект**: разброс wpm, «несошедшаяся» approved-запись, объём
`data-pagefind-body` на каталогах, расхождение `sourceCommit` с `dist`.

---

## 1. Новые находки

### G3-01 — `SpeakableSpecification` объявляет мёртвый `.article-lead` на 38 из 53 маршрутов

- Severity: **P2, системный** (structured data / TTS-адресация)
- Status recommendation: **repair-ready**
- Владелец в матрице: **частично** — `SYS-READER-PROJECTION-SPEAKABLE-AUTHORITY-OVERWRITE`
  (`MASTER_BUG_MATRIX.md:209`) владеет только *перезаписью* авторского списка рантаймом;
  **мёртвость самих селекторов не покрыта ни одним лейном.**

#### Измерение

Обход всех 114 `dist/**/index.html`; для каждого маршрута со `SpeakableSpecification` извлечён
`cssSelector`, затем каждый селектор проверен на разрешимость в **серверном** HTML
(классы/ids собираются HTMLParser'ом из `<body>` после вырезания `<script>`/`<style>`, поэтому
JSON-LD-литералы не считаются совпадением).

| Показатель | Значение |
|---|---|
| маршрутов со `SpeakableSpecification` | 53 |
| маршрутов, где ≥1 объявленный селектор не разрешается ни в один узел | **38** |
| всего мёртвых селектор-инстансов | 42 |
| `.article-lead` объявлен / из них мёртв | **39 / 38** |
| страниц всего сайта, где `.article-lead` реально есть в разметке | **1** (`/articles/lot-i-sodom/`) |
| `.summary-card` объявлен / мёртв | 40 / **4** (все четыре части Гилла) |

Авторские списки не случайны, их всего 6 форм:

| Кол-во | Список | Мёртвое |
|---|---|---|
| 38 | `['h1', '.article-lead', '.summary-card']` | `.article-lead` (38), `.summary-card` (4) |
| 11 | `['h1', '.article-desc']` | — |
| 1 | `['h1', '.article-lead', '.series-overview']` | `.article-lead` |
| 1 | `['h1', '.summary-card', '#pastoral-conclusion']` | — |
| 1 | `['h1', '.h-hero-desc', '.summary-card']` | — |
| 1 | `['h1', '.h-hero-desc', '#seriesLabel']` | — |

#### Почему это дефект, а не косметика

1. **В разметке нет класса.** Разметку классов `article-lead` в `src/` держит ровно один компонент —
   `src/components/article-pilots/lot/LotSectionOrientation.astro:5`. Остальные 38 PageHead'ов
   копируют литерал `".article-lead"` из канонического шаблона, но соответствующие тела статьи
   такого элемента не выводят. Замер первого класс-несущего блока сразу после `</h1>` по всем
   38 маршрутам: **29 × `.summary-card`**, 6 × `.reveal` (безликий контейнер), по одному
   `.article-byline` / `.original-author-card` / `.article-desc`.
   То есть на 34 из 38 маршрутов `.summary-card` **жив** и реально произносится, а `h1` жив
   всегда — мёртвым остаётся ровно один селектор, `.article-lead`. На 4 маршрутах (все четыре
   части Гилла) мёртвы оба: там нет ни `.article-lead`, ни `.summary-card`, и от всего объявления
   остаётся только `h1`.
2. **Рантайм это «чинит» молча — и тем самым маскирует.** `src/runtime/reader-projection.js:275-292`
   (`effectiveSpeakableSelectors`) удаляет селекторы, не дающие ни одного узла в пределах reader-root.
   Комментарий в `scripts/reader-projection-browser-contract.mjs:20` прямо фиксирует, что
   `'.article-lead'` — «the zero-match» селектор, который рантайм прунит. То есть браузерный контракт
   **знает** о мёртвости и закрепляет её как ожидаемое поведение.
3. **Серверный артефакт остаётся ложным.** `SpeakableSpecification` — это публикуемые структурированные
   данные. До инициализации JS (и для любого потребителя, который JSON-LD читает, но JS не исполняет)
   селектор указывает на несуществующий узел. Google/любой парсер видит `[h1, .article-lead, .summary-card]`,
   где 2 из 3 — мёртвые или почти мёртвые.
4. **Осиротевший потребитель.** `scripts/reader-projection-source-contract.mjs:96` (`RP-SPEAK-03`)
   требует наличия `".article-lead"` в Hermenevtika PageHead, а `RP-SPEAK-04` — `.summary-card`,
   при том что на `/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/`
   `.summary-card` **отсутствует полностью** (проверено: `summary-card present: False`).
   Контракт зелёный, потому что проверяет строку в исходнике, а не узел в выводе.

#### Evidence

- `evidence/sp4.py` (сканер), `evidence/sp4.json` (по маршрутам: `selectors`, `unmatched`)
- Точечные подтверждения: `/articles/krajne-li-isporcheno-serdce/`, `/articles/rimlyanam-7-…/`,
  `/articles/dzhon-gill-chast-3-nasledie/`, `/nagornaya/chast-3/` — из группы 3; плюс ещё 34 маршрута.
- Группа 3 среди пострадавших: 10 из 16 маршрутов со схемой, из них 8 с мёртвым селектором.

#### Repair direction (не предписание)

Либо (а) привести объявления к реальной разметке — заменить `.article-lead` на `.article-desc` /
`.summary-card` там, где они действительно есть, и убрать `.summary-card` из четырёх частей Гилла;
либо (б) вернуть в тела статей единый класс вводного абзаца и считать `.article-lead` контрактом вёрстки.
Решение — за владельцем reader-projection; это ровно тот выбор, который `RP-SPEAK-03/04` сегодня
обходит стороной. Закрытие доказательством должно требовать **разрешимости** каждого публикуемого
селектора, а не наличия строки в исходнике.

---

### G3-02 — Отрисовка времени чтения в справочнике Гилла противоречит канону (8 мин vs 15 мин)

- Severity: **P2** (видимая читателю метрика)
- Status recommendation: **repair-ready**
- Владелец: **нет** (в `verified/` и `WORK_QUEUE.md` не найдено; `reading time` в
  `MASTER_BUG_MATRIX.md` не встречается ни разу)

#### Измерение

Один и тот же маршрут `/articles/dzhon-gill-spravochnik/` в одном и том же `dist/`:

| Место | Значение | Источник |
|---|---|---|
| канон MDX | **15** мин | `src/content/articles/dzhon-gill-spravochnik.mdx` frontmatter `readingTime` |
| бейлайн в шапке | **8 мин** (хардкод) | `src/components/article-pilots/gill-spravochnik/GillSpravochnikHeaderHero.astro:20` — `<span>⏱ 8 мин</span>` |
| «Справочный раздел · Справочник по Гиллу» | 15 мин | `.atlas-time` на той же странице |
| «Оглавление части · 15 мин» | 15 мин | `.toc-item__info` на той же странице |
| «Сейчас читаете» | 15 мин | `.gbat-min` на той же странице |
| кнопка «Слушать статью» | 15 мин | `<small>15 мин</small>` на той же странице |
| карточка в каталоге | 15 мин | `dist/articles/index.html` (выводится из канона) |
| `data/links-graph.json` | 15 | узел `dzhon-gill-spravochnik` |
| `data/search-manifest.json` | корректен (серия 28/32/39/54/71, справочник 15) | — |

Итог: **страница показывает 8 минут в бейлайне и 15 минут ещё в четырёх местах на самой себе**
(плюс в карточке каталога), то есть противоречие видно одним взглядом, без прокрутки.
Ни одна из четырёх частей серии не показывает минуты в бейлайне вообще (это отдельная, более мягкая
несогласованность: `GillPart{1..4}HeaderHero.astro` содержат только `Автор-редактор: Фёдор Милованов`).

#### Почему гейт зелёный

`scripts/gill-reading-time-canonical-audit.js` проверяет:

- `data/series.json`, `search-manifest`, `links-graph` — против MDX (проходит);
- для маршрутов с `legacyIsAuthoritative(profile)` — наличие подстроки `${expected} мин` в
  `articles/<slug>/index.html` (legacy-зеркало, не `dist`!);
- по `src/components/article-pilots/gill-spravochnik/**` — только **denylist** устаревших литералов,
  и `'8 мин'` в списке нет: там `'Экзегеза и Троица · 8 мин'` (с префиксом), который хардкод
  `⏱ 8 мин` не матчит.

То есть guard либо смотрит не туда (legacy-mirror), либо ищет не ту строку.

#### Evidence

- `node scripts/gill-reading-time-canonical-audit.js` → PASS (полный прогон 28/32/39/54/71/15)
- `grep -o '⏱ [0-9]* мин' dist/articles/dzhon-gill-spravochnik/index.html` → `⏱ 8 мин`
- Пять независимых «15 мин» на той же странице — см. таблицу
- Разброс wpm слота 3 (69.9–287.4) **сам по себе не филиится** (нет документа-нормы), но он
  объясняет, почему 8 — заведомо не «измеренное» число: это литерал.

---

### G3-03 — Хвост класса title-suffix: 11 маршрутов без полного бренда (АудитРепо недоучитывает)

- Severity: **P3** (SEO/бренд-консистентность)
- Status recommendation: **class residual** — не дублировать принадлежащий D-19, но зафиксировать объём

Свежий обход 114 маршрутов: 91 содержат полный бренд `| Господь Бог — Сила Моя`; 11 — нет.

| Тип | Кол-во | Маршруты |
|---|---|---|
| Короткий бренд `\| Господь Бог` | 4 | `/articles/20-antisovetov-pastoru/`, `/articles/diotrefy-nashego-vremeni/`, `/nagornaya/`, `/pastor-series/` — **все внутри owned D-19** |
| `— Баптисты России` | 10 | все `/baptisty-rossii/*` включая хаб — согласованная внутрисекционная схема, не дефект |
| `… — исследовательская серия` | 1 | `/hard-texts/genesis-6/` — согласовано |
| `— 3D-приложение` | 1 | `/konfessii/russkij-baptizm/_app/` — приложение, вне каталога статей |
| **Полностью без бренда** | **5** | `/articles/dzhon-gill-chast-{1..4}-*/`, `/articles/dzhon-gill-spravochnik/` |

`OBS-TITLE-SUFFIX-CLASS-3` в AuditRepo фиксирует `sweep=3` — это **недоучёт** для гилл-семейства.
Пять `*PageHead.astro` (Part1–4 + Spravochnik) не добавляют бренд, тогда как `GillContextPageHead.astro`
его имеет — то есть внутри одной серии из шести страниц одна брендирована, пять нет.

`WORK_QUEUE.md:10` уже описывает родственный, но **другой** пункт («две карточки каталога Нагорной
включают SEO-суффикс, потому что каталог рендерит source `title`»). Наш случай — обратный:
исходники пяти гилл-страниц суффикса не содержат вообще.

---

### G3-04 — Инверсия «номер в slug ≠ номер в заголовке» у Гилла: подтверждена, но **уже запаркована владельцем**

- Severity: **P3**, не новый дефект
- Status recommendation: **не филить как новое**; цитировать как подтверждение существующего парка

Проверка по `dist/`:

| slug | `<h1>` | `<title>` |
|---|---|---|
| `dzhon-gill-chast-3-nasledie` | «Джон Гилл (1697–1771). Часть **IV**: Наследие» | «…Часть IV: Наследие…» |
| `dzhon-gill-chast-4-ekzeget` | «Джон Гилл (1697–1771). Часть **III**: Экзегет» | «…Часть III: Экзегет…» |

Дополнительно: `data/series.json` уже выводит части в правильном *отображаемом* порядке
(контекст, I, II, III=`chast-4-ekzeget`, IV=`chast-3-nasledie`, справочник), то есть контент и
навигация согласованы — не согласована только семантика URL. Это ровно формулировка
`GILL-SLUG-NUMBERING-LEGACY` (`WORK_QUEUE.md:153`, `CLOSURE_LEDGER.md:231`, алиас в
`MATRIX_ID_ALIASES.json:222`), где владелец постановил: стоимость 301-редиректов + синхронизации
sitemap/feed/search-manifest/canonical/OG превышает выгоду. **Вывод аудита: приговор владельца корректен,
дублировать не нужно; при желании — добавить в `WORK_QUEUE.md` строку о том, что `title` и `<h1>`
тоже несут инвертированный номер (сегодня там упомянут только рендер).**

---

### G3-05 — Инверсия §IX в `serdce-spravochnik` (остаётся невладельческой)

- Severity: **P3** (внутренняя навигация внутри статьи)
- Status recommendation: **repair-ready, малый объём**

Rail серии (`gbs-rail`) на `/articles/serdce-spravochnik/` выводит правильный порядок
I/II/III/IV, но раздел «IX. Вся серия по порядку» внутри тела даёт **II. Новое сердце** и
**III. Римлянам 7** — то есть меняет местами вторую и третью части канонического хребта
(`docs/HEART-SERIES-ARCHITECTURE-2026-07-12.md:60-61`: `3 | III | novoe-serdce`, `4 | II | rimlyanam-7`).
Два локуса: `src/content/articles/serdce-spravochnik.mdx:186` и
`src/components/article-pilots/serdce-spravochnik/SerdceSpravochnikBody.astro:149`.
Дополнительно §IX не выводит спутники — в отличие от rail.

Не покрыто: поиск по `verified/` и `WORK_QUEUE.md` не находит ни одного упоминания
`serdce-spravochnik` + порядка серии.

---

### G3-06 — Дрейф описания next-карточки: две разные формулировки для одной и той же части

- Severity: **P3** (редакционная согласованность)
- Status recommendation: **repair-ready**

Одна и та же карточка «Римлянам 7» описывается двумя текстами в зависимости от того, какой
компонент её рендерит:

| Источник | Текст | Где |
|---|---|---|
| генератор из конфига | «**Три главные позиции, Ллойд-Джонс, TMSJ** и пастырский вывод…» | `heartSeriesData.ts:103` (`cardDesc`) |
| хардкод в теле | «**Три главные позиции, Августин и Ллойд-Джонс**, военная метафора Рим. 7:23…» | 5 `*Body.astro` |

Разложение по `dist/`:

- «Августин и Ллойд-Джонс» → 5 маршрутов: `serdce-i-sokrovishche`, `serdce-i-telo`,
  `serdce-i-yazyk`, `serdce-pod-skorbyu`, `tma-na-serdce`
- «Ллойд-Джонс, TMSJ» → 2 маршрута: `krajne-li-isporcheno-serdce`, `novoe-serdce`

То есть **7 страниц описывают одну и ту же целевую статью двумя способами**, причём вариант с
Августином — тот, который не генерируется из конфига и потому не обновится вместе с ним.
Ни в `MASTER_BUG_MATRIX.md`, ни в `WORK_QUEUE.md` владельца нет.

---

## 2. Что проверено и оказалось **чистым** (не филиится)

| Проверка | Объём | Результат |
|---|---|---|
| Цитаты Писания vs RUSSYN Synodal | 3 прохода: 74 + 78 + 66 пар | **0 искажений**; медианная покрытость 1.0; 5 низкопокрытых — известные доброкачественные (англ. заголовок в «», Иер. 31:33 под ссылкой на Евр. 8:10, фрагмент Оуэна, многоточие в 1 Тим. 6:6,10, парафраз Иер. 17:5-7) |
| Внутренние ссылки | 3 345 в группе 3 / 14 592 по сайту | 0 реальных битых; 3 «попадания» — литералы в бандле `_app`, ложные |
| `data-pagefind-body` | 104 индексируемых маршрута | медиана покрытия видимых слов **0.933**; «низкие» страницы — намеренные sr-only заглушки каталогов (`/articles/`, `/map/`, `/konfessii/`), а также `karty/*` где индекс — sr-only текстовая проекция карты. **Не дефект** |
| Sitemap × ownership × policy | 104 / 114 / 113 | 10 обоснованных исключений; 0 несогласованностей |
| Нумерация сердечной серии (kinetic) | 22 тела | 22/22 совпадает с выведенным порядком |
| Кардинальность («две позиции» и т.п.) | 50 утверждений, 18 проверяемых | 7 срабатываний, **все ложные** (даты, строки таблиц). Не филиится |
| Canonical | 114 | 113 корректных; без canonical только `_app` |
| Byline-инвариант | 56 `/articles/*` | 56/56 |
| Печатная политика | 73/114 с `data-print-policy` | согласно политике |

## 3. Что проверено и **опровергнуто** (сохранено, чтобы не переоткрывать)

1. **«Approved-запись `peterburgskaya-liniya` разошлась с dist»** — **неверно**, это артефакт
   часового пояса в моём первом проходе. В московском времени запись сходится полностью:
   `editorialPublishedAt 2026-06-04` = `meta` = `jsonLd` = видимая «4 июня 2026»;
   `editorialModifiedAt 2026-08-20` = `metaModifiedAt` = `jsonLdModifiedAt`.
   Корректный прогон `evidence/conv2.py` даёт **78/78 сходимость** по объединённому реестру.
2. **`sourceCommit c27176b` отсутствует в shallow-клоне** — это ограничение клона, а не дефект продукта.
   Заменено проверкой против объединённого реестра (`readRegistry()`), которая и есть настоящая политика.
3. **`editorial-metadata.json` содержит 43 записи, 42 `inconsistent-needs-review`** — это **базовый**
   слой; `readRegistry()` мёржит 9 supplement-файлов и 9 review-decision-файлов → **78 записей,
   все `approved`**. Любой аудит, читающий JSON напрямую, получит ложную картину. Проверять только
   через `require('./scripts/lib/editorial-metadata.js').readRegistry()`.
4. **`editorial-metadata-freeze-audit.js` — не false-green**, как можно было решить по первым строкам:
   для не-approved записей он делает строгое сравнение и падает с `errors`. Отсутствие падения означает,
   что после мёржа все 78 действительно approved.
5. **Разброс wpm слота 3 (69.9–287.4, ×4.11)** — сам по себе **не филиится**: ни в
   `CONTENT-QUALITY-STANDARD`, ни в `ARTICLE-STANDARD-CHARTER` нет нормы wpm, а подписи времени
   не выводятся из объёма. Имеет смысл только как контекст к G3-02.

## 4. Пересечение с уже владельческими лейнами

| Лейн | Где | Отношение к этому отчёту |
|---|---|---|
| `SYS-EDITORIAL-DATELINE-SLOT-SEMANTICS` (`MASTER:212`) | owned | Покрывает 4 баптистских бейлайна с «13 июня 2026» при approved 6–9 июня. **Подтверждено на текущем `b3b054c`**: `iniciativnaya-gruppa` / `podpolnaya-pechat` / `sovetskaya-noch` / `vsehib-1944` показывают `13 июня 2026`, тогда как `meta`/`jsonLd` несут правильные 06-08 / 06-09 / 06-06 / 06-07. Дублировать не нужно |
| `SYS-READER-PROJECTION-SPEAKABLE-AUTHORITY-OVERWRITE` (`MASTER:209`) | owned | Владеет *перезаписью* авторского списка. **G3-01 дополняет его**: он не владеет мёртвостью селекторов, а канонический список рантайма (`.article-lead`) мёртв на 38 маршрутах |
| `GILL-SLUG-NUMBERING-LEGACY` (`WORK_QUEUE:153`) | parked | G3-04 подтверждает приговор, нового дефекта нет |
| `OBS-TITLE-SUFFIX-CLASS-3` (AuditRepo) | наблюдение | G3-03 показывает, что `sweep=3` недоучитывает 5 гилл-маршрутов |
| D-19 (antisovetov short brand) | owned | 4 из 11 «без полного бренда» — внутри D-19, не дублировать |

## 5. Приоритет для владельца

1. **G3-01** (38 маршрутов, системно, дешёвый статический фикс: либо объявления → разметка, либо разметка → объявления).
2. **G3-02** (видимая читателю ложь на странице; одна строка в `GillSpravochnikHeaderHero.astro:20` + расширение guard'а на `dist`).
3. **G3-06** (7 маршрутов, одна константа в `heartSeriesData.ts:103` против пяти хардкодов).
4. **G3-05** (2 локуса, §IX).
5. **G3-03 / G3-04** — фиксация объёма, не новые лейны.

## 6. Evidence index

| Файл | Содержимое |
|---|---|
| `evidence/sp4.py` / `evidence/sp4.json` | G3-01: скан 114 страниц, по маршрутам `selectors` + `unmatched` |
| `evidence/conv2.py` | §3.1: корректная TZ-сходимость approved-записей, 78/78 |
| `evidence/edmeta.py` | реестр vs dist по форматам дат |
| `evidence/pf3.py` / `evidence/pf3.json` | §2: покрытие `data-pagefind-body` с пропуском hidden/aria-hidden |
| `evidence/speak.py` / `evidence/speak.json` | ранняя (грубая) версия сканера селекторов — оставлена для трассировки, **вывод см. `sp4`** |
| `evidence/check.py`, `evidence/check2.py`, `evidence/full.py`, `evidence/scripture-pass2-summary.json` | §2: три прохода сверки Писания |
| `evidence/card.py` / `evidence/cardinality.json` | §2: кардинальность, все ложные |
| `evidence/wpm.json` / `evidence/slot3.json` | §3.5: wpm слота 3 |
