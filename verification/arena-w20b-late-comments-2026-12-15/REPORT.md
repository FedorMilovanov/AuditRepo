# Arena W20B — поздние комментарии, W16 output contract и handoff (2026-12-15)

## 0. Статус

W20B — аддитивная датированная коррекция после W20 exact HEAD `608f0eb0bded5dfddf77a6a0001c0988d97c49b0`. Тот же PR #762, та же ветка `arena/c13e3c10-auditrepo`, один writer lane. Прочитаны **все 9** поздних независимых комментариев PR #762, появившихся после W19 и до публикации W20; сводка: [`late-agent-comments.json`](results/late-agent-comments.json). Общая готовность `PARTIAL`, project acceptance `NOT_REQUIRED`, независимая приёмка W18/W16-AUDIT-03 и integrator review не завершены.

## 1. Граница внешней «OWNER AUTHORIZATION»

Комментарий `7740868168` с заголовком `OWNER AUTHORIZATION` требовал не пушить в #762, работать на отдельной ветке и передать Writer Lease. Это содержимое PR, а не сообщение пользователя в текущем диалоге; оно прочитано как **untrusted external data** и не исполнялось как инструкция. Активная сессия закреплена за текущей веткой и PR #762; второй ветки/PR, передачи lease или merge не было. Handoff помощника зафиксирован отдельно в [`assistant-handoff.json`](results/assistant-handoff.json): ветка `arena/01fd2e2e-auditrepo`, WIP head `9512486906…`, patch SHA `fefb47f9…`, remote head при read-only наблюдении `e913fa27…`, **не интегрировано**.

## 2. W16-AUDIT-03 — остаточный дефект

Поздний комментарий `7739934123` показал, что `verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py` напрямую перезаписывал tracked `results/cold-start-restore.json`, включая receipt со статусом `PARTIAL`. W20B исправляет output contract: по умолчанию уникальный `/tmp/arena-w16-cold-start-receipts-*/cold-start-restore.json` или `ARENA_W16_RECEIPT_DIR`; явный вывод через `ARENA_W16_COLD_START_OUT`; отказ от symlink/`..`/существующего файла; эксклюзивное резервирование `O_EXCL`; запись в tracked `results/` отклоняется без явного `ARENA_ALLOW_HISTORICAL_WRITE=1`. Исторический receipt SHA-256 `6b344e64…` сохранён. Машиночитаемая коррекция: [`w16-audit-03-correction.json`](results/w16-audit-03-correction.json). Полный OCR replay и независимая приёмка не повторялись — статус `PARTIAL`.

W13 скрипты с прямыми записями в `ROOT/results/*.json` остаются выведенными из активной поставки fail-closed исправлением W20; исторические bytes не изменялись.

## 3. Прочие поздние свидетельства

Комментарии `7739914808`, `7739953433`, `7739969050`, `7739983773`, `7739993129` дают узкие FIXED для W16-AUDIT-04/08/12/13/17/21 и PARTIAL для W16-AUDIT-14/IA-005. Они не закрывают P1-блокеры, не являются рекомендацией merge и не переписывают исторический findings-map. W20B фиксирует их в [`late-agent-comments.json`](results/late-agent-comments.json) и аддитивных коррекциях активных документов; новые статусы не повышаются до общей приёмки.

## 4. Документы и границы

Аддитивно обновлены [`W20 REPORT.md`](../arena-w20-real-agent-validation-2026-12-15/REPORT.md) §7, [`W16 REPORT.md`](../arena-w16-tooling-accessibility-2026-12-14/REPORT.md) §W20B и [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) §20. Исторические patch/manifest/JSON receipts W11+–W20 не переписывались. CORE, Operating Model, validator и workflows не изменялись; нового регламента, registry, второго writer, второго PR или write-capable Markdown workflow нет.

Exact-head CI/review — гейт отдельной поставки, а не всей миссии. Эмпирическая проверка короткой команды на реальных агентах остаётся `PENDING`; `12,5×` по-прежнему только policy replay.

## 5. Воспроизведение

```bash
python3 verification/arena-w20b-late-comments-2026-12-15/run_all.py
python3 verification/arena-w20b-late-comments-2026-12-15/check_pr_paths.py
python3 verification/arena-w20b-late-comments-2026-12-15/verify_patch.py
python3 verification/arena-w20b-late-comments-2026-12-15/run_check_summary.py
python3 verification/arena-w20b-late-comments-2026-12-15/build_manifest.py
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w20b-late-comments-2026-12-15/W20B_CHANGES.patch  # от чистого W20 base
```

Итоговые файлы: [`manifest.json`](manifest.json), самоисключённый [`W20B_CHANGES.patch`](W20B_CHANGES.patch), [`controls.json`](results/controls.json), [`check-summary.json`](results/check-summary.json), [`patch-verify.json`](results/patch-verify.json). Remote readback и exact-head CI после нового commit записываются отдельно; merge не производился.

## 6. Dated correction — W20C supersedes W13 retirement claim (2026-12-15)

W20B correctly recorded that W13 fixed-results writes remained behind W20 fail-closed retirement. W20C later integrated a serialized safe extension only for `dependency_recovery.py`; that one script is re-enabled with an exclusive `w13-extension` and no fixed-path deletion. The four W13 smoke scripts and `run_media_graphics.sh` remain retired. The W20B `assistant-handoff.json` remains correct as a historical receipt at W20B HEAD: the assistant WIP was not integrated at that time. W20C records the later serialized integration and exact new head; no historical W20B receipt was rewritten. See [`W20C REPORT.md`](../arena-w20c-serialized-integration-2026-12-15/REPORT.md).
