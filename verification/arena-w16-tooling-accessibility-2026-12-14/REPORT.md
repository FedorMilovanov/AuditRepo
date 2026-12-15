# Arena W16 — практическая доступность инструментария для новых и действующих агентов (2026-12-14)

## 0. Имя, принадлежность и границы задачи

Имя агента: **Линза-13** — постоянное имя, принято в W14 и повторно не выбиралось. Работа привязана к ветке `arena/c13e3c10-auditrepo` со статусом `active`, от базы `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9` ветки `main`. Волна продолжает принятый W15 head `95b5c1275c838ea066e8277760f9db75f11e1bd3`; исторические пакеты W11+–W15 не переписывались. Изменения CORE, Operating Model, валидатора и workflows не выполнялись; прямого push в MAIN и слияния не производилось.

## 1. Цель и критерии

Приоритет пользователя — не новое накопление фактов ради фактов, а **практическая доступность всего накопленного инструментария**: новый агент без знания истории должен самостоятельно обнаружить, восстановить и применить нужный инструмент; действующие агенты не должны повторять уже устранённые блокеры. Дополнительно требовалось перепроверить актуальный MAIN, пересекающиеся PR и ownership, довести результат через разрешённую каноническую доставку, а также исследовать практически ценные ограничения, альтернативные инструменты, восстановление после сброса и ещё не раскрытые поверхности без повторения доказанных проб.

Критерии: аддитивные правки только в существующих канонических инструкциях; никаких параллельных инструкций, новых реестров или искусственных протоколов; честный словарь статусов; проверяемые receipts; безопасная интеграция без захвата чужого ref.

## 2. Аудит доступности с позиции агента без истории

На начале W16 локальная ветка оказалась на `d2f77cb`, а всё содержимое W15 выглядело как неотслеживаемые/изменённые файлы. Сравнение деревьев через GitHub API дало **4956/4956 совпавших blob, 0 missing/mismatch/localExtra**; `git reset --mixed FETCH_HEAD` и восстановление upstream вернули ветку к `95b5c127`, `git status --short` стал пустым. Это уже готовый рецепт восстановления после сброса: сверить удалённый ref и дерево, не считать старый checkout потерей удалённой работы, не делать global clean/force-push.

Аудит показал конкретные разрывы discoverability:

- `origin/main` по-прежнему `d2f77cb`: в MAIN нет `verification/arena-*`, `PROJECT_VALUE.md`, `RUNTIME_MANAGER.md`; все интегрированные инструкции W11+–W15 существуют только в исследовательской ветке.
- Открытого PR из `arena/c13e3c10-auditrepo` в `main` не было, поэтому результат формально оставался исключительно в исследовательской ветке.
- [README.md](../../README.md) на ветке содержал ссылки только на W11+/W12/W13; W14 и W15 были доступны лишь через навигацию [Environment Guide](../../references/ARENA_AGENT_MASTER_PROMPT.md) §13.
- Корневой каталог `tools/` не входил в `ALLOWED_ROOT_DIRS` валидатора: `python3 scripts/validate_audit_repo.py` давал ожидаемый W14/W15 **FAIL** `unexpected root directory: tools/`. Это повторяющийся блокер для любой канонической доставки.
- `scripts/check_artifact_admission.py` от MAIN-базы давал **FAIL**: три исторических trace-ZIP не имели `.artifact.json` sidecar, а `webkit-acceptance.png` был байтово продублирован в корне пакета и в `results/`.
- Исторические patches/manifests/JSON-receipts содержали путь `tools/arena-runtime-manager/...`; при простом удалении корневого каталога активные ссылки и генераторы стали бы нерабочими.

Вывод: полнота полезных результатов в профильных модулях была высокой, но **сквозной маршрут «README → индекс → модуль → восстановление → применение» не был замкнут**, а допуск к MAIN блокировался структурой, не содержанием.

## 3. Структурное исправление в существующей архитектуре

W16 не создавал второй Runtime Manager, реестр или protocol. Код и каталог перенесены в уже разрешённый корень: `scripts/arena-runtime-manager/`; пустой корневой `tools/` удалён. Глубина пути относительно корня не изменилась, поэтому внутренние `ROOT`/`RESULTS` в `arena_runtime_manager.py` остались корректными. Активные Markdown-ссылки, `capability-status.json`, генераторы `CAPABILITY_REPORT.md` / `SOURCE_AVAILABILITY.md`, `build_catalog.py`, `source_probe.py` и два исторических reproduction-скрипта W13 обновлены на текущий путь. Исторические patches, manifests и JSON-receipts оставлены неизменными: на своих immutable commit'ах путь `tools/...` был правильным. В [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) добавлена датированная заметка и `--remote-path` у `durable-check` для доказательства каталога на до-W16 ref.

Для artifact admission добавлены три sidecar с точными SHA-256/размером/происхождением:
[`chromium-trace.zip.artifact.json`](../arena-w13-capability-discovery-2026-12-13/results/browser/chromium-trace.zip.artifact.json),
[`webkit-trace.zip.artifact.json`](../arena-w13-capability-discovery-2026-12-13/results/browser/webkit-trace.zip.artifact.json),
[`webkit-interaction-trace.zip.artifact.json`](../arena-webkit-original-2026-12-13/results/webkit-interaction-trace.zip.artifact.json).
Байтово идентичная корневая копия `webkit-acceptance.png` удалена;доказательство осталось в `results/`, а ссылка в README пакета исправлена. Ни один ZIP, trace или исторический receipt не перезаписан.

Результат: `validate_audit_repo.py`, `check_artifact_admission.py` от MAIN-базы, `check_auditrepo_structure.py`, `check_workflow_syntax.py` и все семь `*_regression_test.py` дают **PASS**. Детальный receipt: [`main-integration.json`](results/main-integration.json). Валидатор, принадлежащий открытому PR #747, не редактировался.

## 4. Холодный старт без истории: независимая проверка

[`check_cold_start.py`](scripts/check_cold_start.py) создаёт immutable tree из проиндексированного состояния, распаковывает его в свежий `/tmp`, не используя прежние префиксы и историю чата, и проверяет маршрут:

1. [README.md](../../README.md) — ссылки W11+–W16 и одна фраза холодного старта;
2. [Environment Guide](../../references/ARENA_AGENT_MASTER_PROMPT.md) §5.2 — узкая маршрутизация задачи;
3. [CAPABILITY_MATRIX.md](../../references/CAPABILITY_MATRIX.md) — единый индекс возможностей;
4. [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) — единственный канонический источник команды восстановления;
5. только профиль `ocr`, свежий изолированный префикс, проверка SHA-256 каталога `9d2bcf41…`, загрузка `tesseract.js` через `NODE_PATH`.

Все проверки пройдены, receipt [`cold-start-restore.json`](results/cold-start-restore.json) имеет статус `VERIFIED_SESSION_SPECIFIC`. Это **не** повтор W14 24/24 или W15 25/25 и не полный матричный smoke: проверялась именно обнаруживаемость и применимость одного узкого маршрута новым агентом. README получил аддитивные ссылки на W14/W15/W16; §7/§13/§15 Guide, §1i Matrix, §7 Git Workflow, §12 Host Tools, §11 Tooling, W16-раздел PROJECT_VALUE и датированная заметка Passport дополнены без переписывания старых разделов.

## 5. Новые практические поверхности и ограничения

### Восстановление после сброса через локальный Git object store

[`check_git_recovery.py`](scripts/check_git_recovery.py) в отдельном временном репозитории проиндексировал, но не закоммитил `staged-lost.txt`, выполнил `git reset --hard`, затем `git fsck --unreachable --no-reflogs` и `git cat-file -p <blob-sha>` вернули точные байты. Файл, который никогда не попадал в индекс, в object store отсутствовал и после явного удаления не восстанавливался. Receipt: [`git-recovery.json`](results/git-recovery.json). Граница: это последняя диагностика в собственном/owned репозитории, а не замена commit/push и не разрешение на global reset/clean/force-push в чужом дереве; GC или свежий клон убирают этот маршрут.

### Connector: pagination вместо truncated результата

Google Drive был включён только для read-only проб. `list_drives(page_size=100)` вернул **0 shared drives** и пустой `next_page_token`; `get_file` на нативном TEAM HUB Doc показал `mimeType=application/vnd.google-apps.document`, отсутствие `driveId`, одну owner-permission и разрешения comment/download/edit. Тем самым известный W86 `404 Shared drive not found` при `corpora:"drive"` без реального ID — ожидаемая граница, а не скрытый drive.

`list_comments(page_size=100)` сообщил `total_count=4`, но результат был явно **transport-truncated** с пропущенной серединой; повторять тот же вызов и выводить содержимое по догадке нельзя. `page_size=1` с узкими `fields` вернул полную первую страницу и `next_page_token="MQ=="`; повтор с этим токеном вернул полную вторую страницу и `"Mg=="`. Практический приём — узкие поля + маленькие страницы + точный токен, а не retry большого ответа. Текст комментариев, email и photo-link владельца в репозиторий не попали. Receipt: [`connector-surfaces.json`](results/connector-surfaces.json), офлайн-проверка [`connector-surfaces-check.json`](results/connector-surfaces-check.json).

### Другие снятые блокеры

- `durable-check` теперь по умолчанию проверяет `scripts/arena-runtime-manager/runtime-catalog.json`; для до-W16 ref можно явно передать старый путь через `--remote-path`.
- Три ZIP-sidecar и удаление одного дубля снимают отказ artifact admission без ослабления правил.
- Активные генераторы отчётов и source-таблицы больше не указывают на несуществующий корневой каталог.
- Ранее доказанные W13/W14/W15 пробы не повторялись; новые наблюдения не повышают общую готовность до `VERIFIED`.

## 6. Актуальный MAIN, PR и ownership

Повторно проверены **20 открытых PR**. Актуальная карта владения общими файлами: README — #747 и #544; Browser/Core — #761 и #758; Documents/Host/Matrix/Git Workflow — #608; Master/Tooling/Passport/ProjectValue/RuntimeManager открытого PR-владельца не имели. W16 изменил README только аддитивно после строки 115, добавил датированные разделы в конец профильных документов и не трогал более ранние hunk'и #608/#747/#544/#758/#761. Валидатор и workflows не изменились; CORE и Operating Model не изменились.

[`check_pr_intersections.py`](check_pr_intersections.py) пересчитал hunk-пересечения от W15 base `95b5c127`: **20 PR, 0 числовых пересечений диапазонов, 0 W16-специфичных конфликтных регионов**. Базовый `--3way` конфликт PR #608 отделён как уже существовавший и не относится к W16. Receipt: [`pr-intersections.json`](results/pr-intersections.json). Текущий `origin/main` равен базе ветки; ветка содержит 85 исторических commit'ов волн и находится на 0 commit'ов позади MAIN.

## 7. Разрешённая каноническая доставка

Результат не оставлен только в исследовательской ветке: после финального commit/push/remote-readback открывается **один обычный integration PR из `arena/c13e3c10-auditrepo` в `main`** с точным HEAD, ссылкой на этот отчёт и manifest. Это штатная доставка через существующий PR-механизм, а не прямой push в MAIN, не второй PR «ради ревью», не write-capable Markdown workflow и не самоназначение интегратором. Номер PR и адресные комментарии владельцам пересекающихся PR фиксируются в финальном ответе и в самих PR; слияние остаётся решением уполномоченного интегратора/владельца после exact-head CI и независимой проверки.

PR содержит накопленную дельту W11+–W16 (85+ commit'ов, 300+ файлов), потому что именно она и есть доставляемый инструментарий; узкие самоисключённые patch каждой волны сохранены в своих пакетах. [`W16_CHANGES.patch`](W16_CHANGES.patch) содержит только аддитивную дельту W16 от `95b5c127`, исключает сам себя, manifest и Self-referential check-output, и проверен [`verify_patch.py`](verify_patch.py) на чистом base: **0 байтовых расхождений**.

## 8. Статусы и честные границы

Словарь: `VERIFIED | VERIFIED_SESSION_SPECIFIC | PARTIAL | BLOCKED | NOT_TESTED | UNSAFE`; маркеры `NOT_REQUIRED`, `PENDING`, `NOT_REPRODUCIBLE`. Карта W16 — 6 строк: **4 `VERIFIED_SESSION_SPECIFIC`, 2 `PARTIAL`, 0 `VERIFIED`, 0 `BLOCKED`, 0 `NOT_TESTED`, 0 `UNSAFE`**; [`capability-map.json`](results/capability-map.json). Общая готовность — `PARTIAL`, применимость к project acceptance — `NOT_REQUIRED`, внешний gate WebKit point 08 — `PENDING`; point 05 `PARTIAL`, официальный Playwright Firefox `BLOCKED`, аппаратный GPU/браузерный WebGPU и шумные многоязычные сканы `NOT_TESTED`. Локальный PASS валидатора означает допуск структуры, а не платформенную гарантию и не слияние в MAIN.

## 9. Воспроизведение и проверки

```bash
python3 verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_git_recovery.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/scripts/verify_connector_surfaces.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_main_integration.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/check_pr_intersections.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/check_links.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/verify_patch.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/run_check_summary.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/build_manifest.py
python3 verification/arena-w16-tooling-accessibility-2026-12-14/verify_receipts.py
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w16-tooling-accessibility-2026-12-14/W16_CHANGES.patch  # от чистого W15 base
```

Сводка: [`check-summary.json`](results/check-summary.json), [`patch-verify.json`](results/patch-verify.json), [`link-check.json`](results/link-check.json), [`main-integration.json`](results/main-integration.json), итоговый [`manifest.json`](manifest.json). Использовались только разрешённые хосты; apt/sudo, system install, обход TLS, unsafe browser flags, новые Actions run, секреты и запись в чужие ref не применялись.

## 10. Навигация

- Канонический маршрут: [README.md](../../README.md) → [Environment Guide §5.2](../../references/ARENA_AGENT_MASTER_PROMPT.md) → [CAPABILITY_MATRIX.md](../../references/CAPABILITY_MATRIX.md) → профильный модуль → [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md).
- Практическая маршрутизация W16: [PROJECT_VALUE.md](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md).
- Исторические волны: [W12](../arena-w12-integration/REPORT.md), [W13](../arena-w13-capability-discovery-2026-12-13/REPORT.md), [W14](../arena-w14-capability-exhaustion-2026-12-13/REPORT.md), [W15](../arena-w15-capability-continuation-2026-12-14/REPORT.md).
- Новые границы: [ARENA_GIT_WORKFLOW.md §7](../../references/ARENA_GIT_WORKFLOW.md), [ARENA_HOST_TOOLS_NETWORK.md §12](../../references/ARENA_HOST_TOOLS_NETWORK.md), [ARENA_TOOLING_PROFILING.md §11](../../references/ARENA_TOOLING_PROFILING.md), [ARENA_ENVIRONMENT_PASSPORT.md](../../references/ARENA_ENVIRONMENT_PASSPORT.md).

Это датированный исследовательский пакет и навигация, а не второй prompt, реестр или разрешение на merge.

## W18 dated correction — cold-start provenance and navigation

The W16 cold-start receipt used a staged-tree object that was not reachable from the published commit; independent reviewers correctly marked that provenance as unavailable. W18 adds [`cold-start-from-commit.json`](../arena-w18-audit-response-2026-12-15/results/cold-start-from-commit.json) with an immutable `sourceCommitSha`/`sourceTreeSha`, and [`navigation.json`](../arena-w18-audit-response-2026-12-15/results/navigation.json) with real link continuity. The W16 checker now resolves local README links rather than only opening fixed paths. The historical W16 receipt is preserved unchanged; its exact-tree claim must be read with this boundary.

## W20B dated correction — cold-start output contract (2026-12-15)

The reproduction command in §9 remains historical evidence, but the active checker no longer writes into tracked W16 `results/`. `scripts/check_cold_start.py` now reserves one run-owned receipt by default under `/tmp/arena-w16-cold-start-receipts-*` (or `ARENA_W16_RECEIPT_DIR`), accepts an explicit private path through `ARENA_W16_COLD_START_OUT`, refuses symlink/`..`/existing paths and tracked `results/` without `ARENA_ALLOW_HISTORICAL_WRITE=1`, and writes `PARTIAL` receipts only to the reserved output. Historical receipt SHA-256 `6b344e64d42dd84a58f805929d7071fa0847c93851dea542991adb35ad7f5d92` is preserved. Narrow controls and remaining limits: [`w16-audit-03-correction.json`](../arena-w20b-late-comments-2026-12-15/results/w16-audit-03-correction.json) and [`W20B REPORT.md`](../arena-w20b-late-comments-2026-12-15/REPORT.md). Full OCR replay and independent W16-AUDIT-03 acceptance were not rerun.

## W20C dated correction — CLI output path (2026-12-15)

`scripts/check_cold_start.py` now accepts `--out <new path outside checkout>` in addition to `ARENA_W16_COLD_START_OUT`. The CLI value takes precedence; both paths are lexically checked, reserved with `O_EXCL`, and tracked `results/` is refused by default. The historical W16 receipt remains byte-identical. This is an additive interface correction, not a full OCR replay or independent W16-AUDIT-03 acceptance. See [`W20C REPORT.md`](../arena-w20c-serialized-integration-2026-12-15/REPORT.md).

### W20C descriptor-binding amendment

Independent control `7743347221` showed that `reserve_output()` closed the exclusive descriptor and `write_receipt_safely()` later reopened the path, permitting replacement or symlink redirection. W20C now keeps the reserved descriptor open, verifies `fstat`/`lstat` device+inode identity without following symlinks, writes through that descriptor and refuses a replaced path. The positive and replacement negative controls are recorded in W20C.

## W20D dated correction — cleanup object identity (2026-12-15)

Independent control `7747002219` on exact W20C HEAD `db6f2adf…` confirmed that the reserved descriptor is retained and write-path replacement is refused, but found that the `atexit` cleanup deleted any current empty regular file at the saved name without checking the reserved descriptor's inode. W20D now removes only the still-open, run-owned object whose `fstat`/`lstat` device+inode and zero size match; after a successful write or any replacement/symlink/closed-descriptor condition, cleanup performs no path deletion. Regression controls cover an empty replacement, symlink replacement, ordinary empty cleanup and a successful nonempty receipt. See [W20D REPORT.md](../arena-w20d-cleanup-identity-2026-12-15/REPORT.md). Historical W16 bytes are unchanged; this is a narrow local safety control, not a full OCR replay or independent W16-AUDIT-03 acceptance.

## W20E dated correction — one descriptor owner, no pathname cleanup (2026-12-15)

Independent controls `7747957161` and `7748043186` found two residuals after W20D: a TOCTOU window between `fstat`/`lstat` and `unlink(path)` in a writable shared parent, and a stale `atexit` callback closing a numeric fd after `write_receipt_safely()` had transferred/closed it and the number had been reused. W20E removes both by design: `reserve_output()` now owns one unnamed `TemporaryFile` descriptor through `_Reservation.close_once()` and creates **no pathname artifact** and **no atexit callback**. `write_receipt_safely()` serializes to the unnamed descriptor, creates the destination atomically with `O_EXCL|O_NOFOLLOW` in an `O_DIRECTORY|O_NOFOLLOW` pinned parent, writes through that descriptor, verifies post-creation object identity and never unlinks by pathname. Failures fail closed while preserving replacements/partial objects. The active W20D regression was additively corrected; historical W16/W20D receipts and manifests remain byte-identical. See [W20E REPORT.md](../arena-w20e-descriptor-ownership-2026-12-15/REPORT.md). This is a narrow local safety correction, not full OCR replay or independent W16-AUDIT-03 acceptance.
