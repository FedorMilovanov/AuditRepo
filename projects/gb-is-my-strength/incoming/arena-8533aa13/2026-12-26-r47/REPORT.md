# Волна 49 (r47) — ГЛАВНОЕ СОБЫТИЕ КАМПАНИИ: PR #2525 смержен владельцем в Product MAIN (`67426ef82`, 26.12 18:55:36Z) и задеплоен live; проверка MAIN по чеклисту r43 §5 пройдена по hosted/live/governed evidence; дерево main байт-в-байт равно верифицированному lane head `ec9202c5d`

**Evidence:** `evidence/comments-1854-2040-dec26.txt` (acceptance 18:54:51Z + 2 bot witness целиком), `evidence/main-runs-67426ef82.txt`, `evidence/main-checks-67426ef82.txt` (наши полные пересчёты), `evidence/governed-main-67426ef82.txt`, `evidence/live-release-67426ef82.txt`. **Observed on anchor (26.12 вечер):** PR #2525 **MERGED** merged_at=2026-12-26T18:55:36Z, merged_by=FedorMilovanov, merge_commit=`67426ef82a6058baed056f3bee00da08af93f7d5`, base=`0c89d3e27`, head=`ec9202c5d`; lane-ветка удалена (404); MAIN AuditRepo `0679f9d` (r46 влит PR #855). Gmail пуст (complete, after:2026/12/25 → 0).

### 1. Merge-факты и тождество дерева (основа всей верификации MAIN)

Merge commit `67426ef82` — двухродительский: parents `0c89d3e27` (старый main) + `ec9202c5d` (верифицированный lane head волны 48). Наш compare `ec9202c5d...67426ef82`: **status=ahead, ahead=1, behind=0, files=0** — merge не внёс ни одного файлового изменения относительно lane head (конфликтов не было: main стоял точно на base). Следовательно дерево MAIN ≡ дереву lane @`ec9202c5d`, на котором hosted был 48/48 green (r46 §1) и владелец прогнал реальный dist (r46/§5 ниже). Это сильнейшая доступная форма проверки «MAIN == проверенное».

### 2. Hosted на MAIN @`67426ef82` (наш полный пересчёт, wave 49)

- **Workflow runs: 117 total = 51 success / 66 skipped / 0 failure**, все completed. Ключевые поименно (attempt 1, success): **Deploy to GitHub Pages** (run 51993192221, старт 18:55:43Z), Reader Controls Accessibility, Gill pre-v16 submenu contract, Gill Final Source Reconciliation, Deployment Witness Ledger (19:52:01Z).
- **Check-runs: 140 total = 69 success / 71 skipped / 0 failure.** Среди success: «Build and validate immutable release candidate», «Machine writer lease and workflow CAS contract», «Record verified release witness», «Verify Diotrophes on the exact live release», «Consent, assets and release source contract».
- 66–71 skipped на push в main — path-gated workflow'ы (в т.ч. W57 visual QA / Route Registry / Print Paper, гонявшиеся на PR @идентичном дереве). Ни одного failure ни в runs, ни в checks.

### 3. Live-деплой подтверждён независимо (fetch с gospod-bog.ru)

- `https://gospod-bog.ru/deployments/current.json` → releaseSha=`67426ef82…`, runId=51993192221 attempt=1 (push), candidate digest `sha256:730c0d05…`.
- Immutable provenance (`/deployments/67426ef82…/51993192221-1.json`, generatedAt 19:21:52Z): **build node 22.23.4 / npm 10.9.9**, candidate 1563 файлов / 149994980 B, routeCounts profiles=117 html=116 sitemap=106, pagefind 148 файлов; live `/sw.js` sha256=`fb20732b…` (12377 B).
- Bot-witness'ы на PR: 20:28:49Z «Diotrophes live release witness accepted» (роут HTTP 200), 20:40:31Z «Release candidate witness accepted» (candidate tree digest `730c0d05…`, transport `d891eefe…`). MAIN не просто смержен — он **обслуживается live** с этого релиза.

### 4. Governed-пары @MAIN (наш пересчёт, contents-API raw)

- `css/floating-cluster.css` 244578B md5[:8]=**`dc88e38e`** == sw.js литерал `dc88e38e` ✓ (SW-паритет + cache-bust литерал на месте).
- `reader_argon_first.css` sha256=`df763beb…` (155948B) == MANIFEST ✓
- `reader_universal_preview.js` sha256=`705e20db…` (156584B) == MANIFEST ✓
Значения совпадают с lane-пересчётом r46 — следствие тождества деревьев (§1), но пересчитаны независимо на ref main.

### 5. Приёмка владельцем на реальном dist (комментарий 18:54:51Z, id=8100735947 — целиком в evidence)

Владелец (от имени acceptance-сессии) перед merge зафиксировал на HEAD `ec9202c5d` / base `0c89d3e27`, lease gen8 активен: **Windows, Node 22.23.4, npm 10.9.9, Playwright 1.62.1** — `strangler:build:production-like` + source + cache-bust прошли; проверка 127 цитат в исходниках и dist; индекс 1398 ссылок / 3573 вхождения; a11y **633/633**; mobile canonical **102/102**; скорости **52/52**; фокус SSR 74 маршрута × 2 браузера; share/print **82/82**; real assets **180/180**; W57 **64 сцены / 30 кадров без ошибок**. Дизайн-подтверждения текстом: Save наверх с 364px; подпись видна в одной строке (замер границ/одной строки/нажатия по последней букве) — т.е. gen8-механизм полосы 320–339 (снятие outer gutters, `--gill-analytics-reserved:279px`, слот 56px) принят владельцем по замеру; rail от 1121px; неразрывная цитата Еф. 6:4. Наш grep @main подтверждает механизм в коде: `GillSeriesMobileBar.astro` строки 685–694 (`@media (max-width:339px)` → reserved 279px; clamp через var). Разрешение на merge дано после приёмки; merge в 18:55:36Z.

### 6. Регистр @MAIN

В `GillSeriesMobileBar.astro` (42681B, 853 строки): «АНАЛИТИКА» — 0 совпадений; «Аналитика» sentence-case (строки 6/8/353 — комментарии компонента; видимый текстовый узел рендерится из конфигурации). Слияние произошло с регистром как есть; тождество дерева переносит находку r46 (trigger sentence-case @lane) на main без изменений. CAPS-вариант потребует нового изменения после merge; владельческого ответа по почте нет (Gmail пуст).

### 7. Issues #2604/#2605 — исправление рекорда

- **#2604 CLOSED** (`not_planned`, 2026-12-25T22:37:18Z): «permission-probe artifact, not a Product defect». ⚠️ Поправка к r45/r46: там carried-state «OPEN» устарел — issue закрыт ещё 25.12 вечером.
- **#2605 OPEN** («build blocker: Desktop reader manifest drift x2 on lane… (8f784c93b) — exact sha256 fix inside»): сам дрейф устранён и влит в MAIN (§4 пересчёт + hosted green §2). **Рекомендация владельцу: закрыть #2605** как выполненный/superseded (фикс внутри, main чист).

### 8. Чеклист проверки MAIN (r43 §5 + поправки r45 §6) — постраничный статус

| Пункт чеклиста | Статус | Основание |
|---|---|---|
| build production-like exit 0 | ✅ hosted + owner | Deploy run 51993192221 success @main; owner Windows dist build §5; provenance build node 22.23.4 §3 |
| verify.mjs / a11y PASS | ✅ | Reader Controls Accessibility success @main (§2); owner 633/633 (§5) |
| cache-bust с пересчётом литералов по merged-дереву | ✅ наш пересчёт | §4: css `dc88e38e` == sw литерал |
| матрица полос (320px label виден) | ✅ owner-замер + hosted | §5 (102/102 mobile canonical, замер последней буквы); CSS-механизм @main строки 685–694 |
| скриншоты vs одобренные панели | ✅ косвенно | r44 CANON-COMPARISON (candidate dist == панели владельца); lane-потомок candidate проходил hosted W57 visual QA 48/48 (r46) + owner W57 64 сцены (§5) |
| SW-паритет | ✅ | §4 + live sw.js sha в provenance (§3) |
| роут-смоук | ✅ live | Diotrophes witness HTTP 200 на живом релизе (§3) |

### 9. Что НЕ перепроверено локально в этой песочнице (честные ограничения)

Локальный build/матрица на MAIN **не перезапускались**: sandbox Node v22.22.3 < требуемых 22.23.4 (задокументированная ловушка astro7-satteri-contract), браузеры отсутствуют, CDN-хосты Playwright вне allowlist. Верификация MAIN держится на цепочке: тождество дерева (§1) + hostile-free hosted main (0 failures §2) + live pointer/provenance (§3) + наши governed-пересчёты (§4) + реальный dist владельца на тождественном HEAD (§5). Остаточный риск — pixel-matrix именно на MAIN в нашей песочнице не воспроизведена; каноническими остаются Windows-матрицы владельца/MAX. «Очередной прогон» АСТРО MAX: новых lane-ранов после 09:29:39Z нет — вопрос разрешён merge-решением владельца в 18:54:51Z, новый head не пушился. Evidence-ветка a7200f4c продвинулась 00:34:29Z (`1fa284fd2`, READONLY-AUDIT-3563d070 + acceptance-логи/скриншот старого head) — исторический аудит до gen8-фиксов, на MAIN не влияет.

### 10. Метод

READ-ONLY: PR/merge API, compare деревьев, paginated runs/check-runs пересчёт (117/140), contents-API raw governed-пересчёт @main, grep компонента @main, fetch live current.json + provenance, Gmail (пуст, complete). Локальной сборки нет (§9). PNG не коммитятся. Цель кампании «Reader-унификация Gill Mobile + Desktop W57 в MAIN Product» — **достигнута**: код в MAIN, деплой live, governed-пары консистентны, hosted без failures. Открыто только: закрытие #2605 владельцем и опциональный CAPS-вопрос регистра (§6–7).
