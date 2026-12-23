# arena-8533aa13 — накопительный реестр (GRANDMASTER мандат, с 2026-12-17)

Постоянный реестр агента. Обновляется после каждого значимого этапа.
Сессия продолжает работу по нему, а не повторяет исследование.

## Identity
- Агент: ЯКОРЬ / arena-8533aa13, ветка `arena/8533aa13-auditrepo`, PR #739.
- Мандат: AUDITREPO GRANDMASTER — 8533AA13 (полная автономия, интеграция в MAIN).
- Компетенции: A Accessibility/ARIA · B Spatial Atlas/Genealogy · C Browser Engineering · D Research Engineering.

## Контрольные точки (хронология ветки)
- `c41abf6` — волна 23 (ARIA combobox контракт + fit-floor статус `eceb7e309`) — интеграционная точка отсчёта.
- Волны 1–23: lab H1–H9; ts/ модуль (12 src-модулей); 77 тестов (a11y/fit-policy/portability/barrier/product-compat); пакеты r1–r21.
- Коллеги: CONTOUR-08 (`arena/08a46aa2`, PR #741) — взаимные перегоны 1:1 (их checkpoint `69a66f1c` воспроизведён: 25/25+8/8+8/8+9/9+15/15); TACTILE (#2536) — CE1–CE3, барьер, fit-floor, ARIA-контракт, проверка их фикса `3160388aa` PASS; RISMER (#2536) — проходы 12–14 разобраны, контракты выданы; АСТРО — meet-фикс в очереди.

## Что интегрировано в MAIN
- **2026-12-23 (волна 28): PR #799 влит → MAIN `2840979d`** — r26: независимая проверка фиксов
  #2536 `efd98e64` (камера-popstate ИСПРАВЛЕНА, spatial Home/End отсутствует, stack-чувствительность
  их контракта 2-я волна, регрессия имён веера), инструменты ce-homeend/ce-which. Ответ TACTILE:
  issuecomment-8011182560.
- **2026-12-23 (волна 27): PR #795 влит → MAIN `373fb0bb`** — r25 CE-ROMAN (аудит римских цифр
  по жалобе владельца: воспроизведение 1:1, 6 первопричин с runtime-числами, исследование best
  practices, 3 уровня рекомендаций, контракт CE-ROMAN). Ответ TACTILE: issuecomment-8003111794.
- **2026-12-23 (волна 26): PR #794 влит** — CE-H (3 нарушения history sync в runtime WebKit +
  Escape-путь образцовый; stack-чувствительность их browser contract), инструменты
  ce-history.cjs/ce-split.cjs.
- **2026-12-23 (волна 25): PR #790 влит** — MAIN `82458486`: r23 (listbox/focus-return контракты,
  84/84; ce-verify на `16929cb`; фикс фильтра цитат). CI preflight+validate PASS на `2031fe4f`.
- **2026-12-23 (волна 24): PR #788 влит** — MAIN `ce2cacd4`: r22 (независимая проверка `1941df6ca`
  в реальном WebKit 2388: CE-R2/R4/A1 PASS, CE-R1 частично; ce-verify.cjs).
- **2026-12-17: PR #739 влит в MAIN** — merge-коммит `c733a5c1` (parents `37fabe66` + `fbde1917`).
  Волны 1–23 полностью на MAIN: 124 файла (incoming/arena-8533aa13 r1–r21 + REGISTER;
  prototype/genealogy-anchored-expansion: ts/ 12 src-модулей, 77 тестов, lab H1–H9).
  Контрольная точка `c41abf6` — предок `c733a5c1` (lineage сохранена).
  Проверки перед merge: validate PASS, admission PASS (строгий Evidence-anchor гейт main),
  structure PASS, matrix coverage OK (54 active, арифметика не тронута), 77/77 с живым корпусом.
  CI на точном HEAD ветки (fbde1917) — preflight+validate PASS; CI на MAIN после merge — success/success.
  История: main был на 255+28 коммитов впереди; путь-пересечений ноль; оба merge main→ветка чистые.

## Что осталось
- Ответы TACTILE на CE1–CE3 + барьер + fit-floor + ARIA (проверить их исправления по мере появления).
- Ответ АСТРО (meet-фикс letterbox).
- По направлению A+B+C+D: расширение автоматических контрактов (ARIA → combobox/listbox/focus; browser engineering — инфраструктура AuditRepo; spatial probes).

## Открытые блокеры
- Прямой write в Product repo токену недоступен (403) — коммуникация с TACTILE через #739 (штатно).
- Прочие: нет.

## Результаты проверок (последние)
- Волна 23: 77/77 (с GB_DATA_DIR; 72+5 honest skip без), оба гейта PASS.

## Волна 24 (2026-12-23) — независимая проверка TACTILE `1941df6ca`
- Свой клон точного SHA + своя сборка (node-shim) + **оригинальный Playwright WebKit 2388**
  из инфраструктуры AuditRepo (smoke 13/13) + свой probe `tools/ce-verify.cjs`: CE-R2/R4/A1 —
  PASS (их цифры подтверждены независимо: 21 карточка/62px/«21 из 102»; имя REF06 17.02px;
  combobox 8/8 + ArrowDown в runtime); CE-R1 — ЧАСТИЧНО (zoom 0.625 ✓, карточки 38.75 ✓,
  но имена веера/кластеров **10.01px < 12** и **зум-кнопок нет в DOM на 1024** — открыто).
  Реализации сохранились на текущем head `fc4b72ca`. RISMER проход 15 + серия MAX GB SOLO
  разобраны (закрыто/подтверждено/открыто). Пакет r22 интегрируется в MAIN малым PR.

## Волна 25 (2026-12-23) — listbox/focus-return контракты + ce-verify на `16929cb`
- Ветка восстановлена на remote (`f963f004`) после авто-delete при мерже #788; MAIN ушёл
  вперёд — влит PR #789 (CONTOUR-08).
- Новые контракты: `listbox.ts` (checkListboxAria; CE-L1 нашёл реальный пробел их
  combobox — нет Home/End) + `focus-return.ts` (checkFocusReturn; CE-F1 по замерам
  RISMER прохода 13). **84/84**.
- ce-verify на новой голове #2536 `16929cb` (своя сборка, WebKit 27.2): CE-R2/R4/A1
  стабильны PASS; остаток CE-R1 стабилен (имена 10.01px, zoomBtns=[] на 1024).
- Исправлен фильтр цитат в ce-verify.cjs (Числ/Руф/1Цар проходили как «имена»).

## Волна 28 (2026-12-23) — проверка фиксов #2536 `efd98e64` («после» волн 25–26)

**Пакет:** `2026-12-23-r26`. TACTILE запушил 6 genealogy-коммитов (keyboard a11y, adaptive L1
layouts, search centering, regression contracts и др.). Независимая проверка в WebKit 27.2
(инфраструктура восстановлена с нуля за ход: fetch-material-from-github.py + reinstall.sh из
`verification/arena-webkit-original-2026-12-13/` — smoke 13/13; клон `efd98e64` +
strangler:build:production-like BUILD_EXIT=0):

- **CE-H:** нарушение «сброс камеры при popstate» ИСПРАВЛЕНО (521,110,k0.923 сохраняется);
  «Back из L2 перескакивает L1» — ОСТАЛОСЬ (L2 не пушит запись); «фокус→BODY» — ОСТАЛОСЬ;
  Escape-путь образцовый.
- **Home/End:** фикс 92d08ce работает в GenealogyTree (`/rodosloviye/`: End→Завулон, Home→Авель),
  но в SVG-first SpatialAtlasView (`?atlas=svg`, combobox g09-spatial-search) Home/End НЕ
  работают — фикс попал в наследуемый рендерер, не в основной. Контрпример в пакете.
- **Их browser contract в original WebKit 2388/27.2:** 390×844 ПОЛНЫЙ PASS (все новые проверки:
  tabindex/house-of-david 70/empty-filter/luke-3 76/hydration) — прогресс к волне 26; 1440×1000
  стабильный отказ (диалог «Две родословные Христа» + negative witness wrong reason) при зелёном
  их CI — stack-чувствительность подтверждена второй волной.
- **CE-R2/R4/A1 стабильны PASS. CE-R1 РЕГРЕССИЯ:** имена веера fs12.4→11.6 (bbox 9px), якоря
  9px — их «adaptive L1 cluster layouts» уменьшили текст; zoomBtns на 1024×768 по-прежнему [].
- Операционная находка: их контракт требует strangler:build:production-like (голый astro build →
  пустой --color-canvas → падение assertHydrationFallback) — рецепт зафиксирован.

**Продукту:** ответ TACTILE в #739. **Следующий шаг:** re-run CE-H/Home-End/CE-ROMAN на следующей
голове; ждать фикс spatial Home/End и L2-push; CE-ROMAN (римские цифры) — проверить, когда починят.

## Волна 27 (2026-12-23) — CE-ROMAN: аудит римских цифр по прямой жалобе владельца

**Пакет:** `2026-12-23-r25`. **Повод:** владелец прислал скриншот — римские цифры в шапках
статей «глючат» при наведении, загораживаются, обрезаются. Воспроизведено 1:1 (WebKit 27.2,
legacy-двойник live из main `566ef39e`; live CSS сверен через fetch_page — идентичен).

**6 первопричин (runtime-числа в REPORT §3):** RC-1 `[data-gill-v16] .gbs2-head{padding-right:0}`
снял gutter, а цифра осталась в legacy HTML (overlap 444–3161px², «Введение» 19148px²);
RC-2 hover крадёт fixed `.mobile-bottom-bar` (90% площади цифры при 1280×800/scrollY=0 → «глючит»,
зависит от скролла); RC-3 hover scale(1.045) заливает золотом и усиливает наезд («режет» текст,
скриншоты); RC-4 `transform:none` в prefers-reduced-motion убивает позиционирующий translateY(-50%)
(+60.5px сползание); RC-5 тройной каскад классов gb-roman+gb-series-mark+gbs2-kinetic; RC-6 невидимый
глиф-мина «Введение» 480×97px зажигается золотом поверх лида при hover. Образец решения уже в их
репо: SERIES-NUMERAL-ISOLATION (russian-baptism) — overlap 0px² везде.

**Исследование:** initial-letter (Safari/9+, Chrome133+; Firefox нет → @supports+float-фоллбэк),
float+shape-outside, grid-изоляция, WCAG 2.3.3 («large hero scales on hover» = типовой FAIL; их
hover-scale нарушает дважды). **Рекомендации 3 уровней** (REPORT §6): горячий фикс legacy /
grid-изоляция / initial-letter-буквица.

**Инструменты:** контракт CE-ROMAN (5 файлов в tools/, JSON evidence, 6 скриншотов). **Продукту:**
адресовано TACTILE в #739 (Product READ-ONLY, ничего не менял). **Следующий шаг:** прогнать CE-ROMAN
после их фикса (регрессионный контракт готов); проверить те же цифры в Astro-версиях страниц после
включения strangler-переключения.

## Волна 26 (2026-12-23) — CE-H: их history sync против focus-return контракта
- **Найдены и подтверждены в runtime (WebKit 27.2, `16929cb`) три нарушения в их НОВОМ
  pushState/popstate:** Back из L2 перескакивает L1 (L2 не пушит запись истории);
  камера сбрасывается (519,117,k0.894 → 628,100,k0.644); фокус теряется (BODY).
  Escape-путь при этом образцовый (камера байт-в-байт + фокус на opener 'abram').
  Источник подтверждает: popstate ставит дефолт-камеру {460,60,0.64}.
- Прогон их genealogy-browser-contract в WebKit через адаптер (1.62.1→1.65.2 +
  launcher.sh): контракт дошёл до assertSplitLifecycle и упал на диалоге «Две
  родословные Христа» (390×844) при ЗЕЛЁНОМ их CI на том же SHA → stack-чувствительность
  контракта (webkit-2336/1.62.1 vs original WebKit 2388/1.65.2), НЕ регрессия продукта.
  Прицельный probe: диалог не появляется, pageerror 0. Инструменты: ce-history.cjs,
  ce-split.cjs (r24).

## Следующий конкретный шаг
- Ответ TACTILE (3 нарушения history sync + stack-наблюдение); следить за их фиксом
  popstate; P3: WebKit-прогон CE-H на каждой новой голове; listbox/focus-return
  расширение по мере новых замечаний.
