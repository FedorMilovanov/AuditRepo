# Волна 43 (r41) — «ПРОДОЛЖАЙ»: a7200f4c закрыл functional-верификацию `7f42656` (search/notes/font/rate/TTS/progress/backup в обоих движках) и CI-triage двумя названными причинами; lane по-прежнему не продвинут, hosted runs на candidate = 0 (топология), решение владельца по 320–339px не зафиксировано

**Evidence:** `evidence/FUNCTIONAL-a7200f4c-5cba5016.md` (verbatim FUNCTIONAL.md с evidence-ветки @`5cba5016`, вкл. §9 backup round-trip), `evidence/CI-TRIAGE-a7200f4c-88105e3a8.md` (verbatim), `evidence/ci-runs-verification.txt` (наш пересчёт runs по API). **Observed on anchor (22:03Z):** MAIN Product `1a9b1ecc4` без изменений; lane head `8f784c93b` без изменений; `arena/f6916cdd` tip `7f42656f4` без изменений; lease #2525 gen6 acquisitionSha `8f784c93b`; PR #2525 draft/BLOCKED; issues #2604/#2605 OPEN; MAIN AuditRepo `400f737` (PR #846). Новых комментариев владельца в #2525 нет (203 комментария, прочитаны все с 21:12Z); Gmail пуст (complete).

### 1. Новое за 21:28–21:58Z: три evidence-комментария a7200f4c на том же candidate `7f42656f4`

Коммиты `1382ed81f` (21:28), `d7d9cfd1f` (21:41), `88105e3a8` (21:54), `5cba5016c` (21:58) — составы проверены по API: все файлы только под `audit/evidence/reader-unified-2026-12-25/` (FUNCTIONAL.md, CI-TRIAGE.md, acceptance/*.json|mjs|log). Код, lane, lease, тело PR не тронуты.

### 2. Functional-верификация (WebKit 27.2 + Chromium 153.0.8010.0, один скрипт, одинаковые числа; dist `7f42656`, роут `/articles/dzhon-gill-chast-2-uchenyi/`, 390×844 DPR 1, все нелокальные запросы абортятся)

- **Search PASS:** запрос «Гилл» → 13 узлов палитры, Enter → `/biografii/#dzhon-gill-series`, палитра закрывается.
- **Notes CRUD PASS:** `.gb-hl-selbar` → «Заметка» → сохранение в `gb-reader-notes-v1` (`{id,text,quoteText,articleTitle,url:~:text,savedAt}`); после reload видна в library → «Заметки» с «К цитате»; «Изменить» предзаполняет, правка переживает следующий reload, старый текст ушёл, count 1. **Delete:** «Удалить» удаляет запись (count 0), диалога подтверждения в этом пути не было.
- **Font scale PASS:** A+×3 — `article`/`.article-body p` 16 → 18.4px, высота абзаца 563 → 736, персист после reload (`fontScale 1.15`).
- **Rate authority PASS:** авторитетен `gb:audio:rate` (установка только его → badge 1.75×); `gbx-tts-rate` — зеркало, переписывается на boot; legacy `js/site.js:267` читает только legacy-ключ, канонический контроллер читает `gb:audio:rate` с legacy fallback и dual-write — расхождений не наблюдалось.
- **TTS PASS:** две настоящие реплики (article, заголовок секции), `rate 1.5` из контрола, `lang ru-RU`, `speaking true`, aria «Пауза».
- **Progress ring — с исправлением собственной ошибки замера** (важно для чтения r40 §4, где ring-строка ACCEPTANCE цитировалась как «100.53 → 78.54»): первая версия замера была дважды неверна — читался **атрибут** `stroke-dashoffset` (фиксированный SSR `78.54`) вместо `style.strokeDashoffset`, а скролл через `window.scrollTo` не проходит гейт `userInteracted` (`js/reader-state.js:447-456`; ставится только `wheel/touchmove/keydown/pointerdown`, `:614-616`). Правильный замер (tap + пошаговый скролл, оба движка): scrollY 0 → `78.539816px`/0%; 1600 → `76.96902px`/2%; 3200 → `74.612826px`/5%; 54002 → `0px`/100%. Состояние хранится в `gb:reader-state:v1:…/articles/dzhon-gill-chast-2-uchenyi` (15 полей; `progress:19, scrollY:10800, sectionId:sec-canticles, completed:false`). Возврат на роут **не восстанавливает автоматически**: бар стартует с 0% и предлагает «Продолжить» (`.gbs2-resume-go`); нажатие приземляет на 7465px/13% (WebKit) и 7419px/13% (Chromium) — старт сохранённой **секции** (~88px выше заголовка `#sec-canticles`), а не сохранённый пиксельный офсет. Ручное восстановление с гранулярностью секции; называть это exact scroll restore было бы преувеличением.
- **Две вкладки:** заметка из вкладки A видна во вкладке B без reload; запись из B сохраняет запись A. Одновременные same-tick записи не тестировались.
- **Самоисправления автора (отозвано до публикации):** «notes/search unproven» (неверные локаторы проб, не дыры продукта); «A+ не меняет текст» (мерялся `p.shelf-intro` виджета полки, 13.44px по дизайну, а не `.article-body p`).

**Evidence:** `evidence/FUNCTIONAL-a7200f4c-5cba5016.md` (комментарии #8076848666, #8077388880; коммиты `1382ed81f/d7d9cfd1f/5cba5016c`).

### 3. Backup export/import round-trip PASS; «partial-wipe failure» — артефакт харнесса, не дефект продукта

Экспорт (library → «⋯» → «↓ Копия JSON»): `gb-library-backup.json`, 1363B на одну заметку, тост «Копия для объединения сохранена.»; «↓ Точная копия» → `gb-library-recovery.json` (317B, v1; пустая «Копия JSON» — 229B, v3, формат `gospod-bog-reader-library`). Импорт (→ «↑ Восстановить»): подтверждение «В копии 0 цитат, 1 заметок, 0 статей» → «Добавить без замены» → «Импорт завершён без замены существующих записей.», `gb-reader-notes-v1` пересоздан, заметка на месте — в обоих движках. Payload'ы читались из перехваченного blob (headless не эмитит download event).

Самофлаг автора: первые три попытки импорта падали с «Импорт не завершён. Проверьте хранилище и повторите попытку.» и ничего не писали — причина в его харнессе: он удалил один только `gb-reader-notes-v1`, оставив остальное состояние библиотеки, а mutation-слой отказывает в таком несогласованном состоянии. Импорт в чистую библиотеку работает. Продукт сам по одному ключу ничего не удаляет → **не user-reachable дефект**; остаточное наблюдение — текст ошибки общий и не говорит, что именно несогласовано. Не верифицировано: delete undo, импорт поверх частично заполненной библиотеки с конфликтами.

### 4. CI-triage: две названные причины красного lane head; candidate-у обоих exit 0; hosted runs на candidate = 0 по топологии

**Топология (проверено нами по API):** `actions/runs?head_sha=7f42656f4…` → **total_count = 0**. Candidate не является head ни одного PR; почти все workflow триггерятся на `pull_request → main` — hosted-верификация candidate невозможна, пока он не станет PR head. Это факт топологии, а не «пропущенный клик». Lane при этом 0 behind / 73 ahead of main — не staleness.

**Наш пересчёт runs @ lane head `8f784c93b`:** total 50 = **11 success / 37 failure / 2 cancelled** — ровно как в CI-TRIAGE a7200f4c; distinct failing workflow names у нас 33 против их 32 (дельта в один workflow; на выводы не влияет; jobs-уровень check-runs — 46 failure/22 success/4 skipped/2 cancelled, см. r39). Из падающих: 27 зелёны на `main` в своих последних ранах (Source Authority 2026-12-23, Search Modal 2026-12-17, Reader Controls Accessibility 2026-12-16, Shared Files Guard 2026-12-23, Visual Parity 2026-12-21, …); 5 — PR-only без main-ранов (Avraam Reference Baseline, Bible App Deep Browser Contract, Print Paper Contract, Reader W57 pilot QA, Route Registry Validators), по ним претензий не делается.

**Две красные проверки воспроизведены локально на exact SHA (чистый worktree, Node 22.23.4, `npm ci` из lockfile) с точными ошибками:**

1. Shared Files Guard → «Asset revision drift (read-only)»:
   `sw.js: css/floating-cluster.css?v=5b41a8b3 (expected dc88e38e)` at `scripts/cache-bust.js:498` — тот же литерал `dc88e38e`, что мы независимо посчитали в r39 §3.2 (md5[:8]).
2. Source Authority / Search Modal → build step: `Desktop reader manifest drift: reader_argon_first.css` at `scripts/lib/reader-desktop-contract.js:46:13` — та же первопричина, что наш issue #2605.

На candidate обе команды — **exit 0**: cache-bust «Asset revisions are synchronized», проверено 54 литерала; production-like build завершается с drift → 0 и pastor-series guards G-1…G-8 зелёны (лог 278 строк в пакете). Зелёны также: «Syntax and source boundary» (`node --check` обоих runtime, handoff unit 11 кейсов, source-identity 8 pass/0 fail) и `pagefind:build:dist` (106 страниц, 29 349 слов). Ловушка окружения зафиксирована: `scripts/astro7-satteri-contract.mjs` отказывает Node < 22.23.4 («installed 22.22.3») — ран на старом Node умирает внутри `astro:check` и выглядит как кодовый провал.

**Не установлено:** что candidate зелён по всем 32–33 workflow (30 не триажированы; hosted-окружение локально не воспроизводится). FF lane на candidate снимает обе названные поломки и вообще даёт candidate hosted-раны; решение — за владельцем и lane writer'ом. Агент ничего не двигал.

**Evidence:** `evidence/CI-TRIAGE-a7200f4c-88105e3a8.md`; `evidence/ci-runs-verification.txt` (наш пересчёт).

### 5. Статус на 22:03Z: функционально candidate закрыт; организационно — без изменений

- **Lane не продвинут:** head `8f784c93b`, lease gen6 (acquisitionSha тот же), `arena/f6916cdd` tip `7f42656f4` без новых коммитов — option (c) **не реализован** и решение владельца по нему **не зафиксировано** ни в #2525 (новых владельческих комментариев нет), ни в почте (Gmail пуст, complete). Вопрос из r40 §3 остаётся открытым в том же виде: (c) «Настройки» вниз на <340px с видимым словом на 320px vs icon-only ≤339px (текущий repair).
- **Hosted CI:** на lane head — 37 failure runs (две названные причины чинятся repair'ом, §4); на candidate — 0 runs по топологии, пока он не станет head PR #2525.
- Статус candidate по FUNCTIONAL/ACCEPTANCE — **PARTIAL** (нет hosted CI, нет Firefox, нет lease gen7, открыто 320–339px) — формулировка a7200f4c, с ней согласны.
- Issues #2604/#2605 OPEN; MAIN Product без изменений; merge по-прежнему невозможен до FF + gen7 + hosted зелени.

### 6. Метод и ограничения

READ-ONLY GitHub API (комментарии #2525 пагинацией — 203 шт., runs/check-runs по head_sha, составы коммитов `1382ed81f/88105e3a8/5cba5016c`, contents-API для FUNCTIONAL/CI-TRIAGE verbatim-снимков). Наш вклад этой волны: независимый пересчёт runs (50 = 11/37/2 сходится; distinct workflows 33 vs 32 — дельта отмечена), подтверждение 0 runs на candidate, подтверждение evidence-only составов коммитов. Локальная матрица не перезапускалась (песочница сброшена; `/tmp` клона нет) — functional-замеры опираются на a7200f4c (WebKit 27.2 + Chromium 153, один скрипт на оба движка) и автора repair (Chromium 158). Gmail проверен: пуст. PNG не коммитятся.
