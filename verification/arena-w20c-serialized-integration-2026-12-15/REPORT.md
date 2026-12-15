# Arena W20C — сериализованная интеграция новых поручений и узких remediation (2026-12-15)

## 0. Фактическое состояние и миссия

- **Миссия:** доставка накопленного инструментария и датированных evidence через существующий PR #762; текущий приоритет — эмпирическая проверка короткой команды на реальных агентах, закрытие воспроизводимых W18/W16 finding и корректная методология W19.
- **Рабочая ветка / Writer Lease:** `arena/c13e3c10-auditrepo` status `active`, PR #762, один writer lane (Линза-13). Другой ref не checkout/commit/push.
- **Фактические SHA перед W20C:** AuditRepo MAIN `d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9`; HEAD/PR #762 `eaf9dc1384a3eff1355df090e5d106dc57209399`; `origin/main...HEAD` = 0 behind / 91 ahead; рабочее дерево чистое; PR `OPEN`/`MERGEABLE`, формального review и merge нет. **Во время работы PR #764 был слит в MAIN:** актуальный AuditRepo MAIN `c4306861d2d6da31cc1f8eb25ef239fbea2739f5`, `origin/main...HEAD` = 1 behind / 91 ahead; `git merge-tree --write-tree` для W20B HEAD и для staged W20C tree против нового MAIN вернул rc 0 / CLEAN. Ветка не ребазилась, чтобы W20C patch остался от чистого W20B base; слияние и integrator review остаются внешними.
- **Точные CI:** текущего HEAD preflight `49592746709` и validate `49592746935` success; PR #763 head `a7d79c36…` success; assistant WIP `e913fa27…` hosted CI absence = `NOT_TESTED`; GB production MAIN `7de3dfaf…`, deployment `49558808964` success.

## 1. Прочитанные новые указания

Полностью прочитаны все 9 owner-directive комментариев от 15 декабря: #742 `7730581771`, #734 `7730614344`/`7730913728`, #762 `7740526746`/`7740868168`/`7741671098`/`7742443304`, #763 `7740866904`, #609 `7740869418`. Также прочитаны body/comments #762, #763, #609, #688, GB#2570 comment `7737454524`, состояние GB PR #2570 и deployment, handoff помощника и 382-строчный набор независимых controls. Машиночитаемая карта: [`owner-instructions.json`](results/owner-instructions.json).

Учтены: приоритет W16-AUDIT-26/27 → связанные 03/04/06/14/18/20/22 → методология W19; один writer на файл; помощник — независимые controls/review; исторические receipts неизменны; интеграция только после явной сверки Writer Lease/serialization; второй PR/ветка/матрица/задача не создаются; чужие #763/#609/GB Product lane не редактируются; PASS только на exact HEAD; ожидание CI не останавливает независимую работу; промежуточные отчётные комментарии не публикуются.

## 2. Сериализация ownership

[`writer-lease-serialization.json`](results/writer-lease-serialization.json) связывает задачу, репозиторий, ветку, remote ref, рабочее дерево, точные HEAD, разрешённые пути, роль помощника и последовательность интеграции. Assistant WIP `arena/01fd2e2e-auditrepo` был получен **read-only** на точном remote head `e913fa27989ca7a8406fff66d48aa09829cbf2f4`; SHA-256 полного diff от W19 base `c47bf95…` = `cdb15bd1422c2cb3bcbee50aadd6b4bc28404d3e342ad36e52ec121427ce30d4`. Handoff head `95124869…` и его patch SHA сохранены как исторические. В чужой ref записи не было.

## 3. Что интегрировано и что отклонено

[`integration-decision.json`](results/integration-decision.json) фиксирует узкий выбор. Интегрированы:

- безопасный `dependency_recovery.py`: эксклюзивный `w13-extension`, отказ от symlink/existing base, никаких фиксированных `/tmp` удалений, обязательный uv, новые receipts вне tracked tree;
- активные W19 `run_all.py` / `run_check_summary.py` больше не сертифицируют «первопричину» и `12,5×`; агрегат честно остаётся `PARTIAL`;
- `check_cold_start.py` получил аддитивный `--out` вместе с `ARENA_W16_COLD_START_OUT`, оба пути резервируются `O_EXCL` вне tracked `results/`;
- `w20_common.py` / `w20b_common.py` по умолчанию пишут receipts в свежий temp и отказывают tracked `results/` без явного allowance;
- W20 `run_all.py` обновлён под безопасный dependency recovery, а четыре небезопасных W13 smoke script и `run_media_graphics.sh` остаются retired.

Отклонены: CORE/Operating Model edit, переписывание исторических §2/§4 W19 report, замена `turn_policy_replay.py` ещё одной синтетической нагрузкой, повторное включение W13 smoke scripts с записью в tracked `results/`, работа в #763/#609 и копирование чужого WIP test suite целиком. Исторические patch/manifest/JSON receipts W11+–W20B не переписывались.

## 4. Проверки и границы

W20C controls проверяют: полное чтение поручений; актуальные MAIN/HEAD/ветку/PR/ownership; точный assistant head и patch SHA; безопасный W13 extension без сетевого replay; отказ historical/existing/symlink output; `--out` CLI; отсутствие ложной W19 сертификации и неизменность исторических W19 receipts; безопасный default output W20/W20B чекеров; отсутствие защитных/CORE/workflow правок; repository gates и hunk ownership. Результаты: [`controls.json`](results/controls.json), [`pr-intersections.json`](results/pr-intersections.json), [`patch-verify.json`](results/patch-verify.json), [`check-summary.json`](results/check-summary.json).

Статусы: общая готовность `PARTIAL`; project acceptance `NOT_REQUIRED`; W18 независимая приёмка не завершена; W19 causal attribution `NOT_TESTED`; `12,5×` — `POLICY_REPLAY_ONLY`; реальные агенты `PENDING`; полный online W13 restore и реальный bwrap/browser E2E `NOT_TESTED`; independent integrator review и merge — внешние гейты. Exact-head CI после нового commit записывается отдельно и является гейтом одной поставки, а не остановкой миссии.

## 5. Воспроизведение

```bash
python3 verification/arena-w20c-serialized-integration-2026-12-15/run_all.py
python3 verification/arena-w20c-serialized-integration-2026-12-15/check_pr_intersections.py
python3 verification/arena-w20c-serialized-integration-2026-12-15/verify_patch.py
python3 verification/arena-w20c-serialized-integration-2026-12-15/run_check_summary.py
python3 verification/arena-w20c-serialized-integration-2026-12-15/build_manifest.py
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w20c-serialized-integration-2026-12-15/W20C_CHANGES.patch  # от чистого W20B base
```

Итоговые файлы: [`manifest.json`](manifest.json), самоисключённый [`W20C_CHANGES.patch`](W20C_CHANGES.patch), отчёт выше. Второй PR, вторая ветка, второй writer, новый регламент, write-capable Markdown workflow, merge и product acceptance не создавались.

## 6. Поздние независимые контроли после W20B

После публикации W20B появились ещё три независимых контроля exact HEAD `eaf9dc13` (`7743329859`, `7743347221`, `7743372676`), а также новый чужой PR #764. Все три тела прочитаны полностью; body #764 и его exact-head CI success прочитаны, запись в чужой lane не производилась.

- `W16-AUDIT-27` остаток: защитный guard четырёх retired W13 smoke scripts был только CLI; import мог дойти до `shutil.rmtree(WORK)`. W20C сделал guard безусловным до любых destructive top-level действий; CLI и import negative controls с перехватом `rmtree` и сохранением sentinel добавлены.
- `W16-AUDIT-03/06` TOCTOU: `reserve_output()` закрывал descriptor, а запись позже открывала путь заново. W20C сохраняет открытый descriptor, сверяет `fstat`/`lstat` device+inode без следования symlink, пишет через него и отказывает при подмене пути.
- Методология real-agent validator: совпадение self-declared digest с публичным `task.json` ранее считалось verified, а `localRecompute=BLOCKED` игнорировался. W20C разделяет `selfDeclaredUnits` и `independentlyVerifiedUnits`, учитывает `sourceAvailability`, а `BLOCKED`/`PARTIAL`/`NOT_TESTED` исключают единицу из `completedVerifiedUnits` и `eligibleForPrimaryComparison`.

Эти исправления добавлены в W20C controls и в аддитивные corrections активных документов. Они не являются live-agent A/B, не подтверждают `12,5×` и не меняют статус `PENDING` эмпирической проверки. PR #764 был прочитан как отдельная задача TLP CI input coverage, его exact-head preflight/validate success записаны, затем он был слит в AuditRepo MAIN `c4306861…` в 17:41:30Z. Актуальное состояние MAIN, behind/ahead и clean merge-tree зафиксированы в [`active-ci.json`](results/active-ci.json) и [`writer-lease-serialization.json`](results/writer-lease-serialization.json); запись в чужой ref не производилась.

## 7. Поздние независимые контроли после W20C

Полностью прочитаны два новых комментария PR #762: `7747002219` (19:23:06Z) и `7747047017` (19:24:45Z). Первый подтвердил закрытие W13 import-контрпримера, W16 TOCTOU-контрпримера и синтетического W20 validator-контрпримера на exact HEAD `db6f2adf…`, но обнаружил остаток W16 safety: `atexit`-cleanup удалял любой текущий пустой обычный файл по сохранённому имени без проверки inode резервного descriptor. Второй дал независимый реальный W13 dependency recovery на том же exact HEAD: exit 0, 14 wheels, bootstrap uv, offline pip/uv install, npm exact install, npm offline ci, реальные Python/Node imports — все 13 записанных команд exit 0; negative controls на повторный prefix/symlink prefix отказали до изменения receipt, SHA-256 временного receipt `ee28813d3247af72ddfac38d510e18bbf57594a9a551388192c716c48ad38e1e`, status `VERIFIED_SESSION_SPECIFIC`. Это узкий позитивный результат восстановления зависимостей, а не полный Runtime Manager restore, browser/sandbox E2E, hosted CI или сертификат merge.

W20D закрывает остаток cleanup аддитивной проверкой `fstat`/`lstat` device+inode и zero size перед удалением; regression покрывает пустой replacement, symlink replacement, обычную очистку и успешную запись. Новый independent W13 recovery учтён как evidence, без переписывания исторических receipts. Комментарий также указал, что PR #762 `BEHIND` MAIN `c4306861…`, а два hosted check на `db6f2adf…` не заменяют интеграционную проверку нового base. W20D записывает exact `merge-tree` нового staged tree с актуальным MAIN без merge/rebase/force-push; hosted CI нового exact HEAD, independent certification и integrator review остаются внешними гейтами. Итог: [W20D REPORT.md](../arena-w20d-cleanup-identity-2026-12-15/REPORT.md).

## 8. W20E dated correction — descriptor ownership and external bwrap

After W20D, four late independent controls were read fully. `7747957161` found a pathname-unlink TOCTOU after identity check; `7748043186` found a stale numeric-fd close after descriptor handoff. W20E removes pathname cleanup and the `atexit` callback, uses one live `_Reservation.close_once()` owner and atomic `O_EXCL|O_NOFOLLOW` receipt creation in a pinned parent. `7747975247` independently confirmed the clean merge tree `f39969ae…` and archive validator/7 regressions on current refs; this is not hosted merge-result CI or merge approval. `7749037021` supplied a narrow real external bubblewrap 9/9 PASS on exact W20D HEAD (`VERIFIED_SESSION_SPECIFIC` for external OS-level sandbox E2E only). The earlier phrase «реальный bwrap/browser E2E `NOT_TESTED`» is superseded only for that narrow external sandbox: browser launch, WebKit internal sandbox and full browser acceptance remain `NOT_TESTED`; point 05 `PARTIAL`, point 08 `PENDING`. No over-project coordination role from external PR content was adopted. Details: [W20E REPORT.md](../arena-w20e-descriptor-ownership-2026-12-15/REPORT.md).
