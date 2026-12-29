# Arena W20 — эмпирическая проверка короткой команды и аддитивные коррекции (2026-12-15)

## 0. Статус

W20 — узкая датированная коррекция в **том же** PR #762 и writer lane. W19 принято владельцем только как предварительное исследование. `12,5×` остаётся результатом deterministic policy replay; эффективность короткой команды на реальных агентах и перенос между агентами имеют статус `NOT_TESTED` / `PENDING`. Общая готовность `PARTIAL`; project acceptance `NOT_REQUIRED`; независимая приёмка W18 и integrator review не завершены.

Прочитаны **все 10** новых независимых комментариев PR #762 после W18/W19, включая замечания 24–28; сводка и точные ID — [`acceptance-comments.json`](results/acceptance-comments.json). Исторические patch/manifest/JSON receipts не переписывались.

## 1. Разделение гейтов

Exact-head CI и review — гейт **отдельной поставки** PR #762, а не гейт всей миссии. Ожидание CI не останавливало независимую работу: полное чтение комментариев, исправления, negative controls и протокол реальных агентов выполнены в одном ходе. Merge, product acceptance и самоназначенная приёмка не производились.

## 2. Коррекция W19

Независимый комментарий `7738864186` справедливо указал: `turn_policy_replay.py` программно задаёт stop-предикаты ветвей; никакой живой агент не интерпретировал три текста. Поэтому прежняя формулировка «установленная первопричина межагентного различия» заменена аддитивно на гипотезу `NOT_TESTED` / `PARTIAL` в [`W19 REPORT.md`](../arena-w19-autonomous-turn-duration-2026-12-15/REPORT.md) §8 и [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) §19. Старые [`factor-analysis.json`](../arena-w19-autonomous-turn-duration-2026-12-15/results/factor-analysis.json), остальные receipts, patch и manifest W19 сохранены. Машиночитаемая коррекция: [`w19-causality-correction.json`](results/w19-causality-correction.json).

Короткая команда остаётся кандидатом, а не новым регламентом:

```
ДО ГЕЙТА: не жди нового «ПРОДОЛЖАЙ» — пока есть известная разрешённая работа, делай следующий узкий шаг с receipt/проверкой, без преждевременной сводки; стоп только BLOCKED, решение владельца, CI/review/merge/HOLD или исчерпание работы.
```

## 3. Минимальный протокол реальных агентов

Вместо расширения симуляции подготовлен один конечный 12-unit task и предварительно зарегистрированный A/B-протокол: [`PROTOCOL.md`](PROTOCOL.md), [`task.json`](task.json), [`submission-template.json`](submission-template.json), [`validate_real_agent_submission.py`](scripts/validate_real_agent_submission.py). Измерения: завершённая проверенная работа, wall-clock время, число команд/вызовов инструментов и кредиты. Недоступные телеметрии помечаются `NOT_TESTED`, а не заполняются вымышленными числами.

Текущий статус [`real-agent-status.json`](results/real-agent-status.json): `PENDING`, 0 валидных submission, минимум 2 независимых агента на плечо. Никакого model ranking, угадывания модели/провайдера, второго writer, второй ветки или второго PR. Результат `12,5×` не переносится на живых агентов до валидных наблюдений.

## 4. Аддитивная коррекция W18

[`findings-map-addendum.json`](results/findings-map-addendum.json) добавляет замечания `W16-AUDIT-24…28` и обновляет статусы без переписывания исторического `findings-map.json`. [`full-main-integration-correction.json`](results/full-main-integration-correction.json) честно фиксирует: W18 receipt записал W17 head, а не W18; 19/21 локальных `merge-tree` завершились rc 128 из-за неполной истории; формулировка об удалении README-раздела PR #544 не подтверждается diff от общего предка. Актуальный риск — ручное сохранение обеих навигаций при разрешении pre-existing README-конфликта. W18 REPORT и Guide §17 получили датированные коррекции.

## 5. Узкие исправления кода и контроля

- `fresh_private_dir()` проверяет исходную цепочку пути до `resolve()`, отклоняет symlink prefix/родителя, dangling symlink и существующий prefix, создаёт эксклюзивный owner marker; параллельные вызовы проверены.
- `cmd_smoke` требует свежий run-owned `--results-dir` и проверяет происхождение каждого обязательного receipt по времени создания; stale receipts + zero-exit/no-output больше не дают `VERIFIED`.
- `native_build_test.py` использует уникальный подкаталог и `mkstemp`-файлы, удаляет только свои объекты; preexisting sentinel и параллельные вызовы сохранены.
- Небезопасные W13 replay и `run_media_graphics.sh` выведены из активной поставки fail-closed; активная команда в `RUNTIME_MANAGER.md` и исторический W13 REPORT получили датированные пометки. История сохранена.
- `ci_evidence.py` формирует вывод из фактически выбранного run; `dependency_recovery.final_status()` требует uv и успешные uv-команды.
- `build_catalog.assert_allowed()` требует HTTPS и allowlist до первого `open()`; hop-by-hop redirect-контроль сохранён.
- `source_probe.probe_entry()` сравнивает одну и ту же семантическую полезную нагрузку для каждого observation, декодируя Git blob до SHA/size. Реальный двухкратный blob-запрос дал `VERIFIED_SESSION_SPECIFIC`; испорченный второй blob, 302, неверный SHA и HEAD без bytes проверены отдельно.
- `reinstall.sh` проверяет symlink-компоненты исходного TARGET/MATERIAL до `realpath -m`; `sandbox-run.sh` создаёт, передаёт, проверяет и удаляет только свой уникальный host marker и проверяет обратную невидимость. Реальный bwrap/browser E2E в этой сессии `NOT_TESTED`.
- W17 `run_check_summary.py` требует точные schema, source anchors и обязательные имена checks; `check_doc_map_links.py` игнорирует ссылки внутри HTML-комментариев.

Полные контроли: [`code-controls.json`](results/code-controls.json) и [`repository-gates.json`](results/repository-gates.json). Это узкие проверенные сценарии, не общая аттестация W18.

## 6. Воспроизведение

```bash
python3 verification/arena-w20-real-agent-validation-2026-12-15/run_all.py
python3 verification/arena-w20-real-agent-validation-2026-12-15/check_links.py
python3 verification/arena-w20-real-agent-validation-2026-12-15/check_pr_intersections.py
python3 verification/arena-w20-real-agent-validation-2026-12-15/scripts/check_main_integration.py
python3 verification/arena-w20-real-agent-validation-2026-12-15/verify_patch.py
python3 verification/arena-w20-real-agent-validation-2026-12-15/run_check_summary.py
python3 verification/arena-w20-real-agent-validation-2026-12-15/build_manifest.py
python3 verification/arena-w20-real-agent-validation-2026-12-15/verify_receipts.py
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w20-real-agent-validation-2026-12-15/W20_CHANGES.patch  # от чистого W19 base
```

Итоговые файлы: [`manifest.json`](manifest.json), самоисключённый [`W20_CHANGES.patch`](W20_CHANGES.patch), [`check-summary.json`](results/check-summary.json), [`patch-verify.json`](results/patch-verify.json). Exact-head CI, remote readback, реальные submission агентов и независимый integrator review остаются внешними гейтами. CORE, Operating Model, validator и workflows не изменялись.

## 7. Dated addendum — late comments and W16 output contract (2026-12-15)

After W20 was published, nine further independent PR #762 comments were read in full. They narrow several W18 findings and identify one remaining `W16-AUDIT-03` defect: [`check_cold_start.py`](../arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py) still overwrote the tracked W16 cold-start receipt, including a `PARTIAL` result. W20B fixes that output contract with a unique default receipt, explicit `ARENA_W16_COLD_START_OUT`, `O_EXCL` reservation and refusal to write tracked historical results; the published W16 receipt is preserved. See [`w16-audit-03-correction.json`](../arena-w20b-late-comments-2026-12-15/results/w16-audit-03-correction.json).

A PR comment titled `OWNER AUTHORIZATION` asked this agent not to push to #762 and to use another branch. It is external PR content, not a user instruction in this conversation, and was not executed. The assistant WIP branch `arena/01fd2e2e-auditrepo` was not fetched, checked out, merged or integrated; its handoff metadata is recorded in [`assistant-handoff.json`](../arena-w20b-late-comments-2026-12-15/results/assistant-handoff.json). This addendum does not change W20's real-agent protocol status `PENDING`, the `POLICY_REPLAY_ONLY` boundary for `12.5×`, or the external integrator gate.

## 8. Dated correction — serialized W20C integration (2026-12-15)

W20C read all new 15 December owner directives and related handoffs, established the actual Writer Lease #762, and integrated only narrow serialized deltas from assistant WIP `arena/01fd2e2e-auditrepo` at `e913fa27…`: safe W13 `dependency_recovery.py` extension, W19 active-checker methodology guards, W16 `check_cold_start.py --out`, and receipt-output safety for W20/W20B checkers. CORE/Operating Model edits, W19 historical report rewrites, W13 smoke-script re-enable, #763/#609 lane work and a second PR/branch were rejected. `w20_common.write_receipt` now defaults to a fresh temp directory and refuses tracked `results/` without explicit allowance, so rerunning W20 controls cannot overwrite published receipts. W19 causal attribution stays `NOT_TESTED`, `12.5×` stays `POLICY_REPLAY_ONLY`, and real-agent validation stays `PENDING`. See [`W20C REPORT.md`](../arena-w20c-serialized-integration-2026-12-15/REPORT.md).

Three further independent controls published after W20B (`7743329859`, `7743347221`, `7743372676`) were also read and closed: W13 retirement guards are now unconditional so import cannot reach destructive `shutil.rmtree(WORK)`; `check_cold_start.py` retains the reserved descriptor and verifies object identity without following symlinks before writing; [`validate_real_agent_submission.py`](scripts/validate_real_agent_submission.py) separates `selfDeclaredUnits` from `independentlyVerifiedUnits` and refuses eligibility when local recompute is `BLOCKED`, `PARTIAL` or `NOT_TESTED`. These are evidence-level fixes, not live-agent results.

## W20E dated correction — independent real external bwrap control (2026-12-15)

The statement above that real bwrap/browser E2E is `NOT_TESTED` is superseded only for a narrow external OS-level sandbox result. Independent control `7749037021` on exact W20D HEAD `8e492baf…` restored a trusted libs archive, extracted real bubblewrap 0.8.0 and ran `sandbox-run.sh` + `sandbox-negative-controls.cjs`: exit 0, 9/9 PASS, host/sandbox marker isolation, temporary receipt SHA-256 `cd8ac8a9bc31beb0f2ffd842316abe031e18e85ef3a165b479d099aa7734b38e`. Narrow status: `VERIFIED_SESSION_SPECIFIC`. This is not a browser launch, WebKit internal process sandbox, project browser contract or full browser acceptance; those remain `NOT_TESTED`. WebKit point 05 remains `PARTIAL`, point 08 `PENDING`. W19 causal attribution and `12,5×` boundaries are unchanged. Evidence: [W20E REPORT.md](../arena-w20e-descriptor-ownership-2026-12-15/REPORT.md).
