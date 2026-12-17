# Arena W13 — продолжение исследования среды (2026-12-13)

**Назначение.** Это отдельный аддитивный пакет продолжения после финального W13. Он не повторяет W11+/W12/W13, не является конкурсом и не является формальной проектной приёмкой. Цель — закрыть часть ранее `BLOCKED` / `NOT_TESTED` маршрутов реальными, датированными и воспроизводимыми проверками: заголовки CPython, WebGPU compute в Node, DjVu/WASM, PDF-таблицы, Pandoc, переносимые JVM/Go/Rust и происхождение пакетов. Итоговая готовность среды по-прежнему `PARTIAL`; все положительные наблюдения — `VERIFIED_SESSION_SPECIFIC`, а не гарантия платформы.

**Ветка и база.** `arena/c13e3c10-auditrepo`, status `active`, base `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9`. Базой продолжения является финальный W13 commit `0efb1d3d126837c02f0d351f8d0d4d986bc3edfd`. Исторические [`../REPORT.md`](../REPORT.md), [`../manifest.json`](../manifest.json) и [`../W13_CHANGES.patch`](../W13_CHANGES.patch) оставлены неизменными: их финальные хэши уже зафиксированы в предыдущем ответе. У продолжения собственные [`manifest.json`](manifest.json), самосодержащий [`CONTINUATION_CHANGES.patch`](CONTINUATION_CHANGES.patch), чекеры и receipt'ы. Корневой [`../../../README.md`](../../../README.md) не редактировался, чтобы не задевать чужие README-hunk'и PR #544/#747.

## 1. Словарь и сохранённые границы

Используется тот же словарь: `VERIFIED | VERIFIED_SESSION_SPECIFIC | PARTIAL | BLOCKED | NOT_TESTED | UNSAFE`. `NOT_REQUIRED` — маркер применимости, `PENDING` — внешний gate владельца/второго агента, `NOT_REPRODUCIBLE` — проваленная или противоречивая попытка, а не автоматический `BLOCKED`. Неизменными остаются: общая готовность `PARTIAL`, WebKit point 05 `PARTIAL`, WebKit point 08 `PENDING`, project acceptance `NOT_REQUIRED`. Словарь зафиксирован в [W12 §0.1](../../../references/ARENA_AGENT_MASTER_PROMPT.md) и не переписывался.

## 2. Что реально проверено

Структурированная карта на 24 строки: [`results/capability-map.json`](results/capability-map.json). Распределение: **13 `VERIFIED_SESSION_SPECIFIC`, 3 `PARTIAL`, 5 `BLOCKED`, 3 `NOT_TESTED`, 0 `VERIFIED`, 0 `UNSAFE`**. Сырые выходы: [`results/runtime-receipts.json`](results/runtime-receipts.json). Хэши и происхождение: [`results/provenance.json`](results/provenance.json).

| Домен | Возможность | Статус | Ключевой результат |
|---|---|---|---|
| Native | C-расширение CPython из исходников | `VERIFIED_SESSION_SPECIFIC` | `v3.11.2` tarball 26 682 459 B, `./configure` создал `pyconfig.h`; `gcc` собрал `.so`; `w13_cext.add(2,3)=5`. |
| Native | `cffi` ABI-вызов | `VERIFIED_SESSION_SPECIFIC` | `cffi 2.1.1`, `ffi.dlopen(None).abs(-42)=42`. |
| Native | `zig cc` | `VERIFIED_SESSION_SPECIFIC` | `ziglang 0.17.1` собрал и запустил C-программу. |
| Graphics | Node Dawn WebGPU compute | `VERIFIED_SESSION_SPECIFIC` | `webgpu 0.6.2`, `backend=vulkan`, SwiftShader, WGSL `2+3=5`, buffer readback. |
| Graphics | WebGPU texture readback | `VERIFIED_SESSION_SPECIFIC` | storage texture → buffer → `[64,128,191,255]`. |
| Graphics | Dawn без Vulkan env | `BLOCKED` | `requestAdapter=null`, `libvulkan.so.1` не найден. |
| Graphics | `null` backend | `PARTIAL` / `NOT_REPRODUCIBLE` | адаптер есть, compute вернул `585498525` вместо `5`; как compute-маршрут не воспроизведён. |
| Documents | DjVu render | `VERIFIED_SESSION_SPECIFIC` | `djvu-rs 0.46.0`, SIMD128, `boy.djvu` → 192×256 RGBA, 196 608 B, 22 926 небелых пикселей. |
| Documents | DjVu text layer | `VERIFIED_SESSION_SPECIFIC` | `DjVu3Spec_bundled.djvu`: 71 страница, 3 015 символов текста, 21 920 B zone-JSON; у `boy/czech/history` текстового слоя нет. |
| Documents | DjVu OCR | `NOT_TESTED` | JS/WASM-пакет не содержит OCR; OCR по сканам не заявляется. |
| Documents | PDF-таблицы | `VERIFIED_SESSION_SPECIFIC` | `pdfplumber 0.11.11` извлёк точную таблицу 3×3 из векторного PDF. |
| Documents | PDFium render | `VERIFIED_SESSION_SPECIFIC` | `pypdfium2 5.15.2`, 612×792 PNG, 12 379 B. |
| Documents | Pandoc HTML→MD / MD→DOCX | `VERIFIED_SESSION_SPECIFIC` | `pypandoc-binary 1.17`, pandoc `3.9`, DOCX 10 463 B. |
| Documents | Pandoc→PDF | `BLOCKED` | exit 47: `pdflatex` отсутствует; apt/system install запрещены. |
| Documents | Сканированный OCR | `NOT_TESTED` | `tesseract`, LibreOffice, Poppler CLI отсутствуют. |
| Toolchain | JVM runtime | `VERIFIED_SESSION_SPECIFIC` | `jdk4py 25.0.5.1`, `java -version`, минимальный Java 8 class вывел `w13-java-ok`. |
| Toolchain | `javac`/`jshell` | `BLOCKED` | в wheel нет `jdk.compiler`, `javac`, `jshell`; source-file mode падает. |
| Toolchain | Go | `VERIFIED_SESSION_SPECIFIC` | `go-bin 1.27.5`: `go1.27.5 linux/amd64`, hello и `GOOS=js GOARCH=wasm` сборка. |
| Toolchain | Rust | `VERIFIED_SESSION_SPECIFIC` | `rustc-bin 1.100.1` + driver + LLVM wheels; `rustc -C linker=gcc -C link-self-contained=no` собрал hello. |
| Toolchain | `rustup` manager | `PARTIAL` | `rustup 1.29.3` установлен, но toolchain absent; `static.rust-lang.org` вне разрешённых хостов. |
| Toolchain | .NET bindings | `PARTIAL` | `pythonnet 3.2.1` + `clr-loader 0.3.1` ставятся, `load('coreclr')` падает без host. |
| Toolchain | .NET host | `BLOCKED` | `dotnet` отсутствует; probing PyPI не нашёл одобренного runtime-wheel. |
| Runtime | `wasmer` cp311 ABI | `NOT_TESTED` | наблюдались только cp310/старше wheels; совместимость не предполагается, W13 использует `wasmtime`. |

## 3. Воспроизводимые маршруты

Полный сценарий: [`scripts/run_all.sh`](scripts/run_all.sh). Он использует только разрешённые хосты `github.com`, `codeload.github.com`, `api.github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`, изолированный префикс `/tmp/arena-w13-cont`, `npm pack --ignore-scripts`, `pip download --only-binary=:all:` и `pip install --target`. Системная установка, apt/sudo, обход TLS, небезопасные browser-флаги, новые Actions run, секреты и новый PR не применялись.

```bash
export WORK=/tmp/arena-w13-cont
bash verification/arena-w13-capability-discovery-2026-12-13/continuation/scripts/run_all.sh
```

Ключевые детали:

- Заголовки CPython: [`scripts/w13_cext.c`](scripts/w13_cext.c), tarball `v3.11.2` SHA-256 `5ce2b6e8363d3a170e6fc2c5b7ef26f2c2565d4c4183ff092d3d36b7727499e8`, tag SHA `814da78353ba31d18a450d1a1aa4321cc17b985c`; `configure` без `make/install`.
- WebGPU: [`scripts/webgpu_compute.mjs`](scripts/webgpu_compute.mjs), [`scripts/webgpu_texture.mjs`](scripts/webgpu_texture.mjs), [`scripts/webgpu_adapter_info.mjs`](scripts/webgpu_adapter_info.mjs). Работает с `LD_LIBRARY_PATH=/tmp/arena-w13-smoke/browser/tmp` и `VK_ICD_FILENAMES`/`VK_DRIVER_FILES`, указывающими на W13 Chromium SwiftShader ICD. Адаптер: `google / swiftshader / SwiftShader driver 5.0.0`. Это программный Vulkan, не железный GPU и не браузерный `navigator.gpu`.
- DjVu: [`scripts/djvu_smoke.mjs`](scripts/djvu_smoke.mjs), [`scripts/djvu_text_smoke.mjs`](scripts/djvu_text_smoke.mjs); fixture'ы взяты через `gh api ... -H 'Accept: application/vnd.github.raw'` из `matyushkin/djvu-rs@main`.
- Документы: [`scripts/documents_smoke.py`](scripts/documents_smoke.py); зафиксированные версии в [`scripts/requirements-w13-cont.txt`](scripts/requirements-w13-cont.txt).
- JVM: [`scripts/make_java_class.py`](scripts/make_java_class.py) генерирует минимальный class-файл Java 8, потому что `javac` в `jdk4py` отсутствует.
- Go/Rust: [`scripts/go_main.go`](scripts/go_main.go), [`scripts/rust_hello.rs`](scripts/rust_hello.rs); для Rust нужен внешний системный `gcc` как linker, поскольку self-contained linker в wheels отсутствует.
- Отрицательный .NET контроль: [`scripts/dotnet_smoke.py`](scripts/dotnet_smoke.py), [`scripts/cffi_smoke.py`](scripts/cffi_smoke.py).

## 4. Происхождение и честные ограничения

[`results/provenance.json`](results/provenance.json) содержит 17 wheel'ов, 2 npm-тарболла, 4 DjVu-fixture'а, хэши `dawn.node`, WASM-модулей, сгенерированных бинарников и npm integrity-строки. Ни один tarball, wheel, fixture, установленный префикс или сгенерированный бинарник не закоммичен: это не долговечные артефакты `/tmp`. Метаданные реестров сохранены в [`results/package-metadata.json`](results/package-metadata.json), [`results/npm-package-metadata.json`](results/npm-package-metadata.json) и [`results/toolchain-metadata.json`](results/toolchain-metadata.json). Ложные совпадения имён (`go`, `golang`, `rust`, `dotnet`) не повышались до статуса инструмента.

Сгенерированный reportlab-PDF содержит метку времени, поэтому его байтовый SHA-256 меняется между запусками; инвариантом является структура извлечённой таблицы, а не хэш PDF. `NOT_REPRODUCIBLE` зафиксирован только для `null` WebGPU backend. Произвольный OCR, DjVu encoding/editing, Java-компиляция, .NET host, LibreOffice/Poppler CLI и аппаратный GPU остаются вне доказанных возможностей.

## 5. Владение, чекеры и patch

- Открытые PR перепроверены: [`results/open-pr-file-map.json`](results/open-pr-file-map.json), [`results/pr-intersections.json`](results/pr-intersections.json), генератор [`check_pr_intersections.py`](check_pr_intersections.py). На момент проверки 20 открытых PR, пересечений с новыми файлами продолжения **0**; поэтому hunk-сравнение не требуется. Историческая hunk-проверка W13 остаётся в [`../pr-intersections.json`](../pr-intersections.json).
- Новые чекеры: [`verify_receipts.py`](verify_receipts.py), [`build_manifest.py`](build_manifest.py). Исторический [`../check_links.py`](../check_links.py) используется без изменений и проверяет все Markdown-ссылки накопительного дерева.
- [`CONTINUATION_CHANGES.patch`](CONTINUATION_CHANGES.patch) создан относительно `0efb1d3d…` командой `git diff --binary --full-index` и исключает сам себя. Он не содержит 82 исторических commit'ов W13 и не переписывает исторический [`../W13_CHANGES.patch`](../W13_CHANGES.patch).
- CORE, Operating Model, validator, workflows, исторические W13 receipt'ы и [`../../../README.md`](../../../README.md) не изменялись. Новый PR не открывался.

Команды проверки:

```bash
python3 verification/arena-w13-capability-discovery-2026-12-13/continuation/check_pr_intersections.py
python3 verification/arena-w13-capability-discovery-2026-12-13/continuation/build_manifest.py
python3 verification/arena-w13-capability-discovery-2026-12-13/continuation/verify_receipts.py
python3 verification/arena-w13-capability-discovery-2026-12-13/check_links.py
git diff --check 0efb1d3d126837c02f0d351f8d0d4d986bc3edfd -- verification/arena-w13-capability-discovery-2026-12-13/continuation ':(exclude)verification/arena-w13-capability-discovery-2026-12-13/continuation/CONTINUATION_CHANGES.patch'
git apply --check verification/arena-w13-capability-discovery-2026-12-13/continuation/CONTINUATION_CHANGES.patch   # from clean worktree at W13 final HEAD
```

## 6. Итог

Продолжение превращает несколько ранее недоступных маршрутов в датированные, воспроизводимые `VERIFIED_SESSION_SPECIFIC` факты и явно отделяет их от `PARTIAL` / `BLOCKED` / `NOT_TESTED` границ. Общая готовность не повышается до `VERIFIED`: WebKit point 05 `PARTIAL`, point 08 `PENDING`, project acceptance `NOT_REQUIRED`, а программный SwiftShader не является аппаратным GPU. Google Drive подключён, но выключен в этом разговоре и не использовался; перед использованием включите приложение, новое подключение не требуется.
