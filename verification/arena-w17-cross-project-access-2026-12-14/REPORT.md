# Arena W17 — доступность инструментария из проектов и независимая проверка доставки (2026-12-14)

## 0. Имя, принадлежность и продолжение миссии

Имя агента: **Линза-13**; повторный выбор имени не производился. Работа продолжает принятую W16 на активной ветке `arena/c13e3c10-auditrepo`. База W17 — точный W16 head `aff29a17a814e21d60aedceb308f90e5b070cbc2`; `origin/main` остаётся `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9`. W16 уже открыла единственный delivery PR [#762](https://github.com/FedorMilovanov/AuditRepo/pull/762); W17 обновляет этот же PR новым commit'ом, а не создаёт второй PR, не выполняет прямой push в MAIN и не сливает результат.

Google Drive в этом сообщении подключён, но выключен; волна обошлась без него. Если понадобятся connector-пробы, приложение нужно включить; новое подключение не требуется.

## 1. Почему W17 нужна после W16

W16 замкнула маршрут от корневого [README.md](../../README.md) до узкого восстановления профиля `ocr`. Однако исходная задача говорила о доступности инструментария **для новых и действующих агентов в проектах**. Аудит десяти `projects/*/DOC_MAP.md` показал, что ни один из них не ссылался на центральные инструкции Arena: восемь файлов не имели таких ссылок вообще, два упоминали локальный `README.md` как «стабильную ориентацию проекта», но не вели к Guide/Matrix. [PROJECT_REGISTRY.md](../../PROJECT_REGISTRY.md) также не содержал явного указателя на общий инструментарий.

То есть агент, начавший работу с карточки проекта, по-прежнему должен был сам догадаться перейти в корень репозитория. W16 claim о доступности был проверен только из корневого README; cross-project вход оставался `NOT_TESTED`.

## 2. Минимальное исправление без копирования инструкций

В конец каждого из десяти `projects/*/DOC_MAP.md` добавлен один dated раздел с тремя относительными ссылками: на корневой README, на [Environment Guide](../../references/ARENA_AGENT_MASTER_PROMPT.md) §5.2/§16 и на [Capability Matrix](../../references/CAPABILITY_MATRIX.md). Проектные файлы сохраняют свои ограничения; полные инструкции, реестр статусов и команда восстановления в них не копируются. Приостановленный проект `code-audit` включён только для ориентации.

Дополнительно добавлены строго аддитивные указатели:

- [README.md](../../README.md): ссылка на W17 и одна фраза о входе из проектных `DOC_MAP.md`;
- [PROJECT_REGISTRY.md](../../PROJECT_REGISTRY.md): один абзац о центральном маршруте;
- [Environment Guide](../../references/ARENA_AGENT_MASTER_PROMPT.md): строка навигации W17 в §13 и датированный §16;
- [PROJECT_VALUE.md](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md): две строки практической маршрутизации W17 без копирования команды восстановления.

CORE, Operating Model, валидатор и workflows не изменялись. [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md) остаётся единственным каноническим источником команды восстановления.

## 3. Независимый cold-start replay из проекта

[`check_cross_project_cold_start.py`](scripts/check_cross_project_cold_start.py) создаёт immutable tree из проиндексированного состояния, распаковывает его в новый `/tmp`, не используя прежние префиксы и историю чата, и начинает не с корневого README, а с `projects/milovi-cake/DOC_MAP.md` — активного проекта без чужого PR-владения. Далее проверяется цепочка:

1. проектный `DOC_MAP.md` → центральный README;
2. README → Guide §5.2/§16 → Matrix;
3. Matrix/Guide → профильный модуль → `RUNTIME_MANAGER.md`;
4. только профиль `ocr`, новый изолированный префикс, проверка SHA-256 каталога `9d2bcf41…`, загрузка `tesseract.js` через `NODE_PATH`.

Receipt [`cross-project-cold-start.json`](results/cross-project-cold-start.json) имеет статус `VERIFIED_SESSION_SPECIFIC`. Это не повтор W16 и не полная матрица W11+: проверен ровно один новый вход и один узкий профиль. Отдельный [`doc-map-links.json`](results/doc-map-links.json) подтверждает, что все десять проектных файлов имеют рабочие центральные ссылки и не содержат второго источника команды восстановления.

## 4. Ownership, PR и точная доставка

На момент W17 открыт 21 PR, включая собственный delivery PR #762. Для проверки пересечений #762 исключён как тот же ref; остальные **20 внешних открытых PR** перепроверены от точных base/head SHA. Единственный внешний PR, затрагивающий проектный `DOC_MAP.md`, — Draft #544 (`projects/gb-is-my-strength/DOC_MAP.md`, hunk `@@ -31,10 +31,15 @@`); добавление W17 находится в конце файла и не пересекает этот диапазон. README-правки W17 находятся после строки 118, тогда как hunks #747/#544 лежат в районе строк 30–36, 82–88 и 94–103.

[`check_pr_intersections.py`](check_pr_intersections.py) пересчитал hunk-пересечения от W16 base: **0 числовых пересечений диапазонов, 0 W17-специфичных конфликтных регионов**. Baseline-конфликты #608/#544 воспроизводятся и без W17. Receipt: [`pr-intersections.json`](results/pr-intersections.json).

Локальные гейты от MAIN-базы: [`main-integration.json`](results/main-integration.json) фиксирует PASS валидатора, artifact admission, structure, workflow syntax и всех семи regression suite. Сводка — [`check-summary.json`](results/check-summary.json), проверка ссылок — [`link-check.json`](results/link-check.json), карта статусов — [`capability-map.json`](results/capability-map.json).

После финального commit/push/remote-readback тот же PR #762 получает новый точный HEAD. Exact-head CI и независимая проверка интегратора должны быть повторены для нового HEAD: PASS CI на предыдущем HEAD `aff29a17` не переносится автоматически. Слияние остаётся решением уполномоченного владельца/интегратора.

## 5. Статусы и границы

Словарь: `VERIFIED | VERIFIED_SESSION_SPECIFIC | PARTIAL | BLOCKED | NOT_TESTED | UNSAFE`; маркеры `NOT_REQUIRED`, `PENDING`, `NOT_REPRODUCIBLE`. Карта W17 — 4 строки: **2 `VERIFIED_SESSION_SPECIFIC`, 2 `PARTIAL`, 0 `VERIFIED`, 0 `BLOCKED`, 0 `NOT_TESTED`, 0 `UNSAFE`**. Общая готовность `PARTIAL`, project acceptance `NOT_REQUIRED`, внешний gate WebKit point 08 `PENDING`; point 05 `PARTIAL`, официальный Playwright Firefox `BLOCKED`, аппаратный GPU/браузерный WebGPU и шумные многоязычные сканы `NOT_TESTED`.

Ограничения: проверен один representative проект, один профиль и один модульный smoke; остальные девять проектов проверены только на наличие и разрешимость ссылок. Ни один проектный source repository, CI, backlog row или acceptance gate не изменялся. Connector-пробы, заблокированные CDN/OCI/apt-хосты, unsafe browser flags и повтор уже доказанных W13–W16 проб не выполнялись.

## 6. Воспроизведение

```bash
python3 verification/arena-w17-cross-project-access-2026-12-14/scripts/check_doc_map_links.py
python3 verification/arena-w17-cross-project-access-2026-12-14/scripts/check_cross_project_cold_start.py
python3 verification/arena-w17-cross-project-access-2026-12-14/check_pr_intersections.py
python3 verification/arena-w17-cross-project-access-2026-12-14/check_links.py
python3 verification/arena-w17-cross-project-access-2026-12-14/scripts/check_main_integration.py
python3 verification/arena-w17-cross-project-access-2026-12-14/verify_patch.py
python3 verification/arena-w17-cross-project-access-2026-12-14/run_check_summary.py
python3 verification/arena-w17-cross-project-access-2026-12-14/build_manifest.py
python3 verification/arena-w17-cross-project-access-2026-12-14/verify_receipts.py
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w17-cross-project-access-2026-12-14/W17_CHANGES.patch  # от чистого W16 base
```

Итоговые файлы: [`manifest.json`](manifest.json), самоисключённый [`W17_CHANGES.patch`](W17_CHANGES.patch), [`patch-verify.json`](results/patch-verify.json), [`check-summary.json`](results/check-summary.json). Использовались только разрешённые хосты; apt/sudo, system install, обход TLS, новые Actions run, секреты и запись в чужие ref не применялись.

## 7. Навигация

- Из проекта: `projects/<name>/DOC_MAP.md` → [README.md](../../README.md) → [Environment Guide §5.2/§16](../../references/ARENA_AGENT_MASTER_PROMPT.md) → [Capability Matrix](../../references/CAPABILITY_MATRIX.md) → профильный модуль → [RUNTIME_MANAGER.md](../arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md).
- Из реестра: [PROJECT_REGISTRY.md](../../PROJECT_REGISTRY.md).
- История волн: [W12](../arena-w12-integration/REPORT.md), [W13](../arena-w13-capability-discovery-2026-12-13/REPORT.md), [W14](../arena-w14-capability-exhaustion-2026-12-13/REPORT.md), [W15](../arena-w15-capability-continuation-2026-12-14/REPORT.md), [W16](../arena-w16-tooling-accessibility-2026-12-14/REPORT.md).

Это датированный исследовательский пакет и навигация, а не второй prompt, реестр или разрешение на merge.

## W18 dated correction — checker and receipt boundaries

Independent reviewers found that W17 receipt verifiers ignored unstaged working-tree changes, accepted empty check dictionaries and compared patch output only one way. W18 changed `w17_common.py`, `verify_receipts.py`, `run_check_summary.py` and `verify_patch.py` accordingly: receipts default outside the tracked tree, unstaged changes are visible, empty checks fail, and patch verification compares full Git index entries including modes, deletions and extra files. `check_cross_project_cold_start.py` now resolves real local links. Historical W17 receipts are preserved; the W18 cold-start replay uses a published immutable commit.
