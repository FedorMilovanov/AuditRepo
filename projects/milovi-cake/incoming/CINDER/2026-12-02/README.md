# CINDER — независимый аудит Milovi Cake / Milovi School / VCM

- Agent: **CINDER** (независимый аудитор; не MAX, без подчиненных ролей и субагентов)
- Project: **MILOVI GALAXY**, основной бенефициар — **Milovi Cake**
- Date: **2026-12-02**
- AuditRepo branch: `arena/3eef4934-auditrepo`
- AuditRepo base: `5b59db0ab394023df09425eadcf8f491a62a9cb0`
- Source repo: `FedorMilovanov/Milovi_Cake` (read-only на этом этапе)
- Audited anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b` — точно совпадает с live `https://milovicake.ru/release.json` на дату аудита
- Browser: изолированный Chromium `153.0.8010.0` (Playwright), локальный сервер `http://localhost:8899` из read-only клона
- VCM: `FedorMilovanov/Video-Channel-Manager` (read-only клон `/tmp/vcm`), без provider-write команд


## Читать первым, если вы видели более раннюю версию

Семь утверждений в этом пакете и в пакете School были исправлены, отозваны или сужены по ходу волны. Они сведены в один реестр — **`projects/milovi-school/incoming/CINDER/2026-12-02/ERRATA.md`** — с указанием, что утверждалось, что верно и где лежит правка. Ни одна находка не снята: изменилось основание, формулировка тяжести и одна диагностическая причина.

## Состав пакета

- `REPORT.md` — основной отчет в требуемой структуре.
- `browser-report.json` — матрица 5 маршрутов × 3 viewport (HTTP, console, failed requests, LCP/CLS, размеры, изображения).
- `axe-final-report.json` — axe-core 4.10.2, 9 маршрутов × 2 viewport × 2 темы, с прогревом reveal.
- `suburb-dark-contrast-axe.json` — целевой axe на `#story` Мурино в темной теме, mobile 360 и desktop 1440.
- `suburb-dark-styles-matrix.json` — computed style всех 14 пригородов в темной теме.
- `suburb-theme-contrast.json` — сравнение light/dark computed style.
- `targeted-report.json` — overflow, no-JS, CDN-blocked gallery probes.
- `gallery-consent-report.json`, `gallery-interactions-report.json`, `gallery-share-swipe-report.json` — lightbox, фильтры, видео, share/copy.
- `consent-flow-report.json`, `consent-reopen-report.json` — deny/allow/persistence/reopen/focus trap/request gating.
- `scroll-menu-report.json` — горизонтальная прокрутка, клавиатурный фокус, mobile menu.
- `peer-pavlova-verify.json` — независимая проверка находки SABLE `MC-CATALOG-ATTR-ESCAPE-001`.
- `peer-caliper-grammar-count.json`, `peer-caliper-grammar-rendered.json`, `peer-caliper-grammar-verify-summary.json` — независимая проверка CALIPER `MC-GEO-CHIP-GRAMMAR-001`; подтверждены 40 ошибок на 10 пригородах (не 68 на 14).
- `peer-saffron-gallery-cls-verify.json`, `peer-saffron-gallery-cls-trace.json`, `peer-saffron-gallery-cls-lighthouse.json`, `peer-saffron-gallery-cls-ab-injected.json` — независимое подтверждение SAFFRON gallery CLS: 2/3 Lighthouse runs at 412×915 DPR1.75 (CLS 0.0688179) and direct geometry trace (0.0941290 at 390×844 DPR2). Lab mechanism only; not field CrUX.
- `peer-saffron-phone-src-verify.json` — DPR matrix: 5 small-card AVIFs at DPR 1/1.75 versus 0 at DPR 2/3.
- `peer-caliper-faq-target-verify.json` — подтверждает размер FAQ summary 312×22 px; по классификации CALIPER это не нарушение WCAG 2.5.8, а optional polish.
- `peer-caliper-asset-revision-verify.json` — проверка CALIPER-MC-04: versioned мутации consent loader реально блокируются обеими проверками, а указанная в peer reproduction замена в Gatchina является no-op.
- `current-head.json` — live/current `main` check at `025b9b24` and the files relevant to each finding.
- `peer-pavlova-current-head-verify.json`, `peer-suburb-current-head-styles.json`, `peer-saffron-current-head-cls.json`, `peer-saffron-current-head-lighthouse.json` — recheck on Product current `main` `025b9b24` (one commit after the audit anchor): Pavlova, suburb dark token defect and gallery CLS persist.
- `performance-network-probe.json` — CDP network/resource census desktop+mobile; desktop получает скрытый mobile poster, но это наблюдение без заявленного порогового дефекта.
- `shots/` — 24 скриншота, включая темную тему `#story` Мурино и чипы Гатчины.

## Ограничения

- Product-репозитории не изменялись; реальных заказов, сообщений, публикаций и provider writes не было.
- Прямой shell `curl` к `milovicake.ru` в sandbox падает на TLS (`SSL_ERROR_SYSCALL`), поэтому live читался через host `fetch_page`; визуальные/интерактивные выводы — только локальный Chromium на точном SHA.
- `read_file` не дал image-vision; визуальные утверждения опираются на DOM/CSS/axe/pixel measurements, а не на субъективный просмотр.
- VK community/clips отдали только JS-shell; текущий native VK inventory не установлен. Rutube не предлагается к публикации/`sameAs`/`llms.txt`.

## Дополнительная волна (2026-12-02, вечер)

Второй проход по тому же Product head `025b9b24` добавил одну новую находку и одну поправку к собственному методу CINDER; подробности — `cross-check-2026-12-02-wave2.md`.

- `MC-A11Y-GALCHIP-LABEL-001` — **системная причина, 3 экземпляра** одного механизма в `js/mc-2026.js`: видимая подпись «Вся галерея…» не входит в доступное имя. Тяжесть проверена по словам, а не заявлена: в имени нет ни «вся», ни «галерея» в той же форме («всю галерею»), поэтому речевой ввод по видимой подписи действительно не срабатывает. Это **не** тот случай, что в School, где «поиск» всё-таки входит в «Открыть поиск» и находку пришлось смягчить; здесь слова отсутствуют по существу. Детали и противопоставление — `severityCrossCheck` в `cake-galchip-label.json` (WCAG 2.1 SC 2.5.3, уровень A). Это чип на главной (`:1102-1109`, видимый текст «Вся галерея», имя «Открыть галерею работ») и две ссылки в видео-просмотрщике — мобильная ветка (`:818`, «Вся галерея» / «Открыть всю галерею») и desktop-ветка (`:463`, «Вся галерея работ» / «Перейти во всю галерею работ»). Все три подтверждены в рантайме: DOM, дерево доступности через CDP, axe `label-content-name-mismatch`. Вход один — плитка на главной; при ≥769 px открывается desktop-ветка, ниже — мобильная, поэтому аудит одного маршрута недосчитывает этот класс. Экземпляр на главной 134×37 px, раскрывается клавиатурным фокусом корректно — это не target-size и не «невидимый фокусируемый».
- Поправка к методу: правило `label-content-name-mismatch` помечено `experimental`, и `axe.run` не выполняет его без явного выбора, поэтому прошлая матрица (`axe-final-report.json`) его не содержала и не могла содержать. После включения правила на Cake `025b9b24`: `target-size` — **0** ячеек (дефект School-класса 2.5.8 не воспроизводится), `label-content-name-mismatch` — только указанный чип. Граница этого прогона зафиксирована в самом файле (`scopeLimitation`): он пишет только вьюпорт, но не тип указателя, поэтому сам по себе не доказывает отсутствие чипа на остальных 7 маршрутах — чип инжектится только для coarse pointer. Этот вопрос закрывает `cake-galchip-label.json` с явными режимами указателя (mobile-touch, desktop-touch, desktop-no-touch): видимый текст «Вся галерея» против имени «Открыть галерею работ» во всех трёх.
- Наблюдение без повышения до находки: на `/prigorody/murino/` в desktop 1440 хлебные крошки дают **4.45:1** при норме 4.5 (12 px, `#958668` на `#2b2017`) — промах на 0.05 внутри шума рендеринга; CINDER не поднимает подпороговые дельты.
- Почему собственный гейт зелёный: `scripts/a11y_static.py` входит в `qa` и проходит (34 документа), но читает **только статический HTML**, а все три экземпляра создаются в рантайме; его правила `aria-label` — перечень конкретных классов, а не общая проверка «имя содержит видимый текст». Поскольку это уже системный корень с тремя проявлениями, нужна одна общая проверка на отрендеренной странице (Playwright в `qa` уже есть), а не шестая запись в allowlist.

- Прогон всей цепочки на `025b9b24` в отдельной копии: все 17 статических/аудиторских стадий PASSED, `npm audit --audit-level=high` — 0 уязвимостей (у Cake нет eslint-дерева), Playwright — все три проекта: desktop **389**, mobile **412**, layout-matrix **80** — 881 зелёных прогонов, **0 падений**, 1 flaky, который не воспроизводится (8/8 изолированных прогонов зелёные; продуктового свидетeля утечки фокуса нет, поэтому в находки не поднимается). При этом три экземпляра 2.5.3 живут на этом же дереве. Ключевая деталь: собственный тест `tests/protected-interactions.spec.js:1082` «mobile viewer keyboard gallery link opens actual gallery» **проходит** — он проверяет фокус, `href` и Enter, но нигде не сравнивает доступное имя с видимым текстом. Покрытие и соответствие — разные вопросы, и набор отвечает только на первый. Ранее заявленный пробел (`chromium-mobile`, `layout-matrix`) закрыт в этой волне.

- Полная перепись предложенного класс-гейта (не выборка): Cake desktop 15 маршрутов / 884 контрола → 65 срабатываний, из которых **текстовых только 2** (известный чип и ссылка Milovi School, где все слова в имени есть, а axe её не флагует — это наблюдение, не дефект); остальные 63 — символьные (`‹`, `›`, `−`, `+`, `←`, бейдж `0`), которые корректно названы и которые пользователь не произносит. Вывод: три документированных экземпляра — это **вся** текстовая популяция на 1440 px и на мобильной главной, находка не недосчитана.
- Оценка самого гейта: наивная форма **непригодна** (497 срабатываний на School, 65 на Cake). Прежняя приписка «~90% ложных по стандарту axe» **отозвана**: она сравнивала 497 срабатываний по всему сайту с 22 узлами axe, найденными лишь на 4 маршрутах, — разные знаменатели. На тех же 4 маршрутах счёт 23 против 22, то есть по точности наивная форма почти совпадает с axe; непригодна она из-за охвата и дублирования по маршрутам. Причины структурные: берётся весь поддерев контрола (заголовок **и** подзаголовок карточки), и глифы/`⌘K`/числа считаются произносимым текстом. Рабочая форма должна сравнивать только собственный текстовый ярлык. CINDER на этом останавливается: прототип демонстрирует класс ложных срабатываний, а не готовую реализацию.
- Побочный эффект в репозитории: финализация head PR #83 30.11 породила ветку Dependabot, на которой **пять** workflow (gallery, deep-polish, CI, canon-gateway, hygiene) зелёные, хотя ветка по-прежнему резолвит `minimatch@11.0.1` и `cross-spawn@7.0.6`, и `npm run audit:security` на ней выходит с кодом 1. Пять зелёных галочек на ветке, которая не проходит собственный security-гейт.

Доказательства: `cross-check-2026-12-02-wave2.md`, `cake-ecosystem-axe-sweep.json`, `cake-galchip-label.json`, `cake-vview-gallery-label.json`, `cake-qa-full-chain.json`, `cake-class-guard-census.json`.
