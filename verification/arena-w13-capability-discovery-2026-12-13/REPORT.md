# Arena W13 — Autonomous Environment Capability Discovery (2026-12-13)

**Назначение.** Это независимый исследовательский пакет W13: реальная реконструкция и практическая проверка возможностей среды, а не повтор W11+/W12, не конкурс и не формальная приёмка. Главный результат — повышение инженерной силы будущих MAX / SUPER MAX и узкоспециализированных агентов через точные маршруты восстановления, реальные smoke-проверки и честные границы.

**Исходное состояние ветки.** `arena/c13e3c10-auditrepo`, status `active`, base `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9`, W13 base `8808ca9aaf2cb49670c22f130fb8c5702351a917`; до изменений `origin/main...HEAD 0 81`, рабочее дерево чистое. После полного сравнения 4775/4775 локальных и удалённых blob-объектов была выполнена безопасная повторная привязка к HEAD; `git clean` не применялся. Имя пакета использует дату задачи Arena `2026-12-13`; сгенерированные машиной timestamp'ы в сырых receipt'ах (`2026-12-14...Z`) сохранены без переписывания и не переименовывают дату задачи.

## 1. Что уже было изучено перед изменениями

- Инструкции: [ARENA_AGENT_MASTER_PROMPT.md](../../references/ARENA_AGENT_MASTER_PROMPT.md) §0.1, [CAPABILITY_MATRIX.md](../../references/CAPABILITY_MATRIX.md), все профильные модули из README, канонический [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md), [CAPABILITY_REPORT.md](../arena-capability-expansion-2026-12-13/CAPABILITY_REPORT.md), [PROJECT_VALUE.md](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md), [SOURCE_AVAILABILITY.md](../arena-capability-expansion-2026-12-13/SOURCE_AVAILABILITY.md), строгий WebKit [STRICT_REAUDIT.md](../arena-webkit-original-2026-12-13/STRICT_REAUDIT.md) и финальный W12 [REPORT.md](../arena-w12-integration/REPORT.md).
- Владение и границы: [OWNER.md](../../OWNER.md), [CONCURRENT_EDIT_PROTOCOL.md](../../CONCURRENT_EDIT_PROTOCOL.md), [AUDITREPO_OPERATING_MODEL.md](../../AUDITREPO_OPERATING_MODEL.md), [ARENA_CORE_PROMPT.md](../../references/ARENA_CORE_PROMPT.md), [ARENA_GIT_WORKFLOW.md](../../references/ARENA_GIT_WORKFLOW.md). Активный Writer Lease в текущих authority-файлах AuditRepo не обнаружен; исторические lease из `projects/` не являются активным владельцем этой ветки. Ветка закреплена за текущей сессией, upstream `origin/arena/c13e3c10-auditrepo`.
- Открытые PR: на старте W13 было 19 PR, на финальной проверке — 20; появившийся #761 владеет `ARENA_BROWSER_READINESS.md` hunk `@@ -243,19 +243,11 @@`, `ARENA_CORE_PROMPT.md` и `VISUAL_LOOP_PROTOCOL.md`. Durable file map — [open-pr-file-map.json](results/open-pr-file-map.json), machine-readable hunk-проверка — [pr-intersections.json](pr-intersections.json). Критические владельцы: #608 — `CAPABILITY_MATRIX.md`, `ARENA_DOCUMENTS_PDF_OCR.md`, `ARENA_HOST_TOOLS_NETWORK.md`, `ARENA_GIT_WORKFLOW.md`, `ARENA_COLLABORATIVE_WORKFLOW.md`; #747/#544 — README; #758/#761 — CORE/Prototype Loop и proportionate Preview guidance; #759 — отдельное досье W15. W13 §14 в `ARENA_BROWSER_READINESS.md` находится после W12 §13 и вне hunk #761; CORE, Operating Model, validator, `VISUAL_LOOP_PROTOCOL.md` и workflows не изменялись. Двухпроходная `--3way` проверка отделила уже существующий на W12 base конфликтный регион #544 в README (`97–122`; с W13-ссылкой `97–123`) от новых W13-specific конфликтов: их ноль. PR #544 меняет старый заголовок Prototype Lab, а W13 добавляет строку 115 внутри уже существующей «ours»-стороны этого региона, не создавая новый hunk-конфликт.
- W13 не повторяет уже доказанные W11+ 10/10 browser matrix, 40/40 media harness, 7/7 documents и 5/5 WASM harness без конкретной причины. Чистая переустановка WebKit выполнялась только как предварительное условие новых кросс-движковых диагностик; она не является повторением сертификации point 05/08.

## 2. Разделение знаний: инструкции, факты сессии, наблюдения, скрипты, доказательства

| Слой | Где находится | Правило |
|---|---|---|
| Постоянные инструкции | W12 §0.1 в Guide; канонический [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md); профильные модули | W13 не вводит новый статусный словарь и не создаёт второй prompt; только навигация и датированные приложения. |
| Факты текущей сессии | [environment.json](results/environment.json), [hidden-capabilities.json](results/hidden-capabilities.json), `/tmp` prefixes, caches, `/home/user/arena-w13-webkit` | Перепроверять в новой сессии; `/tmp`, caches и отдельная установка WebKit не долговечны. |
| Датированные наблюдения | все [results/*.json](results/capability-map.json) и `results/browser/*`, `results/graphics/*` | Сырые receipt'ы остаются первоисточником; карта не повышает статусы. |
| Экспериментальные скрипты | [scripts/](scripts/compile_deliverables.py) и остальные генераторы | Это harness'ы исследования, не рутинная приёмка и не обязательная установка для каждой задачи. |
| Evidence receipts | [capability-map.json](results/capability-map.json), [tool-catalog.json](results/tool-catalog.json), [manifest.json](manifest.json), [pr-intersections.json](pr-intersections.json), `W13_CHANGES.patch` | Git-tracked доказательства; patch исключает сам себя и копируется отдельно, но воспроизводит остальные файлы пакета. |

Словарь статусов остаётся: `VERIFIED | VERIFIED_SESSION_SPECIFIC | PARTIAL | BLOCKED | NOT_TESTED | UNSAFE`. `NOT_REQUIRED` — маркер применимости, `PENDING` — внешний gate владельца/второго агента, `NOT_REPRODUCIBLE` — проваленная/противоречивая попытка, а не автоматический `BLOCKED`.

## 3. Полная карта возможностей

Структурированная карта: [capability-map.json](results/capability-map.json). В ней 109 отдельных строк; для каждой отдельно записаны `status`, `observedStatus`, `source`, `version`, `command`, `result`, `resultRef`, `limits`, `reproducibility`, `recoveryCost`, `dependencies`, `alternativeRoute`, `application`.

Итоговая раскладка: **87 `VERIFIED_SESSION_SPECIFIC`, 3 `PARTIAL`, 13 `NOT_TESTED`, 4 `BLOCKED`, 2 `UNSAFE`, 0 `VERIFIED`**. Нулевой `VERIFIED` означает, что все новые положительные наблюдения датированы сессией; постоянные инструкции отделены в слой выше. Три `PARTIAL` — это агрегаты native/documents/media или наблюдение отсутствия WebGPU API; сама возможность WebGPU compute классифицирована как `NOT_TESTED`, а не `BLOCKED`.

| Домен | Ключевой результат | Статус | Сырые доказательства |
|---|---|---|---|
| Восстановление W11+ | 23/23 artifact'а, 0 blocked, 937 MiB prefix, catalog `9d2bcf41…` | `VERIFIED_SESSION_SPECIFIC` | [runtime-restore.json](results/runtime-restore.json) |
| Чистый WebKit | 30.27 c, 747.0 MiB, 10/10 acceptance, 13/13 interactions, 574 soname, 875 ELF, 0 `ldd` miss | `VERIFIED_SESSION_SPECIFIC` | [webkit-reinstall.json](results/webkit-reinstall.json) |
| Offline dependency recovery | 14 wheels, `uv 0.13.15`, 5 npm-пакетов, 2 tarball, `npm ci --offline`, SHA-256 | `VERIFIED_SESSION_SPECIFIC` | [dependency-recovery.json](results/dependency-recovery.json), [tool-catalog.json](results/tool-catalog.json) |
| Chromium deep browser | 18/18: input/focus/a11y/geometry/hit testing/styles/console/errors/network/cookies/storage/iframes/popups/tabs/DnD/responsive/mobile/HAR/video/trace/pixel diff/performance | `VERIFIED_SESSION_SPECIFIC` | [browser-chromium-deep.json](results/browser-chromium-deep.json), [browser-deep.json](results/browser-deep.json) |
| WebKit deep browser | 17/17 тот же контракт без Puppeteer | `VERIFIED_SESSION_SPECIFIC` | [browser-webkit-deep.json](results/browser-webkit-deep.json) |
| Native / WASM / build | C, C++, Zig 0.17.1, WASM Node + `wasmtime 51.0.0`, Node-API, CMake/Ninja/Meson, profilers | 9 `VERIFIED_SESSION_SPECIFIC`; Python C extension `BLOCKED`; Rust/Go/JVM/.NET/debuggers `NOT_TESTED`; apt/sudo `UNSAFE` | [native.json](results/native.json) |
| Media / graphics | FFmpeg/ffprobe, imageio-ffmpeg, Pillow, OpenCV, sharp/libvips, espeak-ng WASM; Canvas/SVG/WebGL/three.js | local 7/7 `VERIFIED_SESSION_SPECIFIC`; WebGPU API absent → compute `NOT_TESTED` | [media-graphics.json](results/media-graphics.json), [media-graphics-chromium.json](results/media-graphics-chromium.json), [media-graphics-webkit.json](results/media-graphics-webkit.json) |
| Documents / OCR / Data | PDF/DOCX/XLSX/PPTX, 150-page PDF, DuckDB/Parquet/PyArrow, SQLite FTS5, XML/CSV/JSON, archives, OCR, pandoc-wasm | 7 `VERIFIED_SESSION_SPECIFIC`; 6 `NOT_TESTED`; aggregate `PARTIAL` | [documents-data.json](results/documents-data.json) |
| Network / API / CI metadata | DNS/TLS 1.3/HTTPS allowlist, PyPI SHA, GitHub rate limits, parallel HTTP, read-only Actions metadata | 7/7 `VERIFIED_SESSION_SPECIFIC` | [network.json](results/network.json), [ci.json](results/ci.json) |
| Parallel / resources | 1/2/4 worker relative throughput 1.00/1.70/1.87; 24/24 local HTTP; isolated dirs; single writer | 4/4 `VERIFIED_SESSION_SPECIFIC` | [parallel.json](results/parallel.json) |
| Environment / hidden inventory | Debian 12 x86_64, kernel 6.1.158+, 2 vCPU, `memory.max=3997061120`, 58 executables, 6 caches, E2B Proxy CA | `VERIFIED_SESSION_SPECIFIC` | [environment.json](results/environment.json), [hidden-capabilities.json](results/hidden-capabilities.json) |

## 4. Метод различения отсутствия, восстановимости и ограничений

| Класс | Как проверялся в W13 | Пример |
|---|---|---|
| Отсутствие в исходном образе | `command -v`, read-only filesystem scan, PATH, `/usr/include`, `/dev/dri` | `Python.h` отсутствует; `/dev/dri`, NVIDIA, DISPLAY/WAYLAND, Xvfb отсутствуют. |
| Отсутствие в текущей сессии | `~/.npm`, `~/.cache/pip`, `~/.cache/ms-playwright`, `/tmp/arena-*` до и после restore | Изначально не было runtime prefix, pip cache, WebKit install; после W13 они восстановлены. |
| Восстановимость из разрешённого источника | точный артефакт → SHA/size → isolated prefix → реальный smoke | 23 W11+ artifact'а, 14 wheels, 5 npm-пакетов, WebKit archives через `api.github.com`. |
| Транзиторная сетевая ошибка | пятипоточная загрузка дала `IncompleteRead`; последовательная/retry загрузка из immutable GitHub blob'ов прошла | [fetch_webkit_material.py](scripts/fetch_webkit_material.py) заменил параллельную загрузку без изменения источника. |
| Ограничение ОС / cgroup | `nproc`, `free`, `df`, `ulimit`, `/sys/fs/cgroup`, `/proc` | 2 vCPU, `memory.max=3997061120`, `ulimit -Sn 1024`, `CapEff=0`; один тяжёлый job. |
| Ограничение внешней инфраструктуры | W11+ allowlist, DNS/TLS/HTTPS, точные CDN/OCI/apt/release-asset URL | `cdn.playwright.dev`, `objects.githubusercontent.com`, `ghcr.io`, `deb.debian.org` не повторялись; официальный Firefox `BLOCKED`. |
| Ограничение проекта / владения | 20 PR на финальной проверке, durable file map, hunk intersection, Writer Lease/ownership | W13 добавляет только appendix вне exact hunks #608/#747/#544/#761; CORE/validator/workflow/`VISUAL_LOOP_PROTOCOL.md` не тронуты. |
| Ограничение тестового сценария | Явные `NOT_TESTED` вместо вывода из отсутствия API | WebGPU compute, Rust/Go/JVM/.NET, DjVu, LibreOffice, Poppler CLI, arbitrary scan OCR, connector raw PDF. |

Ни один пропуск не объявлен `BLOCKED` только из-за отсутствия в PATH; ни один `PARTIAL` не повышен до whole-environment readiness; ни один прокси/токен/секрет не опубликован.

## 5. Каталог восстанавливаемых инструментов и точные рецепты

Каталог: [tool-catalog.json](results/tool-catalog.json) — 23 W11+ artifact'а, 14 W13 wheels, 15 npm-пакетов, 2 WebKit archive и локальный FFmpeg shim, каждый с source, version, bytes/SHA-256 где записано, recovery command, recovery cost, dependencies и limits.

Ключевая provenance:

- W11+ catalog `2026-12-13-w11-1`, SHA-256 `9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a`; [runtime-catalog.json](../../scripts/arena-runtime-manager/runtime-catalog.json).
- `webkit-debian-12.zip`: 106,290,873 B, SHA `b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba`; `webkit-debian12-libs.tar.gz`: 198,511,693 B, SHA `fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4`.
- Wheelhouse SHA-256 `5ce182db5b18621cf770856abb14ded0bc74c692159e38264892d7aa445d6917`; npm lock SHA-256 `f7c63a11f44d5e2096198fbed729ab94fb07368f4a3fe088e7c3cb3dfe9673a7`; `uvBinary /tmp/arena-w13-runtime/uv/bin/uv`.
- Exact pins: `uv==0.13.15`, `ziglang==0.17.1`, `wasmtime==51.0.0`, `duckdb==2.0.1`, `pyarrow==26.0.1`, `opencv-python-headless==5.1.0.95`, `zstandard==0.26.0`, `psutil==7.2.2`, `lxml==6.2.1`, `defusedxml==0.7.1`, `cmake==4.5.1`, `ninja==1.13.2`, `meson==1.12.1`; npm `puppeteer-core@26.1.0`, `sharp@0.35.6`, `three@0.187.0`, `pixelmatch@8.0.0`, `pngjs@7.0.0`.

Точная команда восстановления профилей намеренно не дублируется здесь: единственный канонический источник — [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) §1; machine-readable копия — `recoveryRecipes[0].command` в [tool-catalog.json](results/tool-catalog.json). Остальные воспроизводимые команды:

```bash
PREFIX=/tmp/arena-w13-runtime
WEBKIT_INSTALL=/home/user/arena-w13-webkit
W13=verification/arena-w13-capability-discovery-2026-12-13

python3 "$W13/scripts/dependency_recovery.py"
python3 "$W13/scripts/fetch_webkit_material.py" --out /tmp/arena-w13-webkit-material2
./verification/arena-webkit-original-2026-12-13/reinstall.sh \
  --material /tmp/arena-w13-webkit-material2 --target "$WEBKIT_INSTALL"
mkdir -p /home/user/.cache/ms-playwright/ffmpeg-1013
cp "$PREFIX/node_modules/@ffmpeg-installer/linux-x64/ffmpeg" \
   /home/user/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux
chmod +x /home/user/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux
bash "$W13/scripts/run_browser_deep.sh"
bash "$W13/scripts/run_media_graphics.sh"
python3 "$W13/scripts/native_engineering.py"
python3 "$W13/scripts/documents_data.py"
python3 "$W13/scripts/network_api.py"
python3 "$W13/scripts/parallel_execution.py"
python3 "$W13/scripts/environment_probe.py"
python3 "$W13/scripts/hidden_capabilities.py"
python3 "$W13/scripts/ci_metadata.py"
python3 "$W13/scripts/compile_deliverables.py"
python3 "$W13/scripts/open_pr_file_map.py"
python3 "$W13/check_pr_intersections.py"
python3 "$W13/check_links.py"
```

Все acquisition-шаги использовали только `api.github.com`, `codeload.github.com`, `github.com` metadata-only, `pypi.org`, `files.pythonhosted.org`, `registry.npmjs.org`; `--ignore-scripts`, isolated prefix, SHA/size verification. `apt`, sudo, system install, unsafe browser flag, отключение TLS и обход сетевой политики не применялись.

## 6. Маршрутизация для будущих MAX / SUPER MAX

| Задача | Что делает агент и когда | Профиль / восстановление | Минимальный smoke и ожидаемый результат | Лимит | Альтернатива |
|---|---|---|---|---|---|
| Глубокая browser automation / regression | перед UI-приёмкой, визуальным diff, HAR/trace/video, a11y snapshot, geometry/hit testing | `chromium` + W13 WebKit install + `run_browser_deep.sh` | owned local page; 18/17 checks, PNG diff, HAR, trace, video | software headless; Firefox `BLOCKED`; WebKit point 05 `PARTIAL`, point 08 `PENDING` | `puppeteer-core` для Chromium; WebKit для second engine; external `bwrap` не внутренний sandbox |
| Native tool / WASM / Node-API | когда нужен реальный бинарный инструмент, а не интерпретатор | `node-runtime` + W13 wheels + `native_engineering.py` | `add(2,3)=5`, `zig ok 5`, compiled `.node` load | Python C extension `BLOCKED`; Rust/Go/JVM/.NET `NOT_TESTED`; apt `UNSAFE` | portable PyPI/npm wheel, WASM, pure Python |
| Media / software rendering | transcode/probe/frame/audio/image/CV/Canvas/WebGL/three.js | `media` + W13 wheels/npm + `run_media_graphics.sh` | H.264 mp4 + ffprobe assertion, PNG/JPEG/Canny, WAV, cube screenshot | нет GPU/capture/playback/headful; WebGPU compute `NOT_TESTED` | WebKit Mesa surfaceless; Canvas/SVG/WebGL вместо WebGPU |
| Documents / OCR / Data | PDF/Office, 150-page parse, DuckDB/Parquet/SQLite/XML/zstd/OCR | `documents ocr node-runtime` + W13 wheels + `documents_data.py` | extracted text, PDFium render, Parquet round trip, `W13 DOCUMENT 42` | DjVu/LibreOffice/Poppler/arbitrary scans/table extraction `NOT_TESTED`; XLSX formula не вычисляется | pypdfium2, tesseract.js WASM, DuckDB; connector raw PDF не проверен |
| Network / dependency recovery | выбор разрешённого источника, SHA, rate limit, bounded parallel GET | host `gh`/curl/stdlib; no restore; exact command in §5 | DNS/TLS/HTTPS 7/7, PyPI SHA/size, GitHub limit 5000 | blocked hosts наследуются из W11+; E2B Proxy CA; no secrets | `api.github.com` immutable blobs для WebKit; read-only CI metadata |
| Parallel / background process | CPU-bound fan-out, isolated workdirs, single-writer merge, local HTTP | no restore; `parallel_execution.py` | 1/2/4 worker relative throughput 1.00/1.70/1.87; 24/24 HTTP; rc `-15` | 2 vCPU, ~3.8 GiB cgroup, one heavy job | sequential / two workers; four workers oversubscribe |
| Hidden capability / dated passport | после reset/compaction recheck только нужных фактов | no restore; `environment_probe.py`, `hidden_capabilities.py` | 58 executables, 6 caches, exact UID/cgroup/TLS issuer | /tmp and caches не долговечны | Git-tracked receipts + task-specific restore |
| CI metadata | read-only оценка существующих runs/jobs/artifacts/check-runs | `gh api`; no new run; `ci_metadata.py` | run `49150321359` failure, 2 jobs, 2 artifacts | raw logs/artifact bytes `BLOCKED` | check-run annotations и metadata, не содержимое логов |

## 7. Browser readiness и provisioning

Chromium `153.0.8010.0` / Playwright `1.64.1` и WebKit `27.2` / r2388 / Playwright `1.65.2` прошли реальные кросс-движковые проверки. Навигация, clicks/keyboard/focus, `ariaSnapshot()`, `getBoundingClientRect()`, `elementFromPoint()`, `checkVisibility()`, computed styles, console/page errors, route interception/abort, cookies/storage/reload/storageState, iframe, popup, tabs/inter-tab events, DnD, responsive/mobile, screenshot + `pixelmatch`, tracing, HAR и video подтверждены owned synthetic origin через Playwright routing. Артефакты: [chromium.har](results/browser/chromium.har), [webkit.har](results/browser/webkit.har), PNG diff, trace ZIP, video WebM и storage-state JSON в `results/browser/`.

Восстановление video/HAR потребовало локального compatibility shim: `@ffmpeg-installer/linux-x64@4.1.0` из восстановленного npm-пакета скопирован в `~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux`. `npx playwright install ffmpeg` не использовался: его CDN вне allowlist. Это `VERIFIED_SESSION_SPECIFIC`, не system install и не гарантия следующей сессии.

Границы: software headless only. Chromium WebGL — SwiftShader; WebKit строка `Apple GPU` — software Mesa surfaceless, не физический GPU. `navigator.gpu` отсутствовал в обоих движках: наблюдение API `PARTIAL`, WebGPU compute `NOT_TESTED`. Нет GPU/device/headful/screen-reader/print parity. Официальный Playwright Firefox r1572/159.0 `BLOCKED`; vanilla Firefox 60.7 без Juggler не замена. Strict WebKit point 05 `PARTIAL`, point 08 external gate `PENDING`; внешний `bwrap` не является внутренним sandbox WebKit.

## 8. Native / Media / Documents / Network / Resource-parallel

- **Native:** реальные C/C++ executables, Zig `build-exe` и `zig cc`, Node WebAssembly и `wasmtime-py` с `add(2,3)=5`, Node-API `.node`, CMake/Ninja/Meson configure-build-run, cProfile/tracemalloc/psutil/`node --cpu-prof`. Python C extension упёрся в отсутствие `Python.h` → конкретный `BLOCKED`; Rust/Go/JVM/.NET и gdb/lldb/valgrind/perf/strace остаются `NOT_TESTED`, не `BLOCKED`.
- **Media/graphics:** FFmpeg H.264 encode, ffprobe stream assertion, frame extraction, 44.1→48 kHz PCM, Pillow/OpenCV/sharp/libvips, espeak-ng WASM WAV `RIFF` 76,882 B, Canvas 2D pixel, SVG `getBBox()`, WebGL, three.js r187 cube screenshot. `results/graphics/chromium-three.png` и `webkit-three.png` сохранены. Software only.
- **Documents/data:** pypdf text layer, pypdfium2 render, DOCX/XLSX/PPTX, 150-page PDF 0.027 s parse, DuckDB→Parquet→DuckDB, PyArrow, SQLite FTS5, lxml/defusedxml, zip/tar.gz/zstd, tesseract.js clean synthetic OCR, pandoc-wasm. Google Drive подключён, но выключен; коннектор не использовался — включите его перед работой с raw PDF.
- **Network/API:** DNS, TLS 1.3, HTTPS six approved hosts, PyPI wheel SHA/size, `gh api rate_limit` authenticated core limit 5000/remaining 4993, raw Python header без публикации токена, 16-request parallel GET throughput 3.37/8.42/12.44/20.19 rps при 1/2/4/8 workers. TLS peer certs GitHub issued by `E2B Proxy CA`; system trust store использовался, отключения проверки не было.
- **CI:** только `gh api` metadata runs/jobs/artifacts/workflows/check-runs; latest run `49150321359` failure, 2 jobs, 2 artifacts. Новых workflow/run/artifact download не создавалось; raw job logs/artifact bytes `BLOCKED`.
- **Parallel:** cgroup 2 vCPU, `memory.max=3997061120`; CPU-bound throughput 1.00/1.70/1.87; four isolated dirs, merged artifact `singleWriterForMergedArtifact=true`, local HTTP server 24/24 requests at 23.51 rps, terminated rc `-15`; долгоживущего preview-процесса не осталось.

## 9. Карта ограничений и разрешённых альтернатив

| Ограничение | Класс / статус | Что делать будущему агенту | Альтернатива |
|---|---|---|---|
| Official Playwright Firefox r1572/159.0 CDN | external infrastructure / `BLOCKED` | не пытаться повторять заблокированный CDN; не выдавать vanilla Firefox за Juggler | Chromium и восстановленный WebKit |
| `Python.h` absent | image + конкретный compile failure / `BLOCKED` | не утверждать Python C extension готовность | Node-API, WASM, pure Python; портативные CPython headers не проверены |
| WebGPU API absent | test-scenario / observation `PARTIAL`, capability `NOT_TESTED` | не называть это GPU BLOCKED и не заявлять compute | Canvas 2D, SVG, WebGL, three.js software render |
| GPU / headful / real device / full a11y | OS+test-scenario / `NOT_TESTED` | не повышать software Mesa/SwiftShader до GPU | headless owned fixtures + pixel/geometry/a11y API checks |
| Rust/Go/JVM/.NET/debuggers | session/test-scenario / `NOT_TESTED` | сначала проверить pinned portable wheel/tarball из allowlist | C/C++/Zig/WASM/Node-API, если задача позволяет |
| DjVu / LibreOffice / Poppler CLI / arbitrary scan OCR / PDF tables / connector raw PDF | test-scenario / `NOT_TESTED` | не обещать полный документооборот | pypdfium2, Office libs, DuckDB/PyArrow, clean synthetic OCR; включить Google Drive для connector |
| Raw CI logs / artifact bytes | external policy / `BLOCKED` | не обходить redirect и не создавать новый writer | `gh api` metadata, jobs, artifacts sizes, check-runs |
| Blocked CDN/OCI/apt/release hosts | external infrastructure / `BLOCKED` | не повторять и не отключать TLS | `api.github.com` immutable raw Contents API, PyPI/npm exact artifacts |
| `apt`/sudo system install | project isolation policy / `UNSAFE` | не выполнять | isolated prefix, `--ignore-scripts`, SHA/size verification |
| 2 vCPU / ~3.8 GiB / `/tmp` non-durable | OS + session / `VERIFIED_SESSION_SPECIFIC` | один тяжёлый job, 2 workers, workspace как граница.persistence | Git-tracked receipts и task-specific restore |
| WebKit point 05 / point 08 | strict re-audit / `PARTIAL` / external `PENDING` | не объявлять whole-environment readiness | отдельная внешняя сертификация владельцем/вторым агентом |
| Google Drive off | session connector state / not used | перед connector raw PDF включить приложение | локальные owned synthetic fixtures |

## 10. Минимальные изменения существующих инструкций

W13 не переписывает CORE, Operating Model, validator, workflows, исторические строки W11+/W12 и не создаёт параллельную матрицу. Изменены только:

1. README — одна независимая W13-ссылка после W12.
2. [ARENA_AGENT_MASTER_PROMPT.md](../../references/ARENA_AGENT_MASTER_PROMPT.md) — W13 в правиле датированных evidence packages, одна навигационная строка в §13 и одна в индексе модулей §14; §0.1 не тронут.
3. [CAPABILITY_MATRIX.md](../../references/CAPABILITY_MATRIX.md) — appendix §1f после W12 §1e; exact #608 hunks `37-42`/`94-100` не затронуты.
4. [ARENA_BROWSER_READINESS.md](../../references/ARENA_BROWSER_READINESS.md) — §14 после W12 §13 и вне exact hunk #761 `@@ -243,19 +243,11 @@`.
5. [ARENA_MEDIA_AV.md](../../references/ARENA_MEDIA_AV.md) — §8 после W12 §7.
6. [ARENA_TOOLING_PROFILING.md](../../references/ARENA_TOOLING_PROFILING.md) — §8 после W12 §7.
7. [ARENA_DOCUMENTS_PDF_OCR.md](../../references/ARENA_DOCUMENTS_PDF_OCR.md) — §10 после W12 §9; exact #608 hunks `2-8`/`50-55` не затронуты.
8. [ARENA_HOST_TOOLS_NETWORK.md](../../references/ARENA_HOST_TOOLS_NETWORK.md) — §9 после W12 §8; exact #608 hunk `7-13` не затронут.
9. [ARENA_DATA_SEARCH.md](../../references/ARENA_DATA_SEARCH.md) — §7 после §§1–6.
10. [ARENA_ENVIRONMENT_PASSPORT.md](../../references/ARENA_ENVIRONMENT_PASSPORT.md) — dated navigation note без переписывания исторического passport.
11. [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) — W13 extension section и ссылка на receipt; catalog `2026-12-13-w11-1` и единственный restore-command source неизменны.
12. [PROJECT_VALUE.md](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md) — пять строк маршрутизации W13 перед финальным boundary; backlog/PR/product claim не создаются.

Machine-readable hunk ownership: [pr-intersections.json](pr-intersections.json), generator [check_pr_intersections.py](check_pr_intersections.py). Bounded documentation checks: [check_links.py](check_links.py). Никаких новых нормативных workflow-статусов, no CORE rewrite, no deletion of historical evidence.

## 11. Воспроизводимые evidence receipts и patch

- Raw receipts: `results/*.json`; browser artifacts `results/browser/`; graphics `results/graphics/`.
- Structured deliverables: [capability-map.json](results/capability-map.json), [tool-catalog.json](results/tool-catalog.json), compiler [compile_deliverables.py](scripts/compile_deliverables.py).
- Integration manifest: [manifest.json](manifest.json); hunk ownership: [pr-intersections.json](pr-intersections.json).
- W13-only patch: `W13_CHANGES.patch` — `git diff --binary --full-index 8808ca9… -- . ':(exclude)verification/arena-w13-capability-discovery-2026-12-13/W13_CHANGES.patch'`. Patch не содержит собственных финальных байтов и не включает 81 исторический коммит ветки; после применения patch к чистому BASE этот один файл копируется отдельно.
- Validation commands:

```bash
python3 verification/arena-w13-capability-discovery-2026-12-13/scripts/open_pr_file_map.py
python3 verification/arena-w13-capability-discovery-2026-12-13/check_pr_intersections.py
python3 verification/arena-w13-capability-discovery-2026-12-13/check_links.py
python3 -m json.tool verification/arena-w13-capability-discovery-2026-12-13/manifest.json >/dev/null
python3 -m json.tool verification/arena-w13-capability-discovery-2026-12-13/results/capability-map.json >/dev/null
python3 -m json.tool verification/arena-w13-capability-discovery-2026-12-13/results/tool-catalog.json >/dev/null
git diff --check 8808ca9aaf2cb49670c22f130fb8c5702351a917..HEAD -- . ':(exclude)verification/arena-w13-capability-discovery-2026-12-13/W13_CHANGES.patch'
git apply --check verification/arena-w13-capability-discovery-2026-12-13/W13_CHANGES.patch   # from clean worktree at W13 base
sha256sum scripts/arena-runtime-manager/runtime-catalog.json
gh api repos/FedorMilovanov/AuditRepo/pulls?state=open\&per_page=100
git ls-remote origin main arena/c13e3c10-auditrepo
```

`python3 scripts/validate_audit_repo.py` на этой ветке по-прежнему имеет ожидаемый pre-existing FAIL `unexpected root directory: tools/`; validator принадлежит PR #747 и W13 его не изменяет.

## 12. Итоговая граница

Общая готовность среды остаётся `PARTIAL`. W13 добавляет реальные, воспроизводимые и узко классифицированные инженерные маршруты, но не превращает dated session facts в platform guarantee, не снимает WebKit point 05 `PARTIAL` / point 08 `PENDING`, не открывает заблокированные egress/CDN/OCI/apt-хосты и не подменяет проектную приёмку. Старый конфликтный регион PR #544 в README сохраняется как задача интегратора: W13 не создаёт новый W13-specific hunk-конфликт, но и не разрешает чужой PR. Применимость project acceptance — `NOT_REQUIRED` для этого исследования. Google Drive подключён, но выключен; перед его использованием включите приложение.

## W16 path note — 2026-12-14

Active links in this historical report were updated from `tools/arena-runtime-manager/...` to the current canonical `scripts/arena-runtime-manager/...`. The W12/W13 patches, manifests and JSON receipts are immutable and retain the pre-W16 path at their exact historical commits; see [`RUNTIME_MANAGER.md`](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) §W16.

## W20 dated safety correction — 2026-12-15

The replay commands in the historical sections above are **retired from active use**. `dependency_recovery.py`, `documents_data.py`, `media_graphics.py`, `native_engineering.py`, `parallel_execution.py` and `run_media_graphics.sh` deleted fixed shared `/tmp/arena-w13-*` paths; W20 added fail-closed guards before those side effects and dated retirement notes to the active restore document. Do not execute the historical commands as a current replay. No W13 receipt, patch, manifest or JSON result was rewritten; the evidence above remains correct at its immutable commit. See [`W20 REPORT.md`](../arena-w20-real-agent-validation-2026-12-15/REPORT.md) and [`code-controls.json`](../arena-w20-real-agent-validation-2026-12-15/results/code-controls.json). Full live replay is `NOT_TESTED`, not re-certified.

## W20C dated correction — safe dependency-recovery extension (2026-12-15)

After the serialized W20C review, `scripts/dependency_recovery.py` is re-enabled with a narrow output contract: it opens the existing manager prefix without following symlinks, creates only a fresh exclusive `w13-extension`, writes new receipts under that extension, refuses an existing extension/symlink base, and raises if the uv executable is absent. It no longer deletes fixed `/tmp/arena-w13-wheelhouse`, `/tmp/arena-w13-npm-tarballs`, `/tmp/arena-w13-offline-npm`, `/tmp/arena-w13-uv-offline-target` or `PREFIX/site-packages-w13`. The four W13 smoke scripts and `run_media_graphics.sh` remain retired fail-closed because they still write into tracked `results/`. Historical W13 receipts, patch and manifest are unchanged. Full online W13 restore remains `NOT_TESTED`; only the output-contract controls were rerun. See [`W20C REPORT.md`](../arena-w20c-serialized-integration-2026-12-15/REPORT.md).

### W20C import-safety amendment

The W20 retirement guards in the four Python smoke scripts were originally under `if __name__ == "__main__"`; independent control `7743329859` showed that importing the module could still reach destructive top-level `shutil.rmtree(WORK)`. W20C made the guards unconditional before any fixed `WORK` definition or destructive call. CLI and import both fail closed with exit 2; no shared `/tmp` path is created or removed. Historical receipts remain unchanged.
