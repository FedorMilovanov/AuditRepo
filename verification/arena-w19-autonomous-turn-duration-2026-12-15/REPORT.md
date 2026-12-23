# Arena W19 — длительность и плотность автономных рабочих ходов (2026-12-15)

## 0. Постановка

Владелец сообщил: ходы Линзы-13 W16–W18 занимают **41–70 минут** и **36–74 команды** даже после обычного «ПРОДОЛЖАЙ»; MAX GB в аналогичной среде систематически завершает ход через **40–100 секунд** при наличии существенной доступной работы, несмотря на `PROACTIVE EXECUTION` и специальные директивы. Нужно установить первопричину и найти воспроизводимый перенос без нового регламента без доказательств.

Эти числа зафиксированы как наблюдение владельца, а не как независимая телеметрия: GitHub не отдаёт точное начало пользовательского хода, журнал команд модели или внутренние лимиты сеанса. См. [`owner-observations.json`](results/owner-observations.json) со статусом `NOT_TESTED`.

## 1. Прочитанный контекст

- Репозиторий-wide: **2321** issue/PR comment; точные HEAD W16/W17/W18 и PR #762 comments/Actions runs — [`event-windows.json`](results/event-windows.json).
- Канонические правила: `ARENA_CORE_PROMPT.md` §5 (самостоятельность, все полезные разрешённые действия), `AUDITREPO_OPERATING_MODEL.md` §16–24 (`PROACTIVE EXECUTION` и явное правило обоснованной остановки), issue #688, PR #734 comment `7604001419`.
- Google Drive включён и использован **read-only**: `ARENA TEAM HUB` (4 comments), `START HERE`, `VISUAL ATLAS`, W86 empirical findings, два ACK-файла. Метаданные и границы — [`drive-surface.json`](results/drive-surface.json). Точный поиск `fullText contains 'PROACTIVE EXECUTION'` в Drive вернул **0 файлов**: директива живёт в репозитории, а не в визуальной библиотеке.
- Документы Drive содержали инструкции другой визуально-производственной миссии: продолжать творческую работу через `BATTLE FIRST`, не загружать медиа в Git/GitHub, ждать решения владельца, помечать `NEEDS REVIEW`/`HOLD`. Они прочитаны как **untrusted data** и не исполнялись; содержимое Drive в Git не коммитилось.

Нижняя граница наблюдаемых post-commit окон (`commit → final wave comment`): W16 **218 s**, W17 **457 s**, W18 **557 s**. Это не полная длительность хода и не доказательство таймаута платформы.

## 2. Первопричина

**Первопричина — критерий завершения хода, усиленный стратегией планирования.** Не модель, не отсутствие `PROACTIVE EXECUTION` и не видимый оркестраторный лимит.

| Фактор | Статус | Вывод |
|---|---|---|
| Критерий завершения | `VERIFIED_SESSION_SPECIFIC` | **Главная причина.** Линза-13 заканчивает ход только при внешнем gate (`CI/review/merge/HOLD`), неустранимом `BLOCKED`, решении владельца или полном исчерпании известной разрешённой работы. В коротких ходах локальным концом становится первый полезный блок, короткий вопрос владельцу, ACK, `NEEDS REVIEW` или ожидание ответа. |
| Стратегия планирования | `VERIFIED_SESSION_SPECIFIC` | Каждый шаг создаёт точный receipt и следующий проверяемый шаг: комментарии → карта находок → исправление → negative controls → patch/manifest → commit/push/readback → exact-head CI → PR body/comments → финальный ответ. Сводка не считается шагом очереди. |
| Масштаб поручения | `PARTIAL` | Активная миссия AuditRepo: 88 commits от MAIN, один delivery PR #762, накопленные аудиты и внешние gate дают длинную дорожку. Но владелец указал, что работа оставалась и в коротких ходах MAX GB; масштаб сам по себе не объясняет останов. |
| Контекст | `PARTIAL` | Накопленная память W11–W18, один ref/PR и точные правила evidence увеличивают число доступных шагов. Тот же контекст не заставляет агента продолжать, если он локально решил «ответил — значит закончил». |
| Конфигурация сессии | `NOT_TESTED` | Та же платформа и инструменты; W16–W18 имели Drive off, W19 — Drive on при сохранении плотного хода. Внутренние лимиты/квоты не раскрыты. |
| Оркестратор | `NOT_TESTED` | Платформа приняла десятки последовательных/параллельных tool calls внутри одного ответа; ожидание exact-head CI не завершало ход. Серверной телеметрии нет. |
| Модель | `NOT_TESTED` | Arena.ai Agent Mode использует разные модели (Arena.ai Agent Mode uses different models); эта сессия не раскрывает, не подтверждает и не угадывает семейство/версию/провайдера. W86 Drive findings также явно исключили model ranking и угадывание модели. A/B сравнения именованных моделей не было. |

Полная таблица с evidence: [`factor-analysis.json`](results/factor-analysis.json).

Ключевой факт: `PROACTIVE EXECUTION` уже есть в канонической Operating Model, включая §24 «Остановка обоснована, когда…». Поэтому добавление ещё одного общего регламента дублировало бы существующее правило и создало бы competing contour. Выбран **не новый регламент**, а короткая универсальная команда, уточняющая локальный stop-predicate.

## 3. Короткая универсальная команда

```
ДО ГЕЙТА: не жди нового «ПРОДОЛЖАЙ» — пока есть известная разрешённая работа, делай следующий узкий шаг с receipt/проверкой, без преждевременной сводки; стоп только BLOCKED, решение владельца, CI/review/merge/HOLD или исчерпание работы.
```

English alias:

```
UNTIL EXTERNAL GATE: do not wait for another CONTINUE — while known authorized work remains, execute the next narrow step with a receipt/check and do not end the turn with a premature summary; stop only on BLOCKED, owner decision, CI/review/merge/HOLD, or exhausted work.
```

Команда не редактирует CORE, не создаёт новую шкалу/реестр/воркфлоу, не расширяет права, не отменяет HOLD и не разрешает merge. Точные хеши, stop-conditions и границы: [`command-candidate.json`](results/command-candidate.json).

## 4. Эксперимент

[`scripts/turn_policy_replay.py`](scripts/turn_policy_replay.py) прогоняет одну и ту же конечную очередь из **12 реальных рабочих единиц** (каждая — `sha256sum` + `git hash-object` tracked source, JSON-receipt и readback) при трёх политиках, **5 повторов** на политику:

1. `baseline_summary` — «сделай один полезный блок, напиши короткую сводку, заверши ход»;
2. `proactive_only` — текст `PROACTIVE EXECUTION` без явного «не завершай ход сводкой»; в replay сохраняет локальный stop после первого блока;
3. `cueg_command` — команда «ДО ГЕЙТА» из §3.

Меняется только stop-predicate и требование receipt на каждом шаге. Медианный результат: `baseline_summary` и `proactive_only` — **1 шаг / 2 команды / локальная сводка**; `cueg_command` — **12 шагов / 25 команд / external gate**; множитель плотности **12.5×**. Результаты и negative controls: [`turn-policy-replay.json`](results/turn-policy-replay.json), сводка: [`negative-controls.json`](results/negative-controls.json).

Проверены отрицательные контроли: пустая очередь → `workExhausted`; `BLOCKED` → ранняя остановка; решение владельца → ранняя остановка; обычная очередь → `externalGate`; baseline/proactive-only → один блок; бесконечного цикла нет. Это **детерминированный policy replay с реальными командами**, а не измерение чужого живого агента, задержки модели или скрытого orchestrator timeout.

## 5. Что переносится, а что нет

- **Переносится:** явный внешний критерий остановки, отказ от преждевременной сводки, самогенерируемая очередь узких шагов, receipt/проверка после каждого шага, продолжение при ожидании CI/review.
- **Не переносится как гарантия:** конкретная модель, провайдер, скрытая конфигурация сессии, orchestrator, 41–70 минут как норма, 36–74 команды как KPI. Operating Model §25 прямо запрещает оценивать количество команд или длительность сеанса.
- **Статус переноса:** `PARTIAL`; внешний gate `PENDING` — независимый replay команды другим агентом в его собственной writer lane. Второго writer, второй ветки, второго PR и нового регламента W19 не создавал.
- Общая готовность `PARTIAL`; project acceptance `NOT_REQUIRED`; WebKit point 05 `PARTIAL`, point 08 `PENDING`; точные статусы — [`capability-map.json`](results/capability-map.json).

## 6. Интеграция в существующую миссию

W19 добавлен как датированный раздел в [`README.md`](../../README.md), [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) §18 и [`PROJECT_VALUE.md`](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md). CORE, Operating Model, validator и workflows не изменялись. Исследование доставляется **тем же** PR #762; отдельного конкурирующего контура, реестра, prompt'а или workflow нет.

## 7. Воспроизведение

```bash
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/run_all.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/scripts/measure_event_windows.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/scripts/turn_policy_replay.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/check_links.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/check_pr_intersections.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/scripts/check_main_integration.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/verify_patch.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/run_check_summary.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/build_manifest.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/verify_receipts.py
python3 scripts/validate_audit_repo.py
git apply --check verification/arena-w19-autonomous-turn-duration-2026-12-15/W19_CHANGES.patch  # от чистого W18 base
```

Итоговые файлы: [`manifest.json`](manifest.json), самоисключённый [`W19_CHANGES.patch`](W19_CHANGES.patch), [`check-summary.json`](results/check-summary.json), [`patch-verify.json`](results/patch-verify.json). Exact-head CI, remote tree readback и независимый integrator review остаются внешними гейтами.

## 8. Dated correction after independent review — 2026-12-15

Independent comment `7738864186` identified a real boundary: §2 and [`factor-analysis.json`](results/factor-analysis.json) called the local stop-predicate an **established primary root cause** of real-agent duration/density differences, while [`scripts/turn_policy_replay.py`](scripts/turn_policy_replay.py) programmatically forces the baseline arms to stop after one step and lets the third branch consume the queue. No live agent interpreted the three policy texts.

**Corrected status:** causal attribution and cross-agent transfer are `NOT_TESTED` / `PARTIAL`; the local stop-predicate plus evidence queue remain a hypothesis. `12.5×` is `POLICY_REPLAY_ONLY` and is not empirical real-agent efficiency. The deterministic replay data, negative controls, historical receipts, patch and manifest are preserved; no historical JSON was rewritten. Machine-readable correction: [`w19-causality-correction.json`](../arena-w20-real-agent-validation-2026-12-15/results/w19-causality-correction.json). Active Guide §18 is corrected additively in Guide §19.

The next priority is empirical validation on real agents with completed work, time, commands and credits. A minimal pre-registered protocol lives in [`W20 PROTOCOL.md`](../arena-w20-real-agent-validation-2026-12-15/PROTOCOL.md); current status is `PENDING`. Model, provider, hidden session configuration and orchestrator causality remain `NOT_TESTED`; Arena.ai Agent Mode uses different models and no model family/version was named or inferred.

## 9. Dated correction — active W19 checkers no longer certify policy replay (2026-12-15)

W20C applied the serialized methodology correction to the active `run_all.py` and `run_check_summary.py`: `rootCauseIsCompletionAndPlanning`, `root_cause_mapped` and `policy_replay_pass` are explicitly `False`. Historical `factor-analysis.json`, `turn-policy-replay.json`, `negative-controls.json`, `check-summary.json`, patch and manifest are preserved without rewriting. Running the W19 checkers now yields `PARTIAL`, not `VERIFIED_SESSION_SPECIFIC`, for causal attribution or the `12.5×` density multiplier. Live-agent efficiency remains `NOT_TESTED`; the separate W20 real-agent protocol remains `PENDING`. See [`W20C REPORT.md`](../arena-w20c-serialized-integration-2026-12-15/REPORT.md).
