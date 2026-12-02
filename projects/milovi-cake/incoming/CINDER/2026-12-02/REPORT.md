# CINDER — независимый аудит Milovi Cake, Milovi School и Video Channel Manager

**Агент / волна:** CINDER, одна независимая волна 2026-12-02. Не MAX, без субагентов, без назначения ролей и без параллельных центров управления.
**Аудированный anchor:** Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; в момент основной волны live `release.json` возвращал его. **При финальной сверке live `release.json` вернул `025b9b241c0d51156157f54f7f65320918dc7179`**, поэтому выполненный recheck текущего `main` также является production-relevant (раздел «Текущий Product main»).
**Роль:** researcher / verifier. Product-репозитории read-only; внешних эффектов, provider writes, публикаций, заказов и сообщений не было.

## 1. Что исследовано

| Поверхность | Метод | Объем |
|---|---|---|
| Техническое/локальное SEO | разбор sitemap, robots, canonical, OG, JSON-LD, заголовков, ссылок и фрагментов | 29 URL sitemap, 30 HTML-маршрутов, 14 пригородов; 0 битых фрагментов, 0 canonical/OG mismatch, 0 Rutube в `sameAs`/`llms.txt` |
| Географические страницы | структура + тексты + runtime computed styles + axe | все 14 пригородов; уникальный `#story` есть у каждого; Jaccard 5-грамм 0.591 avg / 0.614 max — не doorway по одному только сходству |
| Коммерческие страницы | host fetch live + source + Chromium | `/svadebnye-torty/`, `/`, `/meringue-roll/`, `/gallery/`, `bento`, `o-konditere`, `certificates`; свадьба: процесс, стили, FAQ, дегустация, дата/бриф, честная маркировка визуализаций |
| Premium visual / mobile UX | Chromium 360×780, 390×844, 1440×900; скриншоты; DOM/CSS measurements | 15 page/viewport комбинаций, 24 сохраненных скриншота; без субъективных выводов «на глаз» |
| Accessibility | axe-core 4.10.2 + reveal-прогрев + клавиатура + accessibility tree | 9 маршрутов × 2 viewport × 2 темы; focus order, mobile menu, consent dialog, lightbox |
| Consent / analytics | request log, localStorage, reopen controls, focus trap | deny / allow / close / reload / desktop footer / mobile «Ещё» |
| Gallery | lightbox, фильтры, видео, share, clipboard, CDN-blocked fallback | 44 элемента (28 фото / 16 видео), 9 фильтров, ролики воспроизводятся |
| Milovi School | host fetch главной и статьи + source boundary | 158 материалов заявлено; статья Paris–Brest: паспорт достоверности, источники A/B/C/D, пометка AI-иллюстрации, явное отделение от меню Milovi Cake |
| Social / video | YouTube RSS, Telegram direct embeds, VK public shells, VCM source/current-state | YouTube latest 15; newest `2025-11-29`; Telegram посты 27/29/30; VK native inventory не установлен |
| Test quality | запуск Product QA в одноразовой копии `/tmp/mc-qa` | 113 contract tests OK; a11y static, release, suburb idempotency, video sitemap, sitemap lastmod — все rc=0 |
| Peer findings | независимый runtime/source recheck | SABLE `MC-CATALOG-ATTR-ESCAPE-001` подтвержден; CALIPER consent mechanism подтвержден по механике; CALIPER `MC-GEO-CHIP-GRAMMAR-001` подтвержден с уточнением 40 чипов на 10 пригородах вместо 68 на 14 |

## 2. Новые находки

### MC-SUBURB-DARK-STORY-CONTRAST-001 — уникальный городской текст нечитаем в темной теме на всех 14 пригородах

- **Класс:** BUG / accessibility, WCAG 1.4.3; системный механизм генератора. **Proof state: FAIL / verified-browser + verified-source. Confidence: high.**
- **Пользовательский эффект:** посетитель, включивший темную тему, видит почти черный текст на почти черном фоне в блоке «История доставки в …». Уникальный локальный контент — главный аргумент против doorway-страниц — фактически недоступен.
- **Expected:** контраст обычного текста ≥ 4.5:1.
- **Actual:** lead `#2a1d14` на `#0e0905` = **1.21:1**; два абзаца `#5b4636` на `#0e0905` = **2.23:1**. Светлая тема: **14.41:1 / 7.8:1** (норма).
- **Воспроизведение:** Chromium 153, `localStorage.mc_theme=dark`, `/prigorody/murino/`, 360×780 и 1440×900; прокрутка до `#story`; axe `color-contrast` ×3. Повтор на Gatchina ×3. Computed styles подтвердили одинаковые цвета на **14/14** пригородах.
- **Root cause:** `css/mc-2026.css:2020,2023` использует `var(--mm-ink-soft,#5b4636)` и `var(--mm-ink,#2a1d14)`. Но токены `--mm-*` определены только внутри `.mobile-menu` (`:1612–1655`), поэтому вне меню всегда срабатывает светлый fallback. Ночной вариант токенов существует (`:1652–1654`), но до `.city-story` не доходит. Это не ошибка одного города: шаблон `prigorody/_template.html:725–728` общий, генератор выпускает 14 страниц.
- **Граница:** только `#story`; остальные проверенные секции пригородов в темной теме axe не нарушают. Не утверждаю, что весь сайт в темной теме сломан.
- **Направление исправления (не выполнялось):** задать `.city-story` собственные theme-aware токены (например `--city-story-ink`), а не ссылаться на область `.mobile-menu`; затем регенерировать 14 страниц и добавить class-level контракт «`--mm-*` не используются вне `.mobile-menu`». Альтернатива — поднять токены в `:root` с dark override, но это шире по blast radius.
- **Evidence:** `suburb-dark-contrast-axe.json`, `suburb-dark-styles-matrix.json`, `suburb-theme-contrast.json`, `shots/murino-story-dark-{mobile360,desktop}.png`.
- **Статус:** `current-confirmed-for-work`; предлагаю одну строку в MASTER, не 14 строк по городам. На текущем production `025b9b24` computed styles всех 14 пригородов остаются теми же — см. §3.1.

### Проверенные наблюдения без повышения до дефекта

- **No-JS mobile navigation (candidate, не admitted):** при отключенном JS `.nav-links` = `display:none`, а `.burger-btn` = `display:flex`, но без обработчика меню не открывается. Для обычного mobile web это progressive-enhancement gap, а не доказанный массовый дефект; требуется owner decision о поддержке no-JS. Evidence: `targeted-report.json`.
- **`/meringue-roll/` и `/certificates/` без `<main>` (best-practice, не WCAG A/AA):** axe `landmark-one-main` + `region`; основной контент лежит в безымянных секциях. Скринридерная навигация хуже, но критерий WCAG не нарушен. Кандидат в WORK_QUEUE/малый repair, не новый P1/P2.
- **Suburb H1 (опровергнутый кандидат):** rectangle-перекрытие 5–8.7 px оказалось метрикой line box. Canvas `actualBoundingBoxAscent/Descent` показал положительный ink gap: Murino 360 — 7.03/2.03 px, 1440 — 12.27/5.27 px. Видимое столкновение глифов не подтверждено; находка снята.
- **Горизонтальный overflow (ложный кандидат):** `document.scrollWidth == clientWidth` (360/360 и 1440/1440); `scrollTo(500,0)` оставляет `scrollX=0`. Широкие `.vstrip`/marquee потомки обрезаны `overflow-x:hidden/clip`; дефект не заявлен.
- **Consent semantics:** механика CALIPER-MC-01 воспроизведена — при первом визите до выбора сохраняется `denied`, ×/Esc оставляют `denied`; это не «аналитика до согласия» (запросов GA/YM нет). Я подтверждаю механизм, но не повышаю юридическую оценку; формулировка/модель unknown vs denied — owner decision.

## 3. Проверка находок коллег (peer verification)

| Peer | Находка | Мой независимый результат |
|---|---|---|
| SABLE PR #624 | `MC-CATALOG-ATTR-ESCAPE-001`: кавычки в `Пирожное "Павлова"` ломают `alt`/aria | **Подтверждаю.** На `/` и в DOM: `h3` корректен, 3 `alt` обрезаны до `Пирожное `, 2 carousel aria-label обрезаны, stray attribute `Павлова""`; source `js/main.js` интерполирует имя в double-quoted атрибуты. Это accessibility/DOM integrity, **не XSS**. Evidence: `peer-pavlova-verify.json`. |
| CALIPER PR #623 | `MC-CONSENT-STATE-PREATTRIBUTION-001` | **Подтверждаю механизм, не расширяю.** До выбора `localStorage=denied`; ×/close → `denied`; allow → `granted`; после reload выбор сохраняется; GA/Yandex грузятся только после grant. Reopen: desktop footer trigger и mobile `#mcPrivacyRow` работают; focus trap и возврат фокуса работают. Evidence: `consent-*-report.json`. |
| CALIPER PR #623 | `MC-CONSENT-MODAL-BLOCKING-001` | Механизм подтвержден (overlay + `body.mc-consent-open`), но conversion delta не измерялась. Не объявляю ни дефект, ни улучшение с доказанным ROI. |
| CALIPER PR #623 | `MC-GEO-CHIP-GRAMMAR-001` | **Подтверждаю механизм, уточняю масштаб.** Своими rendered+source проверками получил 40 некорректных product/city chips на 10 пригородах (Gatchina, Krasnoe Selo, Kronshtadt, Lomonosov, Pavlovsk, Peterhof, Pushkin, Sestroretsk, Shushary, Vsevolozhsk), а не 68 на 14. В заявленные 68 попали 28 грамматически правильных форм несклоняемых названий в четырёх городах: `Мурино`, `Кудрово`, `Тосно`, `Колпино`; их нельзя считать ошибкой. `meta keywords` использует тот же массив `seo_geo_tags`, поэтому ошибка дублируется в meta. Evidence: `peer-caliper-grammar-count.json`, `peer-caliper-grammar-rendered.json`, `peer-caliper-grammar-verify-summary.json`, `shots/gatchina-geo-tags.png`. |
| CALIPER PR #623 | `MC-ASSET-REVISION-CONSENT-GAP-001` / CALIPER-MC-04 | **Не воспроизвёл как дефект.** В Gatchina versioned literal `consent-analytics.js?v=20261128r01` отсутствует: там только versionless тег, поэтому указанная в peer data замена является no-op. Прямые мутации versioned home tag и добавление `?v=20269999r98` в Gatchina обе пойманы `release_contract.py` и `audit.py` (rc=1). Versionless-vs-PRECACHE расхождение остаётся design/invariant наблюдением, но доказанный mutation gap не подтверждён. Evidence: `peer-caliper-asset-revision-verify.json`. |
| CALIPER PR #623 | CALIPER-MC-05: FAQ summary 312×22 px | **Размер подтверждаю, дефект не повышаю.** На `/meringue-roll/` 390×844 summary «Сколько хранится меренговый рулет?» = 312×22 CSS px; это согласуется с WCAG 2.5.8 spacing exception по собственной проверке CALIPER. Фиксирую только optional tap-target polish, не BUG/MASTER. Evidence: `peer-caliper-faq-target-verify.json`. |
| ANVIL PR #627 | LCP/payload/desktop attribution; независимый Pavlova witness | Pavlova пересекается с моей проверкой; LCP не закрываю: мои lab LCP 168–564 мс без троттлинга несопоставимы с cold Lighthouse. Существующий `MC-MOBILE-PERF-BUDGET-001` остается без closure. |
| SAFFRON PR #626 | gallery CLS A/B, School, VCM | **Gallery CLS независимо подтверждён; phone-card DPR scope — тоже.** Локальный Lighthouse 12.6.1 (412×915 DPR1.75, simulate) на точном исходнике дал `0.0688179` на `#galleryGrid` в 2/3 прогонов; третий прогон — 0. Прямой trace на 390×844 DPR2 дал `0.0941290`, `y 407→567`, `#gxFilters` `0→160 px`. В trace shift помечен `hadRecentInput`, поэтому это lab/mechanism evidence, не field CrUX. A/B-инъекция подтверждает геометрию механизма: на 412 px естественная высота фильтра — 118 px, поэтому `min-height:118px` совпадает с ней, а `160px` избыточен на этом viewport; synthetic shifts в этом probe помечены `hadRecentInput`, поэтому эта инъекция не используется как самостоятельная CLS A/B оценка. Для DPR 1 и 1.75 запрашиваются 5 `-card.avif`; для DPR 2 и 3 — 0, а 21 full AVIF. Evidence: `peer-saffron-gallery-cls-*.json`, `peer-saffron-phone-src-verify.json`. |

### 3.1. Текущий Product main (ре-чек после anchor)

После фиксации anchor `c02678ae` в Product `main` появился один коммит `025b9b24` (`fix(perf): eliminate redundant scroll and dock layout work`). Я проверил его как **текущий main**, не меняя задним числом область основного аудита. Изменения касаются `js/main.js` scroll/dock, ревизий и тестов; `css/mc-2026.css`, `prigorody/_cities.csv`, gallery-код и строка Pavlova в `js/main.js` не изменились. Прямые проверки на `025b9b24` подтверждают: `MC-SUBURB-DARK-STORY-CONTRAST-001` и Pavlova остаются, gallery filter CLS воспроизводится (4/6 direct runs `0.0941290`; Lighthouse 2/3 `0.0688179`). Evidence: `peer-pavlova-current-head-verify.json`, `peer-suburb-current-head-styles.json`, `peer-saffron-current-head-cls.json`, `peer-saffron-current-head-lighthouse.json`.

## 4. Root causes

1. **Токены с ограниченной областью используются как глобальные.** `--mm-ink*` объявлены внутри `.mobile-menu`, но потребляются `.city-story` вне меню. Fallback маскирует ошибку в светлой теме и проявляется только в темной. Это класс, а не точечный цвет.
2. **Генератор усиливает единичную ошибку до 14 URL.** Один шаблон + один CSS-класс создают одинаковый дефект на всех пригородах. Лечить нужно шаблон/токены и class-level guard, не 14 ручных правок.
3. **QA зеленый, потому что не проверяет этот контракт.** `a11y_static.py` проверяет палитры отдельных страниц, но не runtime contrast пригородов в dark mode; `check_prigorody_uniqueness.py` контролирует текст, а не его видимость. Поэтому 113 tests + release/idempotency проходят вместе с нечитаемым блоком.
4. **Прогрессивное улучшение местами хрупкое:** no-JS бургер и безымянные landmark-структуры показывают, что часть страниц проектировалась вокруг JS-enhanced сценария. Это не P1, но системно стоит учитывать при следующих правках.

## 5. Что стоит делать / что не стоит делать

**Стоит:**
- Исправить `MC-SUBURB-DARK-STORY-CONTRAST-001` на уровне токенов/шаблона и добавить автоматический dark-theme контракт для всех 14 пригородов. Это дешевый, измеримый и коммерчески важный ремонт: уникальный локальный текст должен быть читаем.
- Сохранить сильные решения: consent request-gating, mobile privacy controls, gallery fallback/lightbox, честные подписи AI-визуализаций, честную связку School ↔ Cake, строгие release/idempotency контракты.
- Для School: использовать уже имеющийся паспорт достоверности как образец; не смешивать учебные рецепты с коммерческим меню.

**Не стоит / не доказано:**
- Не нужен wholesale redesign, смена стека или «модный» framework ради моды.
- Не надо чинить 14 городов по отдельности или поднимать порог suburb uniqueness: проблема не в сходстве, а в видимости уникального текста.
- Не надо возвращать Rutube на сайт/`sameAs`/`llms.txt` без owner decision.
- Не надо объявлять no-JS, H1 overlap или marquee overflow дефектами без дополнительного доказательства.
- Не надо считать YouTube RSS доказательством «заброшенности» канала: newest `2025-11-29` — факт устаревшей публичной cadence на `2026-12-02`, но причина и состояние VK/нативных клипов не установлены.

## 6. Сохраненные доказательства и PR

- Пакет: `projects/milovi-cake/incoming/CINDER/2026-12-02/` (этот PR, одна cumulative ветка `arena/3eef4934-auditrepo`).
- Главные артефакты: `REPORT.md`, `axe-final-report.json`, `suburb-dark-contrast-axe.json`, `suburb-dark-styles-matrix.json`, `browser-report.json`, `consent-flow-report.json`, `consent-reopen-report.json`, `gallery-interactions-report.json`, `peer-pavlova-verify.json`, `peer-caliper-grammar-*.json`, `performance-network-probe.json`, `shots/murino-story-dark-mobile360.png`, `shots/murino-story-dark-desktop.png`.
- Внешние anchors: live `release.json`; YouTube RSS `https://www.youtube.com/feeds/videos.xml?channel_id=UCMDnxfGZiBqcDzgUV1zjFpw`; Telegram embeds `https://t.me/MiloviCake/27?embed=1`, `/29?embed=1`, `/30?embed=1`; School `https://french.milovicake.ru/`.
- Product QA logs: `/tmp/qa_contracts.log` (113 tests OK) и команды из §1; логи не коммичу, но результаты воспроизводимы на exact SHA.

## 7. Что осталось непроверенным

- Firefox/WebKit и физические устройства; только Chromium 153.
- Field CrUX/GSC/Yandex.Webmaster; lab LCP не закрывает `MC-MOBILE-PERF-BUDGET-001`.
- Production rendered DOM (live читался host fetch; runtime — local exact SHA). Production association для suburb dark defect сильная через exact SHA, но live dark-mode browser не снимался.
- Native VK inventory, Instagram, Dzen, Rutube, Video Channel Manager provider readback; VCM проверялся source-only, без provider команд.
- Реальный checkout/payment/order path, отправка форм и сообщений; сознательно остановлено до внешних эффектов.
- Полная ручная оценка всех 14 пригородных текстов, wedding chunk 0 и конкурентных страниц; выборочно проверены Murino/Gatchina/Krasnoe Selo и свадебная страница.
- Субъективная palette/typography/premium art direction: `read_file` не дал image-vision; скриншоты сохранены для владельца/другого аудитора.

## 8. Следующее полезное исследование

1. Независимый второй witness для `MC-SUBURB-DARK-STORY-CONTRAST-001` (достаточно computed style + axe на 2–3 городах) и затем одна MASTER-строка.
2. WebKit/Firefox dark-mode smoke на пригородах — проверить, не проявляется ли тот же токен-класс в других движках.
3. Class-level guard: запрет `var(--mm-*)` вне `.mobile-menu` + runtime dark contrast для шаблона пригородов.
4. Продолжить School boundary: canonical/robots/structured data и выборочная проверка источников нескольких статей, не только Paris–Brest.
5. VK/YouTube/Telegram parity: официальный API/разрешенный read path; RSS дает только latest 15 и не доказывает полный inventory. Для VCM — сверить documented Issue #323 state с публичными native клипами только когда появится разрешенный read path.
