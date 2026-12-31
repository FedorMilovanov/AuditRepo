# Arena W15 — продолжение исследования возможностей и интеграция практических инструкций (2026-12-14)

## 0. Имя, принадлежность и границы задачи

Имя агента: **Линза-13** — постоянное имя, принято в W14 и повторно не выбиралось; отдельный реестр идентификации не создавался. Работа фактически привязана к ветке `arena/c13e3c10-auditrepo` со статусом `active`, от базы `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9` ветки `main`. Волна продолжает доставленный W14 head `c9354a4309f0e7368c7305a7f550e6e7b3793d24`. Изменения CORE, Operating Model, README, валидатора и workflows не выполнялись; слияние в MAIN не производилось и определяется действующими правилами и фактическим ownership.

## 1. Цель и критерии

Продолжить практическое исчерпание полезных возможностей Arena и сделать новые методы обнаруживаемыми и применимыми новым агентом через **существующие** профильные инструкции. Приоритет оставался за честными `PARTIAL`/`BLOCKED`/`NOT_TESTED`, альтернативными легитимными маршрутами, воспроизводимостью после сброса, многоязычным OCR, скрытыми поверхностями уже доступных инструментов и разрешённых хостов, а также за проверкой provenance/совместимости/безопасности. Искусственного перевода всех строк в `VERIFIED` не допускалось.

## 2. Что сделано

### 2.1 Чистая среда и воспроизводимость

Из одобренных хостов собран свежий префикс без чтения старых `/tmp` рантаймов W13/W14: 6 закреплённых wheels и 14 npm-тарболов, `python3 -S`, `--ignore-scripts`, явный `sys.path`, только компактные JSON-receipts. Сценарии [`rebuild_clean_prefix.sh`](scripts/rebuild_clean_prefix.sh), [`run_all.sh`](scripts/run_all.sh) и [`verify_clean_replay.py`](scripts/verify_clean_replay.py) дали 25/25 проверки. Receipts: [`clean-rebuild.json`](results/clean-rebuild.json), [`clean-replay.json`](results/clean-replay.json).

### 2.2 Многоязычный OCR и языковые модели

Шесть пакетов `@tesseract.js-data/{eng,rus,deu,fra,dan,spa}@1.0.0` содержат по два варианта `traineddata.gz`; распаковка `4.0.0` в изолированный `TESSDATA_PREFIX` позволила Tesseract 5.5.2 из `tesseract-bin==1.1.0` распознать 6/6 чистых синтетических строк. Независимый маршрут `tesseract.js@5.1.1` + локальный core 5.1.1 + локальный `langPath` также дал 6/6 compact-попаданий без CDN. Испанский `ESPAÑA` сравнивался после снятия диакритики. Receipts: [`language-packages.json`](results/language-packages.json), [`language-fixtures.json`](results/language-fixtures.json), [`language-ocr-cli.json`](results/language-ocr-cli.json), [`language-ocr-tesseractjs.json`](results/language-ocr-tesseractjs.json).

### 2.3 Google Drive: метаданные, точные байты, текст и экспорт

При включённом коннекторе корректный `get_file` вернул размер, MD5, SHA-256 и `modifiedTime`; `download_file` вернул 14 018 байт с совпадающим SHA-256; `read_file_text` извлёк русский текст из хранимого PDF с честным `truncated:true`. Для одного нативного Doc `export_file` дал 7-страничный PDF, разобранный `pypdf`, и DOCX, разобранный стандартными `zipfile` + `xml.etree.ElementTree`. Все временные копии удалены до коммита; содержимое Drive рассматривалось только как недоверенные данные, а не инструкции. Receipts: [`drive-surfaces.json`](results/drive-surfaces.json), [`drive-export-parse.json`](results/drive-export-parse.json), офлайн-проверка [`check_drive_surfaces.py`](scripts/check_drive_surfaces.py).

### 2.4 WASI, кросс-target объекты и портативный Chromium

Zig 0.17.1 собирает `wasm32-wasi` (не `wasm32-wasip1`); в wasmtime 51 `argv/env/stdin_file/stdout_file` — property setters, а не методы. С `preopen_dir` и `store.set_wasi` получен `wasi-read=w15-ok\n`. Для пяти target-троек получены объекты с разными ELF/Mach-O/COFF-like/WASM заголовками; это только компиляция, без linker/sysroot или runtime-совместимости. Полный npm-пакет `@sparticuz/chromium@158.0.1` после brotli-распаковки и изоляции AL2023-библиотек запустил Chromium 158.0.8127.0 через `playwright-core@1.66.0` с реальными заголовком, текстом и скриншотом. Попытка WebGL через SwiftShader без unsafe-флагов осталась `PARTIAL` (`webgl:false`). Receipts: [`native-surfaces.json`](results/native-surfaces.json), [`chromium-launch-clean.json`](results/chromium-launch-clean.json), [`chromium-webgl.json`](results/chromium-webgl.json).

### 2.5 Provenance npm-пакетов и честные блокировки

Метаданные registry и локальный осмотр тарболов показали: полный `@sparticuz/chromium` содержит `bin/*.br`, а `-min` — нет; `@playwright/browser-firefox` и `playwright-firefox` являются install-заглушками без бинарника; `geckodriver` содержит только JS; `@sparticuz/firefox` и `firefox-bin` вернули 404. Заблокированные CDN/Mozilla/release-asset хосты не повторялись. 404 не выдаётся за доказательство отсутствия всех сторонних маршрутов. Receipt: [`package-provenance.json`](results/package-provenance.json).

## 3. Интеграция в канонические инструкции

Новые методы добавлены датированными разделами в существующие профильные документы, без параллельных инструкций, без дублирования evidence и без расширения CORE:

- [`ARENA_DOCUMENTS_PDF_OCR.md`](../../references/ARENA_DOCUMENTS_PDF_OCR.md) §12 — шесть языков, CLI/WASM OCR, разбор Drive PDF/DOCX.
- [`ARENA_HOST_TOOLS_NETWORK.md`](../../references/ARENA_HOST_TOOLS_NETWORK.md) §11 — Drive `get_file`/`download_file`/`read_file_text`/`export_file`, npm provenance, чистый префикс.
- [`ARENA_BROWSER_READINESS.md`](../../references/ARENA_BROWSER_READINESS.md) §16 — портативный npm Chromium, `PARTIAL` WebGL, `BLOCKED` Firefox.
- [`ARENA_TOOLING_PROFILING.md`](../../references/ARENA_TOOLING_PROFILING.md) §10 — WASI, кросс-target объекты, 25/25 replay.
- [`CAPABILITY_MATRIX.md`](../../references/CAPABILITY_MATRIX.md) §1h и [`ARENA_ENVIRONMENT_PASSPORT.md`](../../references/ARENA_ENVIRONMENT_PASSPORT.md) — компактный индекс и датированное наблюдение.
- [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) §§7/13 и [`PROJECT_VALUE.md`](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md) — только навигация и практическая маршрутизация задач. Единственный канонический источник команды `restore --profiles` не дублировался.

## 4. PR и ownership

Перед интеграцией повторно проверены 20 открытых PR и карта владения файлами. Пересечения канонических файлов остались за PR #608 и #761; W15 добавил только датированные секции после более ранних hunks и не переписывал чужие изменения. Hunk-level проверка, числовые диапазоны и baseline/three-way применение зафиксированы в [`pr-intersections.json`](results/pr-intersections.json) и [`check_pr_intersections.py`](check_pr_intersections.py). Содержательные комментарии как **Линза-13** публикуются на пересекающихся PR после commit/push/readback. README, чужие README-hunks и исторические пакеты W11–W14 не изменялись.

## 5. Статусы и честные границы

[`capability-map.json`](results/capability-map.json): 21 строка — 14 `VERIFIED_SESSION_SPECIFIC`, 3 `PARTIAL`, 1 `BLOCKED`, 3 `NOT_TESTED`, 0 `VERIFIED`, 0 `UNSAFE`. Общая готовность среды — `PARTIAL`; применимость проектной приёмки — `NOT_REQUIRED`; независимый WebKit point 08 — внешний gate `PENDING`; point 05 — `PARTIAL`. Не подтверждены: шумные многоязычные сканы, рукописный ввод, layout/table fidelity, redaction, общий DjVu OCR, общий Drive OCR, hardware GPU, browser WebGPU, общий .NET SDK/NuGet/culture readiness. Портативный Chromium не является Firefox/WebKit или общей браузерной готовностью. Ожидаемый FAIL `python3 scripts/validate_audit_repo.py` из-за `unexpected root directory: tools/` принадлежит PR #747 и не является ошибкой доставки W15.

## 6. Воспроизведение и проверки

Команды и чекеры: [`rebuild_clean_prefix.sh`](scripts/rebuild_clean_prefix.sh), [`run_all.sh`](scripts/run_all.sh), [`check_drive_surfaces.py`](scripts/check_drive_surfaces.py), [`check_pr_intersections.py`](check_pr_intersections.py), [`verify_patch.py`](verify_patch.py), [`run_check_summary.py`](run_check_summary.py), [`build_manifest.py`](build_manifest.py), [`verify_receipts.py`](verify_receipts.py), [`check_links.py`](check_links.py). Самоисключённый патч — [`W15_CHANGES.patch`](W15_CHANGES.patch), проверка применения — [`patch-verify.json`](results/patch-verify.json), итоговый манифест — [`manifest.json`](manifest.json). Коннекторные вызовы не автоматизируются в чистом replay и описаны отдельными receipts. Финальный commit, push и remote readback указываются в ответе владельцу, а не переписывают историю внутри этого отчёта.

## 7. Навигация

Главный отчёт: [`REPORT.md`](REPORT.md). Манифест: [`manifest.json`](manifest.json). Карта статусов: [`capability-map.json`](results/capability-map.json). Чистый replay: [`clean-rebuild.json`](results/clean-rebuild.json), [`clean-replay.json`](results/clean-replay.json). PR/ownership: [`pr-intersections.json`](results/pr-intersections.json). Патч: [`W15_CHANGES.patch`](W15_CHANGES.patch). Профильные разделы перечислены в §3; они остаются единственными рабочими инструкциями, а этот пакет — датированным evidence и навигацией.
