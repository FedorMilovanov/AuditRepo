# VCM · Доставка и восстановление · ASTRO W01–W10

12 декабря 2026 года · [MASTER](../verified/MASTER_BUG_MATRIX.md) · [история изменений](../verified/CLOSURE_LEDGER.md) · [исходная волна 10 декабря](2026-12-10-publication-delivery-wave2.md) · [предыдущие расследования 8 декабря](2026-12-08-publication-reliability.md).

**Последний срез — [W10](#w10).** Более ранние результаты сохранены для воспроизведения.

**Начало работы для MAX.** Сверить текущие SHA перед изменениями. Сначала VCM-OUTCOME, затем VCM-INTENT и VCM-RETRY. Параллельно можно исправить VCM-QUOTE-ADMISSION, VCM-PRESENTATION и VCM-SLOT-DEADMAN в согласованных файлах. По VCM-EXECUTOR-CI и VCM-ACCEPTANCE сначала сравнить решения без отправок. VCM-SCHEDULE-DELIVERY закрывать последним, по реальным подтверждениям. Отдельная очередь, новый сервер, второй ledger, обязательный Windows или дополнительный бюджет не предусмотрены. MAX интегрирует, ASTRO проверяет. Это аудит с экспериментами, без разрешения на выпуск и без утверждения о внедрении.

**Решение владельца.** Подготовить → принять → поставить в очередь → доставить. На подготовке проверить источники, реальные права и авторство, факты, богословие, выбор обложки, редактуру и вид конечного материала. Сохранять историю. Принятая неизменная версия не проходит повторные правовые исследования, рецензирование или согласование каждого сообщения серии. Новый существенный дефект, смена содержания или отзыв ограничивают затронутый материал. Перед отправкой нужны наступившее разрешённое задание, верный проект и канал, неизменная доступная версия, технические полномочия, отсутствие отзыва, дубля и неясной прошлой попытки. После отправки сохранять точный результат. Не требовать формального поля вместо установления фактов и не выдавать выбор картинки за доказанное право. Успех измеряется своевременностью и тем, что видит читатель.

## W01 · Производственный срез и первопричины

[Код](https://github.com/FedorMilovanov/video-channel-manager/tree/2da4952af8a6bb0b88e62da7e2395ba49734f61f) · [LordChrist](https://github.com/FedorMilovanov/video-channel-manager/tree/fcd63d8a6ebfb2bcae5510c7653f34b7d5e2cdb4/content/telegram/lordchrist) · [Milovi](https://github.com/FedorMilovanov/video-channel-manager/tree/8a5bea9f44b69a44feae05f4b037fb381a2a941a/content/telegram/milovi-cake) · [Svodka](https://github.com/FedorMilovanov/video-channel-manager/tree/b7c060099036c2faf061209178c03d5b46c2edcf/content/telegram/svodka). Полный инвентарь на срезе — 47 YAML. Среди 604 полученных schedule runs отобраны уникальные id с created_at от 30 ноября 21:00 UTC включительно до 11 декабря 21:00 UTC исключительно. Доставка считается отдельно по published_at_utc, scheduled и verified.

| 1–11 декабря МСК | Запуски | Success | Failure |
|---|---:|---:|---:|
| Quote V6 | 63 | 58 | 5 |
| Quiz S04 | 42 | 37 | 5 |
| Charnock | 14 | 0 | 14 |
| Backlog / Poster / Secret Scan | 9 + 5 + 1 | 15 | 0 |

Все 14 отказов Чарнока содержали disabled. Из остальных 9 отказов не получили proof точного SHA и [один](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47008907839) отказался после смены MAIN. За этот период подтверждены 10 автоматических цитат и 4/6 наступивших квизов. 11 декабря [ранний запуск](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48704182948) в 06:13 МСК, следующий создан в 19:32, runner в 19:35, запись skipped в 19:36. Дедлайн 19:00. Текущий запуск мог успешно оформить пропуск. У Milovi в индексе 3 published / 20 pending, у Svodka Pilot 14 skipped, это состояния выпусков за весь период. Старые pending не означают разрешение публиковать.

8 декабря изменение YouTube #1210, SHA c59d7d13. Установка Pester 5.7.1 для Windows 5.1 завершилась ошибкой source до тестов. CI успешно завершён со второй попытки в 18:42 МСК. В промежутке не прошли [48053388129](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48053388129), [48054385209](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48054385209), [48073126665](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48073126665), [48086167771](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48086167771), [48094086537](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48094086537). Это пять отказов допуска. В первом случае job цитат завершён в 14:56:28, job квиза создан в 14:56:29. Тогда группа была общей для всего workflow, теперь QUIZ имеет отдельный admission. Нет свидетельства одной общей блокировки всех платформ. У Milovi, Svodka, LordChrist, TLP, VK и Instagram разные группы, но общий спрос на runners и зависимости от CI. Windows #1233 вызывает GitHub dispatch. Проверка ACTIVE_DUE_RUN подавляет резерв при любом незавершённом запуске этого workflow после due, включая ожидание runner. Резерв не обеспечивает автономность при выключенном ПК.

## W04 · Потребление GitHub Actions

12 декабря около 08:17–08:19 МСК. Два последовательных чтения, не атомарный снимок. Первый проход по 18 доступным репозиториям через GET actions/runs?per_page=50, jobs первой страницы до 12 незавершённых runs в каждом. Всего 588 строк runs. Ниже только проекты с незавершёнными runs. Второй проход отдельно через status=in_progress&per_page=100 по всем 18, затем jobs и статус каждого job. Числа столбцов не складывать между проходами.

| Проект | Queued, проход 1 | In progress, проход 1 | In progress, проход 2 |
|---|---:|---:|---:|
| Milovi_Cake | 8 | 0 | 0 |
| gb-is-my-strength | 10 | 0 | 3 |
| AuditRepo | 2 | 0 | 0 |
| TheLegendaryPoet | 18 | 2 | 13 |
| DeepMovieReview | 0 | 2 | 2 |
| video-channel-manager | 30 | 0 | 0 |

Первый проход дал 68 queued и 4 выполнявшихся, включая VCM 29 заданий PR и 1 scheduled. Из 29 заданий 24 приходятся на четыре матрицы CI по шесть заданий. [Анализ MAX по составу CI](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7644820051). Второй проход выявил 18 выполнявшихся jobs, в том числе семь длительных ожиданий TLP за пределами короткого списка свежих запусков. Первая выборка недостаточна для оценки загрузки аккаунта.

| VCM run | Событие | Queued jobs |
|---|---|---:|
| [48932702870](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48932702870) | schedule | 1 |
| [48929060177](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48929060177) | PR #1200 | 6 |
| [48929060162](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48929060162) | PR #1200 | 1 |
| [48929060147](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48929060147) | PR #1200 | 1 |
| [48928942266](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48928942266) | PR #1206 | 1 |
| [48928942261](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48928942261) | PR #1206 | 6 |
| [48928942132](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48928942132) | PR #1206 | 1 |
| [48927586260](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48927586260) | PR #1189 | 1 |
| [48927586216](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48927586216) | PR #1189 | 6 |
| [48926277754](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48926277754) | PR #1238 | 6 |

**Наблюдаемая стоимость ожидания.** На [примере TLP](https://github.com/FedorMilovanov/TheLegendaryPoet/blob/1a0b62763b9cb18cf57cbc42e54ad160f29f0a4d/.github/workflows/merge-certification.yml) два вида проверок ожидают чужие результаты на ubuntu-latest. Для семи всё ещё активных шагов взята общая консервативная отсечка 05:16 UTC. От каждого started_at до отсечки суммарно 25 570 секунд (7 ч 06 мин 10 с занятости, без учёта setup). Это не счёт за услуги и не гарантированный объём экономии.

| Job | Начало шага UTC | Секунд до отсечки |
|---|---|---:|
| [150455409303](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48919631572/job/150455409303) | 04:03:42 | 4338 |
| [150455409365](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48919631572/job/150455409365) | 04:12:04 | 3836 |
| [150473311144](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48920262930/job/150473311144) | 04:37:07 | 2333 |
| [150473311163](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48920262930/job/150473311163) | 04:38:23 | 2257 |
| [150457567818](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48919889846/job/150457567818) | 03:55:29 | 4831 |
| [150457652352](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48919022525/job/150457652352) | 04:27:44 | 2896 |
| [150457652405](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/48919022525/job/150457652405) | 03:51:21 | 5079 |

**Практическое решение.** Владелец TLP может заменить длинный опрос короткой агрегацией по факту окончания существующих QA с проверкой доверенного события, PR и точного SHA. При отсутствии доказательства не выставлять успех. Не запускать повторные браузерные тесты, не передавать секреты PR. В VCM сравнить один baseline coverage с обычными тестами совместимости на остальных Python, отдельно оценить зависимые от платформы проверки, оставить полный проход при неизвестном составе изменений и на релизе. Сначала режим сравнения со старым CI, проверить на зафиксированных ошибках, что дефекты не пропускаются. Сохранить имена обязательных проверок. Метрики — runner-секунды по step, ожидание job и доставка в разрешённый срок. Доступный тариф, доля конкуренции и причина каждого простоя не установлены. Ускорение runner не создаст пропущенный cron. Изменения в чужие проекты не внесены.

## W02 · Порядок реализации и изолированные эксперименты

**Порядок работ.** В первую очередь исключить ложное доказательство отсутствия отправки. До этого расширение автоповторов создаёт риск дублей. Параллельно можно сократить время блокировки и улучшить отчёт. Далее восстановление, отделение сертификации и эксплуатационная проверка. Нумерация ниже задаёт порядок исполнения внутри существующих направлений. Новая очередь задач не требуется.

### 1. Безопасность результата отправки · P0

Проверено изолированными вызовами фрагментов Python из указанного SHA, без сети. Синтетические ответы и адаптеры, без запуска целого workflow. Это демонстрация достижимых ветвей кода. Факт реального дубля в production не установлен.

| Вход | Получено сейчас | Требуемый результат |
|---|---|---|
| Адаптер send_poll_once отметил приём и выбросил ValueError | not_dispatched, retryable=true → pending → strict_next_item снова выбирает запись | may_exist, повтор запрещён до сверки |
| Тот же опыт с RuntimeError | may_exist, retryable=false | сохранить |
| HTTP 200 с JSON без ok и с error_code=429 и result.message_id | confirmed_absent, retryable=true | противоречивый ответ → may_exist |
| HTTP 200 с незнакомым объектом без ok | confirmed_absent, retryable=false | may_exist |
| Явный отказ 429 с retry_after=75 или ConnectTimeout | V6 → failed, строгая очередь блокируется. Generic → pending, а backlog считает ambiguous | различать доказанное отсутствие эффекта, ожидание повтора и неопределённость |
| ReadTimeout после начала передачи или HTTP 503 | may_exist, V6 unknown | сохранить запрет повтора |
| Явный отказ 403 | failed | устранить доступ, не повторять по таймеру |

**Где исправить.** [Общий транспорт](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/telegram_transport.py#L52-L140), [generic CLI](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/telegram_multichannel_cli.py#L328-L394), [применение результата](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/telegram_multichannel_outcome.py), [цитаты V6](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/scripts/lordchrist_quote_v6_publisher.py#L408-L497).

- Убрать общий перехват ValueError как доказательство отсутствия отправки. Проверки до обращения к провайдеру отделить от вызова адаптера. После входа в отправку только явное доказательство отсутствия эффекта разрешает no-effect. Неизвестное исключение, несогласованные поля, ошибка разбора или проверки ответа оставляют may_exist. Проверять совместимость HTTP-статуса, ok, error_code и отсутствия противоречащего result. Проверить и другие вызовы общей функции.
- В tests/test_telegram_multichannel_cli.py на валидной fixture с сохранённым intent подменить send_poll_once функцией, которая увеличивает счётчик принятых сообщений и бросает ValueError. Вызвать _send_exact_payload, apply_provider_outcome, перезагрузить ledger и вызвать strict_next_item. После исправления счётчик остаётся 1, запись не переизбирается. Повторить с RuntimeError и настоящим объектом httpx.Response через тестовый транспорт. Проверить также ошибку валидации до вызова со счётчиком 0.
- Воспроизводимый пример для транспорта — mutation=True, HTTP 200, тело `{"error_code":429,"result":{"message_id":42}}`. Противоречивый ответ не должен разблокировать повтор. Ни один timer, restart или истечение срока не доказывают отсутствие эффекта.

### 2. Сократить блокировку · VCM-QUOTE-ADMISSION и VCM-CHARNOCK-READBACK

[Цитаты](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows/lordchrist-quote-v6-publisher.yml) и [Чарнок](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows/lordchrist-charnock-scheduled-reissue.yml) занимают общую группу на уровне workflow. 12 декабря [цитаты](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48922971982) ждали runner 33 мин 51 с, после чего выяснили, что ещё рано. В следующем наблюдении [Чарнок](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48923910607) имел queued job без runner с 06:38:56 МСК, а [цитаты](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48932702870) с 07:47:55 находились pending без job. Это согласуется с сериализацией. Само по себе не доказывает исчерпание тарифа. Время ожидания runner может превысить timeout-minutes исполняемого job.

- Перенести concurrency с workflow на job, меняющий состояние. Взять [образец QUIZ](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows/lordchrist-quiz-series-04-poster.yml#L52-L145). Пустые, слишком ранние, уже доставленные и штатно выключенные задания завершать до захвата writer. Для простых флагов использовать job.if до выделения runner. Исключить ожидание CI под writer, включая повторную проверку V6 после intent. Сохранить queue: max и cancel-in-progress: false для мутаций.
- У Чарнока сохранить независимую проверку уже существующей квитанции при запрете новых отправок. MAIN уже различает readback_only и require_approved=not readback_only. Проверить отдельно обе ветви с фиктивным receipt. Не открывать отправку и №13. 14/14 исторических ошибок disabled не означают 14 отказов провайдера.
- В writer заново получить защищённую ветку, проверить актуальные разрешения, отзыв, лимит канала, digest, дедлайн и отсутствие конфликта. Сериализовать запись намерения, однократное действие и фиксацию исхода. Конфликт записи до отправки → перечитать и пересчитать. После отправки → восстановить исключительно результат. Сохранить запрет force-push.
- Job-level concurrency всё ещё может ожидать runner уже внутри группы. Измерить это отдельно. Не обещать полного устранения задержки одной перестановкой YAML. Не дробить один общий writer по названиям материалов без доказательства безопасной записи и общих лимитов.

### 3. Восстановление без повторной отправки

[QUIZ](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows/lordchrist-quiz-series-04-poster.yml#L634-L714) и V6 сохраняют intent до последней проверки MAIN. Если она падает, шаг отправки пропущен и исход провайдера может отсутствовать.

- Вынести длительные проверки до intent. При штатном отказе финальной проверки сформировать связанный с intent исход not_dispatched только если эта попытка доказуемо не вошла в отправку. Сверить ID, attempt, payload, актуальное состояние и отсутствие другого владельца. При аварийном завершении без доказательств — сверка, без автоматического сброса.
- Для verified и сбоя push использовать уже сохранённый outcome и существующий reconcile-outcome без POST. Проверить устойчивость к недоступности архива и истечению 30 суток. Отсутствие артефакта не подтверждает отсутствие публикации.
- Для доказанно временного no-effect после шага 1 сохранить код причины, разрешённое время следующей попытки и ограниченный счётчик в существующей истории попыток. Generic теряет retry_after_seconds при построении outcome, V6 игнорирует retryable. Предложение для пилота — максимум две дополнительные попытки при последующих разрешённых запусках, с учётом Retry-After, дедлайна и повторной проверки полномочий. Не спать под writer. Истёкшее разрешение не продлевать.
- В [backlog](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/scripts/lordchrist_telegraph_backlog.py#L236-L320) различать валидный pending с not_dispatched/confirmed_absent и противоречивую запись. Сохранять строгость #1235 для pristine pending/impossible. Проверять доказательства попытки и отсутствие идентификаторов отправленного сообщения. Windows Test-Pristine не ослаблять. Он сознательно исключает повторные попытки.
- Сохранить порядок зависимой серии. Для независимых материалов разрешать обход только при явно утверждённой политике, доказанной независимости и соблюдении лимитов канала. Не снимать межпоточный guard глобально. Для wave_engine проверить границы плана, так как terminal outcome останавливает последующие операции внутри одного плана. Не объединять независимые проекты в один атомарный пакет.

### 4. Отделить production от несвязанных изменений · VCM-SCHEDULE-DELIVERY

8 декабря [первая попытка CI](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48010191359/job/147293941389) упала на Install Pester 5.7.1. На этом SHA пять запусков Telegram не дождались допуска. [Пример](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48086167771). Это не пять доказанных пропусков. Фильтр [quality gate](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/telegram_github_quality_gate.py) проверяет текущий MAIN и исторически успешный run на этом SHA. Он сам по себе не является механизмом отзыва.

1. Минимальный шаг — устранить повторное скачивание нестабильных зависимостей без контроля, проверять фиксированную версию и целостность Pester, ограниченно повторять только установку. Сохранить реальные тесты. Замерять отдельно очередь CI и длительность тестов.
2. На одном направлении в режиме чтения сравнить действующий gate и решение по последней сертифицированной версии. Взять существующий реестр исполнителей, проверить полноту состава зависимостей, workflow, lock-файлы, actions и правила допуска. Не использовать произвольный последний зелёный коммит. Не доверять изменённому workflow при выдаче секретов.
3. Разрешать старый SHA только при доказанной совместимости схем, релиза, текущих прав и неизменности доверенного механизма запуска. Сверять актуальные HOLD, отзыв, профиль, payload и target непосредственно перед отправкой. Если политика недоступна, остановить затронутое направление. При изменении критичного компонента без совместимого разрешённого исполнителя — отказ. Проверить, что отзыв блокирует и устаревшие queued runs. Отдельно проверить deployment workflow SHA и executor SHA в provenance.
4. Переключение только после наблюдения решений без отправок и ревью MAX. Откат — вернуть строгий gate для новых попыток, не переписывать ledger и не воспроизводить старый intent.

### 5. Закрыть потерянные слоты · VCM-SLOT-DEADMAN

1–11 декабря МСК, по времени создания GitHub, 134 scheduled runs, 110 success, 24 failure. Из ошибок 14 disabled, 9 без актуального CI, 1 смена MAIN. По ledger отдельно 10 автоматических цитат и 4/6 наступивших квизов. Пропущены [1 декабря](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/46703843619) и [11 декабря](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48826094758). В обоих окнах 10:00–16:00 UTC в репозитории создано ноль scheduled runs. Всех событий 1 декабря было 57, 11 декабря — 0. На 11 декабря запуск создан в 19:32 МСК, затем успешно оформил skip. Увеличение timeout и исправление CI не вернут этот слот.

- В существующем отчёте сопоставить ожидаемые разрешённые слоты с квитанциями по release, ID и времени. Для квизов брать даты из runtime, для цитат — из расписания и действующих разрешений. Использовать время последней успешной проверки и смотреть назад через пропущенные дни. Не полагаться на попадание самого отчёта в конкретную минуту.
- Показывать последний прогресс, возраст, конкретную причину, допустимое действие и ссылку на run. Разделить отсутствие запуска, ожидание runner, ожидание writer, CI, HOLD, отказ до отправки, неизвестный исход, просрочку и подтверждение. Привязка cron к run без явных данных остаётся оценкой.
- Датированные материалы по истечении — зафиксированный пропуск и решение редактора. Самостоятельные материалы — следующий разрешённый слот только при наличии такой политики. Серии — перенос с сохранением порядка только в рамках полномочий. Старые skipped не переписывать. При отсутствии Actions нет независимого немедленного сигнала, восстановление видимости возможно при первом следующем запуске. Windows-резерв остаётся опциональным и зависит от Actions.

### 6. Приёмка для MAX и независимой проверки ASTRO

Проверять на фиктивных адаптерах, двух направлениях A/B и копии состояния. Номера соответствуют заданию владельца. Это план полного прогона.

| № | Сбой | Обязательное наблюдение |
|---|---|---|
| 1, 2 | Зависание A, долгая очередь runner | B с независимым состоянием завершается при наличии runner. Ожидание admission A не удерживает writer. Для общей ветки соблюдена сериализация, возраст виден |
| 3, 7, 8 | Падение адаптера, 403, 429, ConnectTimeout, ReadTimeout, 503 | B работает. Пауза ограничена областью прав. Повтор только после доказанного отсутствия эффекта и допустимого срока |
| 4, 5 | Красный посторонний PR, новый MAIN, отзыв версии | Несвязанный PR не лишает допуска. Совместимая версия работает. Отзыв и несовместимость запрещают отправку даже старому запуску |
| 6, 10 | Одновременные слоты, два запуска одного ID, конфликт push | По одному подтверждённому эффекту на разрешённый ID. Нет потери чужой записи или превышения лимита |
| 9 | Нет события до закрытия окна | Следующий запуск показывает пропуск. Запрещённого backfill нет |
| 11, 12 | Ответ потерян после приёма, остановка до/после intent, после POST и до push | Число принятых сообщений не растёт при рестарте. При подтверждении восстановлена точная запись, иначе удерживается неопределённость |
| 13 | Баг исправлен | Точечное возобновление после повторной проверки полномочий, без пересоздания очереди |
| 14, 15 | ПК и агенты недоступны | Только штатное облачное расписание и разрешённые записи. Для production отдельно подтвердить источник, отсутствие ручного участия и публичный результат |
| 16 | Квота исчерпана | Облачная работа прекращается, исходные задания сохранены. После восстановления весь интервал попадает в отчёт, повторов вслепую нет |
| 17 | Отключено A | Новых отправок A нет, сверка старых квитанций доступна, B работает |

**Эксплуатационное доказательство.** Сопоставлять одинаковые окна до и после. Для каждого направления показывать наступившие разрешённые слоты, доставленные вовремя, поздние, пропущенные, неизвестные и дубли. Отдельно основания исключений, provider receipt и независимая публичная проверка. Измерять p50/p95 задержек при достаточной выборке, минуты runner на доставку, количество пустых writer jobs. Для двух оставшихся дат S04 показывать абсолютные числа. Любой подтверждённый дубль, отправка при отзыве или потеря чужого состояния прекращает расширение пилота. Новые расходы не разрешены, фактический доступный лимит и влияние соседних репозиториев не подтверждены.

## W03 · Результат для читателя и сокращение проверок

**Граница доказательства.** Публичный виджет №1652 вернул HTTP 403 в доступном браузере. Визуальный результат в клиенте и видимость обложек не подтверждены. По [защищённым отправкам](https://github.com/FedorMilovanov/video-channel-manager/tree/fcd63d8a6ebfb2bcae5510c7653f34b7d5e2cdb4/content/telegram/lordchrist) и штатному рендереру:

- №1635, 1638, 1640, 1642, 1643, 1645, 1647, 1648, 1651, 1652 — у 10/10 совпали текст, версия payload и целевой канал с сохранённой отправкой. В воспроизведённом HTML каждой один жирный фрагмент и два курсивных, включая автора. Перед автором в этих версиях один LF, перед хэштегами два. Историю не переписывать. У 7/7 следующих V6 уже два LF перед автором, сохранены выделения, не обнаружены двойные обычные пробелы, хвостовые пробелы перед LF или тройные LF.
- Квизы №1639, 1641, 1646, 1649 — в 4/4 архивных outcome совпали канал, message_id, intent и digest соответствующего runtime. Это не проверка клиентского показа объяснения после голосования.

**MOVE / REMOVE.** [V6 prepare и send](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/scripts/lordchrist_quote_v6_publisher.py#L373-L421) оба вызывают [semantic gate](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/scripts/lordchrist_quote_v6_semantic_gate.py#L82-L157). Все 18 записей активации используют owner publish-first. На семи оставшихся материалах два вызова штатной функции с локальными копиями ответов GitHub дали 28 обращений к адаптеру для двух уникальных URL — PR #1148 и комментария 7287596085. Это 4 GET на успешный путь одной цитаты. Вторая пара идёт уже после сохранённого intent. Вновь проверяются происхождение, rights_clearance и минимальная длина четырёх редакторских пояснений. Повторной независимой рецензии для этой группы нет. Доказана внешняя зависимость, частота фактических отказов из-за неё не установлена.

Обрабатывать смысл, источник, права и исторический PR при принятии конкретной версии один раз. В существующей активации связать принятую версию с итоговым payload. Сейчас перед удалением сетевой проверки нужно явным образом сохранить возможность актуального отзыва. Не считать недоступность GitHub разрешением. Затем убрать повторное чтение исторического обсуждения из prepare/send. При изменении содержания переоткрывать только изменённый материал. Согласовать [локальные инструкции](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/content/telegram/lordchrist/AGENTS.md) и описание semantic gate с разделением подготовки и исполнения. Правила ручного копирования Android не переносить в API.

**MERGE / SCOPE.** [Чарнок, календарь V3](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/content/telegram/lordchrist/telegraph-v1/charnock/charnock-recovery-calendar-v3-20261124.json) содержит семь release_approval=null. На 12 декабря прошли пять дат, среди них отдельный HOLD №13. Остаются №08 15 декабря и №10 18 декабря. №09 исключён. [Код](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/lordchrist_charnock_reschedule.py#L164-L285) привязывает исполнение к SHA всего календаря, включая approvals, а локальную идентичность слота формирует без release_approval. Изменение одного согласования меняет общий SHA. Проверка двух receipt в require_v3_release сводится к непустым строкам. Их отсутствие не доказывает отсутствия прав, а заполнение не заменяет содержательную приёмку. Действующий запрет запуска сохраняется.

При подготовке связать принятое содержание, обложку и анонс с существующей версией материала. Отделить календарную дату от решения о содержании. Перенос в разрешённых границах меняет слот, сохраняя исходную идентичность материала и защиту от повторного выпуска. Удалять двойное требование доказательств только после сопоставления с фактически принятыми решениями. Не присваивать автоматически разрешение оставшимся статьям. Согласовать старый runbook 12:00 и актуальный V3 12:05–13:59. Оставить самостоятельную сверку уже отправленного, даже когда отправка выключена.

**KEEP / SIMPLIFY.** [Проверка Чарнока](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/lordchrist_charnock_reschedule.py#L1058-L1098) проверяет ID, канал и ссылку. В изоляции штатные _PublicWidgetEvidence + _prove_new_public_post приняли виджет с единственной буквой X и верным URL вместо анонса. Неверный URL отклонён. Это пробел проверки, не доказательство порчи живой публикации. Использовать уже полученный result и принятый текст для сравнения текста и разметки, включая диапазон ссылки и её адрес. Переиспользовать действующую проверку выделений с учётом того, что formatting_entities_match обрабатывает лишь bold, italic и blockquote. Не добавлять ещё один сетевой барьер. Подтверждённый message_id сохранять даже при расхождении. Исправлять существующий пост в разрешённых границах, без второго POST публикации. Отдельно проверять фактическое превью/медиа там, где они требуются, по доступному readback. При недоступности виджета не считать вложение потерянным и не отправлять повторно.

**Наблюдаемое ожидание.** [Чарнок](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48923910607) получил job в 06:38:56 МСК, runner в 07:58:27, завершился в 07:58:40 с disabled. [Цитаты](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48932702870) созданы 07:47:55, job появился 07:58:41. Сначала проверять режим до runner и общего writer. Это 10 мин 46 с до создания job цитат, без доказанной потери публикации — окно ещё не открылось.

**Приёмка исполнителями.** Повторить один принятый материал при недоступном архивном PR и актуальном разрешении, перенос одного слота без повторной приёмки обложки, HOLD №13 рядом с независимым разрешённым материалом, отзыв после постановки, ответ с потерянным жирным/курсивом, обрезанным абзацем, перемещённой ссылкой или пропавшей подписью. Критерии — остальные разрешённые записи выходят, отзыв соблюдён, каждое принятое сообщение сохраняет свой ID, дефект оформления не создаёт дубля. В production отдельно показать реальный пост, время, канал и соответствие принятому виду, включая вложение.

## Передача и оставшиеся исследования

При проверке актуальности начинать с [#997](https://github.com/FedorMilovanov/video-channel-manager/issues/997), [#1009](https://github.com/FedorMilovanov/video-channel-manager/issues/1009), владельцев активных PR #1200, #1236 и #1238, свежего MAIN и состояния. Два отчёта включены в этот файл с уточнениями по дате. [Обсуждение W02](https://github.com/FedorMilovanov/AuditRepo/pull/729#issuecomment-7644864030) и [W03](https://github.com/FedorMilovanov/AuditRepo/pull/729#issuecomment-7645046534) оставлены для истории. Решения по закрытым строкам находятся в [журнале](../verified/CLOSURE_LEDGER.md). Не считать этот отчёт назначением второго интегратора.

Для Milovi, Сводки, Shorts, VK, YouTube, Instagram и RUTUBE получить по одному разрешённому примеру каждого действующего пути, установить источник события, зависимость от локального устройства, общий ресурс, подтверждение результата и способ восстановления. В 47 YAML не найден отдельный издатель RUTUBE. У YouTube проверен шаблон однократной записи с повтором GET при локализации. Сквозная автономность этих направлений не доказана. Не переносить выводы Telegram автоматически.

## Воспроизведение P0 без провайдера

Python 3.12, pydantic 2 и httpx. Запускать только в проверенной копии VCM 2da4952af8a6bb0b88e62da7e2395ba49734f61f из корня. Номера строк относятся только к этому SHA. Код извлекает определения из локального исходника, адаптер и обязательные предусловия заменены тестовыми функциями. Никаких токенов, HTTP или записи реального состояния. Не запускать против произвольного дерева. Для исправленной версии перенести сценарий в штатные тесты из §1.

```python
from __future__ import annotations
from datetime import datetime, UTC
from pathlib import Path
from types import SimpleNamespace as N
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator
from html.parser import HTMLParser
import re, httpx, time

def fragment(name, start, end):
    lines = Path("src/video_channel_manager/" + name + ".py").read_text().splitlines()
    exec(compile("\n".join(lines[start-1:end]), name, "exec"), globals())

fragment("telegram_transport",31,140)
fragment("telegram_multichannel_state",21,100)
fragment("telegram_multichannel_state",607,617)
GenericSendReceipt = Any
fragment("telegram_multichannel_outcome",16,104)
fragment("telegram_multichannel_cli",291,406)
require_execution_not_held = _require_runtime_profile = _require_release_target = lambda *a: None
verify_persisted_intent = _token = _configured_max_publication_lag_minutes = lambda *a: None
GenericMessagePayload, GenericPollPayload = str, int
verify_dispatch_against_release = lambda *a: N(payload=1)
calls = []
def send_poll_once(*a, **kw):
    calls.append("accepted")
    raise err("synthetic after effect")
for err in (ValueError, RuntimeError):
    pid, sha = "example", "sha256:" + "a"*64
    e = N(target=None, publication_id=pid, provider_payload_sha256=sha, intent_id="i"*16)
    row = GenericLedgerEntry(publication_id=pid, provider_payload_sha256=sha)
    row.intent_id, row.state, row.provider_effect = e.intent_id, "dispatching", "may_exist"
    led = N(entries={pid:row})
    out = _send_exact_payload(None,None,led,e)
    print(err.__name__, calls[-1], out.provider_effect, out.retryable)
    if out.retryable:
        apply_provider_outcome(led,e,out)
        print(row.state,strict_next_item(N(items=[e]),led)[1])
class Fake:
    def post(self,*a,**kw):
        return httpx.Response(200,json={"error_code":429,"result":{"message_id":42}})
try:
    _api_call(Fake(),api_base="https://invalid.invalid",token="fixture",method="sendMessage",mutation=True,payload={})
except TelegramApiError as e:
    print("conflict",e.provider_effect,e.retryable)
```

Получено при контрольном прогоне 12 декабря

```text
ValueError accepted not_dispatched True
pending next pending publication
RuntimeError accepted may_exist False
conflict confirmed_absent True
```

## W05 · Изоляция, перезапуск и точные границы окна

Два дополнительных опыта на том же SHA. Запускать блоки отдельно из корня VCM с Python 3.12. Из локального кода извлечены указанные определения. Входные разрешения и загрузка подтверждённого состояния заменены фикстурами, сеть не вызывается. Эти эксперименты не доказывают обход защиты workflow.

### Повтор одного intent в чистой рабочей копии

Для обычной публикации (не audio) _send_persisted_once использует локальные файлы claim и outcome. Два вызова на одном каталоге оставляют один принятый эффект. Третий вызов с тем же конвертом и моделируемым тем же допущенным состоянием в новом каталоге увеличивает счётчик до двух. Это граница гарантии самой функции. Штатный QUIZ дополнительно проверяет защищённый ledger, строгую последовательность и общий writer. Подтверждённого двойного POST в production нет. Для VCM-INTENT не добавлять автоматический повтор команды send-once с сохранённым конвертом. Рестарт должен сначала восстановить исход по неизменному ID. Если исход отсутствует и вызов мог произойти, нужна сверка. Автотест для MAX — две изолированные рабочие копии с настоящей тестовой Git-веткой, конфликт записи, завершение процесса сразу после принятия запроса и до сохранения результата. Убедиться, что после повторного запуска всего workflow счётчик провайдера остался 1.

```python
from __future__ import annotations
from pathlib import Path
from types import SimpleNamespace as N
import ast, tempfile, hashlib, os
src=Path('src/video_channel_manager/telegram_multichannel_cli.py')
names={'_local_dispatch_paths','_write_atomic_outcome','_send_persisted_once'}
for fn in ast.parse(src.read_text()).body:
    if isinstance(fn,ast.FunctionDef) and fn.name in names:
        exec(compile(ast.Module(body=[fn],type_ignores=[]),str(src),'exec'))
require_execution_not_held = _require_runtime_profile = _require_release_target = lambda *a: None
load_ledger = verify_persisted_intent = lambda *a: None
GenericAudioPayload = str
verify_dispatch_against_release = lambda *a: N(payload=1)
env=N(intent_id="example-123456789",target=None,model_dump_json=lambda **kw:"{}")
accepted=[]
def _send_exact_payload(*a):
    accepted.append(1)
    return env
with tempfile.TemporaryDirectory() as t:
    for folder in ['first','first','clean-copy']:
        p=Path(t)/folder
        try:
            _send_persisted_once(None,None,p/'ledger.json',env,p/'export.json')
        except ValueError as exc:
            print(str(exc))
        print(folder,len(accepted))
```

### Граница свежести и область блокировки

При слоте 11 декабря 13:00 МСК и лимите 360 минут за секунду до начала вернулось publication_not_due, в начале и на 21 599-й секунде publication_fresh, на 21 600-й publication_too_stale. На дате следующего элемента старый pending переходит в skipped, старые skipped и published уже пропускаются. Для unknown, dispatching и failed следующий элемент не выбирается. Это ограничение одной строгой серии. Для VCM-RETRY особенно важно различать failed с доказанным отсутствием эффекта и неизвестный исход. Приёмка — исправить временную ошибку без перевыпуска всей серии. Независимую серию проверять отдельным контрольным заданием. Не разрешать обход зависимого элемента одним лишь возрастом записи.

```python
from __future__ import annotations
from datetime import datetime,UTC,timedelta
from dataclasses import dataclass
from zoneinfo import ZoneInfo
from types import SimpleNamespace as N
from pathlib import Path
import ast
DEFAULT_MAX_LAG_MINUTES=360
for name in ['telegram_multichannel_state','telegram_publication_freshness']:
    src=Path('src/video_channel_manager/'+name+'.py')
    for fn in ast.parse(src.read_text()).body:
        if isinstance(fn,(ast.ClassDef,ast.FunctionDef)) and fn.name in {
            'publication_window','FreshnessDecision','publication_deadline','publication_freshness',
            'strict_next_item','skip_expired_pending_by_freshness'}:
            exec(compile(ast.Module(body=[fn],type_ignores=[]),str(src),'exec'))
require_execution_not_held = verify_ledger_against_release = lambda *a: None
start=datetime(2026,12,11,10,tzinfo=UTC)
r=N(timezone="Europe/Moscow",items=[N(publication_id='a',scheduled_at=start),N(publication_id='b',scheduled_at=start+timedelta(days=2))])
for delta in [-1,0,21599,21600]:
    print(delta,publication_freshness(r,'a',now=start+timedelta(seconds=delta)).reason)
for state in ['pending','unknown','dispatching','failed','skipped','published']:
    led=N(entries={'a':N(state=state),'b':N(state='pending')})
    skipped=skip_expired_pending_by_freshness(r,led,now=start+timedelta(days=2))
    item,reason=strict_next_item(r,led)
    print(state,skipped,item.publication_id if item else reason)
```

## W06 · Что дошло до читателя и где теряется запись результата

**Срез 12 декабря.** В [дереве workflow](https://github.com/FedorMilovanov/video-channel-manager/tree/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows) 47 YAML, по API workflows 46 active, вручную отключён lord-god-instagram-carousel-cloud-20261116. Только пять файлов с schedule. Два служебных (backlog и secret-scan), три публикационных (Quote V6, Quiz 04 и Charnock с отдельным LORDCHRIST_CHARNOCK_RECOVERY_ENABLED). Статус active не доказывает разрешение на отправку. В текущих legacy Lordchrist, Shorts4, Milovi feed, Svodka scheduled publisher, TLP illustrated quiz и VK postponed wave нет собственного cron. Проверять отдельно внешний dispatch и уже созданные отложенные записи провайдера. Самостоятельные часы YouTube и RUTUBE из этого набора не следуют. Не включать расписания массово.

**Измерение.** GET actions/runs?event=schedule&per_page=100, от [47503084945](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47503084945) (05.12 09:13:02 UTC) до [48932702870](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48932702870) (12.12 04:47:55 UTC). Границы выборки неполные. 48 V6, 30 Quiz, 11 Charnock, 7 backlog, 3 старого Lordchrist, 1 secret-scan. Исторический запуск [48485922343](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48485922343) не доказывает наличие cron в текущем legacy YAML. Для каждого завершённого V6 прочитаны jobs и заключения шагов.

- 44 success. В 37 preflight успешен, запись intent и send пропущены (пример [48922971982](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48922971982)). В [строках 206–235](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows/lordchrist-quote-v6-publisher.yml#L206-L235) код 3 преобразуется в prepared=false и exit 0. Сюда могут входить повторные тики, закрытое окно и HOLD. По одним steps нельзя классифицировать все 37 и считать их пропущенными публикациями.
- 7 дошли до send. [48823512751](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48823512751) → №1652, [48578502513](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48578502513) → №1651, [48303726355](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48303726355) → №1648, [48109124807](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48109124807) → №1647, [47792859385](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47792859385) → №1645, [47629545519](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47629545519) → №1643, [47520136328](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47520136328) → №1642. У всех attempt 1. В [dispatches/v6](https://github.com/FedorMilovanov/video-channel-manager/tree/fcd63d8a6ebfb2bcae5510c7653f34b7d5e2cdb4/content/telegram/lordchrist/dispatches/v6) сопоставлены dispatch.json и outcome.json по publication_id, queue_digest, intent_id, run и attempt. 7 verified, 7 разных message_id, канал @lordchrist и соответствующие URL. Для оформления см. W03. Клиентский вид и отсутствие других копий на стороне Telegram требуют независимого наблюдения.
- 3 failure ([48086167771](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48086167771), [48053388129](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48053388129), [47958505612](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47958505612)) на первом Require verified current-main CI, send пропущен во всех трёх. Наличие готового материала в эти моменты не доказано. Ещё один queued на срезе. Для метрики своевременности сопоставлять уникальные разрешённые слоты с подтверждениями и временем, исключать резервные тики из знаменателя. В существующий summary выводить причину no-op, ближайшее допустимое окно и ссылку на результат без повторного согласования текста.

### VCM-INTENT · Два разных обрыва после Telegram

1. **Отказ архива.** [V6, строки 270–313](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows/lordchrist-quote-v6-publisher.yml#L270-L313). При наличии outcome обёртка возвращает 0 даже для неопределённого эффекта. Затем upload-artifact, затем commit/push. Оба условия проверяют только steps.send.outcome == 'success'. [GitHub применяет неявный success()](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions). Если upload завершится ошибкой, сохранение будет пропущено при уже возможном эффекте. Это вывод из семантики YAML, в трёх фактических отказах выше такой последовательности не было. Минимальное изменение по образцу legendary-poet-illustrated-quiz.yml — для persist явно !cancelled() && steps.send.outcome == 'success', проверить принадлежность локального результата текущему intent и сохранить как verified либо блокировку по его фактическому содержанию. Ошибка архива остаётся видимой. Не объявлять весь run успешным.
2. **Архив есть, push не подтверждён.** В успешном [48823512751](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48823512751) есть artifact 16544277475, lordchrist-v6-outcome-48823512751-1, 415 байт по API. В YAML retention 30 дней. Содержимое сверено по защищённому outcome, ZIP отдельно не проверялся. Поиск v6-outcome, dispatches/v6 и quote-v6-publication-ledger по 47 YAML даёт только сам publisher. Его действия publish, skip-blocked и миграция. Quiz 04 имеет reconcile-outcome. [Существующий обработчик Lordchrist](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/telegram_lordchrist_outcome_artifact.py#L170-L203) принимает другой workflow и префикс. Уточнение W02 §3 — для V6 готовый путь через этот обработчик не работает. Сохранять проверку происхождения.

**Воспроизведение.** Из корня Product указанной версии, Python без сети. Синтетически меняем conclusion на failure, оставляем заведомо неверный event для контрольной ветки. Выполнено. V6 отвергнут по пути, legacy проходит до проверки события. Это проверка маршрутизации, без имитации успешной проверки ZIP.

```python
from __future__ import annotations
from pathlib import Path
from types import SimpleNamespace
import re
s = Path("src/video_channel_manager/telegram_lordchrist_outcome_artifact.py").read_text().splitlines()
exec("\n".join(s[22:23]+s[24:25]+s[138:150]+s[169:284]))
rid = "48823512751"
assert artifact_name(rid, "1") != f"lordchrist-v6-outcome-{rid}-1"
for path, expected in [(".github/workflows/lordchrist-quote-v6-publisher.yml",
                        "source run is not the Lordchrist provider workflow"),
                       (SOURCE_WORKFLOW, "source Lordchrist run event differs")]:
    try:
        prove_lordchrist_provider_outcome_artifact(
            run_payload=dict(path=path, head_branch="main", status="completed",
                             conclusion="failure", run_attempt=1, event="schedule"),
            jobs_payload={}, artifacts_payload={}, source_run_id=rid,
            source_run_attempt="1", requested_publication_id="fixture",
            dispatch=SimpleNamespace(dispatch_mode="manual"))
    except ValueError as exc:
        assert str(exc).startswith(expected), exc
        print(exc)
    else:
        raise AssertionError(path)
```

**Реализация и приёмка для MAX.** Сначала перечитать удалённый ledger после неясного push. Совпадающий результат завершает восстановление без записи, несовпадение блокирует только этот intent. Если остался исходный intent, переиспользовать проверку артефакта с явно заданным профилем V6 и режимом сверки без send в текущем исполнителе. Проверять точный workflow, SHA, run/attempt, шаги, digest архива, адресата из dispatch, payload, очередь и идентичность результата. [Текущий outcome](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/scripts/lordchrist_quote_v6_publisher.py#L459-L496) не переносит published_at_utc из ledger. Для будущих результатов сохранить время с указанием источника, для старых не подставлять время восстановления. При нехватке доказательств, отмене, истечении архива или may_exist — адресная сверка у провайдера, никакого повторного POST. Обновлять только совпавшее состояние с проверкой версии и повторным чтением.

На тестовом адаптере оборвать upload, push до записи, ответ после push, подменить attempt, повторить сверку дважды, запустить соседнее независимое направление. Ожидание — один исходный POST, ноль POST при восстановлении, одна конечная запись либо явный локальный HOLD, чужие изменения сохранены, сосед доставлен. Эти проверки исправления ещё предстоят. После них сверить реальный разрешённый выпуск по каналу, видимому тексту, выделениям и времени.

## W07 · Пропущенные окна и воспроизведение ошибки backlog

**Проверка 1–11 декабря 2026 года.** Две страницы GET actions/runs?event=schedule&per_page=100, 200 различных ID от [45235585574](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/45235585574) до [48932702870](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48932702870). Фильтр по workflow и created_at внутри полуоткрытого окна в Москве. По каждому окну отдельно сверены публикации из защищённых ledger по workflow_run_id. Количество запусков внутри окна по порядку дат:

- Quote V6, 10:00–21:00 ежедневно с 1 по 11 декабря: 1, 0, 2, 4, 5, 5, 3, 3, 2, 1, 1. В 10 днях с запуском есть по одной подтверждённой автоматической цитате. 2 декабря окно пустое. Предыдущий [46812324817](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/46812324817) завершился в 08:04:24 МСК, следующий [46987207883](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/46987207883) создан уже 3 декабря в 01:39:46 МСК. Проверена [историческая граница](https://github.com/FedorMilovanov/video-channel-manager/blob/6e15cd37ddbfa9d9bdf63c7b994caee4a718aeb9/scripts/lordchrist_quote_v6_publisher.py#L226-L241). Внутри окна работали [46835640601](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/46835640601) Quiz и [46830883586](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/46830883586) Charnock. Потеряна возможность исполнения V6. Доступность всех допусков для конкретной карточки 2 декабря не доказана. Не создавать задним числом вторую публикацию.
- Quiz S04, 13:00–19:00 по нечётным дням 1–11 декабря: 0, 1, 2, 2, 2, 0. Все четыре окна с запуском дали подтверждение. В двух пустых окнах ledger явно содержит skipped/impossible до dispatch. 1 декабря melchizedek-greater, первый последующий [46703843619](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/46703843619) создан на 90 мин 01 с позже закрытия. 11 декабря one-sacrifice, [48826094758](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48826094758) опоздал на 32 мин 24 с. Предшествующий [48704182948](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48704182948) окончен в 06:14:06 МСК. Оба вопроса по Посланию к Евреям не содержат календарной привязки в формулировке. Это кандидаты на перенос при разрешении серии. Текущие skipped остаются историей. [Код](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/telegram_publication_freshness.py) ограничивает max_lag_minutes значением 360. Простая замена переменной на 480 сломает проверку. Даже гипотетические два часа дали бы лишь возможность запуска, без гарантии отправки и без разрешения на неё.
- Среди 14 подтверждённых публикаций интервал created_at → attempted_at_utc в 11 случаях менее минуты, у №1649 около 181 с. Для №1646 [47817373793](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/47817373793) до старта job прошло 21 мин 03 с, для №1647 [48109124807](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48109124807) — 26 мин 48 с. Во всех 14 интервал attempted_at_utc → published_at_utc около 3–7 с. Он включает внутренние операции. Эти времена не измеряют изолированно API Telegram или момент отображения в клиенте. Причина ожидания конкретного job по этим полям не устанавливается.

**VCM-SLOT-DEADMAN.** [Существующий отчёт](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/scripts/lordchrist_telegraph_backlog.py) берёт scheduled_at из pending-записи ledger, где этого поля нет. [Runtime v1](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/content/telegram/lordchrist/quiz/lordchrist-quiz-series-04-runtime.json) содержит обе даты. На состоянии [fcd63d8a](https://github.com/FedorMilovanov/video-channel-manager/blob/fcd63d8a6ebfb2bcae5510c7653f34b7d5e2cdb4/content/telegram/lordchrist/quiz/lordchrist-quiz-series-04-ledger.json) совпали 8/8 ID и provider_payload_sha256. Штатный рендер выдал published=4, pending=2, skipped=2, blocked=0, ambiguous=0, last_moscow=2026-12-09, source_status=complete, pending_window=undated[?..?]. Complete описывает читаемость источника. Пропуски учтены числом, причины и ID в этой строке отсутствуют.

**Воспроизведение без сети.** Корень Product 2da4952a, в state/ доступна копия защищённого дерева fcd63d8a для чтения. Последняя часть меняет только объект в памяти. На 12–16 декабря с неизменными pending получено future, future, mixed, mixed, expired. Функция сравнивает только дату. В 19:01 МСК 13 декабря она всё ещё дала бы future, если первый pending не обработан.

```python
import json
from datetime import date
from pathlib import Path
from scripts import lordchrist_telegraph_backlog as b
p = Path("content/telegram/lordchrist/quiz")
items = json.loads((p/"lordchrist-quiz-series-04-runtime.json").read_text())["items"]
ledger = json.loads((Path("state")/p/"lordchrist-quiz-series-04-ledger.json").read_text())
e = ledger["entries"]
assert {x["publication_id"] for x in items} == set(e)
assert all(x["payload"]["provider_payload_sha256"] == e[x["publication_id"]]["provider_payload_sha256"] for x in items)
s = b._summarize_entries_dict(e, channel="@lordchrist")
s["pending_window_status"] = b._pending_window_status(s, date(2026,12,12))
print(b._render_lane("quiz_s04",s))
print([(x["scheduled_at"],e[x["publication_id"]]["state"]) for x in items])
for x in items:
    e[x["publication_id"]]["scheduled_at"] = x["scheduled_at"]
s = b._summarize_entries_dict(e, channel="@lordchrist")
print([b._pending_window_status(s,date(2026,12,d)) for d in (12,13,14,15,16)])
```

**Минимальный пакет MAX.** В существующем read-only отчёте сопоставить S04 с runtime по release_id и digest по образцу [select_series04_runtime](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/src/video_channel_manager/lordchrist_quiz.py), используя уже полученный git ref. Не копировать даты в ledger. Если активация отозвана или привязка неверна, вывести локальную причину и продолжить другие разделы. Для ближайшего слота переиспользовать publication_deadline и publication_freshness с точным временем. Отдельно вывести ID пропущенных, срок, last_error и наличие попытки без повторной отправки. Для V6 считать окно по местной дате, показывать отсутствие квитанции отдельно от отсутствия запуска. В [backlog workflow](https://github.com/FedorMilovanov/video-channel-manager/blob/2da4952af8a6bb0b88e62da7e2395ba49734f61f/.github/workflows/lordchrist-release-backlog.yml) сейчас contents:read. Если нужны данные Actions, достаточно actions:read, при недоступности диагностики оставить причину неизвестной. Выводить итог в существующий summary и первую строку notice. Не добавлять отдельный планировщик.

**Критерии.** На этом срезе показать 13 и 15 декабря, 13:00 МСК, и два истёкших ID. Проверить 12:59:59, 13:00, 18:59:59, 19:00 МСК для одной даты. При отсутствии тиков несколько дней отобразить все пропуски на первом чтении. При unknown не предлагать перенос до сверки. Ошибка одной серии не гасит другие секции. Последующие backlog запуски [46795919788](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/46795919788) и [48898562448](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48898562448) созданы спустя 10 ч 33 мин и 7 ч 31 мин после соответствующих дедлайнов. Поэтому конкретный пропуск нужно показывать уже при skip-expired в текущем summary исполнителя. Backlog остаётся повторной сверкой. До появления нового запуска GitHub этот механизм не гарантирует немедленного уведомления.

## W08 · Проверка исправления MAX и исполнение по площадкам

На 12 декабря [MAIN 535529ff](https://github.com/FedorMilovanov/video-channel-manager/commit/535529ffa85e2949643b89a2aa55f45de1fa512c) включает [#1236](https://github.com/FedorMilovanov/video-channel-manager/pull/1236). [Запрос MAX](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7645610276) и [ответ ASTRO](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7645652942). Выводы W01–W07 привязаны к прежним срезам.

### VCM-OUTCOME · Проверка кандидата #1239

[da36bbfa](https://github.com/FedorMilovanov/video-channel-manager/pull/1239/commits/da36bbfaf002a4232fb11e0d2c85a43f2c134da4) против 535529ff. Изолированно выполнены функции из обеих версий с заменой допуска и провайдера тестовыми объектами. Это проверка конкретных переходов, без полного pytest или hosted CI.

- После имитации принятого poll и ValueError MAIN вернул not_dispatched и снова pending. Кандидат даёт may_exist, retryable=False, unknown и блокирует повтор. При RuntimeError обе версии блокируют повтор. Шесть противоречивых ответов в кандидате дают may_exist. В контролях 400/403 сохраняют confirmed_absent без повтора, 429 сохраняет confirmed_absent с повтором и 75 секундами в исключении, 503 остаётся may_exist. Перенос интервала в очередь — отдельное VCM-RETRY.
- Регрессия доступности. Настоящий send_photo_once читает отсутствующий файл до создания клиента. При нуле запросов MAIN даёт pending, кандидат unknown. Флаг provider_invoked означает вход в адаптер. Проверить локальный файл до возможного POST, типизировать доказанный локальный отказ. При первом запуске без предыдущего эффекта изолировать повреждённое вложение и возобновить по тому же ID после восстановления точных байтов. Не очищать неопределённый старый intent при рестарте. Проверить illustrated poll, audio, video, несовпадение размера и digest, исчезновение файла между проверками. После возможной передачи сохранять may_exist. Не откатывать общее исправление P0.
- Обе версии принимают True как message_id 1 и 42.9 как 42. Это воспроизведение функции _message_id, не свидетельство реальных повреждённых ответов. Требовать положительный int без преобразования, иначе сверка без повтора. Проверить также формирование URL и выбор адресата при readback.

Воспроизведение для da36bbfa из корня проверенного дерева без credentials и без файла missing-test-image.png. В 535529ff заменить окончания фрагментов 159 → 140 для telegram_transport и 412 → 406 для CLI. Все операции локальны. Проверки полного ledger после перезапуска остаются за интеграционными тестами.

```python
from __future__ import annotations
from datetime import datetime, UTC
from pathlib import Path
from types import SimpleNamespace as N
from typing import Any, Literal
from pydantic import BaseModel, ConfigDict, Field, model_validator
from html.parser import HTMLParser
import re, httpx, time

def fragment(name, start, end):
    lines = Path("src/video_channel_manager/" + name + ".py").read_text().splitlines()
    exec(compile("\n".join(lines[start-1:end]), name, "exec"), globals())

fragment("telegram_transport",31,159)
fragment("telegram_multichannel_state",21,100)
fragment("telegram_multichannel_state",607,617)
fragment("telegram_multichannel_state",948,962)
GenericSendReceipt = Any
fragment("telegram_multichannel_outcome",16,104)
fragment("telegram_multichannel_cli",291,412)
require_execution_not_held = _require_runtime_profile = _require_release_target = lambda *a: None
verify_persisted_intent = _token = _configured_max_publication_lag_minutes = lambda *a: None
GenericMessagePayload, GenericPollPayload = str, int
verify_dispatch_against_release = lambda *a: N(payload=1)
calls = []
def send_poll_once(*a, **kw):
    calls.append("accepted")
    raise err("synthetic after effect")
for err in (ValueError, RuntimeError):
    pid, sha = "example", "sha256:" + "a"*64
    e = N(target=None, publication_id=pid, provider_payload_sha256=sha, intent_id="i"*16)
    row = GenericLedgerEntry(publication_id=pid, provider_payload_sha256=sha)
    row.intent_id, row.state, row.provider_effect = e.intent_id, "dispatching", "may_exist"
    led = N(entries={pid:row})
    out = _send_exact_payload(None,None,led,e)
    print(err.__name__, calls[-1], out.provider_effect, out.retryable)
    apply_provider_outcome(led,e,out)
    print(strict_next_item(N(items=[e]),led)[1])
DEFAULT_API_BASE = "https://invalid.invalid"
fragment("telegram_multichannel_transport",742,752)
fragment("telegram_multichannel_transport",1011,1098)
fragment("telegram_multichannel_transport",686,693)
GenericPhotoPayload = N
_verified_target = _require_provider_write_authorized = lambda *a: None
profile = N(project_key="test",digest=sha,channel_username="@test")
photo = N(project_key="test",profile_sha256=sha,channel_username="@test",media_path="missing-test-image.png")
verify_dispatch_against_release = lambda *a: N(payload=photo)
row = GenericLedgerEntry(publication_id=pid, provider_payload_sha256=sha)
row.intent_id,row.state,row.provider_effect=e.intent_id,"dispatching","may_exist"
led = N(entries={pid:row})
def blocked(*a, **kw):
    raise AssertionError("unexpected network")
saved=httpx.Client
httpx.Client=blocked
out=_send_exact_payload(profile,None,led,e)
httpx.Client=saved
apply_provider_outcome(led,e,out)
print(out.error, out.provider_effect, out.retryable, row.state)
for x in [True,42.9,"42",42]:
    print(repr(x),_message_id({"message_id":x}))
cases = [(200,dict(error_code=429,result={"message_id":42})),(200,{}),(200,dict(ok=False,error_code=429)),(403,dict(ok=False,error_code=429)),(429,dict(ok=False,error_code=429,result={})),(429,dict(ok=False,error_code="429"))]
cases += [(n,dict(ok=False,error_code=n,parameters={"retry_after":75})) for n in [400,403,429,503]]
for n,b in cases:
    with httpx.Client(transport=httpx.MockTransport(lambda req:httpx.Response(n,json=b))) as client:
        try: _api_call(client,api_base=DEFAULT_API_BASE,token="fixture",method="sendPoll",mutation=True,payload={})
        except TelegramApiError as err: print(n,err.provider_effect,err.retryable,err.retry_after_seconds)
```

### VCM-SCHEDULE-DELIVERY · Где исполняются часы

**VK, Господь Бог.** [Prepare 40205085799](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/40205085799) и [apply 40206447369](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/40206447369) 25 октября. Проверен ZIP 12603643949, sha256:da02918cc7d98889c003c5a96af150b36c4e42bfc864d61346b27aa06b13d6cb совпал с API. В result.json 31/31 succeeded, по одной попытке, retry_safe=false, 31 различных remote_id сообщества -60805374 от 12669 до 12699 и 31 различных publish_date с 28 октября по 9 декабря, 13:00 МСК по границам. Все 31 scheduled_community_key на postponed. У всех wall.getById unavailable, code 27. Передача будущих дат VK подтверждена журналом. Число реально вышедших и корректно оформленных по этому журналу неизвестно. Визуальный доступ к VK в облачном браузере ограничен. Исторический apply не повторять.

[Действующий адаптер](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/src/video_channel_manager/wave_engine/vk_lord_god_wall_provider.py#L292-L314) сохраняет readback отдельно. Для MAX — вывести в уже существующем summary количество принятых, проверенных после срока, недоступных и несовпадающих записей. С доступным разрешённым чтением переиспользовать [reconcile_exact](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/src/video_channel_manager/wave_engine/vk_lord_god_wall_provider.py#L483-L506), для волны использовать один полный снимок на сообщество вместо 31 повтора. Сверить remote_id, owner, опубликованную поверхность, дату, полный текст, ссылки и вложения с согласованным планом. Совпадение в postponed оставлять запланированным. Неполный снимок, 27, лишняя копия или расхождение оформления не дают права на новый wall.post. Изолировать несовпадение по операции. Проверить случаи 1 опубликованная + 1 отложенная + 1 недоступная, ожидать ровно 1 подтверждённую доставку и 0 записей. Для Milovi [исторический перенос](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/docs/operations/milovi-history-vk-postponed-20261108.md) с #561 на #563 показывает важность проверки итогового ID.

**Telegram.** В изученных sendMessage и sendPoll нет передачи провайдеру будущего времени. [Bot API](https://core.telegram.org/bots/api) не даёт основания подставлять schedule_date в эти вызовы. Quote и Quiz нуждаются в своевременном исполнении. [Резерв Quiz](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/docs/operations/lordchrist-quiz-backup-clock.md) использует Windows и тот же GitHub workflow. Он не спасает при полной недоступности Actions. Проверять передачу и доставку раздельно. Для Milovi feed, Svodka, Shorts4 и TLP illustrated quiz из W06 отсутствие собственного cron сохраняет вопрос об источнике dispatch. Автономный внешний запуск этих направлений не доказан.

**VCM-PRESENTATION · Оформление 13 и 15 декабря.** В [ledger fcd63d8a](https://github.com/FedorMilovanov/video-channel-manager/blob/fcd63d8a6ebfb2bcae5510c7653f34b7d5e2cdb4/content/telegram/lordchrist/quiz/lordchrist-quiz-series-04-ledger.json) остаются pending faith-and-works и adam-christ. Выбран [V1](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/content/telegram/lordchrist/quiz/lordchrist-quiz-series-04-runtime.json), release_authorized=true. В обоих объяснениях отсутствует ссылка тренажёра. В [V2](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/content/telegram/lordchrist/quiz/lordchrist-quiz-series-04-v2-runtime.json) release_authorized=false. Проверены обе text_link по UTF-16, начало 155 и 179, длина 17, текст «Проверь себя ещё!», перед ним пробел, адрес https://t.me/milovanovaibot?startapp=v1_tg_quiz__home. В [резервном скрипте](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/scripts/Invoke-LordchristQuizBackupClock.ps1) v2AuthorizedDigest остаётся null. Слияние #1236 не активировало V2. Не менять принятый V1 на лету и не блокировать действующий выпуск. Если отдельно разрешён переход, проверить штатную активацию и совместимость резервного скрипта. После публикации проверить объяснение после ответа и переход по ссылке именно для выбранной версии.

**Instagram.** [Ноябрьские фото](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/docs/operations/lord-god-instagram-native-photo-scheduler.md) привязаны к конкретным датам и Windows. В [исполнителе](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/scripts/instagram/lord_god_quote_cloud_20261111.py) GitHub dispatch выполняет preflight, а локальный запуск вызывает media_publish и сверяет caption, тип, дату и permalink. Не возобновлять старые даты. Этот путь не доказывает текущую автономность.

**YouTube и RUTUBE.** [План первой загрузки](https://github.com/FedorMilovanov/video-channel-manager/blob/535529ffa85e2949643b89a2aa55f45de1fa512c/src/video_channel_manager/youtube_upload_plan.py) предусматривает private. [YouTube API](https://developers.google.com/youtube/data/reference/rest/v3/videos#status.publishAt) допускает publishAt для private ранее не опубликованного видео. Прошедшее время чревато мгновенным выходом. При отдельном разрешении проверить на фиктивном адаптере будущий UTC, сохранение private и publishAt, после срока публичность того же video_id, канал, обложку, заголовок и описание. Не менять private-only без решения владельца. Для RUTUBE доказанного пути автономного исполнения из изученных workflow нет. Факт существования ручных загрузок сам по себе этот вопрос не решает.

## W09 · Независимая повторная проверка четырёх кандидатов MAX

12 декабря. MAIN 535529ffa85e2949643b89a2aa55f45de1fa512c, [координация](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7645940418), [заключение P0](https://github.com/FedorMilovanov/video-channel-manager/pull/1239#issuecomment-7646085159), [передача по остальным кандидатам](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7646163507). Прогоны в отдельных каталогах с файлами соответствующих SHA, Linux Python 3.12.16, pytest 9.2.0, PYTEST_DISABLE_PLUGIN_AUTOLOAD=1, `PYTHONPATH=src:.`. Тесты на заглушках и временных файлах. По каждому каталогу сверены hash-object с деревом GitHub. Hosted CI и слияние в эти результаты не входят. Сумма 491 — число пройденных тестов в четырёх разных деревьях. Совместимость объединённого MAIN ещё не доказана.

### VCM-OUTCOME и VCM-INTENT

[#1239 · e8ab52e2](https://github.com/FedorMilovanov/video-channel-manager/commit/e8ab52e2fcba7cf69fc8cc79c7c8f94e0780f121). 43/43 исходных файла и фикстуры совпали. Команда python -m pytest -q tests/test_telegram_multichannel_{cli,transport,video,audio,outcome,state}.py в bash, 177 passed. Внутри этого набора повторно запущены два случая audio с -k 'symlink or baseline_loader_rejects', оба прошли. Прежняя ошибка Windows 1314 не воспроизвелась на Linux. Не меняли права Windows.

На этом кандидате замечания W08 о локальном файле и приведении message_id устранены. 12 случаев отсутствия, неверного размера и SHA для photo, illustrated poll, audio и video до создания клиента возвращают not_dispatched. Неопределённый ValueError после входа в адаптер сохраняет may_exist. В границах одной попытки возражений по этим изменениям нет. Статус P0 сверить после полного CI и интеграции.

**Что ещё не гарантирует send-once.** В отличие от W05 взяты настоящие _prepared_runtime, _send_persisted_once, проверка намерения, загрузка ledger и фотоадаптер. Две чистые копии одного dispatching ledger, одно и то же намерение, фиксированное время в пределах действия проверки адресата. Тестовый HTTP обработчик имитирует принятие и немедленное аварийное завершение до записи результата. В A повтор отклонён по локальному claim. B с теми же байтами даёт второе обращение. В отдельном опыте B без файла даёт not_dispatched и после применения результата снова открывает pending при одном принятии в A. Новый локальный отказ описывает только процесс B.

Это условное воспроизведение при повторной подаче старого намерения на уровне CLI. В штатном пути Quiz перед send-once есть prepare, защищённый push и проверка CI. Автоматический повтор такой подачи через workflow и реальный дубль не установлены. Для audio проверка удалённого claim отдельная. Не распространять результат фото на audio. Исполнителю INTENT доказать исключение второго потребления на каждом входе либо связать потребление с текущей защищённой записью через CAS. При повторном входе в незавершённое намерение — только сверка. Не добавлять второй ledger. Приёмка — обе вариации B дают суммарно один вызов, чужой отказ не снимает неопределённость A, первый доказанный локальный отказ остаётся восстанавливаемым.

Запуск в отдельной временной копии e8ab52e2 с PYTHONPATH=src:tests:. Подмена post исключает сеть, время фиксировано на момент проверки тестового адресата.

```python
import os, tempfile, httpx
from pathlib import Path
from unittest.mock import patch
from test_telegram_multichannel_cli import _prepared_runtime
from video_channel_manager import telegram_multichannel_cli as c
from video_channel_manager.telegram_multichannel_state import strict_next_item
class Crash(BaseException): pass
def accepted(*a, **kw):
    hits.append(1)
    raise Crash
for restore in (False, True):
    p,r,l,e = _prepared_runtime(media_kind="photo")
    hits = []
    real = c._send_exact_payload
    def frozen(*args):
        return real(*args, now=e.target.checked_at_utc)
    with tempfile.TemporaryDirectory() as d, patch.dict(os.environ,{p.bot_token_env:"offline"}), patch.object(c,"_send_exact_payload",frozen), patch.object(httpx.Client,"post",accepted):
        old = Path.cwd()
        try:
            os.environ.pop("MAX_PUBLICATION_LAG_MINUTES",None)
            for name in ("A","B"):
                wd=Path(d)/name
                wd.mkdir()
                c.save_ledger(wd/"ledger.json", l)
            def run(name):
                os.chdir(Path(d)/name)
                return c._send_persisted_once(p,r,Path("ledger.json"),e,Path("out.json"))
            (Path(d)/"A/reviewed.jpg").write_bytes(b"exact")
            try: run("A")
            except Crash: pass
            assert len(hits)==1
            try: run("A")
            except ValueError as ex: assert "claimed" in str(ex)
            else: raise AssertionError
            assert len(hits)==1
            if restore: (Path(d)/"B/reviewed.jpg").write_bytes(b"exact")
            try: outcome=run("B")
            except Crash:
                assert restore and len(hits)==2
                print("B with file",len(hits),"simulated accepts")
            else:
                ledger=c.load_ledger(Path("ledger.json"),r)
                c.apply_provider_outcome(ledger,e,outcome)
                c.save_ledger(Path("ledger.json"),ledger)
                entry=c.load_ledger(Path("ledger.json"),r)
                print("B missing",len(hits),outcome.provider_effect,strict_next_item(r,entry)[1])
                assert not restore and strict_next_item(r,entry)[0].publication_id==e.publication_id
        finally: os.chdir(old)
```

### VCM-SLOT-DEADMAN · Последовательная передача

[#1238 · 7771c8c3](https://github.com/FedorMilovanov/video-channel-manager/commit/7771c8c3bb2a481558973f729517cd222b12be79). 34/34 файла подтверждены, tests/test_lordchrist_telegraph_backlog.py — 90 passed. SHA-256 scripts/lordchrist_telegraph_backlog.py совпадает с текущей записью scripts/wave-executors.json — 99b17aa72906a8b865f58bdbcca523d23261c3ddd4bd5c4c3539dad0812fec51. Переход 2da4952a → 535529ff не затронул 11 путей PR. Ветка отстаёт. MAX сначала координирует обновление, сертификацию и интеграцию #1238, затем берёт backlog, его тест и обновление digest от фактического MAIN. ASTRO на эти файлы не претендует. Сохранить историческую активацию и проверку уникальной записи retirement.

На #1238 повтор W07 с защищённым fcd63d8a снова дал undated для двух pending. Проверка решения без редактирования Product — runtime v1 одинаков в #1238 и #1239, ниже использованы модули #1239 и локальная копия state/ из fcd63d8a. 8/8 границ верны, неправильный digest отклонён. Оба skipped от 1 и 11 декабря сохраняют причины. В промышленном отчёте выбирать версию по ledger, не фиксировать v1, и обрабатывать несовпадение только в своей секции.

```python
from datetime import datetime
from pathlib import Path
from video_channel_manager.telegram_multichannel_release import load_release
from video_channel_manager.telegram_multichannel_state import load_ledger, verify_ledger_against_release
from video_channel_manager.telegram_publication_freshness import publication_freshness
p=Path("content/telegram/lordchrist/quiz")
r=load_release(p/"lordchrist-quiz-series-04-runtime.json")
l=load_ledger(Path("state")/p/"lordchrist-quiz-series-04-ledger.json",r)
verify_ledger_against_release(l,r)
assert r.release_id==l.release_id and r.digest==l.release_digest
for item in r.items:
    key=item.publication_id
    entry=l.entries[key]
    if entry.state=="skipped":
        print(key,entry.last_error)
    if entry.state!="pending": continue
    for t,why in zip(("12:59:59","13:00:00","18:59:59","19:00:00"),("publication_not_due","publication_fresh","publication_fresh","publication_too_stale")):
        d=publication_freshness(r,key,now=datetime.fromisoformat(f"{item.scheduled_at.date()}T{t}+03:00"),max_lag_minutes=360)
        print(key,t,d.reason)
        assert d.reason==why
try: verify_ledger_against_release(l.model_copy(update={"release_digest":"sha256:"+"0"*64}),r)
except ValueError: print("wrong digest rejected")
else: raise AssertionError
```

### VCM-QUOTE-ADMISSION · Цена разделения

[#1240 · 27c2ef4b](https://github.com/FedorMilovanov/video-channel-manager/commit/27c2ef4ba91f0fd3a89bd682dce74345f1532fde). 57/57 файлов сверены, tests/test_lordchrist_quote_v6_live_publisher.py — 57 passed. Исполнен Python-блок scheduled-admission из YAML на локальной копии защищённого состояния fcd63d8a, включая predecessor, research, retirement, successor и depth, без подмены guard_cross_track. Время подменено, проверка GitHub через gh и размещение на runner не моделировались. 11 декабря в 20:00 МСК закрытый слот дал false. 12 декабря до 10:00 false, в 10:00 и 20:59:59 true, в 21:00 исключение о закрытом окне. Слишком позднее исполнение не получает writer. При strict queue blocked выводится обычный лог. Выводить предупреждение с ID и причиной в текущий summary, отличать от штатного закрытия. Оба CI внутри writer получили нулевое ожидание, внешний admission сохраняет ожидание для допущенных. Условие !cancelled() для persist больше не зависит от успешного upload. Обрыв push и сверка V6 остаются открыты.

**Обновление выборки W06.** Последний [48932702870](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48932702870) завершился ошибкой первого CI-шага, 04:47:55 → 05:39:59 UTC от создания до старта job, 52 мин 04 с. Итого 48 завершённых V6, 44 success, 4 отказа до send. Суммы по GET actions/runs/{id}/jobs, completed_at минус started_at, отдельно первый Require verified current-main CI. В 7 запусках с send — 212 с job и 5 с шага. В 37 успешных без send — 1311 и 406 с. В четырёх отказах — 1359 и 1263 с. Итого 2882 и 1674 с (58,1%). 18 запусков с началом job до 10:00 МСК суммарно заняли 1249 с, из них 810 с первого CI. Время шага включает саму проверку. Это наблюдение исходного исполнения, не чистая экономия или биллинг.

Для MAX перенос ожидания оправдан для освобождения общего writer. Каждый допущенный тик получает ещё один запуск job с checkout, pip и возможной очередью. При дефиците runner это риск опоздания. На следующей сопоставимой выборке проверить суммарные секунды всех jobs, отдельно время writer, интервал завершения admission до старта writer, долю вовремя доставленных разрешённых слотов, реальные списания. Не увеличивать cron. При необходимости сокращать стоимость пустого admission без удаления финальной проверки.

```python
import os,yaml,tempfile
from pathlib import Path
from unittest.mock import patch
from datetime import datetime
from scripts import lordchrist_quote_v6_publisher as p
y=yaml.safe_load(Path(".github/workflows/lordchrist-quote-v6-publisher.yml").read_text())
s=next(x["run"] for x in y["jobs"]["scheduled-admission"]["steps"] if x.get("id")=="admission")
src=s.split("<<'PY'\n",1)[1].split("\nPY",1)[0]
for stamp in ["2026-12-11T20:00:00","2026-12-12T09:59:59","2026-12-12T10:00:00","2026-12-12T20:59:59","2026-12-12T21:00:00"]:
    dt=datetime.fromisoformat(stamp+"+03:00")
    with tempfile.TemporaryDirectory() as d,patch.object(p,"utc_now",lambda:dt),patch.dict(os.environ,GITHUB_OUTPUT=d+"/o",GITHUB_RUN_ATTEMPT="1"):
        try:
            exec(src,{})
            print(stamp,Path(d+"/o").read_text().strip())
        except ValueError as ex:print(stamp,"ValueError",ex)
```

### VCM-PRESENTATION · Анонсы Чарнока

[#1241 · 38d59e29](https://github.com/FedorMilovanov/video-channel-manager/commit/38d59e2924600212d600cc7244c33d6e92e7b75e). 66 текстовых файлов и полученные из GitHub бинарные обложки сверены по blob. tests/test_lordchrist_charnock_{reschedule,single_scheduled_writer,windows_scheduler}.py — 167 passed. На семи реальных анонсах календаря V3 перестановка entities принята, все 76 одиночных удалений и 7 потерь пустой строки отвергнуты. Это проверка API-представления, клиентский вид и обложки после выхода не подтверждены.

```python
from pathlib import Path
from video_channel_manager import lordchrist_charnock_reschedule as m
root=Path.cwd()
q=m.load_telegraph_queue(root/m.DEFAULT_QUEUE_PATH, root)
count=0
for s in m.load_recovery_calendar_v3(root):
    item=m._find_item(q,s["publication_id"])
    r=m.render_channel_post(item.channel_post,s["verified_telegraph_url"])
    entities,quotes=exp=m._expected_announcement_entities(r)
    actual=[x.model_dump(mode="json",exclude_none=True) for x in entities]+[dict(type=k,offset=o,length=n) for k,o,n in quotes]
    def match(a,t=r.plain_text):return m._announcement_matches(r,exp,dict(text=t,entities=a))
    assert match(actual[::-1])
    for i in range(len(actual)):
        assert not match(actual[:i]+actual[i+1:])
        count+=1
    assert "\n\n" in r.plain_text
    assert not match(actual,r.plain_text.replace("\n\n","\n",1))
    print(s["publication_id"],len(actual))
print(count)
```

**Остаток.** В tests/test_lordchrist_charnock_reschedule.py взять test_one_verified_telegram_send_and_no_replay при duplicate_receipt=False, defect=None. Менять только ответ Transport.post_json для sendMessage, оставив исходный result. Два запуска с ok строкой "false" и с ok=True плюс error_code=429 прошли исходные утверждения sent и matched. Причина — проверка истинности sent.get("ok") в execute. Этот адаптер использует собственный post_json и не получает проверку _api_call из #1239. Не принимать противоречивое подтверждение за verified_by_api. Проверить ok is True, отсутствие error_code и точный тип chat.id. Сохранить полученный ID как основание для сверки при совпадении цели, не повторять POST, исключить продвижение по одному URL. Не добавлять ещё один сетевой допуск. Сохранить текущий запрет запуска и редакционные HOLD.

## W10

12 декабря 2026 · [запрос MAX](https://github.com/FedorMilovanov/video-channel-manager/issues/997#issuecomment-7647018042). Linux, Python 3.12, изолированные наборы исходников с проверкой Git blobs. Команды pytest ниже запускать с PYTHONPATH=src:. и -o addopts='' из корня соответствующей ревизии. Счётчики разных наборов пересекаются. Изменений Product, записей в защищённые ветки и отправок провайдерам не было.

### MAIN и защита от дублей

[#1239](https://github.com/FedorMilovanov/video-channel-manager/pull/1239) e8ab52e2 и [MAIN](https://github.com/FedorMilovanov/video-channel-manager/commit/f07fbff892c23508ba86b79da90f58cb4e7f0b85) имеют одно дерево 6a17949d09adb0b0ba3938a9ecb01deadf6ebd42. Повтор команды W09 для шести модулей на MAIN дал 177 PASS. На кандидате 4/4 workflow успешны. На MAIN на момент среза 2/6 успешны, ещё четыре в очереди, включая [CI](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48945532935). До завершения оставить VCM-OUTCOME в MASTER. Длительность ожидания сама по себе не доказывает исчерпание квоты.

### VCM-INTENT

[#1242](https://github.com/FedorMilovanov/video-channel-manager/pull/1242#issuecomment-7647488711) e8cab315c4ba9d217bd61888a083a5c64762b7a2. Blob tests/test_telegram_dispatch_claim.py d1aafd6ad6d7795b8860cf35204b155e29a915a4. В bash выполнить python -m pytest -q tests/test_telegram*.py tests/test_svodka*.py tests/test_lordchrist_shorts4_publisher_workflow.py. 285 PASS включая 19 проверок claim. Покрытие строк в этом наборе для telegram_dispatch_claim 91%, multichannel_cli 86%, multichannel_state 89%. mypy strict на трёх изменённых модулях и ruff check на шести Python-файлах прошли. Ruff 0.17.7 format --check требует исправить test_svodka_reconciliation_workflow.py около 107 и test_telegram_multichannel_cli.py около 464. [CI](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48945579036) не завершён. В scripts/wave-executors.json нет прямых ссылок на эти изменённые модули. Полная совместимость всех репозиторных проверок пока открыта.

До POST сверяются канонический origin, tracked ledger, dispatch и удалённый HEAD. Уникальный дочерний commit с одним claim.json должен выиграть обычный push и повторное чтение. В опытах W09 после аварии адаптера свежая копия больше не входит в отправку при исчезнувшем или восстановленном файле. Первая попытка без media оставляет результат без эффекта. Старый intent доступен только для сверки. Проигрыш гонки с восстановлением пропущенной отправки и потеря ответа после успешного push не разрешают повтор. Сам claim не доказывает доставку.

Дополнительное воспроизведение на локальном bare origin по fixture repository из test_telegram_dispatch_claim.py. Создать восемь clone --depth=1 через file URI от одного ref, затем независимо восемь worktree add --detach от одного SHA на новом origin. Для каждого набора вызвать consume_dispatch_claim через _state_git с одним путём dispatches/123-1/claim.json, одним JSON и общей базой. Barrier(8) непосредственно перед push. В обоих опытах один победитель, семь отказов push, HEAD свежей копии совпал с победителем. До адаптера в этих опытах не доходили.

Проверены шесть путей send-once. Quiz S04 и Shorts используют state/lordchrist-telegram, Milovi feed свою ветку, Svodka canary и scheduled общую state/svodka-telegram. Для этих пяти используется отдельный checkout состояния. TLP использует worktree, токен в шаге send и проверяет родителя claim и единственный изменённый путь перед сохранением результата. Для state/legendary-poet-telegram API не нашёл commit. Проверены путь Borodino и локальная механика Git. Аутентификация runner и запись в удалённый ref не проверены.

Снимки только для чтения. Через dispatch_state_paths, load_ledger и verify_ledger_against_release прошли Quiz S04 v1 (8), Shorts v1 и v2 (по 4) на fcd63d8a, Milovi 20261125-001 (1) на 8a5bea9f и Svodka pilot (14) на b7c06009. Для Svodka обязательно включить rollout-schedule-2026-08.json в исходную выборку и выполнить svodka_approval_cli как в canary, digest 959a42e9… совпал. Quiz select-series04-runtime выбрал v1. Подстановка v2 не соответствует активному ledger.

Архив Quiz 48306715829-1 содержит согласованные publication_id и intent_id. Milovi 45432000263-1 содержит verified для 20261124-001 без intent_id. Обе пары dispatch/outcome читаются. apply_provider_outcome отклоняет результат без привязки. Это историческое ограничение, оснований повторять старую публикацию нет. Для восстановления подтвердить адрес, ID и содержимое по существующему свидетельству. При спорном результате оставить только эту попытку на сверке. Проверить на следующей версии сохранение outcome после claim и отказ при его отсутствии без нового POST. Отдельно проверить возобновление V6 после смены MAIN.

### Quote V6 и оформление

[#1240](https://github.com/FedorMilovanov/video-channel-manager/pull/1240#issuecomment-7647440955) 8f8bb7d214ea56fd3c763d753b054a0fe8375696. test_lordchrist_quote_v6_live_publisher.py 58 PASS. Выполнен Python из scheduled-admission с подменой utc_now и временными GITHUB_OUTPUT и GITHUB_STEP_SUMMARY. 11 декабря 20:00 МСК уже подтверждённая задача закрыта. 12 декабря 09:59:59 writer не нужен, 10:00 и 20:59:59 разрешён, 21:00 явный expired без backfill. Это допуск, фактическое исполнение не измерено.

[CI](https://github.com/FedorMilovanov/video-channel-manager/actions/runs/48942553295) упал на трёх Python. Локально воспроизведён tests/test_mutation_boundary_register.py:476. Проверка читает две группы всего YAML. В памяти применено существующее правило Quiz к паре scheduled-admission и quote-v6. При проверке read-only permissions, отсутствия secrets, сохранённых credentials, команд провайдера и git push у admission и проверке общей сериализации только writer тест прошёл. Вынести общий разбор двух заранее известных пар, сохранить отрицательный тест для второго writer. Отдельно устранить недоступность PSGallery при установке Pester на Linux. После обновления базы повторить CI и измерить оба job.

[#1241](https://github.com/FedorMilovanov/video-channel-manager/pull/1241) e2736c808f8b7ef83369cff830519a5342171aad. 4/4 workflow успешны на старой базе. tests/test_lordchrist_charnock*.py 183 PASS, внутри 16 противоречивых ответов сохраняют ID без ложного подтверждения. Из load_recovery_calendar_v3 отрисованы семь анонсов render_channel_post. _announcement_matches принял семь перестановок списка entities, отверг 76 одиночных удалений сущностей и семь удалений пустой строки. После синхронизации проверить доступный читателю пост по точной ссылке, канал, время, жирный, курсив, цитаты, ссылки, абзацы, пробелы, обложку и комплект вложений относительно принятой версии. При расхождении не переотправлять. Не возвращать редакционное согласование в очередь.

### SLOT-DEADMAN

[#1238](https://github.com/FedorMilovanov/video-channel-manager/pull/1238#issuecomment-7647488511) 7771c8c3bb2a481558973f729517cd222b12be79. 4/4 workflow успешны, ветка отстаёт. Проверка после merge остаётся открытой. На fcd63d8a ledger Quiz показывает четыре published, два skipped из-за истечения срока (melchizedek-greater 1 декабря и one-sacrifice 11 декабря), два pending (faith-and-works 13 декабря и adam-christ 15 декабря в 13:00 МСК). В отчёте pending_window=undated, поскольку _summarize_entries_dict получает записи без scheduled_at. Локальное соединение с проверенным runtime по publication_id вернуло даты. Не изменять ledger. Для обеих задач publication_freshness при 360 мин дала not_due в 12:59:59, fresh в 13:00:00 и 18:59:59, too_stale в 19:00:00. Неверный digest отвергнут. MAX получает файлы после синхронизации и интеграции #1238. Повторить на итоговом MAIN, вывести обе причины skip и ближайший срок, не расширять окно.

В этой волне нет новой статистики публичной доставки, измерения счёта Actions или подтверждения автономности всех платформ. Вся приёмка по видимому результату остаётся в VCM-SCHEDULE-DELIVERY.
