# Волна 47 (r45) — «ПРОДОЛЖАЙ»: LANE ПРОДВИНУТ — candidate заведён на lane (gen7), lease gen8, main смержен ревью-коммитом с видимым словом на 320px (98f238d81), hosted CI на новом head: 35 success / 2 failure runs, 3 упавших джоба; a11y-«необъяснённая» поломка объяснена (verify.mjs внутри шага); PR всё ещё draft

**Evidence:** `evidence/comments-2245-2302.txt` (5 комментариев 22:45–23:02Z целиком), `evidence/CROSS-WAVE-45-a7200f4c.md`, `evidence/MERGE-SIMULATION-a7200f4c.md`, `evidence/FUNCTIONAL-GAPS-a7200f4c.md` (verbatim из evidence-ветки @`e855668a2`), `evidence/lane-promotion-verification.txt` (наш пересчёт хешей/hosted на новом head). **Observed on anchor (23:58Z):** Product MAIN **`0c89d3e27`** (сдвинулся: 1 коммит `fix(dependabot)` от `1a9b1ecc4`); lane head **`3563d070c5b249b4181238dffb1c2fe787fef432`**; PR #2525: draft=**true**, mergeable=MERGEABLE, mergeState=BLOCKED, updated 23:36:44Z; lease **gen8** `chatgpt-max-gb-solo-reader-20261226` acquisitionSha `65bb30843`; issues #2604/#2605 OPEN; MAIN AuditRepo `e924712` (PR #852). Gmail пуст (complete).

### 1. Промоушн candidate на lane: gen7 → gen8, шесть новых коммитов за вечер (проверено по API)

Цепочка lane (parents в скобках):
`… → aa3e5bb50 → a1be5d41e → 7f42656f4` (candidate gen6, r39) →
`f959e069d` 22:57:19 «test(reader): cover Save placement at the 364px boundary» (контракт +1/−1; Writer-Lease `chatgpt-reader-max-20261226@7`) →
`65bb30843` 22:57:24 «docs(reader): correct compact Save breakpoint comment» (GillBar +1/−1; @7) — **на этом SHA gen8 получает lease** (handoff gen7→gen8 atHead `65bb30843`) и, судя по PR-истории, lane ref в этот момент переставлен с `8f784c93b` на candidate-цепочку (FF на 3 коммита gen6 + 2 коммита gen7; integrator-вариант `3f14f97c` не использован) →
`98f238d81` 23:13:51 **merge main** `0c89d3e27` + фикс «keep Analytics beside its book down to 320px and verify actual hit geometry» (parents `[65bb30843, 0c89d3e27]`; @8; файлы vs первого родителя: dependabot.yml +0/−3, guard +4/−3, контракт +10/−7, visual-qa +6/−1, GillBar +8/−21) →
`7a9ed3da7` 23:24:18 «contain the book at 375px and preserve the toolbar at narrow zoom» (GillBar +5/−5, контракт/qa; проверка native Gill @1120 + W57 @1121 без alternate outline в обоих состояниях) →
`5b17435a4` 23:30:31 «preserve the sources heading through initial W57 reflow» (`reader-desktop-delivery.js` +8/−2 + регрессионный тест +12/−3; @1280) →
`3563d070c` 23:36:11 «retain visible rate focus and exercise the real 1120 to 1121 remount» (GillBar +5/−4, visual-qa +22/−3; Firefox focus-visible при Escape).

A7200f4c в 22:48Z ещё фиксировал расхождение lease-метаданных (тело PR якобы gen4 против трейлера @6 в candidate) и требовал reconcile до промоушна; к 23:58Z тело PR несёт gen8 с привязкой к `65bb30843` — reconcile выполнен сменой поколений (gen7 промежуточно, gen8 текущая).

**Evidence:** `gh api commits?sha=lane/...` (log+parents), тела коммитов по API, lease JSON из тела PR; `evidence/comments-2245-2302.txt`.

### 2. Слово на 320px теперь видно — третьей реализацией (патч-ревью `98f238d81`)

Ни icon-only (a1be), ни option (c) «Настройки вниз» (отозван, r42): gen8 убрал блок `@media(max-width:339px){ span{display:none} }` целиком и дал ≤339px тот же бюджет, что 364px: `@media(max-width:339px){ --gill-analytics-reserved:279px }` + объединённое zero-gutter правило `@media (max-width:339px), (min-width:364px) and (max-width:374px)`, clamp теперь `calc(0.21*(100vw - var(--gill-analytics-reserved, 323px)))`. Арифметика сходится: на 320px шесть других 44px таргетов = 264px, слот 56px; на 364px семь таргетов = 308px, слот тоже 56px («Both leave 56px… once the optional outer gutters are removed» — комментарий в коде). На 320px font-size = clamp(8px, 0.21×(320−279)=8.61px, 9.5px) = **8.61px** — мелко, но в одной строке рядом с закладкой, без стэка и без переезда Save (он и так внизу ≤363px). В том же коммите контракт/guard/visual-qa обновлены на проверку позитивных боксов лейбла и SVG, порядка и touch ownership. Триггер на новом head по-прежнему sentence case («Аналитика», строка 27, проверено нами @`3563d070c`) — вопрос регистра из r44 владельцем в коде не закрыт и не изменён.

**Evidence:** патч GillBar из `gh api commits/98f238d81`; grep @`3563d070c` (правила строк 491/506/680/685/688).

### 3. A11y «необъяснённая» поломка объяснена: verify.mjs был внутри шага (22:56Z, самокоррекция a7200f4c)

Ранняя рамка «hosted-only, локально не воспроизводится» была неверна: агент гонял только `node --check`-строки и два shell-ассершна. Шаг «Syntax and source boundary» (workflow строки 215–256 @`8f784c93`) исполняет **восемь скриптов**, строка 239 — `node research/reader-w57-pilot/verify.mjs`, та же stale-запись манифеста. Под `bash -e`: lane exit 1 (`reader_argon_first.css differs… actual 1bbd425b… expected 63b2a871…`), candidate exit 0 (W57 12 assets, source-identity 8/8, handoff 11 кейсов, tag integrity, W58 keyed authority, semantic snapshot, rate policy 14/14, оба грепа). Hosted-консистентно: run `51699915025` — одна попытка, job падает на шаге 6, шаги 7–8 успешны, поздние браузерные шаги скипнуты. Итоговая классификация всех 33: **31 из stale-пары (a11y — тридцать первый), 1 циркулярный гейт, необъяснённых — 0** (арифметика агента: 22 build + 8 guard + 1 a11y/verify = 31). Наш r42 §5 пункт «необъяснённый a11y syntax» настоящим закрыт.

### 4. Merge с main: симуляция a7200f4c подтвердилась фактическим состоянием дерева

Симуляция (22:56Z, локально, ничего не пушилось): candidate в main `0c89d3e27` → exit 0, 0 конфликтов, 66 файлов; `npm ci` 378 пакетов; build exit 0, drift → 0, G-1…G-8, Astro 7 Satteri PASS; a11y step 6 exit 0; cache-bust synchronized без модификаций; 73 коммита main не расшатали манифест; painted controls идентичны; скриншот 390 merged-dist vs candidate — **0 изменённых пикселей из 1 316 640** (byte-identical). Факт на новом head (наш пересчёт, `evidence/lane-promotion-verification.txt`): compare main…lane = **ahead 82 / behind 0**; `css/floating-cluster.css` 244578B md5[:8] `dc88e38e` == sw-литерал `dc88e38e`; argon sha256 `1bbd425b…` (155603B) == MANIFEST — мержа main не рассинхронизировал ни одну governed пару. Основной коммит main `0c89d3e27` — только dependabot labels (dependabot.yml −3 в merge-diff).

### 5. Hosted CI на новом head @`3563d070c` (снапшот 23:58Z): 35 success / 2 failure runs, 3 упавших джоба, логи недоступны

Runs по head_sha (наш API-снапшот): total 45 = **success 35, failure 2, in_progress 8**. Jobs (check-runs): success 52, failure 3, in_progress 10, skipped 3. Упавшие workflow: **Reader W57 pilot browser visual QA** (job `pilot-browser`, run 51865240082 completed/failure) и **Gill pre-v16 submenu contract** (job `live-submenu`, run 51865240359 completed/failure); третий упавший job — `public-surface-browser-matrix` в run **Route Registry Validators** (51865240246), который на момент снапшота ещё in_progress.

Логи джобов из песочницы не достаются (`gh run view --log-failed` → EOF от `results-receiver.actions.githubusercontent.com` — та же egress-стена, о которой писали агенты), поэтому причины этих трёх падений нами не классифицированы и агентом ещё не разобраны (комментариев после 23:02Z в PR нет). Правдоподобная связь с gen8-коммитами (visual QA упражняет remount 1120→1121 ровно в `3563d070c`; label@320 меняет геометрию, которую меряет pilot-browser) — гипотеза, не вывод: без логов утверждать нельзя. PR остаётся **draft** (mergeState BLOCKED), head продвинут, но мерж не выполнен и не объявлен.

### 6. Functional edges закрыты (23:02Z, `8b572a7e7`); чеклист r43 поправлен по именам элементов

- **Delete undo существует** (FUNCTIONAL.md был неверен): тост «Запись удалена» несёт видимый «Отменить»; count 1→0→1, текст цел, оба движка. Раннее чтение было сделано при тосте экспорта на экране.
- **Конфликтный импорт отменяется атомарно**, как обещает диалог: тост «Конфликт идентификаторов цитат или заметок. Импорт отменён без изменения данных.»; локальная правка A сохранена, удалённая B **намеренно не восстановлена**, частичной записи и дублей нет, оба движка.
- **Same-tick две вкладки** (`Promise.all` на два сейва): обе заметки видны в обеих вкладках, потерь нет.
- Урок харнесса: `textarea.value` + dispatch `input` не доходит до редактора заметки (сохраняется без изменений, `savedAt` не тронут); нужен Playwright `fill()` на `#gb-hl-note-text`, и ассертить сохранённый текст сразу после сейва.
- **Поправка к нашему чеклисту r43 §5:** формулировка «кикер ≤360 sr-only» смешивала три разных текста. Правильно по полосе: eyebrow `p.section-label` («БИОГРАФИИ СЛУЖИТЕЛЕЙ») виден на всех ширинах (246×19 @320 …); триггерный span «Аналитика» — display:none был ≤339 в a1be-дизайне (на новом head виден от 320, §2); кикер «СЕЙЧАС ЧИТАЕТЕ» (`mobile-btoc-section__label`) — sr-only ≤360 по замеру r38 на `8f784c93b`, repair его не трогал. Пост-merge проверку вести по элементам поимённо.

### 7. Блокеры на 23:58Z

1. **Hosted падения §5** (3 джоба) — нужна классификация по логам владельцем/gen8-сессии (из доступных им каналов); пока ≥1 required-гейт красный, merge по правилам репозитория не пройдёт, при этом PR ещё и draft.
2. **Снятие Draft** владельцем/интегратором после зелёного exact-head набора.
3. **Регистр «Аналитика»** (r44 §2): на новом head по-прежнему sentence case; владелец в комментариях/почте решения не зафиксировал (Gmail пуст). Если нужен CAPS с панели — одна строка в триггере на lane до merge.
4. **Issues #2604/#2605 OPEN** — закрытие владельцем репозитория.
5. После merge в main: наша проверка по чеклисту r43 §5 с поправкой §6 (имена элементов) и пересчётом литералов по merged-дереву (main уже в lane, расхождений не ожидаем — §4).

### 8. Метод и ограничения

READ-ONLY GitHub API: lane log+тела шести новых коммитов, compare main…lane, contents-пересчёт governed пар @`3563d070c`, runs/check-runs снапшот 23:58Z, комментарии #2525 (216 шт., новые с 22:37Z — 5 шт. целиком), verbatim-снимки трёх evidence-документов a7200f4c. Логи упавших hosted-джобов недоступны из песочницы (results-receiver EOF) — причины §5 не классифицированы. Локальной браузерной матрицы нет (песочница сброшена; node в окружении 22.22.3 < требуемых 22.23.4 для astro7-контракта a7200f4c). Gmail проверен (пуст, complete). PNG не коммитятся.
