# Волна 45 (r43) — «ПРОДОЛЖАЙ»: за 5 минут в Product ничего не сдвинулось (lane/lease/ветки неизменны с 22:20Z) — закрыты три оставшихся пробела верификации: CSS-правила candidate и integrator побайтно идентичны, MAX fail-open подтверждён по исходнику workflow построчно, гейт `userInteracted` в reader-state.js подтверждён

**Evidence:** `evidence/candidate-integrator-css-equivalence.txt`, `evidence/max-finding-source-check.txt`, `evidence/reader-gate-spotcheck.txt` (все — вывод команд этой волны). **Observed on anchor (22:25Z):** MAIN Product `1a9b1ecc4`; lane `8f784c93b`; lease gen6 acquisitionSha `8f784c93b`; `arena/f6916cdd` tip `7f42656f4`; `arena/65ab538f` tip `3f14f97c5`; `arena/a7200f4c` tip `157f16897`; PR #2525 updatedAt по-прежнему 22:19:59Z (MAX-комментарий); issues #2604/#2605 OPEN; MAIN AuditRepo `4ef52d1` (PR #848). Gmail: пуст (complete, newer_than:1d).

### 1. Состояние на 22:25Z: изменений в Product нет

Перепроверено `git ls-remote` по всем пяти релевантным ref + тело PR (lease) + issues: каждый tip совпадает с якорем r42 (22:20Z). Новых комментариев в #2525 нет (209 шт. на 22:20Z — счётчик не вырос), PR not updated с MAX-комментария 22:19:59Z. Эта волна — не «мониторинг без изменений», а закрытие трёх верификационных пробелов, оставшихся после r42 (§2–§4), плюс подготовка пост-merge проверки (§5).

### 2. Candidate ↔ integrator: CSS-правила побайтно идентичны (наша проверка, сильнее полосовых замеров)

Fetched `GillSeriesMobileBar.astro` @`7f42656f4` (43413B) и @`3f14f97c5` (43263B), извлечён `<style>` (по одному блоку): сырые хеши различаются (`beffe382…` vs `1d8b0c8e…`), diff — 49 строк. После стриппинга `/* */`-комментариев и нормализации пробелов: **идентичны** — длина 19117, sha256[:16] `c61ebf55ac64714e` в обеих реализациях. Все 49 строк сырого diff'а — переформулировки комментариев owner-decision; ни одного различия в правилах, селекторах, значениях или медиа-запросах. MANIFEST-записи integrator'а побайтно равны candidate (`1bbd425b…` 155603B, `705e20db…` 156584B — fetched в этой волне); sw/asset-version литерал в обеих реализациях `dc88e38e` (r42 compare). Итог: выбор lane writer'ом между candidate (3 коммита gen6) и integrator (1 коммит) на поведение бара не влияет; различия между ними — только в контрактных ассершнах (integrator: `labelRightOfSvg`; candidate: `inline`+`clamped`) и структуре коммитов.

**Evidence:** `evidence/candidate-integrator-css-equivalence.txt`.

### 3. MAX fail-open пункт подтверждён по исходнику построчно (с нашим уточнением r42)

Workflow `.github/workflows/reader-controls-a11y.yml` @`6df7c6248` (PR #2598 head): шаг «Build production-like dist» (строки 272–274) имеет `if: ${{ !cancelled() && steps.reader_source.outcome == 'success' }}` — исход progress-шага (строка 262, без `id:`) в гейт не входит; `continue-on-error` в файле отсутствует (grep пуст). Тест `scripts/reader-library-v3-progress-test.cjs` @тот же ref, строки 300–310: `assert.notEqual(first,second)` — на строке **307**, как у MAX; перед ним click «never-quote» → `waitForFunction(suppressed===1)` → count==1 → немедленное чтение второго `data-value`. В исходнике видно временное окно (второе чтение сразу после count-ассершна, без ожидания смены `data-value`), поэтому классификация «продуктовый дефект vs тестовая гонка» без воспроизведения не делается — согласны с MAX и с нашим r42-уточнением (attempt 1 job по API = failure; run зелён со 2-й попытки; зелёный run ≠ PASS progress-контракта без attempt 1).

**Evidence:** `evidence/max-finding-source-check.txt`.

### 4. Спот-чек функциональных цитирований a7200f4c: гейт подтверждён

`js/reader-state.js` @`7f42656f4` (26250B): `var userInteracted = false` (строка 32); гейт в `shouldPersist` — строка 451 (`if (!userInteracted && !options.allowPassive && !options.force) return false;`, функция 448–456 — цитата a7200f4c «447–456» точна с точностью до строки сигнатуры); регистрация `onUserInput` на `['wheel','touchmove','keydown','pointerdown']` — строки 614–616 — цитата точна. Объяснение ring-коррекции в r41 §2 (scrollTo не проходит гейт, нужен реальный жест) исходником подтверждается. Полного аудита FUNCTIONAL.md по исходникам в этой волне не делалось — это спот-чек ключевой цитаты.

**Evidence:** `evidence/reader-gate-spotcheck.txt`.

### 5. Подготовленный чеклист пост-merge проверки MAIN (п.9 поручения) и оставшиеся блокеры

Когда lane будет продвинут и смержен, проверка MAIN на merged SHA — по этому списку (ран не выполнялся: lane не смержен, в песочнице нет браузеров):

| # | Проверка | Ожидание на merged head |
|---|---|---|
| 1 | `npm run strangler:build:production-like` | exit 0 (manifest hook `reader-desktop-contract.js:46` не бросает) |
| 2 | `node research/reader-w57-pilot/verify.mjs` | exit 0, PASS (12 assets) |
| 3 | `node scripts/cache-bust.js` | exit 0, «synchronized» (54 литерала; `floating-cluster.css` литерал пересчитать по merged-дереву, не предполагать `dc88e38e` — база main принесёт свою версию файла) |
| 4 | Матрица ширин Chromium+WebKit (инструмент r37, ожидания candidate-дизайна) | 320–339: icon-only 44×44 + полный aria-label, 7 painted controls; 340–363: inline 9.5px, Save внизу, 7 controls; 364–374: clamp, Save в шапке, 8 controls; 375–430: 12px; кикер ≤360 sr-only, 390 видим (floating-cluster не менялся repair'ом); desktop ≥1121: rail единственная панель, `#npUOutline` скрыт; overflow 0 везде |
| 5 | Скриншоты 320/340/364/369/390/1121/1440 vs одобренные панели эталона (правый верх = семейство ≥364/390px; правый низ = 1440) | полосовое совпадение по BANDS r39/r42 |
| 6 | SW/кеш: `sw.js` + `asset-version.js` литералы == md5 файлов на merged SHA | попарное равенство по всем governed asset'ам |
| 7 | Роут-смоук `/articles/dzhon-gill-chast-2-uchenyi/` | 200; ring — по `style.strokeDashoffset` после реального жеста |

Блокеры (без изменений с r42 §5): FF lane на выбранный repair head lane writer'ом/интегратором → lease transfer у живого head → hosted CI (вкл. необъяснённый a11y syntax hosted-fail при локальном PASS и fail-open семантику §3 — решение workflow-владельцев) → обычный MERGE #2525 → проверка по таблице выше. Закрыть #2604/#2605 может только владелец репозитория.

### 6. Метод и ограничения

READ-ONLY GitHub contents-API (GillBar обоих ref, workflow+тест @`6df7c6248`, reader-state.js @`7f42656`), ls-remote по 5 ref, тело PR (lease), issues. Gmail проверен этой волной (пуст, complete). Локальной браузерной матрицы нет (песочница сброшена). Спот-чек §4 не является полным исходным аудитом FUNCTIONAL.md. PNG не коммитятся.
