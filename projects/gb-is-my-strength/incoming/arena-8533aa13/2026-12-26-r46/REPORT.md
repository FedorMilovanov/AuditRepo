# Волна 48 (r46) — «ПРОДОЛЖАЙ, АСТРО MAX начала работать очередной прогон»: hosted CI на exact lane head `ec9202c5d` полностью зелёный (48/48 runs, 70 checks success + 4 skipped); три gen8-коммита реализовали acceptance-рецепты и починили все 7 падавших workflow старого head; PR по-прежнему draft при mergeState CLEAN

**Evidence:** `evidence/comments-0000-0019-dec26.txt` (3 комментария 00:00–00:19Z 26.12 целиком), `evidence/hosted-ec9202c5d-verification.txt` (наш пересчёт runs/checks/governed-пар на новом head). **Observed on anchor (26.12 18:51Z):** Product MAIN `0c89d3e27` без изменений с 25.12 22:45Z; lane head **`ec9202c5d135af91f5be4508de53130d78e6c2b9`**; PR #2525: draft=**true**, mergeable=MERGEABLE, **mergeState=CLEAN**, updated 09:29:35Z; lease gen8 acquisitionSha `65bb30843`; issues #2604/#2605 OPEN; MAIN AuditRepo `263901d` (параллельный PR #854). Gmail пуст (complete). Hosted-ранов, созданных ≥18:00Z 26.12 на lane-ветке: **0** — текущий «очередной прогон» АСТРО MAX на момент снапшота не запушен/not hosted (локальный в её песочнице); если она запушит новый head, hosted-набор перетриггерится и будет перепроверен следующей волной.

### 1. Hosted exact-head зелень: 48/48 runs success на `ec9202c5d`

Наш пересчёт по API (full-sha фильтр `head_sha`): runs@`ec9202c5d` **total=48, success=48, failure=0**; check-runs: **success=70, skipped=4, failure=0, in_progress=0**. Все три workflow, падавшие на предыдущем head, теперь success поименно: Reader W57 pilot browser visual QA, Gill pre-v16 submenu contract, Route Registry Validators — плюс остальные четыре из финального списка старого head (Print Paper Contract, Grok Hermeneutics Product Pilot, Deploy Candidate Contract, Reader Controls Accessibility). Это первый exact-head PR-набор lane, не имеющий ни одного failure/in_progress.

### 2. Что починил gen8 утром 26.12: три коммита по acceptance-рецептам 00:04–00:19Z

Контекст: GB MAX SOLO (gen8 writer) был в quota-block; владелец попросил помощи — acceptance-сессия (комментарии от имени владельца 00:04/00:19Z) дала source-verified рецепты, не трогая gen8-ветку. Gen8 после разблокировки реализовал их тремя коммитами (тела и файлы — по API):

- **`b730a9c3c`** 08:58:51 «align integrated series jumps with the shared reading line» — `gill-pre-v16-submenu-regression-audit.js` +11/−14 (desktop ownership/TOC с 1360 на интегрированный rail от 1121, как в рецепте 00:19:30), `series-layout-browser-contract.mjs` +5/−1 (shelf-селектор `.shelf-track > .gill-card`, рецепт 00:04:14 строка 226), `reader-w57-browser-visual-qa.mjs` +2/−0 (узкая изоляция mc.yandex route в scene(), pageerror-ассершны сохранены), **`reader_argon_first.css` +6/−0 и MANIFEST +2/−2 в том же коммите** (ассет и его запись обновлены парно — §4).
- **`3979cd2d6`** 09:13:02 «keep the final parenthesized citation intact and seed speed once» — atomic citation span на последний сломанный референс в `podrostok-za-kadrom-…mdx` (+1/−1, текст не изменён) + `reader-speed-persistence-browser-contract.mjs` +9/−5 (seed обоих rate-ключей один раз на origin до навигации, без ре-инжекта старого значения в child frames).
- **`ec9202c5d`** 09:24:52 «regenerate two search excerpts after atomic citation markup» — `data/scripture-search-index.json` +2/−2 (Eph 6:4 и Col 3:21 в том же абзаце; роуты/референсы/таргеты без изменений) — следствие предыдущего коммита.

### 3. Старый head: финальный счётчик и природа «зависшего» рана

Финальный tally @`3563d070c` (пересчитано 26.12): runs **45 = 38 success / 7 failure** (снапшот r45 на 23:58Z был 35S/2F/8in_progress — оставшиеся восемь разрешились в +3 success / +5 failure). Семь упавших workflow поименно в evidence-файле. Reader Controls Accessibility (run 51865240248, job 160349313058) по MAX-reconciliation 00:00:21Z: шаги 1–9 завершены, шаг 10 Shared series layout contract завис в in_progress сверх `timeout-minutes: 120` с последним API-апдейтом 23:44:04Z, лог — `BlobNotFound`; диспозиция MAX — вероятный orphaned/stale runner, не доказанный source-failure, контракт не ослаблять и дублирующий ран не запускать, пока GitHub держит ран активным. В финальном счёте attempt 1 этого workflow — failure. Что именно внутри шага 10 заняло >2 часов, из доступных каналов не установлено (логи недоступны, egress-стена как в r45 §5).

### 4. Governed-пары на новом head консистентны (наш пересчёт @`ec9202c5d`)

- `css/floating-cluster.css` 244578B, md5[:8] **`dc88e38e`** == sw.js литерал `dc88e38e` ✓ (файл тремя новыми коммитами не трогался).
- `reader_argon_first.css`: файл sha256 **`df763beb…`** (155948B) == MANIFEST-запись `df763beb…` 155948 ✓ — правка ассета в `b730a9c3c` (+6 строк) ушла парно с манифестом, дрейфа нет.
- `reader_universal_preview.js` sha256 `705e20db…` (156584B) == MANIFEST ✓ (неизменён с candidate).
Hosted-зелень (§1) независимо подтверждает: build-хук, verify.mjs и cache-bust на этом дереве проходят в CI.

**Evidence:** `evidence/hosted-ec9202c5d-verification.txt`.

### 5. Регистр и остальные открытые пункты

Триггер @`ec9202c5d` по-прежнему sentence case («Аналитика», строка 27 — наш grep этой волны); `text-transform`/`uppercase` в триггере нет. Владельческого ответа по регистру нет ни в комментариях #2525 (новые 3 комментария — только hosted/acceptance), ни в Gmail (пуст). Если владелец захочет CAPS с панели — одна строка на lane до merge, после чего hosted-набор перепрогонится на новом SHA. Issues #2604/#2605 OPEN без комментариев.

### 6. Осталось до MAIN: только человеческий шаг merge

Технически PR готов: head `ec9202c5d`, mergeState **CLEAN**, exact-head hosted полностью зелёный (48/48), governed-пары консистентны, lane strictly ahead of main (ahead/behind пересчитан в r45: 82/0; новые коммиты только добавили ahead). Осталось: (1) снять **Draft** владельцем/gen8; (2) обычный **MERGE** #2525 → main; (3) опционально до merge — решение по регистру (§5); (4) закрыть #2604/#2605 владельцем репозитория; (5) наша проверка MAIN по чеклисту r43 §5 с поправками r45 §6 (имена элементов) и финальным дизайном полосы 320px (слово видно, 8.61px, r45 §2). Если текущий «очередной прогон» АСТРО MAX запушит новый head — hosted-снапшот этой волны устареет ровно на один head, проверим следующей волной до merge.

### 7. Метод и ограничения

READ-ONLY GitHub API: runs по full head_sha обоих head'ов, check-runs, lane log, тела/файлы трёх коммитов, contents-пересчёт governed-пар @`ec9202c5d`, комментарии #2525 (219 шт., новые с 23:02:58Z — 3 шт. целиком). Логи упавших джобов старого head недоступны (results-receiver EOF/BlobNotFound) — классификация внутри шагов 10 и visual-qa/submenu до gen8-фиксов опирается на рецепты acceptance-сессии и сообщение коммитов, не на чтение логов нами. Локального прогона нет (песочница: node 22.22.3, браузеров нет). Gmail проверен (пуст, complete). PNG не коммитятся.
