# 2026-12-23-r25 — CE-ROMAN: аудит декоративных римских цифр (`.gbs2-kinetic`) в шапках статей gospod-bog.ru

- **Пакет:** `incoming/arena-8533aa13/2026-12-23-r25`
- **Агент:** arena-8533aa13 (GRANDMASTER; AuditRepo, ветка `arena/8533aa13-auditrepo`)
- **Evidence anchor:** `ae8b47ff43cdfae4f95785fd9494efc1e1ecdf25` (AuditRepo main)
- **Исследуемый продукт (READ-ONLY):** `FedorMilovanov/GB-is-my-strength`, main `566ef39e` (клон `/tmp/gb-main`, shallow; + их ветка PR #2536 `16929cb` — для сравнения)
- **Повод:** прямая жалоба владельца (скриншот приложен в диалоге 2026-12-23): «КОГДА наводишь на римские цифры, то они глючат… чтобы они выглядели красиво, их ничего не загораживало и грамотно обтекало… чтобы не резались, когда мышку навожишь».
- **Инструменты:** `tools/ce-roman.cjs` (основной контракт), `tools/ce-roman-hit.cjs`, `tools/ce-roman-bar.cjs`, `tools/ce-roman-vv.cjs`, `tools/ce-roman-shots.cjs` — см. §8.
- **Evidence:** `evidence/ce-roman-result.json`, `evidence/ce-roman-hit-result.json`, `evidence/ce-roman-bar-result.json`, 6 скриншотов WebKit 27.2 (`evidence/final-*.png`).

**Evidence:** runtime-замеры WebKit 27.2 (playwright 1.65.2, original WebKit AuditRepo) на локальном strangler-двойнике live-сборки: legacy root HTML из `GB-is-my-strength` main `566ef39e` (live-правила CSS сверены с https://gospod-bog.ru/css/floating-cluster.css через fetch_page — идентичны); воспроизведён скриншот владельца 1:1; 36 замеров (8 страниц × 4 вьюпорта + reduced-motion) в `evidence/ce-roman-result.json`, hit-test в `evidence/ce-roman-hit-result.json`, перекрытие баром в `evidence/ce-roman-bar-result.json`.

## §1. Жалоба и воспроизведение — 1:1

Владелец прислал скриншот шапки статьи «Джон Гилл (1697–1771). Часть I: Человек»: крупная курсивная золотая «I» справа от лида наезжает на текст («создател|ь» разорван). Воспроизведено в WebKit на legacy-двойнике live (`articles/dzhon-gill-chast-1-chelovek/index.html` из main `566ef39e`): `evidence/final-gill1-1440-idle.png` — **пиксель-в-пиксель та же картина** («I» поверх слова «иврит,», «Обновлено 9 июля 2026»). Значит, пользователь видит **именно legacy-страницу**, которую strangler-пайплайн копирует поверх Astro-dist (`copy-legacy-to-dist`) — при том, что в Astro-компонентах (`GillPart1HeaderHero.astro` и др.) цифра уже удалена их же коммитом «Gill header watermark removed».

## §2. Карта механизма ( DOM → CSS → JS)

Элемент (legacy HTML, live):

```html
<div class="gbs2-world" data-gill-v16="part1"> … <header class="article-header gbs2-head">
  <span aria-hidden="true" class="gb-roman gb-series-mark gbs2-kinetic">I</span>
  <p class="reveal section-label">Биографии служителей</p> <h1>…</h1>
  <p class="reveal article-desc">Доктор Многотомный — …</p> …
```

ТРИ независимые CSS-системы на одном элементе:
1. `.gbs2-kinetic` базовое — `css/site.css:415`: `position:absolute; right:clamp(10px,3vw,34px); top:50%; transform:translateY(calc(-50% + var(--gbs2-kin-y,0px))); font-size:clamp(86px,11vw,156px); color:transparent; -webkit-text-stroke:1px rgba(122,46,46,.14); pointer-events:none`. Контейнер: `.gbs2-head{position:relative;padding-right:clamp(102px,14vw,178px)}` — резерв gutter под цифру.
2. `[data-gill-v16] …` — `css/floating-cluster.css:1339–1358`: `font-size:clamp(64px,8.4vw,124px); pointer-events:auto; -webkit-text-fill-color:transparent; -webkit-text-stroke:1px currentColor; transition:transform .5s,…`; **`:hover`** → золотой градиент `background-clip:text` + `transform:…scale(1.045)` + `drop-shadow`; и **`[data-gill-v16] .gbs2-head{padding-right:0}`** (строка 3705, комментарий: «Gill header watermark removed … reclaim the gutter») — **gutter убран**.
3. `.gb-roman` (чип-стили, floating-cluster.css, позже в каскаде): `font-style:italic; color:gold; font-weight:700; font-family:serif-display` — пробиваются поверх (computed: italic, Georgia, color золотой при прозрачном `-webkit-text-fill-color` → глиф выглядит золотым контуром/заливкой).

JS: `--gbs2-kin-y` (параллакс −0.018·scrollY) ставится `js/enhancements.js` и `js/floating-cluster-controller.js:3055`, но **только если нет `[data-gill-v16]`** (`enhancements.js: if(document.querySelector("[data-gill-v16]"))return`) — на Gill параллакса нет, `--gbs2-kin-y` пуст.

Охват: 19 legacy-страниц с `.gbs2-kinetic` — Gill I/II/III/IV + «Введение» (глиф-СЛОВО «Введение», 480×97px!) + «Справ.» (`data-gill-v16` есть → hover-золото), krajne («I») и rimlyanam-7 («II») — v16 нет ( outline, `pointer-events:none`, gutter 178px, **overlap=0 — работают корректно**), baptisty-rossii ×10 — класс в grid-изоляции (образец, overlap=0).

## §3. Первопричины (все подтверждены runtime, WebKit 27.2)

**RC-1 — главное «загораживает»: gutter снят, цифра осталась.** `[data-gill-v16] .gbs2-head{padding-right:0}` (их комментарий: «watermark removed from all 5 Gill header-hero components … reclaim it») вернул вёрстке место, потому что в Astro-компонентах цифру удалили, **но live-страница — legacy root HTML, где `<span class="gbs2-kinetic">I</span>` остался**. Абсолютно спозиционированная цифра садится прямо на лид. Замер: `padding-right` computed = **0px** на всех Gill-страницах; площадь пересечения цифры с текстом лида (Range.getClientRects∩rect цифры), в покое:
| страница (глиф) | 1440 | 1280 | 1024 | 900 |
|---|---|---|---|---|
| Часть I «I» | 738px² | 653 | 444 | 481 |
| Часть II «II» | 1508 | 1337 | 991 | 1199 |
| Часть III «III» | 2742 | 2229 | 1538 | 2150 |
| Часть IV «IV» | 3161 | 2655 | 1701 | 1174 |
| «Введение» (слово!) | **19148** | — | — | — |

**RC-2 — «глючит при наведении»: hover крадёт `.mobile-bottom-bar`.** На ширинах <85em (<1360px) fixed-панель `.mobile-bottom-bar` (position:fixed, z-index:2000, pointer-events:auto, полоса 1280×130px у низа вьюпорта) перекрывает цифру. Hit-test (`document.elementFromPoint` в центре цифры): 1440/1366 → SPAN.roman (hover работает); **1280/1024/900 → DIV.mobile-bottom-bar (hover НЕ работает)**. Замер пересечения при 1280×800, scrollY=0: цифра 31×108 (3343px²), бар 1280×130 → пересечение **3010px² = 90% площади цифры**; при scrollY≥100 пересечение 0% и hover снова работает. Итог: реакция на наведение зависит от позиции скролла и ширины окна — «то заливается, то нет» — ровно «глючат».

**RC-3 — hover усиливает наезд и «режет» текст.** Срабатывая (1440/1366, или после скролла), `:hover` **скачком** заливает глиф золотым градиентом (background-image не интерполируется — transition только transform/filter/opacity), увеличивает `scale(1.045)` и добавляет drop-shadow. Пересечение с текстом растёт: 738→756, 1508→1542, 2742→2846, 3161→3264, «Введение» →**20869px²**. Скриншот `final-gill1-1440-hover.png`: буква «I» буквально съедает «иврит,»; `final-vvedenie-1440-hover.png`: золотое слово «Введение» 480px шириной полностью закрывает обе строки лида. При 900×700 цифра частично ниже вьюпорта (inViewport:false) — «режется» и снизу.

**RC-4 — prefers-reduced-motion ломает позиционирование.** `css/site.css:417`: `@media(prefers-reduced-motion:reduce){…,.gbs2-kinetic,…{transition:none;transform:none}}` — `transform:none` убивает НЕ анимацию, а **позиционирующий** `translateY(-50%)`. Замер (WebKit, reducedMotion:'reduce'): transform=none, y 635.2→695.7 = **+60.5px = ровно полвысоты глифа**; скриншот `final-gill1-1440-reducedmotion.png`: цифра сползает на строку «Обновлено 9 июля 2026»/byline. Для пользователей с reduce цифра сломана всегда (и это же — провал WCAG 2.3.3, см. §6).

**RC-5 — тройной каскад на одном элементе.** `.gb-roman` (italic, золотой color, serif-display) + `[data-gill-v16] .gbs2-kinetic` (fill:transparent, stroke:currentColor → контур цвета `.gb-roman`-золота) + базовое правило → дизайн-результат не соответствует ни одной из систем (computed: font-family Georgia вместо Lora, italic, «призрачный» контур в покое и заливка при hover). Любая правка одной системы ломает другую.

**RC-6 — «Введение»: невидимый глиф-мина.** На `dzhon-gill-istoricheskiy-kontekst` в покое слово-глиф полностью прозрачно (`color:rgba(0,0,0,0)`, `stroke rgba(0,0,0,0)` — `.gb-roman` не применяется: на странице класс без `gb-roman`? — computed показал stroke transparent) и **невидимо**, но занимает 480×97px поверх лида и имеет `pointer-events:auto` → невидимая зона-ловушка: наведение в области лида ВНЕЗАПНО зажигает гигантское золотое слово поверх текста (`final-vvedenie-1440-hover.png`).Overlap при этом 19148px² даже в покое.

## §4. Что уже сделано ими (и почему не помогло live)

- Их же комментарий в `css/floating-cluster.css` (2026-07-05, «owner item 10»): «"III" at 11vw is ~2× the 102–178px gutter .gbs2-head reserves, so the outline digits sat on the lead text» — проблема «садится на лид» была **известна**; лечили расширением gutter, затем (позже) удалением цифры из Astro-компонентов и снятием gutter.
- Прецедент правильного решения уже в их кодовой базе: **SERIES-NUMERAL-ISOLATION 2026-11-11** (`css/site.css:1940–1960`) — для `body[data-gbs2-series="russian-baptism"]`: цифра живёт в настоящей grid-колонке (`grid-template-columns: minmax(0,1fr) clamp(110px,18%,150px)`), никогда не позиционируется абсолютно «за» текст, на <85em скрыта. Замер на `/baptisty-rossii/`: **overlap = 0px² на всех вьюпортах**.
- На ветке PR #2536 (`16929cb`) Gill-цифра удалена из Astro-компонентов — но **legacy root HTML не тронут**, а live собирается strangler-пайплайном именно из legacy. Разрыв между «починили в компоненте» и «что реально на live» — системный (тот же класс, что CE-R1 в волнах 24–25: фиксы в sav.tsx не доезжали до legacy-страниц).

## §5. Исследование: как делают красиво и грамотно (best practices 2026)

1. **Буквица `initial-letter` (CSS Inline Layout 3)** — «правильный» типографский механизм: `p::first-letter{initial-letter:3 3}` — размер и базовая линия привязаны к строчной сетке, текст обтекает сам. Поддержба: Safari/WebKit с 9 (unprefixed 17), **Chrome/Edge 133+** (2025), Firefox — нет (багтрекер Mozilla) → продакшен-паттерн: float-версия по умолчанию + `@supports (initial-letter:3){…}` поверх ([1](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/initial-letter), [2](https://template.tips/article/initial-letter-creating-professional-drop-caps-without-images)). Для их аудитории (Safari/WebKit — основной движок iOS) заработает у большинства.
2. **Классический float + `shape-outside`** — работает везде с 2009: `float:left/right` + `shape-outside:polygon()/circle()` даёт грамотное обтекание контура глифа; текст никогда не оказывается под элементом по определению float ([3](https://handoff.design/web-typography/underlines-drop-caps/)).
3. **Grid/margin-колонка (их собственный образец)** — SERIES-NUMERAL-ISOLATION: цифра в отдельной колонке шапки, `grid-template-columns: minmax(0,1fr) <gutter>`, на узких — скрыть. Нулевое перекрытие гарантировано геометрией, без хаков.
4. **WCAG 2.3.3 Animation from Interactions (AAA)** — «a large hero that scales … on hover» приведён W3C как **типовой FAIL**; движение от взаимодействия (scale/lift/parallax) обязано отключаться при `prefers-reduced-motion: reduce`, декор — никогда не essential; допустимая замена — смена цвета/прозрачности без изменения размера/позиции ([4](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html), [5](https://traideas.github.io/wcag-training-suit/demos/2.3.3-animation-from-interactions/index.html), техника C39). Их текущее решение нарушает критерий дважды: scale при hover не отключается + `transform:none` ломает позиционирование.
5. **Декоративный глиф и a11y** — у них уже `aria-hidden="true"` (хорошо); для декора, не несущего смысла, корректно также `user-select:none`, `pointer-events:none` (если не интерактивен) — тогда hover-глитч исчезает как класс. Печатные правила для `.gb-roman` у них уже продуманы (комментарий про «Глава  . Рождение братства» — цифры в заголовках печатаются) — значит,/simple решение «удалить класс совсем» ломает печать глав: аккуратнее разделять **декоративную** цифру шапки и **смысловую** цифру в заголовках.

## §6. Рекомендации (три уровня, по нарастанию качества)

**Уровень 0 — быстрый горячий фикс legacy (1 файл, снимает жалобу сегодня):**
1. Вернуть gutter: удалить/перекрыть `[data-gill-v16] .gbs2-head{padding-right:0}` для legacy-страниц ИЛИ (чище) удалить `<span class="gb-roman gb-series-mark gbs2-kinetic">…</span>` из 6 legacy Gill-страниц — они уже удалены в Astro-компонентах, legacy просто отстал (тогда и «Введение»-мина исчезнет).
2. Починить reduced-motion: в `@media(prefers-reduced-motion:reduce)` заменить `transform:none` на `transform:translateY(-50%)` для `.gbs2-kinetic` (сохранить позиционирование, убрать только анимацию) — и для hover отключить `scale` (оставить цветовую заливку).
3. Убрать/переименовать hover-scale: заменить `transform:…scale(1.045)` на не-движенческий эффект (только fill/opacity) — WCAG 2.3.3.

**Уровень 1 — правильно и надолго (паттерн уже в репо):** распространить SERIES-NUMERAL-ISOLATION со `russian-baptism` на все серии с `.gbs2-kinetic`: grid-колонка правее текста, цифра `position:static`, `justify-self:center`; на <85em — скрыть (как они уже делают). Даёт: обтекание геометрией, нулевой overlap на любой ширине/масштабе, hover безопасен (нечего перекрывать бару — колонка выше fixed-бара по z-пространству документа? нет — бар fixed поверх всего, но цифра в колонке не попадает в зону бара, потому что шапка скроллится; для полного счастья — `scroll-margin`/паддинг снизу, чтобы шапка не оказывалась под баром).

**Уровень 2 — «красиво» (полировка визуала):**
- Вариант А (буквица части): `initial-letter: 3 3` на первой буквице лида (или римской цифре как отдельном элементе с float) + `@supports`-фоллбэк — буква «врощена» в текст, классика книжной вёрстки; для их Cormorant/Lora смотрится дорого.
- Вариант Б (маргиналия): цифра в правом поле колонки-маргиналии (grid), с `shape-outside` не нужна; мягкий контур в покое, золотая заливка **без движения** при hover, `aria-hidden`, `user-select:none`.
- Вариант В (войдмарка-подложка): крупный глиф с `opacity:.06` ПОД текстом (z-index:-1, в grid-колонке) — не загораживает никогда, создаёт «водяной знак» серии; но им уже пробовали «watermark removed» — значит, сознательно ушли от него; тогда А или Б.
- Общее: одна система классов вместо трёх (RC-5): оставить один `.gbs2-kinetic` (или `.gb-roman`), убрать каскадные войны; шрифт задавать явно (сейчас italic Georgia пробивается вместо задуманного Playfair/Lora); `pointer-events:none` если декор не интерактивен.

## §7. Ограничения и атрибуция

- Замеры сделаны в WebKit 27.2 (original WebKit инфраструктуры AuditRepo) на локальном двойнике live: legacy HTML + CSS из main `566ef39e`; **live-идентичность CSS подтверждена** fetch_page-сверкой https://gospod-bog.ru/css/floating-cluster.css (блок «Kinetic numeral» и hover-правило на live байт-в-байт совпадают с main). Полный live-деплой может отличаться только версией HTML текущего релиза; скриншот владельца совпал с воспроизведением 1:1 — атрибуция «видит legacy Gill-страницу» надёжна.
- Firefox/Chromium не проверялись (их жалоба — их браузовщик не указан, но скриншот воспроизведён в WebKit; в Chromium механизм тот же — CSS-абсолютное позиционирование не зависит от движка, различаются лишь детали растеризации).
- Продукт READ-ONLY: ничего в GB-is-my-strength не изменялось; рекомендации переданы владельцам через issue #739 AuditRepo.

## §8. Инструменты (контракт CE-ROMAN)

- `tools/ce-roman.cjs` — основной: `NODE_PATH=/tmp/webkit-install/node/node_modules ARENA_WEBKIT_INSTALL=/tmp/webkit-install node ce-roman.cjs --root <repo-clone> --out result.json` — 8 страниц × 4 вьюпорта: computed-стили цифры, gutter, overlap с текстом (px², Range-rects), клиппинг вьюпортом и overflow-предками, hover-цикл (25 сэмплов ×100мс: flicker/jitter), hover-перекрытие, wheel-поведение, reduced-motion проход. Назначение: регрессионный контракт «цифра не пересекает текст, hover стабилен, reduced-motion не двигает».
- `tools/ce-roman-hit.cjs` — hit-test (`elementFromPoint`/`elementsFromPoint`) в центре цифры по вьюпортам.
- `tools/ce-roman-bar.cjs` — пересечение цифры с `.mobile-bottom-bar` при scrollY 0..400.
- `tools/ce-roman-vv.cjs` — кейс «Введение» (прозрачный глиф → золотая плита при hover).
- `tools/ce-roman-shots.cjs` — прицельные скриншоты (idle/hover/bar/reduced-motion).

**Evidence:** `evidence/ce-roman-result.json` (36 записей), `evidence/ce-roman-hit-result.json` (10 записей), `evidence/ce-roman-bar-result.json` (5 записей), скриншоты `evidence/final-*.png` (6 файлов, уникальные).
