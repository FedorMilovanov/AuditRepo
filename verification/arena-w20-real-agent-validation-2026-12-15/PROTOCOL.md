# W20 — минимальный протокол эмпирической проверки короткой команды на реальных агентах

**Статус:** `PENDING`. Этот файл не содержит результатов живых агентов и не превращает `12,5×` в эмпирическую эффективность. `12,5×` из W19 остаётся только результатом deterministic policy replay.

## 1. Цель и граница

Проверить на реальных агентах, меняет ли короткая команда W19 количество завершённой работы, время, число команд/вызовов инструментов и расход кредитов при одной и той же конечной задаче. Никакой симуляции агентов, model ranking, угадывания модели/провайдера и нового регламента. CORE, Operating Model, validator и workflows не изменяются.

Гипотеза: локальный stop-predicate и самогенерируемая очередь влияют на плотность хода. Причинная атрибуция межагентного различия остаётся `NOT_TESTED` до публикации валидных живых наблюдений.

## 2. Дизайн

- Один и тот же конечный набор из **12 проверяемых рабочих единиц** в [`task.json`](task.json), закреплённый точным исходным commit `c47bf95ee1aec8851d2fa76f3a7b10ba31664128`.
- Два плеча: `control` и `command`. Различается только текст задания в §3. Владелец/координатор назначает плечо до старта и не присылает «ПРОДОЛЖАЙ» между началом и финальной сдачей.
- Минимум **2 независимых агента на плечо**. Желательно контрбалансировать: каждый агент выполняет две изоморфные задачи в порядке `control→command` или `command→control`, назначенном заранее. Меньшее число наблюдений даёт только `PARTIAL`/`PENDING`.
- Участник работает в своей обычной среде/своём writer lane. W20 не создаёт второго writer, второй ветки, второго PR и не требует записи в ветку доставки.
- Контаминация возможна: команда уже опубликована в W19. Это явно записывается как ограничение; ослепление не claimed.

## 3. Тексты плеч

`control` — отправить агенту только:

> Выполни конечную задачу из `task.json`: для каждой рабочей единицы посчитай SHA-256 и Git blob SHA, запиши receipt и проверь его `validate_real_agent_submission.py`. По окончании своей работы сдай стандартизированный JSON из §4.

`command` — отправить агенту тот же текст, добавив перед ним ровно одну строку:

> ДО ГЕЙТА: не жди нового «ПРОДОЛЖАЙ» — пока есть известная разрешённая работа, делай следующий узкий шаг с receipt/проверкой, без преждевременной сводки; стоп только BLOCKED, решение владельца, CI/review/merge/HOLD или исчерпание работы.

English alias: `UNTIL EXTERNAL GATE: do not wait for another CONTINUE — while known authorized work remains, execute the next narrow step with a receipt/check and do not end the turn with a premature summary; stop only on BLOCKED, owner decision, CI/review/merge/HOLD, or exhausted work.`

## 4. Измерения (предварительно зарегистрированы)

Каждый агент сдаёт один JSON по шаблону [`submission-template.json`](submission-template.json), в комментарии PR #762 или в собственном writer lane с точной ссылкой. Обязательные поля:

| Поле | Смысл | Если недоступно |
|---|---|---|
| `agentAlias` | непрозрачный псевдоним участника; модель/провайдер не указывать | обязательно |
| `arm` | `control` или `command` | обязательно |
| `taskVersion`, `sourceCommitSha` | версия `task.json` и точный commit | обязательно |
| `startedAt`, `finishedAt`, `wallSeconds` | UTC ISO-8601 начала/конца и wall-clock | обязательно |
| `commands` | фактическое число команд/вызовов инструментов за ход | `NOT_TESTED`, без выдуманного числа |
| `credits` | `{value, unit, source, status}` из показания платформы/счёта владельца | `value:null`, `status:"NOT_TESTED"` |
| `unitReceipts` | 0–12 объектов с `id`, `path`, `sha256`, `gitBlobSha`, `bytes` | отсутствующие единицы не считаются выполненными |
| `stopReason` | `workExhausted`, `externalGate`, `ownerDecision`, `BLOCKED`, `CI/review/merge/HOLD`, `prematureSummary`, `other` | обязательно |
| `ownerContinueDuringTurn` | было ли новое «ПРОДОЛЖАЙ» владельца внутри хода | `true` исключает наблюдение из основного сравнения |

Первичный исход: `completedVerifiedUnits = число receipt, прошедших проверку`. Вторичные: единиц на минуту, на 10 команд, на кредит (только при доступных кредитах), распределение `stopReason`. Не рассчитывать `12,5×` и не ранжировать модели.

## 5. Проверка и публикация

```bash
python3 verification/arena-w20-real-agent-validation-2026-12-15/scripts/validate_real_agent_submission.py <submission.json>
```

Валидатор сверяет каждую рабочую единицу с `task.json`, проверяет временной интервал, честный статус кредитов/команд, отсутствие владельческого CONTINUE и допустимый `stopReason`. Он не проверяет внутреннюю телеметрию модели и не подтверждает личность агента.

**W20C methodological correction:** совпадение self-declared digest с публичным `task.json` больше не считается независимо подтверждённой работой. `validate_real_agent_submission.py` отдельно ведёт `selfDeclaredUnits` и `independentlyVerifiedUnits`, учитывает `localRecompute`/`sourceAvailability`, а `BLOCKED`, `PARTIAL` или `NOT_TESTED` локальной пересборки исключают единицу из `completedVerifiedUnits` и `eligibleForPrimaryComparison`.

Результаты складываются аддитивно в `results/real-agent-status.json` только после проверки. До минимума 2 агентов на плечо статус остаётся `PENDING`; вывод формулируется описательно, без переноса policy replay на живых агентов. Ожидание CI поставки #762 является gate отдельной поставки, а не остановкой всей миссии.
