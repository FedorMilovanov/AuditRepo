# W12 Operational Instructions Upgrade — integration report

**Base HEAD:** `0924bfe5bb3a3f8d41d3ad639447c4fe1bc1836e` · **correction base:** `f12a66dfe0f3535fc75eb92e35a7fc5b88ce25b9` · **actual MAIN:** `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9` · **branch:** `arena/c13e3c10-auditrepo` (active).

**Capability status:** `PARTIAL` · **applicability:** project acceptance `NOT_REQUIRED` here · **external gate:** independent WebKit point 08 and PR #608 integrator review remain `PENDING`. The W12 documentation package is delivered after commit/push/readback; ordinary prose, not a new normative workflow token, describes that delivery.

This is a practical upgrade of the existing Arena instruction system, not a new testing wave and not a parallel prompt. The W12-only patch is [`W12_CHANGES.patch`](W12_CHANGES.patch); it is reproducible against `0924bfe`, contains only the agreed W12 files and excludes itself. The full 78-commit branch history was **not** proposed as a wholesale merge and no new PR was created.

## Согласование трёх поколений терминологии

| Поколение | Где | Токены | Как читать сейчас |
|---|---|---|---|
| 2026-12-01 Capability Matrix | `CAPABILITY_MATRIX.md` §§1–9, PR #602 anchors | `VERIFIED`, `VERIFIED_SESSION_SPECIFIC`, `PARTIALLY_VERIFIED`, `NOT_REPRODUCIBLE`, `UNTESTED`, `BLOCKED` | Исторические токены сохраняются. `PARTIALLY_VERIFIED` читается как `PARTIAL` с условиями; `UNTESTED` как `NOT_TESTED`; `BLOCKED` только с записанным блокировщиком. `NOT_REPRODUCIBLE` — неудачная/противоречивая попытка и **никогда автоматически** не `BLOCKED`. |
| Environment Guide readiness/evidence states | старые тексты Guide и датированные receipts | `READY_VERIFIED`, `INSTALLED_SMOKE_TEST_PASS`, `AVAILABLE_NOT_TESTED`, `BLOCKED_WITH_EVIDENCE`, `NOT_REQUIRED`, `UNKNOWN` | Это метки готовности/smoke, не второй реестр возможностей. Читаются контекстно как `VERIFIED_SESSION_SPECIFIC`, `NOT_TESTED` или `BLOCKED`; `NOT_REQUIRED` остаётся маркером применимости; `UNKNOWN` обычно `NOT_TESTED`. |
| W11+ receipts / strict re-audit | `verification/arena-capability-expansion-2026-12-13/`, `verification/arena-webkit-original-2026-12-13/` | `VERIFIED`, `VERIFIED_SESSION_SPECIFIC`, `PARTIAL`, `BLOCKED`, `NOT_TESTED`, `UNSAFE`, `PENDING` | Первые шесть — текущий capability status. `PENDING` в point 08 — внешний gate независимого агента, не статус технической возможности. |

Для новых датированных записей: один нормализованный capability status +, только где уместно, `NOT_REQUIRED` как маркер применимости и `PENDING` как маркер внешнего gate. Автоматической конверсии, молчаливой переписи истории и продвижения legacy-токенов нет. Каноническое определение — [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) §0.1; дублирующая нормативная workflow-шкала не вводилась.

## Hunk-level ownership и открытые PR

Проверка ведётся по конкретным hunks, а не запретом целых файлов. Машинный отчёт: [`pr-intersections.json`](pr-intersections.json), генератор: [`check_pr_intersections.py`](check_pr_intersections.py). Проверены все 19 открытых PR; W12-файлы пересекаются только с #747/#544 по `README.md` и с #608 по трём reference-документам. Ни один конфликтный маркер не попал в W12-диапазоны, числовых пересечений hunks нет.

- PR #608 base `f7d8b98cf8d289c349c2b9cb9dde8565ed6db9e8`, head `b0e09962dada180a2416d974a1cc6cd0844949cd`. Его точные hunks: `CAPABILITY_MATRIX.md` `@@ -37,6 +37,7 @@` / `@@ -94,7 +95,7 @@`; `ARENA_DOCUMENTS_PDF_OCR.md` `@@ -2,7 +2,7 @@` / `@@ -50,6 +50,7 @@`; `ARENA_HOST_TOOLS_NETWORK.md` `@@ -7,7 +7,7 @@`; `ARENA_GIT_WORKFLOW.md` `@@ -59,6 +59,7 @@`; `ARENA_COLLABORATIVE_WORKFLOW.md` `@@ -38,7 +38,7 @@`.
- W12 добавил новые разделы **после** этих hunks: `CAPABILITY_MATRIX.md` §1e, `ARENA_DOCUMENTS_PDF_OCR.md` §9, `ARENA_HOST_TOOLS_NETWORK.md` §8. PR #608 hunks не тронуты. `ARENA_GIT_WORKFLOW.md` и `ARENA_COLLABORATIVE_WORKFLOW.md` не редактировались; предложения для них остаются в [`manifest.json`](manifest.json) → `pr608Handoff.remainingProposals`.
- README: PR #747 hunks `@@ -30,7 +30,7 @@` / `@@ -82,7 +82,7 @@`, PR #544 hunk `@@ -94,6 +94,10 @@`. Полезная W11+ ссылка на строке 113 сохранена; новая W12-ссылка добавлена сразу после неё. Итоговый README hunk независим от обоих PR.
- CORE (#758), Operating Model / validator / workflows (#747) не изменялись. Coordination comment для интегратора #608: https://github.com/FedorMilovanov/AuditRepo/pull/608#issuecomment-7688353610.

## Что улучшено

- [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md): устранено представление архива `2026-12-01` как единственного источника evidence; историческая навигация сохранена; W11+ и W12 включены в обычную систему ссылок Guide §7/§13; добавлены три поколения терминологии и маршрутизация «задача → capability index → модуль → нужный профиль → task-specific smoke». Runtime Manager не обязателен для каждой задачи; полный инвентарь и полный аудит перед задачей не требуются.
- [`RUNTIME_MANAGER.md`](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md): единственная каноническая точка восстановления; точная версия/SHA-256 каталога, approved hosts, resource preflight, таблица `PROFILES`, разделение working recipes и research harnesses. Команды `restore` не дублируются в профильных модулях.
- [`ARENA_BROWSER_READINESS.md`](../../references/ARENA_BROWSER_READINESS.md) §13, [`ARENA_MEDIA_AV.md`](../../references/ARENA_MEDIA_AV.md) §7, [`ARENA_TOOLING_PROFILING.md`](../../references/ARENA_TOOLING_PROFILING.md) §7, [`ARENA_DOCUMENTS_PDF_OCR.md`](../../references/ARENA_DOCUMENTS_PDF_OCR.md) §9, [`ARENA_HOST_TOOLS_NETWORK.md`](../../references/ARENA_HOST_TOOLS_NETWORK.md) §8: условия применения, task-specific smoke, сохранение receipt и точные границы. Нет restore-команд и нет копирования W11+ исследовательских матриц как обычной приёмки.
- [`CAPABILITY_MATRIX.md`](../../references/CAPABILITY_MATRIX.md) §1e: единая интерпретация трёх поколений статусов и навигация по датированным releases без переписи исторических строк.
- [`ARENA_ENVIRONMENT_PASSPORT.md`](../../references/ARENA_ENVIRONMENT_PASSPORT.md): только навигационная пометка; исторические записи не изменены.
- [`PROJECT_VALUE.md`](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md): таблица «практическая задача будущего MAX → возможность/профиль → готовый рецепт → проверка → исследовательский артефакт → оставшееся ограничение».
- [`manifest.json`](manifest.json), [`pr-intersections.json`](pr-intersections.json), [`check_links.py`](check_links.py), [`check_pr_intersections.py`](check_pr_intersections.py): исходный HEAD, SHA исходных/итоговых файлов, ownership по hunks, все PR-пересечения, команды проверки и итоговые ограничения.

W11+ исследования не повторялись: нет новых source probes, browser/media/document smoke-прогонов, CI runs, системных установок или новых workflows. Изменились только практические инструкции и интеграционные доказательства.

## Failed Deep Audit MAIN — separate analysis

Run [`49150321359`](https://github.com/FedorMilovanov/AuditRepo/actions/runs/49150321359) (`AuditRepo Deep Audit`, `main`, `d2f77cb`, 2026-12-13T19:00:01Z→19:02:46Z) завершился `failure`. Упал `repository-history-forensic`; `preflight`, `validate`, `matrix-evidence-coverage` — `success`. Annotations: предупреждение о Node.js 20 / принудительном Node.js 24 и `Process completed with exit code 1`. Известны размеры артефактов `47,346` и `3,597,769` B; сырые байты логов/артефактов остаются `BLOCKED`.

Это отдельное CI-событие фактического MAIN: **не** валидация W11+, **не** независимая WebKit-сертификация и **не** доказательство готовности всей среды. Машинный receipt: [`ci-evidence.json`](../arena-capability-expansion-2026-12-13/results/ci-evidence.json). Тот же разбор добавлен в `ARENA_HOST_TOOLS_NETWORK.md` §8.

## WebKit boundary

Финальный strict re-audit остаётся `PARTIAL — 8 PASS, 1 PARTIAL, 1 PENDING`: point 05 `PARTIAL`, point 08 внешний gate `PENDING`. W11+ и W12 не повышали этот статус. Независимая сертификация WebKit не смешивается с готовностью всей Arena; software Mesa/headless ≠ GPU; external `bwrap` ≠ внутренний browser sandbox; API ≠ физическое устройство.

## Оставшиеся gaps

- `PARTIAL`: общая capability release, WebKit internal sandbox, документы/connector как единый pipeline, CI metadata recovery, native builds aggregate.
- `BLOCKED`: official Playwright Firefox r1572/159.0; Python C extension без `Python.h`; raw CI log/artifact bytes; CDN/OCI/apt/release-asset hosts вне allowlist.
- `NOT_TESTED`: Rust/Go, GPU offload, real devices, headful/mobile, full accessibility, arbitrary scan OCR, project-named acceptance.
- External gate `PENDING`: handoff двух оставшихся предложений интегратору PR #608; независимое воспроизведение WebKit point 08.
- Applicability `NOT_REQUIRED`: product acceptance, backlog/PR creation, merge/deploy.

## Validation actually run

`python3 verification/arena-w12-integration/check_pr_intersections.py` → `ok: true`. Проверены все 19 открытых PR; generator сравнивает 15 W12-файлов (17 cumulative минус сам `W12_CHANGES.patch` и собственный output `pr-intersections.json`). Пересечения только: #747/#544 → `README.md`; #608 → `CAPABILITY_MATRIX.md`, `ARENA_DOCUMENTS_PDF_OCR.md`, `ARENA_HOST_TOOLS_NETWORK.md`. Числовых пересечений hunks нет; conflict markers внутри W12-диапазонов нет. Точные диапазоны: #608 PR hunks `(37-42, 94-100)`, `(2-8, 50-55)`, `(7-13)` против W12 hunks `(165-188)`, `(66-112)`, `(68-90)`; README #747 `(30-36, 82-88)`, #544 `(94-99)` против W12 `(114-114)`. PR #608 apply в трёх W12-пересечённых файлах дал 0 conflict markers; общий `threeWayApplyRc=1` вызван ранее существовавшими конфликтами в других файлах PR #608, которые W12 не редактировал.

`python3 verification/arena-w12-integration/check_links.py` → `ok: true`; `brokenLinks: 0`, `protectedFilesModified: 0`, `restoreCommandFiles` = только `verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md`, `statusReconciliationPresent: true`, `noNormativeWorkflowEnumInGuide: true`, `notReproducibleContextPresent: true`, `hunkOwnershipOk: true`, `w11ReadmeLinkPreserved: true`, `w12ReadmeLinkPresent: true`. Проверено 17 изменённых файлов, из них 12 Markdown.

`git diff --check 0924bfe -- . ':(exclude)verification/arena-w12-integration/W12_CHANGES.patch'` → OK. `python3 -m json.tool` для `manifest.json` и `pr-intersections.json` → OK. `sha256sum scripts/arena-runtime-manager/runtime-catalog.json` → `9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a`.

`git apply --check W12_CHANGES.patch` в чистом worktree на `0924bfe` → OK; реальный `git apply` и побайтное сравнение 16/16 файлов пакета (кроме самого patch) с рабочим деревом → 0 расхождений; `check_links.py` в применённом tree → `ok: true`, `brokenLinks: 0`, `hunkOwnershipOk: true`. Patch не содержит своего `diff --git` и не включает 78 коммитов ветки.

`python3 scripts/validate_audit_repo.py` → ожидаемая **пред-existing** ошибка `unexpected root directory: tools/`. Каталог `tools/` уже был в ветке W11+, валидатор и `ALLOWED_ROOT_DIRS` принадлежат PR #747; W12 не менял validator, не добавлял CI workflow и не делал system install.

Исправлена пригодность smoke-сниппетов к запуску: `PREFIX` и `WORK` экспортируются в `browser`, `media`, `native` и `documents` разделах, потому что дочерние Node/Python процессы читают их через `process.env` / `os.environ`. `check_links.py` дополнительно проверяет это условие и не пропускает snippet без `export WORK=`.

Повторная проверка ownership: 19 открытых PR, включая #758 (CORE), #747/#544 (README/Operating Model) и #608 (пять reference-файлов). CORE/Operating Model/validator/workflows не изменены. Google Drive подключён, но выключен; коннектор не использовался. Remote HEAD/readback после W12 push и финальный handoff PR #608 фиксируются в финальном ответе.

## Фактический diff

Кумулятивный W12-only diff: [`W12_CHANGES.patch`](W12_CHANGES.patch) от `0924bfe`; patch исключает сам себя и не содержит 78 коммитов ветки. Инкрементальный diff этой независимой перепроверки: `git diff f12a66dfe0f3535fc75eb92e35a7fc5b88ce25b9..HEAD`. Итоговый `git diff --stat 0924bfe..HEAD` и SHA каждого изменённого файла приводятся в финальном ответе после push и remote readback.

## W16 path note — 2026-12-14

Active links in this historical report were updated from `tools/arena-runtime-manager/...` to the current canonical `scripts/arena-runtime-manager/...`. The W12/W13 patches, manifests and JSON receipts are immutable and retain the pre-W16 path at their exact historical commits; see [`RUNTIME_MANAGER.md`](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) §W16.
