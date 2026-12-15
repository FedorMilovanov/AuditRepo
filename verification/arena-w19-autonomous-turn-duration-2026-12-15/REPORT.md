# Arena W19 — длительность и плотность автономных рабочих ходов (2026-12-15)

> **Коррекция методологии (remediation, не независимая сертификация):** приведённые ниже исторические утверждения о VERIFIED, «главной причине» и 12.5× не подтверждены. В v1 ветви выполняли разный объём работы, условие остановки было задано кодом; агент текст команды не исполнял, поэтому причинность, ускорение и перенос не установлены. Исторические receipts сохранены без изменений. Новый контролируемый workload запускается отдельно с `--out` вне checkout, выполняет одинаковые задачи и не измеряет вызовы инструментов живого агента. До независимой live-телеметрии выводы остаются PARTIAL.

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

**Причина различия длительности не установлена:** критерий завершения и стратегия планирования — непроверенные гипотезы, а не причинный вывод.

| Фактор | Статус | Вывод |
|---|---|---|
| Критерий завершения | `NOT_TESTED` | Нет сопоставимой live-телеметрии, позволяющей установить причинный эффект. |
| Стратегия планирования | `NOT_TESTED` | Нельзя установить её вклад по детерминированной симуляции. |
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

Исторический [`turn-policy-replay.json`](results/turn-policy-replay.json) сохраняется как свидетельство v1, но не подтверждает эффективность команды: в нём две ветви искусственно останавливались после одного блока, а третья выполняла двенадцать. Число команд смешивалось с записью фиктивного gate. Прежний коэффициент не является измерением производительности, причинности или поведения агента.

Новый [`scripts/turn_policy_replay.py`](scripts/turn_policy_replay.py) выполняет одинаковые проверенные задачи в двух повторяемых сценариях и записывает новый результат только в указанный `--out` вне checkout. Он учитывает завершённые задачи, subprocess-команды и время отдельно; вызовы инструментов агента не наблюдаются (`null`). Это структурный контроль, не A/B живых агентов и не доказательство переносимости. Live-телеметрия и независимая проверка остаются `NOT_TESTED`.

## 5. Что переносится, а что нет

- **Кандидат для проверки:** полезная разрешённая работа при ожидании локального CI/review, с соблюдением scope HOLD и существующих полномочий. Эффективность команды не установлена.
- **Не переносится как гарантия:** конкретная модель, провайдер, скрытая конфигурация сессии, orchestrator, 41–70 минут как норма, 36–74 команды как KPI. Operating Model §25 прямо запрещает оценивать количество команд или длительность сеанса.
- **Статус переноса:** `PARTIAL`; внешний gate `PENDING` — независимый replay команды другим агентом в его собственной writer lane. Второго writer, второй ветки, второго PR и нового регламента W19 не создавал.
- Общая готовность `PARTIAL`; project acceptance `NOT_REQUIRED`; WebKit point 05 `PARTIAL`, point 08 `PENDING`; точные статусы — [`capability-map.json`](results/capability-map.json).

## 6. Интеграция в существующую миссию

W19 добавлен как датированный раздел в [`README.md`](../../README.md), [`ARENA_AGENT_MASTER_PROMPT.md`](../../references/ARENA_AGENT_MASTER_PROMPT.md) §18 и [`PROJECT_VALUE.md`](../arena-capability-expansion-2026-12-13/PROJECT_VALUE.md). CORE, Operating Model, validator и workflows не изменялись. Исследование доставляется **тем же** PR #762; отдельного конкурирующего контура, реестра, prompt'а или workflow нет.

## 7. Воспроизведение

```bash
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/run_all.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/scripts/measure_event_windows.py
python3 verification/arena-w19-autonomous-turn-duration-2026-12-15/scripts/turn_policy_replay.py --out /tmp/w19-new-controlled-replay.json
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
