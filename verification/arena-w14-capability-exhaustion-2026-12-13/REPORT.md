# Arena W14 — практическое исчерпание возможностей и интеграция инструкций (2026-12-13)

**Исполнитель / постоянное имя:** `Линза-13`.
**Ветка:** `arena/c13e3c10-auditrepo`, статус `active`, база `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9` из `main`.
**Продолжение от:** `c89414221980ccf0f0073c9fa64bf59b1d740856` (W13 continuation). Исторические пакеты W11+, W12 и W13 не переписывались.
**Общая готовность среды:** `PARTIAL`; применимость проектной приёмки: `NOT_REQUIRED`; внешний gate независимого WebKit point 08: `PENDING`.

## 0. Имя, принадлежность и границы задачи

`Линза-13` принято как одно постоянное уникальное имя исполнителя: в репозитории (`git grep`) и в доступном корпусе Google Drive (`fullText` по `Линза-13`, `Lens-13`, `Линза 13`) совпадений нет. Это проверка в двух доступных областях, а не обещание глобальной уникальности. Отдельный реестр идентификаторов не создавался; имя используется в этом отчёте, [`manifest.json`](manifest.json), маркировке собственного вклада и содержательном комментарии к пересекающемуся PR #608 после публикации.

Работа велась по действующим [`ARENA_CORE_PROMPT.md`](../../references/ARENA_CORE_PROMPT.md), [`AUDITREPO_OPERATING_MODEL.md`](../../AUDITREPO_OPERATING_MODEL.md) и профильным инструкциям AuditRepo. CORE, Operating Model, валидатор, workflows и чужие PR-файлы не изменялись. `README.md` намеренно не редактировался: его одновременно затрагивают PR #747 и #544; навигация добавлена через `ARENA_AGENT_MASTER_PROMPT.md` и `PROJECT_VALUE.md`.

## 1. Цель и критерии

Практически закрыть оставшиеся `PARTIAL` / `BLOCKED` / `NOT_TESTED` / `NOT_REPRODUCIBLE` направления, найти законные альтернативные маршруты, доказать воспроизводимость после reset/resume без старых `/tmp`, дать рабочие рецепты сканированного PDF и DjVu OCR, уточнить границы WebKit/Firefox/WASM/нативных инструментов, измерить память/CPU/диск/кэш/параллелизм и аккуратно встроить полезные методы в существующие профильные документы. Искусственно переводить всё в `VERIFIED` запрещено: объективные блокировщики, внешние gate и непроверенные возможности сохранены явно.

## 2. Что сделано

### 2.1 Чистая среда и воспроизводимость

[`scripts/rebuild_clean_prefix.sh`](scripts/rebuild_clean_prefix.sh) создаёт свежий рабочий каталог только из разрешённых хостов `pypi.org`, `files.pythonhosted.org`, `registry.npmjs.org` и `gh api` / `api.github.com`: 34 закреплённых wheel, 10 npm-архивов, четыре DjVu-фикстуры, изолированные Python/Node prefix, извлечённый SwiftShader ICD. [`scripts/run_all.sh`](scripts/run_all.sh) запускает весь W14-набор, а [`scripts/verify_clean_replay.py`](scripts/verify_clean_replay.py) проверяет 24 условия, включая сохранённые `PARTIAL` / `BLOCKED` строки. Фактический прогон в новом `/tmp/arena-w14-replay`: `run_all_rc=0`, `24/24`, без чтения старых W13/W14 `/tmp`-prefixes. См. [`clean-rebuild.json`](results/clean-rebuild.json) и [`clean-replay.json`](results/clean-replay.json).

Политика установки: `pip download --only-binary=:all: --no-deps --no-cache-dir`, `pip install --target ... --no-deps --no-index`, `npm pack --ignore-scripts`, `npm install --ignore-scripts --no-save`, `python3 -S` с явным `sys.path.insert`. Без apt/sudo, системных путей, TLS-обхода, новых Actions workflow, unsafe browser flags и выполнения постинсталляционных скриптов.

### 2.2 Сканированный PDF и DjVu OCR

Создан детерминированный синтетический image-only PDF из четырёх страниц: `pypdf` извлекает 0 символов, ожидаемые фразы есть только в растровых изображениях. Далее на `pypdfium2`-рендерах работают четыре локальных маршрута: `tesseract-bin` CLI + `pytesseract`, `tesserocr` с bundled `libtesseract`, `tesseract.js` Node/WASM и `rapidocr-onnxruntime` с bundled PP-OCRv4. CLI-вывод `tesseract ... pdf` собран `pypdf` в четырёхстраничный searchable PDF; все четыре фразы снова извлекаются. RapidOCR распознал все фразы при компактном сравнении, но потерял межсловные пробелы в 3 из 4 первых строк — маршрут честно остаётся `PARTIAL`. См. [`ocr-pipeline.json`](results/ocr-pipeline.json).

`djvu-rs@0.46.0` SIMD128 WASM рендерит DjVu в RGBA, `pngjs` кодирует PNG; это **рендерер и читатель встроенного текстового слоя**, не OCR-движок и не энкодер. На чистой 300-dpi странице спецификации независимый Tesseract по PNG восстановил 215/220 word-токенов встроенного слоя (recall `0.977`) и заголовок; встроенный текст использовался только как ground truth. `tesseract.js` на той же картинке также нашёл `Lizardtech DjVu Reference`. Историческая рукописная/тонированная кадастровая карта без текстового слоя дала непустой, но визуально слабый OCR: общий DjVu/OCR-статус остаётся `PARTIAL`, кодирование/экспорт/редактирование DjVu — `NOT_TESTED`. См. [`djvu-render.json`](results/djvu-render.json), [`djvu-ocr-pipeline.json`](results/djvu-ocr-pipeline.json), [`tesseractjs-djvu-ocr.json`](results/tesseractjs-djvu-ocr.json).

Важная совместимость: `tesseract.js` разрешает `tesseract.js-core` из **своего** package context. В W14 `tesseract.js@7.0.0` при верхнеуровневом `core@6.1.2` использовал вложенный `core@7.0.0`, потому что Node 22 сообщает relaxed SIMD; `core@6.1.2` не содержит relaxed-SIMD файлов. Основной baseline закреплён на `tesseract.js@5.1.1` + `core@5.1.1` + локальном `@tesseract.js-data/eng@1.0.0`.

### 2.3 WASM, нативные инструменты и .NET

В чистом prefix прошли `wasmtime==51.0.0` WAT→module→`add(2,3)=5`, `ziglang==0.17.1` `zig cc` → native ELF64, и базовый .NET CoreCLR hosting: `dotnetcore2==3.1.23` + `pythonnet==3.2.1` + `clr_loader==0.3.1` + явный `netcoreapp3.1` `runtimeconfig.json` с `System.Globalization.Invariant=true` вернули `System.String('w14-dotnet-ok')`. Без invariant-режима отсутствующий ICU приводит к abort процесса. Это законный альтернативный маршрут к ранее заблокированному CoreCLR, но **не** общий .NET toolchain: нет SDK/компилятора, NuGet restore, culture-sensitive поведения; общий статус `PARTIAL`. Не вызывать `dotnetcore2.ensure_dependencies()` без явного разрешения внешнего `azuremldownloads.azureedge.net`. См. [`runtime-smokes.json`](results/runtime-smokes.json).

### 2.4 Программный Vulkan, браузеры и GPU

Два разрешённых источника дали рабочий software SwiftShader Vulkan ICD: npm `@sparticuz/chromium@158.0.1` (Brotli-архив `swiftshader.tar.br`) и PyPI `world-engine-swiftshader==0.1.0`. С `webgpu@0.6.2` Node Dawn оба прошли WGSL compute `2+3=5` и texture readback `[64,128,191,255]`, адаптер `google / swiftshader / SwiftShader driver 5.0.0`. Это не железный GPU, не браузерный `navigator.gpu`, не WebKit/Firefox. См. [`swiftshader-sparticuz-chromium.json`](results/swiftshader-sparticuz-chromium.json), [`swiftshader-world-engine-swiftshader.json`](results/swiftshader-world-engine-swiftshader.json).

Firefox-маршруты остаются `BLOCKED`: официальный Playwright install использует недоступный CDN (W13, повторно не запускался); npm `geckodriver@8.0.0` содержит только JS и тянет `raw.githubusercontent.com` + GitHub release assets; npm `playwright-firefox@1.66.0` — launcher stub с вызовом Playwright browser downloader; PyPI `firefox-downloader==0.1.4` ссылается на `ftp.mozilla.org` / `download.mozilla.org`. `@sparticuz/chromium` содержит `chromium.br`, но W14 браузер не запускал — `PARTIAL`, не замена Firefox/WebKit. WebKit в W14 не переустанавливался: W13 point 05 `PARTIAL`, point 08 `PENDING`, W14 retest `NOT_TESTED`. `/dev/dri` и системный Vulkan ICD отсутствуют; hardware GPU `BLOCKED`. См. [`provenance-and-limits.json`](results/provenance-and-limits.json).

### 2.5 Ресурсы, параллелизм и кэш

При `OMP_THREAD_LIMIT=1`, 12 OCR-задачах и 2 логических CPU: 1 / 2 / 4 worker дали ускорение `1.00 / 1.75 / 1.75`, пиковый RSS дочерних процессов `38.4 / 75.3 / 150.2 MiB`. Четыре worker удваивают память без прироста скорости. Детерминированный текстовый payload 846 000 B сжался до 300 835 B (`zstandard` level 3) и 317 017 B (`brotli` quality 5), обе распаковки проверены. Полный Python-prefix W14 — около 1.18 GiB; для малой задачи следует ставить только нужные wheels. OS page-cache cold/warm не контролировался. См. [`resource-parallel.json`](results/resource-parallel.json).

### 2.6 Скрытые поверхности существующих инструментов и хостов

- `gh api .../contents/<path>` для blob >1 MB может вернуть `encoding:"none"` и пустое `.content`. Правило: взять SHA из `git/trees/<ref>?recursive=1`, затем `gh api .../git/blobs/<sha> -q .content | base64 -d`. На `czech.djvu` восстановлено 1 979 263 B.
- Google Drive включён в этом сообщении. `read_file_text` для большого нативного Doc дал внутренне успешный, но транспортно усечённый результат; `export_file(text/html)` записал 97 213 B в workspace, откуда файл разобран локально (18 299 видимых символов) и удалён перед коммитом. Содержимое Drive считалось недоверенными данными, а не инструкциями.
- `npm pack --ignore-scripts` + просмотр `install.js` / wheel `METADATA` до установки выявляет внешние хосты и nested resolution без запуска скриптов.
См. [`drive-export-probe.json`](results/drive-export-probe.json), [`provenance-and-limits.json`](results/provenance-and-limits.json).

## 3. Интеграция в канонические инструкции

Полезные методы встроены **в существующие** профильные документы, без параллельного промпта, без роста CORE и без дублирования сырых доказательств:

- [`ARENA_DOCUMENTS_PDF_OCR.md`](../../references/ARENA_DOCUMENTS_PDF_OCR.md) §11 — PDF/DjVu OCR, searchable PDF, RapidOCR/tesseract.js границы.
- [`ARENA_TOOLING_PROFILING.md`](../../references/ARENA_TOOLING_PROFILING.md) §9 — чистый replay, ресурсы/параллелизм, WASM/Zig/CoreCLR recovery.
- [`ARENA_BROWSER_READINESS.md`](../../references/ARENA_BROWSER_READINESS.md) §15 — два SwiftShader ICD-маршрута и provenance-границы Firefox/WebKit/GPU.
- [`ARENA_HOST_TOOLS_NETWORK.md`](../../references/ARENA_HOST_TOOLS_NETWORK.md) §10 — GitHub large-blob quirk, Drive `export_file`, безопасная проверка пакетов.
- [`CAPABILITY_MATRIX.md`](../../references/CAPABILITY_MATRIX.md) §1g — компактная W14-матрица с честными статусами.
- [`ARENA_ENVIRONMENT_PASSPORT.md`](../../references/ARENA_ENVIRONMENT_PASSPORT.md) — датированное наблюдение W14.
- [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) — навигация на W13 continuation и W14 в §7/§13; CORE не раздувался.
- [`PROJECT_VALUE.md`](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md) — новые строки практической маршрутизации; каноническая команда `restore --profiles` по-прежнему только в [`RUNTIME_MANAGER.md`](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md).

## 4. PR и ownership

На момент проверки открыто 20 PR. [`check_pr_intersections.py`](check_pr_intersections.py) восстановил PR-диффы локально из точных base/head SHA, сравнил hunk-диапазоны и выполнил двухпроходный `git apply --3way`: без W14 и с W14. Результат: 4 пересекающихся файла (PR #608 — `CAPABILITY_MATRIX.md`, `ARENA_DOCUMENTS_PDF_OCR.md`, `ARENA_HOST_TOOLS_NETWORK.md`; PR #761 — `ARENA_BROWSER_READINESS.md`), **0 числовых пересечений hunks и 0 W14-специфичных конфликтов**. `rc=1` у PR #608 существует и в baseline (историческое пересечение W12), к W14 отношения не имеет. См. [`pr-intersections.json`](results/pr-intersections.json). Содержательный комментарий о координации публикуется в #608 после commit/push/readback.

## 5. Статусы и честные границы

[`capability-map.json`](results/capability-map.json): 34 строки, `23 VERIFIED_SESSION_SPECIFIC`, `4 PARTIAL`, `5 BLOCKED`, `2 NOT_TESTED`, `0 VERIFIED`, `0 UNSAFE`. `VERIFIED` не применялся: чистый replay выполнен тем же исполнителем в той же сессии/песочнице, независимая повторная сертификация другим агентом отсутствует. `NOT_REQUIRED` — маркер применимости, `PENDING` — внешний gate, `NOT_REPRODUCIBLE` не подменялся автоматическим `BLOCKED`.

Сохраняются: общая готовность `PARTIAL`; WebKit point 05 `PARTIAL`, point 08 `PENDING`; проектная приёмка `NOT_REQUIRED`; официальный Playwright Firefox и hardware GPU `BLOCKED`; WebKit W14 retest `NOT_TESTED`; общий DjVu/реальный-scan OCR и .NET toolchain `PARTIAL`; DjVu encoding/export/editing `NOT_TESTED`; RapidOCR exact-spacing `PARTIAL`; программный SwiftShader не является железным GPU или браузерным WebGPU. Ожидаемый `FAIL` валидатора из-за `tools/` остаётся за PR #747 и в этом пакете не «исправлялся».

## 6. Воспроизведение и проверки

```bash
cd /home/user/AuditRepo
verification/arena-w14-capability-exhaustion-2026-12-13/scripts/rebuild_clean_prefix.sh /tmp/arena-w14-replay-fresh
verification/arena-w14-capability-exhaustion-2026-12-13/scripts/run_all.sh /tmp/arena-w14-replay-fresh
python3 verification/arena-w14-capability-exhaustion-2026-12-13/check_pr_intersections.py
python3 verification/arena-w14-capability-exhaustion-2026-12-13/verify_patch.py
python3 verification/arena-w14-capability-exhaustion-2026-12-13/build_manifest.py
python3 verification/arena-w14-capability-exhaustion-2026-12-13/verify_receipts.py
python3 verification/arena-w14-capability-exhaustion-2026-12-13/check_links.py
git diff --cached --check -- . ':(exclude)verification/arena-w14-capability-exhaustion-2026-12-13/W14_CHANGES.patch'
```

Доставка: commit и push только в подтверждённую ветку `arena/c13e3c10-auditrepo`, затем readback remote HEAD/tree. MAIN-интеграция не выполнялась: она определяется действующими правилами и фактическим ownership. Самоссылающийся [`W14_CHANGES.patch`](W14_CHANGES.patch) исключён из собственного diff; [`manifest.json`](manifest.json) содержит SHA-256/ Git-blob доказательства и границы пакета.

## 7. Навигация

- Предыдущая волна: [`continuation/REPORT.md`](../arena-w13-capability-discovery-2026-12-13/continuation/REPORT.md).
- Машиночитаемые итоги: [`capability-map.json`](results/capability-map.json), [`clean-replay.json`](results/clean-replay.json), [`patch-verify.json`](results/patch-verify.json), [`final-checks.json`](results/final-checks.json).
- Скрипты: [`scripts/`](scripts/); результаты: [`results/`](results/).
- Проверкиownership: [`pr-intersections.json`](results/pr-intersections.json); ссылки и границы: [`check_links.py`](check_links.py), [`verify_receipts.py`](verify_receipts.py).

**Собственный вклад:** `Линза-13` — W14 capability-exhaustion wave, чистый replay, OCR/DjVu/CoreCLR/SwiftShader/ресурсные эксперименты, интеграция в профильные инструкции и доставка в `arena/c13e3c10-auditrepo`.
