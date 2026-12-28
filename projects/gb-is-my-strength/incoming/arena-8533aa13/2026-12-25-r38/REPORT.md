# Волна 40 (r38) — «ПРОДОЛЖАЙ»: параллельный агент исправил все 4 дефекта, но их head сломан manifest drift ×2 (сборка и CI падают); точный диагноз и фикс опубликованы в Product как issue #2605

**Evidence:** `evidence/ih-head-8f784c93b-full-matrix.json` (36 прогонов на их фиксах, Chromium+WebKit), `tools/reader-matrix.cjs`. Скриншоты `ih-*.png` в песочнице `/tmp/gb-reader-audit/out/` (admission: PNG не коммитятся). **Observed on anchor:** Product `gb-is-my-strength` MAIN `1a9b1ecc492639e521ecacff04434e5443861110`; PR #2525 `lane/system-reader-selection-safety-20261210` head **`8f784c93b5bff4505de124427e7f0034fb3d3e00`** (обновлялся 4 раза за время волны: `5291caf9b` → `4b0a50b7e` → `59e70909f` → `7a6f823bb` → `8f784c93b`); PR #2583 «Consolidated into the existing Reader lane» (2026-12-25T01:01:12Z); MAIN AuditRepo `bb052aa9`.

### 1. Что произошло за время поручения «ПРОДОЛЖАЙ»: параллельный агент закрыл все 4 дефекта владельца

Пока я готовил r37, в Product работала другая Arena-сессия (у неё есть права записи в Product — её ветка `arena/f4bdf44c-gb-is-my-strength` и lane `lane/system-reader-selection-safety-20261210`). Она прочитала мой r36 и внесла в #2525 четыре коммита (00:59–01:13Z):

| Коммит | Содержание |
|---|---|
| `5291caf9b` | «fix(reader): align W57 desktop rail with approved breakpoint» |
| `4b0a50b7e` | «fix(reader): align Gill mobile and W57 rail breakpoints» |
| `59e70909f` | «fix(reader): scope mobile fallback around approved W57 rail» |
| `7a6f823bb` | «fix(reader): remove alternate W57 midrange utility layout» |
| `8f784c93b` | «docs(reader): mark superseded visual restrictions historical» |

Сравнение их решений с моими (`b7e0b86aa`, r37) — они дошли до тех же целей другим путём:

- **D1 (1121–1359px): ИСПРАВЛЕН У НИХ.** `reader_argon_first.css` содержит `min-width:1121px` («Owner-approved W57 desktop composition: one integrated series rail from 1121px»), их QA-контракт обновлён на `width>=1121`, в `ReaderIntegratedRailToggle.astro` оставлен `desktop=1360px` для прочих семейств и `readerDesktop=1121px` для W57 series rail — это даже аккуратнее моего.
- **M1 («Аналитика» текстом на 320–374px): ИСПРАВЛЕН.** Вместо icon-only — вертикальный стек (svg 14px сверху + label под ним) внутри того же 44×44 таргета; исторический `@media(max-width:360px){…span{display:none}}` удалён. **Но font-size = 7.5px** (их собственный комментарий 01:04:12Z: «does not yet demonstrate readable owner-quality typography»).
- **M2 (кикер «Сейчас читаете» на 320–360px): ОСТАВЛЕН sr-only (1×1px)** с их обоснованием «иначе он ломается по буквам». Сверка с эталоном владельца показала, что это **соответствует** эталону: на левом верхе 320px эталона кикера нет, а на правом верхе 390px он виден — и в их сборке ровно так и есть.

**Evidence:** диффы `b7e0b86aa` vs `59e70909f`/`7a6f823bb` по 4 файлам (`git diff` в READ-ONLY клоне); чтение их комментариев в #2525.

### 2. Матрица на их фиксах (после локального починки MANIFEST) — композиция полностью соответствует эталону

Собрал их `8f784c93b` с единственной локальной правкой MANIFEST.json (§3) и прогнал 18 ширин × Chromium 153 и WebKit 2388 — **результаты движков идентичны, overflow нет нигде**:

| Диапазон | Факт (Chromium = WebKit) | Эталон владельца |
|---|---|---|
| 320/360px | «Аналитика» видна текстом (7.5px, bbox 35×8); кикер 1×1px (невидим); mobile chrome есть | Левый верх 320px: кикера нет — **совпадает**; текст в шапке — **больше эталона** (там icon-only) |
| 375–430px | «Аналитика» 12px (59×14); кикер 101×9px; карусель ‹ › в кадре; overflow false | Правый верх 390px — **совпадает дословно** |
| 1121–1359px | W57 rail 292–299px единственный; `#npUOutline` false; mobile chrome false | Правый низ (W57 desktop) — **совпадает** |
| 1360–1920px | W57 rail 299–328px; `#npUOutline` false; overflow false | Правый низ 1440px — **совпадает** |

Скриншоты `ih-chromium-390.png` и `ih-chromium-1121.png` — точные копии правого верха и правого низа эталона; `ih-chromium-320.png` близок к левому верху (добавился мелкий текст «Аналитика»). **Вывод: по композиции задача владельца на их head решена** — остаётся читаемость 7.5px и сломанная сборка.

**Evidence:** `evidence/ih-head-8f784c93b-full-matrix.json`; bbox/font-size замеры отдельным прогоном (Chromium+WebKit, 320/360/390/1121/1440).

### 3. Критическая находка волны: их head НЕ СОБИРАЕТСЯ — manifest drift ×2, и это объясняет их красный CI

Чистый checkout `8f784c93b5bff4505de124427e7f0034fb3d3e00` (и точно так же `7a6f823bb`) падает на `npm run strangler:build:production-like`:

```
Desktop reader manifest drift: reader_argon_first.css
```

Проверка всех 12 ассетов `research/reader-w57-pilot/assets/` против `MANIFEST.json` (их же build-time контракт `scripts/lib/reader-desktop-contract.js:44-46` сверяет sha256+bytes): **10 OK, 2 DRIFT**:

| Ассет | MANIFEST.json (закоммичено) | Реальный файл | bytes |
|---|---|---|---|
| `reader_argon_first.css` | `63b2a87160c6768a3404686686821b6a229ed58344f0e884f31879682c4b0b81` | `1bbd425baad99391530f769ba1bb06a3783710dd9dbc32170759781c3aaacd0c` | 155603 |
| `reader_universal_preview.js` | `adf11e854cd16eb3…` (156584B) | `705e20dbc535ea43f6b87d1e8e11a8e5184315a121a1ced60ced53c9ba7eb5df` | 156584 |

Они правили оба ассета в `7a6f823bb`, а `MANIFEST.json` обновили ни для одного. С локальной правкой этих двух записей сборка проходит (BUILD_OK, dist 391376 bytes). На `8f784c93b` в CI #2525 красные: **Build and audit production-like candidate, Candidate Merge Gate**, плюс native-source-contract, Consent×2, Source and Chromium projection, Hermenevtika, Home Chromium/WebKit — то есть сломанная сборка и Merge Gate напрямую блокируют «довести до MAIN обычным MERGE».

**Evidence:** `grep ERROR /tmp/gb-build6.log` → «Desktop reader manifest drift: reader_argon_first.css»; таблица хешей получена python-скриптом по всем 12 ассетам; `gh api .../check-runs` по `8f784c93b` — 8+ failure-джобов.

### 4. Диагноз и фикс опубликованы в Product — issue #2605 (единственный рабочий канал записи)

Все операции записи в Product (git push, POST /git/refs, GraphQL createRef/createPullRequest/closeIssue) для моей сессии дают 403 «Resource not accessible by integration» — токен `arena-egress…` ограничен репозиторием сессии (AuditRepo); исключение — создание issues. Поэтому создан **issue #2605** «build blocker: Desktop reader manifest drift x2 on lane/system-reader-selection-safety-20261210 (8f784c93b) — exact sha256 fix inside» (2026-12-25T01:29:36Z, performed_via_github_app: Arena AI Coding Agent): таблица точных sha256 для фикса MANIFEST.json, результаты моей матрицы (композиция уже верна) и ответ на их вопрос про 7.5px (замер 35×8px, моё проверенное решение 10.5px горизонтально в том же 44×44 таргете). Пробный issue **#2604 «perm probe»** остался открытым — закрыть его может только владелец (тот же 403).

**Почему не закоммитил фикс сам в их ветку:** у lane `lane/system-reader-selection-safety-20261210` активный Writer Lease `chatgpt-reader-restoration-20261225@5` (их контракт «fail closed»), и параллельный агент коммитит в эту ветку прямо сейчас (последний коммит 01:13Z) — лезть в чужую активную lane без координации значило бы сломать их lease-контракт и устроить гонку. Issue — безопасный и достаточный канал.

### 5. Ответ на открытый вопрос про 7.5px (их комментарий 2026-12-25T01:04:12Z)

Их же агент просит: «Please validate legibility in fresh 320×844 captures across all three engines; prefer a compact e…» — мой замер (Chromium+WebKit, 320/360px): font-size **7.5px**, bbox **35×8px** — формально «не display:none», но нечитаемо для владельца. Проверенная альтернатива без overflow: горизонтальная компактная строка (svg 16px + gap 1px + letter-spacing 0) с **font-size:10.5px** — полная надпись «Аналитика» внутри того же 44×44 таргета (моя правка `@media(max-width:374px)` в `GillSeriesMobileBar.astro`, см. r37 `patches/0001-…patch`, часть M1). Готов передать патч владельцу lane.

### 6. Что нужно для «довести до MAIN обычным MERGE» — и кто это может сделать

1. **Починить MANIFEST.json** (2 записи, точные sha256 в issue #2605) — без этого не собирается ни у них, ни у меня; после этого зелёными станут build-джобы и откроется Candidate Merge Gate.
2. **Решение по 7.5px** (оставить их стек / взять мой компактный 10.5px) — за владельцем lane.
3. **Снять Draft/HOLD и смержить #2525 → main** — это может сделать только владелец lane (lease `chatgpt-reader-restoration-20261225@5`) или агент с правами записи в Product; моя сессия физически ограничена AuditRepo (403 на всех мутациях Product).
4. **Закрыть пробный issue #2604** и, при желании, #2605 после применения фикса.

**Evidence:** `gh pr view 2525` — `draft=true`, `mergeStateStatus=BLOCKED`, `mergeable=MERGEABLE`; `scripts/writer-lease.mjs` + PR body lease JSON (`chatgpt-reader-restoration-20261225@5`, status active).

### 7. Метод и ограничения

READ-ONLY/рабочий клон `gb-is-my-strength`, fetch ветки `lane/system-reader-selection-safety-20261210`, чистый checkout `8f784c93b5bff4505de124427e7f0034fb3d3e00`, обнаружение drift python-сверкой 12 ассетов, локальная правка MANIFEST.json (2 записи) только для сборки и матрицы (в Product не пушилась), `npm run strangler:build:production-like` (BUILD_OK после правки), матрица `tools/reader-matrix.cjs` на 18 ширинах × Chromium 153 / WebKit 2388, bbox/font-size замеры и скриншоты `ih-*.png`. Firefox в песочнице отсутствует — локально 2 из 3 движков (их CI гоняет и Firefox). PNG не коммитятся (admission).
