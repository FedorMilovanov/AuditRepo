# W12 Operational Instructions Upgrade — integration report

**Base HEAD:** `0924bfe5bb3a3f8d41d3ad639447c4fe1bc1836e` · **actual MAIN:** `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9` · **branch:** `arena/c13e3c10-auditrepo` (active).
**Capability status:** `PARTIAL` · **workflow state:** `COMPLETE` for this W12 documentation package after push/readback · **scope:** project acceptance `NOT_REQUIRED`.

This is a practical upgrade of the existing Arena instruction system, not a new testing wave and not a parallel prompt. The W12-only patch is [`W12_CHANGES.patch`](W12_CHANGES.patch); it is reproducible against `0924bfe`, contains only the agreed W12 files and excludes itself. The full 78-commit branch history was **not** proposed as a wholesale merge and no new PR was created.

## Что улучшено

- [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md): устранено представление архива `2026-12-01` как единственного источника evidence; добавлена навигация по датированным releases; введены три независимых измерения статусов; добавлена компактная маршрутизация «задача → capability index → профильный модуль → нужный профиль → task-specific smoke → evidence». Runtime Manager не обязателен для каждой задачи; полный инвентарь и полный аудит перед задачей не требуются.
- [`RUNTIME_MANAGER.md`](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md): единственная каноническая точка восстановления. Добавлены точная версия/SHA-256 каталога, специальный WebKit SHA, approved hosts, resource preflight, таблица точных `PROFILES`, разделение «working recipe» и «research harness». Команды `restore` больше не дублируются в профильных модулях.
- [`ARENA_BROWSER_READINESS.md`](../../references/ARENA_BROWSER_READINESS.md) §13, [`ARENA_MEDIA_AV.md`](../../references/ARENA_MEDIA_AV.md) §7, [`ARENA_TOOLING_PROFILING.md`](../../references/ARENA_TOOLING_PROFILING.md) §7: условия применения, task-specific smoke, сохранение receipt и точные границы. Нет restore-команд, нет копирования W11+ исследовательских матриц как обычной приёмки.
- [`ARENA_ENVIRONMENT_PASSPORT.md`](../../references/ARENA_ENVIRONMENT_PASSPORT.md): добавлена только навигационная пометка; исторические датированные записи не изменены.
- [`PROJECT_VALUE.md`](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md): таблица «практическая задача будущего MAX → возможность/профиль → готовый рецепт → проверка → исследовательский артефакт → оставшееся ограничение».
- [`manifest.json`](manifest.json): исходный HEAD, точные файлы, SHA исходных файлов, ownership, все PR-пересечения, команды проверки, итоговые ограничения и предложения для интегратора PR #608.
- [`check_links.py`](check_links.py): локальная read-only проверка ссылок, запрещённых правок, каноничности restore-команд и наличия трёх измерений статусов.

## Три измерения статусов

| Измерение | Значения |
|---|---|
| Capability status | `VERIFIED`, `VERIFIED_SESSION_SPECIFIC`, `PARTIAL`, `BLOCKED`, `NOT_TESTED`, `UNSAFE` |
| Workflow state | `PENDING`, `IN_PROGRESS`, `COMPLETE` |
| Scope | `NOT_REQUIRED` |

Legacy-токены в исторических строках и receipts не переписываются. `NOT_REPRODUCIBLE` интерпретируется контекстно и **не приравнивается автоматически** к `BLOCKED`; `PENDING` из strict re-audit point 08 — workflow state, а не capability status. Каноническое определение — Guide §0.1.

## Failed Deep Audit MAIN — separate analysis

Run [`49150321359`](https://github.com/FedorMilovanov/AuditRepo/actions/runs/49150321359) (`AuditRepo Deep Audit`, `main`, `d2f77cb`, 2026-12-13T19:00:01Z→19:02:46Z) завершился `failure`. Упал `repository-history-forensic`; `preflight`, `validate`, `matrix-evidence-coverage` — `success`. Annotations: предупреждение о Node.js 20 / принудительном Node.js 24 и `Process completed with exit code 1`. Известны размеры артефактов `47,346` и `3,597,769` B; сырые байты логов/артефактов остаются `BLOCKED`.

Это отдельное CI-событие фактического MAIN: **не** валидация W11+, **не** независимая WebKit-сертификация и **не** доказательство готовности всей среды. Ни один новый workflow/run не создавался. Машинный receipt: [`ci-evidence.json`](../arena-capability-expansion-2026-12-13/results/ci-evidence.json).

## WebKit boundary

Финальный strict re-audit остаётся `PARTIAL — 8 PASS, 1 PARTIAL, 1 PENDING`: point 05 `PARTIAL` (external bwrap PASS, internal WebKit sandbox NOT ESTABLISHED), point 08 workflow `PENDING` (нет независимого результата второго агента). W11+ не повышал этот статус. Независимая сертификация WebKit не смешивается с готовностью всей Arena; software Mesa/headless ≠ GPU; external `bwrap` ≠ внутренний browser sandbox; API ≠ физическое устройство.

## Оставшиеся gaps

- `PARTIAL`: общая capability release, WebKit internal sandbox, документы/connector как единый pipeline, CI metadata recovery, native builds aggregate.
- `BLOCKED`: official Playwright Firefox r1572/159.0; Python C extension без `Python.h`; raw CI log/artifact bytes; CDN/OCI/apt/release-asset hosts вне allowlist.
- `NOT_TESTED`: Rust/Go, GPU offload, real devices, headful/mobile, full accessibility, arbitrary scan OCR, project-named acceptance.
- Workflow `PENDING`: handoff предложений интегратору PR #608; независимое воспроизведение WebKit point 08.
- Scope `NOT_REQUIRED`: product acceptance, backlog/PR creation, merge/deploy.

## PR #608 handoff

W12 **не редактировал** `CAPABILITY_MATRIX.md`, `ARENA_DOCUMENTS_PDF_OCR.md`, `ARENA_HOST_TOOLS_NETWORK.md`, `ARENA_GIT_WORKFLOW.md`, `ARENA_COLLABORATIVE_WORKFLOW.md`, даже в других hunk. Все предложения вынесены в `manifest.json` → `pr608Handoff.proposals` и передаются интегратору PR #608 комментарием после push. Workflow state handoff — `PENDING`; применяются только после согласования.

Также не тронуты `ARENA_CORE_PROMPT.md` (PR #758), `README.md` (PR #747/#544), `AUDITREPO_OPERATING_MODEL.md`, validator и workflows (PR #747). Ранее добавленная W11+ ссылка в README оставлена нетронутой; её пересечение с #747/#544 зафиксировано в manifest для интегратора.

## Validation actually run

`python3 verification/arena-w12-integration/check_links.py` → `ok: true`; `brokenLinks: 0`, `forbiddenModified: 0`, `restoreCommandFiles` = только `verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md`, `statusDimensionsPresent: true`, `notReproducibleContextPresent: true`. Проверено 11 изменённых файлов, из них 8 Markdown.

`git diff --check 0924bfe..HEAD -- . ':(exclude)verification/arena-w12-integration/W12_CHANGES.patch'` → OK. Сам patch-артефакт исключён из whitespace-проверки: строки контекста unified diff начинаются с `+ ` и технически выглядят как trailing space. `python3 -m json.tool verification/arena-w12-integration/manifest.json` → OK. `sha256sum tools/arena-runtime-manager/runtime-catalog.json` → `9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a`.

`git apply --check W12_CHANGES.patch` в чистом worktree на `0924bfe` → OK; затем реальный `git apply` и побайтное сравнение 10/10 файлов пакета (кроме самого patch) с рабочим деревом → 0 расхождений. Patch не содержит своего собственного `diff --git` и не включает 78 коммитов ветки.

`python3 scripts/validate_audit_repo.py` → ожидаемая **пред-existing** ошибка `unexpected root directory: tools/`. Каталог `tools/` уже был в ветке W11+, валидатор и `ALLOWED_ROOT_DIRS` принадлежат PR #747; W12 не менял validator, не добавлял CI workflow и не делал system install.

Повторная проверка ownership: 19 открытых PR, включая #758 (CORE), #747/#544 (README/Operating Model) и #608 (пять reference-файлов). Ни один из 11 W12-файлов не пересекается с файлами открытых PR; ни один запрещённый файл не изменён. `git ls-remote origin main arena/c13e3c10-auditrepo` перед W12 commit: `main d2f77cb`, branch `0924bfe`; `origin/main...HEAD` = `0 78`.

CORE-противоречий не найдено: правило CORE «не объявляй BLOCKED по одному отсутствующему бинарнику / не повторяй весь аудит» согласовано с Guide §5.2, §11 и §14. Терминология сведена к трём измерениям; `PENDING` не входит в capability status; `NOT_REPRODUCIBLE` сохранён как контекстный legacy-токен. Дублирования restore-команд нет: фактическая команда восстановления присутствует только в каноническом `RUNTIME_MANAGER.md`; отчёт лишь упоминает этот факт.

Google Drive в этом диалоге подключён, но выключен; коннектор не использовался. Remote HEAD/readback после W12 push и handoff PR #608 фиксируются в финальном ответе.

## Фактический diff

Фактический W12-only diff находится в [`W12_CHANGES.patch`](W12_CHANGES.patch). Он применяется к чистому `0924bfe` через `git apply --check`, не содержит 78 коммитов ветки и не включает сам себя. Итоговый `git diff --stat 0924bfe..HEAD` показывается в финальном ответе после push и remote readback.
