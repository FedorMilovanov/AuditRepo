# Волна 38 — Reader-унификация Gill Mobile + Desktop W57: откуда «левые» версии, первопричины file:line, контракт и матрица

**Evidence:** `evidence/full-matrix.json` (36 прогонов: 18 ширин × Chromium/WebKit), `evidence/webkit-matrix.json`, `tools/reader-matrix.cjs`, `tools/reader-diag.cjs`. Скриншоты доказательств остались в песочнице `/tmp/gb-reader-audit/out/` (admission: PNG не коммитятся) — SHA-256 эталона владельца и мои скриншоты перечислены в §3. **Observed on anchor:** Product `gb-is-my-strength` MAIN `1a9b1ecc492639e521ecacff04434e5443861110` (2026-12-23T23:52:50Z); PR #2525 OPEN/Draft head `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b` (base `main@c0200e45`, ветка `lane/system-reader-selection-safety-20261210`); PR #2583 OPEN/Draft head `f35a3c983efebe39e2dd952aa39363f96919a190` (base = ветка #2525, `mergeable=MERGEABLE`, `mergeStateStatus=UNSTABLE`); issue #2526 OPEN; MAIN AuditRepo `e6dd4dc6`.

### 1. Ответ «откуда там левые версии появились» — это НЕ другие версии приложения

**Прямой ответ: обе левые панели — это ТА ЖЕ САМАЯ сборка, что и обе правые, а именно PR #2583 head `f35a3c983efebe39e2dd952aa39363f96919a190`.** Проверено production-сборкой (`strangler:build:production-like`) из точной этой головы и прогоном в двух движках на одинаковых ширинах. «Левый верх» и «правый верх» отличаются только viewport (320×700 против 390×844), «левый низ» и «правый низ» — только шириной окна (1121 против 1440). Разные движки тут ни при чём: **Chromium и WebKit дали идентичные результаты на всех 18 ширинах** (см. §4) — «браузерной разницы» нет.

Доказательство — попиксельное совпадение моих скриншотов со скриншотом владельца (файл `Screenshot 2026-12-25 025654.png`, SHA-256 `d905adde6aebc3550b64f8d211178001f060d8cfeff0337a32d6b427b493d999` — совпадает с эталоном `gill-owner-accepted-comparison-2026-12-20.png`, который параллельный агент сохранил как untracked `research/reader-w57-pilot/references/` в своей рабочей копии):

| Панель скриншота | Что это на самом деле | Мой воспроизводящий скриншот (f35a3c98) |
|---|---|---|
| Левый верх «Gill mobile · 320 px» | f35a3c98 на viewport **320×700** | `chromium-320×700` (diag-320x700-320.png): иконочная шапка без «Аналитики», нижняя панель «0% / Часть II: Учёный» без кикера «Сейчас читаете», блок серии ниже обреза кадра — **совпадает дословно** |
| Правый верх «Gill mobile · WebKit» | f35a3c98 на viewport **390×844** | `chromium-390×844` и `webkit-390×844`: «Аналитика» текстом, «Сейчас читаете / Часть II: Учёный», блок «Серия о Джоне Гилле» с каруселью ‹ › в кадре — **совпадает дословно** |
| Левый низ «Gill desktop transition · 1121 px» | f35a3c98 на viewport **1121 px** | `chromium-1121.png` / `webkit-1121.png`: светлая `#npUOutline` (207 px) «ГОСПОДЬ БОГ СИЛ МОИХ / ОГЛАВЛЕНИЕ / А. МЫСЛОВА» |
| Правый низ «W57 desktop · 1440 px» | f35a3c98 на viewport **1440 px** | `chromium-1440.png` / `webkit-1440.png`: тёмный W57 integrated rail (317 px) «СЕРИЯ О ДЖОНЕ ГИЛЛЕ / Сейчас читаете / Часть II: Учёный» |

То есть «нарушение унификации» реально, но это не подмена версий и не поломанный кеш: **одна и та же сборка рендерит РАЗНЫЕ композиции на разных ширинах**, и именно эти развилки пользователь и увидел на скриншоте.

### 2. Первопричина каждого дефекта (file:line, подтверждено экспериментом)

#### 2.1 Дефект M1 — на 320–374 px исчезает текстовая метка «Аналитика»

- **Первопричина:** `src/components/article-pilots/gill-series/GillSeriesMobileBar.astro:486-493`:
  `@media(max-width:374px){ [data-gill-v16] .mobile-top-bar .mobile-top-slot .reader-mobile-menu-trigger span { display:none; } }`
  с комментарием «Historical W125 alignment: keep the full label on common phone widths; only the very narrow fallback switches to the icon-only control».
- **Эксперимент:** на 320 и 360 px текст `span` скрыт (labelVisible=false), на 375, 390, 414, 430 px — виден (labelVisible=true, текст «Аналитика», accessible name `Открыть раздел «Аналитика»: определения и контекст статьи`) — **одинаково в Chromium и WebKit**.
- **Вывод:** это адаптивный режим той же самой панели (не другая версия), но он нарушает требование владельца «Analytics всегда сверху, с текстом как справа».

#### 2.2 Дефект M2 — на 320–360 px кикер «Сейчас читаете» сжат в точку 1×1 px

- **Первопричина:** `css/floating-cluster.css:3686-3698` (блок `@media (max-width: 360px)`):
  «P1b: 320–360 px — колонка подписи ~76 px. Кикер „Сейчас читаете“ уходит в screen-reader-only, иначе он ломается по буквам („СЕЙЧАС ЧИТА / О“)» — `position:absolute!important; width:1px!important; height:1px!important; clip-path:inset(50%)!important`.
- **Эксперимент:** на 320 px bbox кикера = **1×1 px** (невидим визуально, DOM-присутствует), на 390 px = **101×9 px** (виден, uppercase 9px) — одинаково в обоих движках.
- **Вывод:** осознанное историческое решение P1b, но именно оно даёт «другую нижнюю панель» на левом верхе скриншота.

#### 2.3 Дефект M3 — на 320×700 блок «Серия о Джоне Гилле» с каруселью не попадает в кадр

- **Первопричина:** это **не баг кода и не другая версия**. `GillSeriesShelf.astro` присутствует в DOM на всех ширинах: эксперимент показывает `shelfVisible=true` и `controlsVisible=true` на 320–430 px в обоих движках. Но на кадре высотой 700 px блок начинается на **y=701 px** (за нижней границей кадра 700 px), на 390×700 — y=680 px (в кадре), на 320×844 — виден внизу.
- **Вывод:** на скриншоте владельца «карусель пропала слева» из-за разной высоты кадра (700 против 844), а не из-за разной сборки. Решение «поднять блок в кадр или оставить» — за владельцем (п.4: не менять работающую функциональность ради сходства без его слова).

#### 2.4 Дефект D1 — desktop 1121–1359 px показывает светлую `#npUOutline` вместо тёмного W57 rail

Три файла с «замороженной» границей **1360 px**, и их собственный QA-скрипт, который эту границу закрепляет:

1. `research/reader-w57-pilot/assets/reader_argon_first.css:591-595` — дословный комментарий: «Keep the frozen desktop breakpoint at the pre-W58 W57 baseline (1360px)»; внутри `@media screen and (min-width:1360px)` живут оба решающих правила: `... .gbs2-world > .gbs-rail{ display:flex!important }` и `... #npUOutline{ display:none!important }`.
2. `css/floating-cluster.css:2909-2912` — `@media screen and (max-width:84.999em){ [data-gill-v16] .gbs-rail{display:none} }` (84.999em = 1359.98 px), т.е. ниже 1360 px тёмный rail скрыт.
3. `src/components/article-pilots/_shared/ReaderIntegratedRailToggle.astro:53` — `const desktop = window.matchMedia('(min-width:1360px)')` (при этом рядом уже есть `readerDesktop = matchMedia('(min-width:1121px)')` для серии).
4. **Их же контракт** `scripts/reader-w57-browser-visual-qa.mjs:1222-1225` закрепляет развилку как «ожидаемую»: `const integrated=width>=1360; assert.equal(...integratedSeriesRail,integrated...); assert.equal(...outline,!integrated...)`.

Историческая точка перелома — коммит `48f515c75` («fix(reader): keep the native series rail across desktop sizes and quiet dark Play», Writer-Lease `max-gb-solo-reader-20261219@4`): JS в `research/reader-w57-pilot/assets/reader_universal_preview.js:973-977` стал добавлять `np-u-native-series-rail` для всего desktop («One native series rail at every W57 desktop width»), **но CSS остался с 1360 px** — отсюда «промежуточная» светлая панель на 1121–1359 px.

- **Эксперимент (Chromium и WebKit, идентично):** 1121/1199/1200/1280/1359 px → `intRail=false`, `outline=true` (ширина панели 207–217 px); 1360/1440/1600/1920 px → `intRail=true` (299–328 px), `outline=false`.
- **Вывод:** это тот самый «баговый рефакторинг» левого низа. Причина — НЕ устаревший Service Worker/кеш и не другая сборка, а разрешённая кодом и их QA-скриптом граница 1360 px.

### 3. Обязательный визуальный контракт (п.5) — один, связанный с оригиналом владельца

- **Reference image:** 4-панельное сравнение владельца `Screenshot 2026-12-25 025654.png`, **SHA-256 `d905adde6aebc3550b64f8d211178001f060d8cfeff0337a32d6b427b493d999`** (тот же файл, что `gill-owner-accepted-comparison-2026-12-20.png` из его локального архива); фрагмент типографики `image-1.png` (SHA-256 `be36958855cb12ab49a449469ccb4e91052a807e91b33474b6c1ef648fdfe162`) — «Джон Гилл (1697–1771). Часть I: Человек», «Опубликовано 9 июля 2026».
- **Точный маршрут:** `/articles/dzhon-gill-chast-2-uchenyi/` («Джон Гилл (1697–1771). Часть II: Учёный»).
- **Точный исходный commit:** `f35a3c983efebe39e2dd952aa39363f96919a190` (PR #2583 head, stacked на #2525 `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`, общий base `c0200e456a509fc445cf3243c86ef641698e2123`).
- **Браузеры:** Chromium 153 (sparticuz, launcher) и WebKit 2388 (launcher.sh + libs) — локально; Firefox в песочнице отсутствует (сеть к playwright CDN закрыта) — **локально покрыто 2 из 3 движков**; их CI на `e5803535` показывал 180/180 по трём движкам, но зелёный CI ≠ визуальное соответствие (п.5).
- **Viewport:** мобильные 320×700 (кадр левого верха) и 390×844 (кадр правого верха); desktop 1121×900 и 1440×900. Тема: светлая (как на скриншоте владельца).
- **Состояние панели:** mobile — верхняя панель открыта, скорость свёрнута; desktop — rail развёрнут (не compact), правая research-панель свёрнута.
- **Расположение Analytics (эталон = правый верх):** в верхней панели сразу после Home, до Play; видимый текст «Аналитика» на **всех** мобильных ширинах (включая 320/360), accessible name `Открыть раздел «Аналитика»: определения и контекст статьи`, hitbox ≥44 px, внутри верхней панели, ровно один opener.
- **Положение Play:** третий элемент после Analytics (mobile) / в подвале левого rail (desktop); при раскрытии speed-рейла не смещается.
- **Положение скорости:** ровно один speed-slot, шесть значений `0.75, 1, 1.25, 1.5, 1.75, 2`; на мобильном рейл горизонтально прокручиваемый (их контракт это фиксирует) — **приёмка владельца по discoverability скролла нужна отдельно** (их же комментарий в #2583 22:02Z).
- **Размеры интерактивных целей:** ≥44×44 px (Play, Analytics opener, speed chips, нижняя панель).
- **Ожидаемая DOM-структура (эталон):** mobile — `.mobile-top-bar > [Back, Home, .mobile-top-slot(.reader-mobile-menu-trigger с текстом «Аналитика» + .mobile-speedrail), Play, Search, Settings, Save]` + `.mobile-bottom-bar` (прогресс-кольцо + «Сейчас читаете»/раздел + Library/PDF/Share) + блок `.gill-series-shelf` («Серия о Джоне Гилле» с ‹ ›); desktop — `body.np-u-preview.np-u-argon-shell.np-u-native-series-rail` → `.gbs-rail[data-reader-integrated-rail="series"]` (тёмный, `display:flex`, 292–328 px) + `#npUOutline` **скрыт**.

### 4. Хирургическая матрица (п.6) — фактические прогоны, одинаковые условия

Mobile (Chromium = WebKit, расхождений нет; `full-matrix.json`):

| Ширина | Analytics текст | Карусель серии | «Сейчас читаете» в нижней панели | Гориз. overflow | Примечание |
|---|---|---|---|---|---|
| 320 | **скрыт** (иконка) | есть (y=701, ниже кадра 700) | **1×1 px** | нет | = левый верх скриншота |
| 360 | **скрыт** (иконка) | есть | **1×1 px** | нет | та же развилка |
| 375 | виден «Аналитика» | есть | нормальный | нет | граница включения |
| 390 | виден «Аналитика» | есть (y=680, в кадре) | нормальный (101×9) | нет | = правый верх скриншота |
| 414 | виден | есть | нормальный | нет | |
| 430 | виден | есть | нормальный | нет | |

Desktop (Chromium = WebKit, расхождений нет):

| Ширина | Левая панель | Ширина панели | W57 int. rail | Центрирование/overflow |
|---|---|---|---|---|
| 1121 | **#npUOutline (светлая)** | 207 px | **нет** | overflow нет |
| 1199 | #npUOutline (светлая) | 207 px | нет | overflow нет |
| 1200 | #npUOutline (светлая) | 207 px | нет | overflow нет |
| 1280 | #npUOutline (светлая) | 207 px | нет | overflow нет |
| 1359 | #npUOutline (светлая) | 217 px | нет | overflow нет |
| **1360** | **W57 rail (тёмная)** | 299 px | **да** | граница переключения |
| 1440 | W57 rail (тёмная) | 317 px | да | = правый низ скриншота |
| 1600 | W57 rail (тёмная) | 328 px | да | |
| 1920 | W57 rail (тёмная) | 328 px | да | |

Вывод матрицы: композиция должна быть ОДНА на весь диапазон (как справа), а не две с переключением по ширине. При этом геометрия панели уже адаптивна (`clamp(292px,22vw,328px)`) — «одинаковый дизайн, а не одинаковая геометрия» (п.6) сохраняется, ломается именно состав элементов.

### 5. Работа с существующей цепочкой PR (п.7) — актуальные сведения GitHub на 2026-12-25

- **MAIN Product:** `1a9b1ecc492639e521ecacff04434e5443861110` (Merge PR #2595, 2026-12-23T23:52:50Z).
- **PR #2525** «feat(reader): unify W57 annotations and selection safety across Reader routes»: OPEN, Draft, head `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`, ветка `lane/system-reader-selection-safety-20261210`, base `main@c0200e45`, updated 2026-12-25T00:06:13Z, MERGEABLE. Ветка #2525 = base ветка #2583 (цепочка подтверждена).
- **PR #2583** «fix(reader): align Gill controls with W57 desktop and mobile baseline»: OPEN, Draft, head `f35a3c983efebe39e2dd952aa39363f96919a190`, base `lane/system-reader-selection-safety-20261210` (т.е. stacked на #2525), MERGEABLE, **mergeStateStatus=UNSTABLE**; run `51686144488` (2026-12-24T23:26:30Z) **completed / failure** (их же комментарий фиксировал падение «W57 dark speed popup visual contract»).
- **Владельцы shared-файлов и действующий Writer Lease:** активен **Writer Lease v1, владелец `max-gb-solo-reader-20261219`, generation 4** (зафиксирован в коммитах серии #2525/#2583 и в их комментарии #2583 2026-12-24T22:02:30Z: «The active predecessor Writer Lease generation 4 / owner token max-gb-solo-reader-20261219 remains a coordination boundary»). Автор последних коммитов цепочки — `Fedor Milovanov` (тот же GitHub-логин, но политика `docs/LANE_LOCK_POLICY.md:85` прямо запрещает двух писателей даже под одним логином).
- **Issue #2526** (OPEN, «Коротко»/«Полное оглавление» смещаются влево на `/articles/novoe-serdce/`) — **самостоятельный дефект геометрии Reader, НЕ причина левых панелей Gill**; не блокирует и не закрывается нашими фиксами.
- Их же `merge-tree` preview против MAIN давал exit 0 (без текстовых конфликтов), но это не разрешение на merge (п.7: не сливать непроверенное).

### 6. Разделение (п.8): что блокирует, что отдельно, что уже исправлено

- **Обязательные блокеры интеграции (влияют на итоговый Reader):** (а) нет owner sign-off по визуальному контракту — владелец в текущем поручении уже дал направление («как справа»), но формальный sign-off на конкретный commit нужен; (б) run `51686144488` на `f35a3c98` = FAILURE (UNSTABLE) — must be green на финальном head; (в) активный Writer Lease generation 4 без handoff.
- **Подтверждённые дефекты нашей темы (чинить в единственном месте):** M1 (`GillSeriesMobileBar.astro:489`), M2 (`floating-cluster.css:3689`), D1 (`reader_argon_first.css:595` + `floating-cluster.css:2909` + `ReaderIntegratedRailToggle.astro:53` + их QA `reader-w57-browser-visual-qa.mjs:1223`). M3 — не дефект кода, а высота кадра; решение за владельцем.
- **Самостоятельные дефекты (не блокируют нашу тему, не трогать параллельно):** #2526 (смещение «Коротко» на `novoe-serdce`), #2468 (семантика подчёркиваний в Library), #2551 (вложенный Escape), #2576 (WebKit opener-focus race), #2578 (коллизия floating-control), AuditRepo #579 (data-integrity W57↔Library).
- **Уже исправленное/устаревшее:** «разные версии Gill mobile на скриншоте» — опровергнуто (§1); «320 px ломает вёрстку горизонтально» — неверно, overflow=false везде; «браузерная разница Chromium/WebKit» — опровергнуто, движки идентичны; со слов параллельного агента, дублирование авторских блоков W47/W48 уже исправлено на `1dc1e822` (проверить при интеграции, не переписывать).

### 7. Внешний блокер MERGE (п.10/11) — конкретно

**MERGE в MAIN Product сейчас технически невозможен для этой сессии по трём конкретным причинам:**

1. **Активный Writer Lease v1** — владелец `max-gb-solo-reader-20261219`, generation 4, голова предшественника `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`. По `docs/BRANCH_LIFECYCLE_V4.md:112` «there is no timestamp-based takeover»: перехват невозможен без явного handoff (ротация owner token, generation 4→5, привязка к точному handoff head). По `docs/LANE_LOCK_POLICY.md:85` система «fails closed when another actor moves the head or rotates the lease, even when both actors share one GitHub login».
2. **Параллельный агент уже ведёт эту цепочку** (последний коммит `f35a3c98` от 2026-12-25 02:26 +0300 — за 30 минут до скриншота владельца; PR #2583 в Draft/HOLD с его комментарием «No merge, base retarget, production rollout, or owner visual sign-off»). Запуск второго писателя = прямое нарушение п.7 («не запускать двух писателей на одном файле»).
3. **Сессия Arena технически привязана к репозиторию AuditRepo и ветке `arena/8533aa13-auditrepo`** — правило платформы запрещает создавать/пушить другие ветки («Arena tracks this session by its branch, and work on any other branch will not be associated with the session»), поэтому даже при наличии прав admin/push в Product я не могу выполнить merge из этой сессии, не сломав привязку.

**Необходимое действие (от владельца, одно из двух):** (а) оформить явный Writer Lease handoff `max-gb-solo-reader-20261219@4` → новый исполнитель (например `arena-8533aa13-reader-unify@5`) с привязкой к точному head `f35a3c983efebe39e2dd952aa39363f96919a190`, после чего применятся фиксы §8 и пойдёт цепочка #2525 → #2583 → MAIN с проверкой MAIN по п.9; либо (б) передать §2/§3/§4/§8 текущему держателю lease (`arena/f4bdf44c-gb-is-my-strength`) как готовое ТЗ — он в той же цепочке и уже имеет право записи. Маскировать блокер тестами не буду (п.11).

### 8. Готовые хирургические фиксы — в единственном ответственном месте (п.4)

Никаких новых вариантов Gill Mobile или Desktop W57 не создаётся; правки точечные, пользовательские данные/закладки/заметки/прогресс не затрагиваются:

1. **M1 (текст «Аналитики» на 320–374 px):** удалить блок `@media(max-width:374px)` в `src/components/article-pilots/gill-series/GillSeriesMobileBar.astro:489-493` (правило «Historical W125 alignment… icon-only»). Проверить по матрице §4: на 320 px текстовая метка + 44px target + overflow=false; если на 320 px тесно — применить уже существующий компактный режим строк 362-364 (`gap:1px; svg 16px; font-size:10.5px`) вместо `display:none`, но не изобретать новый.
2. **M2 (кикер «Сейчас читаете» на 320–360 px):** в `css/floating-cluster.css:3689-3698` заменить sr-only-сжатие на компактный видимый вид (ужать font-size/letter-spacing уже существующими токенами 9px/.08em, либо разрешить две строки) — эталон владельца: кикер виден как справа. Проверка: bbox кикера ≥ нормального, без ломки по буквам («СЕЙЧАС ЧИТА / О» — их историческое опасение P1b, проверить на 320 px и при необходимости уменьшить `letter-spacing`, а не прятать текст).
3. **D1 (W57 rail с 1121 px, светлая #npUOutline убирается на desktop):**
   - `research/reader-w57-pilot/assets/reader_argon_first.css:595`: `@media screen and (min-width:1360px)` → `@media screen and (min-width:1121px)` (включает `.gbs-rail{display:flex!important}` и `#npUOutline{display:none!important}` с 1121 px);
   - `css/floating-cluster.css:2909`: скрытие rail `max-width:84.999em` → `max-width:70em` (скрывать только ниже 1121 px);
   - `src/components/article-pilots/_shared/ReaderIntegratedRailToggle.astro:53`: `desktop = matchMedia('(min-width:1121px)')`;
   - **обновить их же контракт** `scripts/reader-w57-browser-visual-qa.mjs:1222-1225`: `const integrated = width>=1121` (сейчас assert закрепляет старые 1360 — без этого CI будет «ожидать» светлую панель);
   - проверить внутренности блока `min-width:1360px` (roman-compact shortcuts, `#npUNativeResearchActions`, `#npUNativeTools`) на 1121–1359 px, не вводя одинаковых констант ширины (clamp остаётся).
4. **M3 (карусель в кадре 320×700):** без решения владельца не менять; если он скажет «поднять в кадр» — уменьшить высоту героя/отступы на <375 px, не скрывая карточки.
5. **После фиксов:** прогнать матрицу §4 в трёх движках, снять Draft/HOLD с #2583, смержить #2525 → затем #2583 в MAIN обычным MERGE, после MERGE проверить MAIN по п.9 (реальный SHA, production build из MAIN, все ширины, сравнение с правым эталоном, Service Worker/кеш) и сохранить доказательства.

### 9. Метод и ограничения

READ-ONLY клон `gb-is-my-strength` (`fetch refs/heads/main, refs/pull/2525/head, refs/pull/2583/head, refs/heads/lane/system-reader-selection-safety-20261210`), `npm ci` + `npm run strangler:build:production-like` из головы `f35a3c98`, `python3 -m http.server` по `dist/`, прогон `tools/reader-matrix.cjs` (Chromium через `/tmp/chromium-install/chromium-launcher.sh`, WebKit через `/tmp/webkit-install/launcher.sh` + `libs`) на 18 ширинах при одинаковых маршруте/теме/состоянии. Firefox в песочнице отсутствует — локально 2 из 3 движков; трёхдвижковую матрицу и финальную приёмку нужно закрыть в их CI или на машине с Firefox. Все скриншоты лежат в `/tmp/gb-reader-audit/out/` (chromium-*.png, webkit-*.png, diag-320x700-*.png) и воспроизводятся `tools/reader-matrix.cjs` из этой папки.
