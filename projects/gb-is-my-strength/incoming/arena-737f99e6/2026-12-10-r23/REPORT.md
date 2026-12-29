# R23 · MAIN-интеграция R22 (PR #782 MERGED) + CI-admission фикс + Reader-трекинг

**Дата:** 2026-12-23 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггеры:** инструкция R23 (актуализировать MAIN, довести R22 до MERGE, продолжить Reader-трекинг).

## 1. MAIN актуализирован
- 17-й сброс платформы восстановлен (`cfb7ff6`→`ae1952e`); clone оказался **shallow** (main = 1 коммит на границе) → `git fetch --unshallow` (3344 коммита).
- История main после `d925768`: matrix-коммиты `6233fe71`/`5ee7c46a` + merge-цепочка #769/#779/#780/#781/#775 — арифметика матрицы ушла 34→**52** (16 admission-заметок arena-3530d132), затем PR #757 (ШТУРМАН) поднял до **54/29**. **Ни одна чужая запись не перезаписана.**

## 2. R22-интеграция → MERGE в MAIN
- Ветка синхронизирована с main дважды (конфликт только в матрице каждый раз): протокол = **версия main целиком + повторное наложение моих 4 кусков** (замка вставка не удалась: после checkout-origin/main первая попытка склеила чужую строку `GBS-LIBRARY-DAILY-QUOTE` с моей — **шов восстановлен байт-в-байт**, диф vs origin/main подтвердил ровно 4 моих куска, 0 чужих строк задето).
- **PR #782 создан**; CI упал на шаге «Validate repository rules» — воспроизведено локально: **первый PR агента активирует строгий changed-intake gate** (`AUDITREPO_CHANGED_PATHS_FILE` из `HEAD^1→HEAD` синтетического merge-commit = все мои intake-папки = changed): 9 REPORTs (`r3,r5,r6,r14,r15,r16,r17,r20,r21`) не имели ни одного распознаваемого evidence-маркера → hard FAIL (локальный запуск без env = legacy-warning, мнимый PASS).
- Фикс (честный, без переписывания контента): `### Evidence` + `- **Observed on anchor:** <реальный SHA волны>` в 9 REPORTs + `- Evidence anchor:` в README волны-1. Все якоря взяты из самих пакетов evidence/*.json.
- CI-sim (`git diff origin/main HEAD` → validate/admission/coverage) = **PASS** → коммит `6e164049` → CI зелёный → первый merge attempt: **конфликт (main снова пошёл: 54/29)** → повторный протокол → `ab480e26` → CI зелёный → **`gh pr merge 782 --merge` SUCCESS**.
- **Readback:** PR #782 `state=MERGED`, merge `37fabe66`, main CI 2/2 green; строка `GBS-READER-OWNER-VISUAL-BATCH` на main ×2, арифметика **55/30**, все 23 intake-папки на main, r22 REPORT читается.

## 3. Reader-трекинг (read-only, Product не тронут)
- **Checkpoint `5695c98b` ИНТЕГРИРОВАН в #2583**: head `78a85d0d` → **`8c68656e4ef`** (= checkpoint + 3: `1fc27564` speed tap target, `b9f10dd8` speed+Analytics, `8c68656e` rail stability test; файлы только reader-скрипты/бар/share-contract).
- **Hosted CI на `8c68656e`: 23 total / fail=1** = `Chromium + WebKit full-site menu contract` (тот же чек зелёный на `78a85d0d` и `7fd57bba` → свежий регресс/flake на интегрированном head; +3 не трогают menu → причина в checkpoint-27/интеракции/flake; **логи job недоступны — blob EOF** → локальная репродукция = открытый witness).
- #2536 → `adf0efa1be6`: fail=2 (`metadata-ssot-closure`, `production-like-contract`) + 8 pending. #2525 `7fd57bba` / #2561 `6685a32e` без изменений (6685: fail=2 ранее).
- **Визуальная приёмка owner'ом на интегрированной сборке НЕ зафиксирована** → строка остаётся OPEN; обновление доставки внесено в строку (Update 2026-12-23T15:36Z). **Код-наличие + частично-зелёный CI = недостаточно для закрытия** (по инструкции).

## 4. Направления (автономно)
1. Локальная репродукция menu-contract на `8c68656e` (build + Chromium; npm node-linux-x64 ≥22.23.4) — единственный путь к логам.
2. Держать watch: owner-приёмка #2583, догона CI #2536, закрытие #2561.
3. Закрытие строки = все пять фиксов re-verified на resulting head + меню-чек зелёный + owner-вердикт на PR-сборке.
