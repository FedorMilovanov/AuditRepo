# ГБ · Независимая приёмка CI и выпусков, 7 декабря 2026

**Вердикт.** #2490 выполнил свою задачу. Следующая приоритетная полоса — достоверность Browser evidence. На реальных байтах релиза воспроизведён ложный зелёный результат после клика, даже при полном наборе 328 обязательных строк. Выделение общего build в третий job пока отложить. Существующую схему доверенной публикации сохранить.

## A. Что проверено

Product main и production release/control-plane — `bce90037dea14fe9352e9f4016b8ad3cfe5d833b`. В PR #2490 на head `ee9fd8165b3277ac0bb95b238b6f283b1a972218` все 7 workflow успешны. На merge SHA успешны 6 push workflow. Изменены два скрипта. В новом изолированном каталоге smoke без Playwright с существующим dist вернул 1. В официальных browser ZIP имеются raw и adjudicated отчёты обоих движков. Сохраняются 328 обязательных результатов, 13 контролей полноты и 15 контролей классификации. WebKit допускает 12 диагностик среды, Chromium — 0. [PR](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2490) · [Bible App](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47835140123).

**Deployment — PASS.** Скачан и распакован candidate artifact 16071989723; независимо посчитан SHA-256 ZIP `09cf67101a7553e356e5fc85816b41765caa17b660384241f61b5990503897e3`. Внутри 1513 файлов проверяемого дерева, 122094780 байт. Штатный verifier при запуске на распакованных байтах вернул внутренний digest `sha256:943ad2997a5c4da7152e8d7526850ec0271d1540f8612d017d9c3733110fb12c`. Подстановка неверного expected digest дала exit 1. Распакован live evidence 16073715862. HTTP pointer, immutable manifest и пять независимо скачанных ресурсов — главная, sitemap, feed, Pagefind JS и SW — согласованы по идентичности, длинам и SHA-256. В promotion log Generic и TTS live PASS. Это выборочная проверка live и полная проверка распакованного candidate. [Promotion](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47844344568/job/146730856827) · [Manifest](https://gospod-bog.ru/deployments/bce90037dea14fe9352e9f4016b8ad3cfe5d833b/47844344568-1.json).

**Масштаб.** Смена двух скриптов сохранила инвентарь предыдущего аудита: 86 workflow, 611 tracked files в scripts/, 158 npm scripts и 48 workflow с непосредственным вызовом production-like build. Проверены все 26 открытых PR и их списки файлов. Для новых исходных находок не выявлен открытый PR с правками scripts/bible-app-browser-contract.mjs, scripts/bible-app-browser-adjudicate.mjs или scripts/dist-smoke-audit.js. Workflow YAML большинства рассматриваемых контуров уже затронуты #2482. AGENTS, маршрутизатор AGENTS-REFERENCE, WORK_MODES, BRANCH_LIFECYCLE_V4 и LANE_LOCK_POLICY сохраняют разделение полномочий. AuditRepo использует incoming для доказательств, MASTER для подтверждённых действий, один владелец факта. Изменение имени ветки или возраст не являются основанием для закрытия.

## B. Находки · все номера строк относятся к Product bce90037

### CI-BIBLE-LATE · высокий · CONFIRMED

scripts/bible-app-browser-contract.mjs, setupContext, go, generic, auditHome и runViewport. Обработчики получают события. Семь generic-строк фиксируются перед взаимодействиями; следующий go очищает массивы, в конце последнего задания контекст закрывается. При клике на настоящий #hMobileMenuBtn в viewport mobile-390 проверяющий слушатель получил pageerror, HTTP 404 для добавленного ресурса .js и requestfailed net::ERR_FAILED для второго скрипта. Остальные действия и переходы завершились. В итоговом отчёте **328/328, producer 0, adjudicator 0**. Для HTTP-ошибки исследовался response.status, для сетевого отказа — requestfailed. Оба канала необходимы. [Producer](https://github.com/FedorMilovanov/gb-is-my-strength/blob/bce90037dea14fe9352e9f4016b8ad3cfe5d833b/scripts/bible-app-browser-contract.mjs) · [События Playwright](https://playwright.dev/docs/api/class-request).

**Метод воспроизведения.** Из candidate ZIP взят настоящий dist. В отдельной копии producer добавлен capture-phase listener реального клика. Он вставляет два same-origin script с уникальными URL и бросает Error; один URL возвращает 404 от существующего сервера, другой прерывается через page.route. Соседний слушатель журналирует pageerror/response/requestfailed. Chromium 158, Linux, Playwright, loopback. Для воспроизводимости в этом эксперименте внешние HTTP(S) ответы локально изолированы, включая сохранение штатного Telegram stub. В первом опыте без дополнительной изоляции внешний ERR_EMPTY_RESPONSE сделал три generic-строки красными; это отдельный результат. Локальный Chromium не равен CI-бинарнику или настоящему Safari.

**Контроль предлагаемого исправления.** В пробной копии сохранены все 328 обязательных результатов, при завершении действий внесены дополнительные строки найденных поздних ошибок. Та же инъекция стала actionable, оба процесса завершились с 1. У clean-пробы без инъекции тоже появились два поздних console-сообщения от домашней страницы о переносе «По порядку». Это существенное ограничение: прототип нельзя механически включить в обязательный gate. Источник сообщения присутствует в релизном HTML, но продуктовый визуальный дефект вне лаборатории не установлен. Сверить screenshot, font loading, реальный viewport в момент события, страницу и команду владельца Home. Сохранять события с URL документа в момент возникновения и фазой действия; не приписывать поздний сигнал последующей странице. Затем границы — до очередного reset и до закрытия страницы, отдельно для popup при наличии обязательного поведения. Без глобальных sleep и regex-исключения. Приёмка — clean на штатных Chromium/WebKit, все три fault controls красные, исходные 328 строк сохранены. Откат — один ограниченный commit producer. Owner — Bible App, шум Home адресовать владельцу поверхности.

### CI-BIBLE-RAW · высокий · CONFIRMED на двух шагах

В .github/workflows/bible-app-browser-contract.yml raw_status печатается, затем set +e и конечный exit 0. После #2490 пустой файл, неверный engine или пропуск обязательного сценария отвергаются. С **подлинным полным JSON** из официального Chromium ZIP 16068987625 воспроизведена другая ситуация: завершение producer с 2, существующий JSON, raw-step 0, adjudicator 0, включая запуск с посторонними GITHUB_SHA и run attempt 999. В сырой схеме нет утверждения об attempt/checkout. В эксперименте переиграна связка двух команд; факта принятия устаревшего отчёта в истории GitHub не установлено. Чистый hosted runner снижает вероятность старого файла, но авария после записи JSON затрагивает и чистый runner.

Минимум — удалить ровно ожидаемый raw до запуска, привязать запись к checkout и run/attempt/engine, принимать штатные завершения 0 и 1 только при согласованности с классификацией. Код 1 двусмысленен при необработанной ошибке Node, поэтому нужен однозначный сигнал завершённого producer (например, отдельный exit code для полного отчёта с отрицательными строками и атомарная публикация JSON в конце). Для 12 WebKit diagnostics adjudication остаётся обязательной. Приёмка — crash до/после записи, stale valid report, другой engine/attempt/SHA красные, чистый отчёт и штатный environment-only зелёные. Один согласованный SYSTEM scope producer/adjudicator/workflow после развязки YAML с #2482.

### CI-DIST-ROOT · высокий для достоверности · CONFIRMED

scripts/bible-app-browser-contract.mjs:65–80. На /app/ релиз реально подключает /js/reader-preferences-head.js?v=da07998c. В отдельном каталоге с настоящей копией этого файла **только в ROOT** действующая функция serve вернула HTTP 200, text/javascript, 38990 байт; отсутствующий в обоих деревьях файл дал 404. Таким образом consumer не может доказать поставку ресурса именно в dist. Та же ветвь fallback найдена в public-surface-browser-matrix.mjs и nagornaya-epistemic-ui-browser-test.mjs; для них это source-level наблюдение. Различать fixture/source и dist-only потребителей. Минимум — читать production-like ресурсы только из выбранного dist, сохранять используемые MIME и 404, прогонять реальную страницу с удалённым только из dist JS. Для локального сервера использовать корректное разрешение путей внутри назначенного дерева; symlink-политику задавать по содержимому фактического артефакта. В этом аудите проверки безопасности сервера и сценарии эксплуатации не проводились. Откат и владелец — в рамках изменения конкретного producer.

### CI-SMOKE-DIAGNOSTIC · средний · CONFIRMED на уровне фильтра

scripts/dist-smoke-audit.js:70–72,92. Проверена фактическая функция: TypeError: favicon controller is undefined отбрасывается, тот же TypeError про menu фиксируется. Строковый фильтр применяется к pageerror до каких-либо сведений об источнике. Достаточно регистрировать все pageerror и ограничивать исключение конкретным типом сетевой диагностики/URL. CSP и telemetry проверить отдельными контрольными парами. Это другой дефект, исправление отсутствующего Playwright в #2490 остаётся принятым. Нужен unit-контроль на настоящий runtime error с favicon и позитивное подтверждение допуска исключительно ожидаемого сетевого события.

### CI-GENEALOGY-SCOPE · высокий · CONFIRMED, экспериментальное решение

Deploy Candidate и Deploy используют git diff --name-only | grep -Eq внутри if с pipefail. Для неизвестного ref получается skip, для rename-out имя назначения перестаёт совпадать. На 4001 изменённом файле с длинными именами получены статусы **141 и 0** для git и grep. Короткие имена при тех же 4001 файлах дали 0 и 0. Причина — досрочно закрывшийся pipe, результат зависит от объёма вывода.

Более простой вариант, чем материализация списка: один маленький release-specific helper с прежним набором **Git pathspec**, git diff --quiet --no-renames для двух проверенных endpoint и массива путей. Код 0 означает отсутствие изменений в заданных путях, 1 включает матрицу, любой другой код и неизвестное событие также включают её с отдельной причиной. PR сравнивать от merge-base; release сравнивать от проверенного live ancestor. Missing/invalid baseline — full. Ручной запуск — full. Команда не выводит имена, значит, конвейер и парсинг NUL не нужны. Испытано на отдельном git-репозитории: локальная нерелевантная правка и пустой diff → 0; delete, rename-in/out, shared CSS, специальный скрипт, имя с переводом строки и большой diff → 1; недоступные ref → 128, переход в full. Неизвестное событие и live baseline — отдельно проверить при включении helper в оба реальных workflow; они не проходились как GitHub events в лаборатории. Добавить сам helper и его изменение в область запуска и самопроверки. Сравнить эквивалентность pathspec прежним префиксам до замены. Откат — единый revert двух вызовов с консервативным full. [Git diff](https://git-scm.com/docs/git-diff).

## C. Интеграция и владельцы

| Полоса | Вывод и адресная приёмка |
|---|---|
| #2419 f5b36ef5 | **PASS для исправления evidence меню, HOLD для всего PR.** В скачанном новом ZIP 15947227661 оба JSON уже имеют точный head f5b36ef5b40a1bf589fa67cb657a38618eb73d8b. Падающий Reader job 145772387796 сравнил чужую позицию «Other tab», anchor second, ratio .25 с «Cold», third, .975. Это другой инвариант. Синхронизировать существующую ветку после канонической Reader-интеграции. Не делать второй provenance PR и не игнорировать потерю записи. |
| #2451 1bf7a02d / #2464 be95178f | **HOLD.** У первого 32/33, guard остановился из-за merge-parent cca84826 против live target 5b5b0134. У второго 23/24, guard указал на более ранний #2451 и sw.js. Все пять файлов резервного PR присутствуют и в #2451. Патчи highlights.js, reader-library-storage.js и tag-integrity fixture идентичны; патчи asset-version.js и sw.js различаются. Канонический путь по проверенным изменениям — #2451. Сверить итоговые ревизии обоих carriers и cross-tab в актуальном WebKit, затем владельцу disposition #2464. Рерун прежнего события не создаёт нового head/base. |
| #2485 d6975faf | **27/27 успешных workflow; визуальная приёмка PARTIAL.** В списке отсутствует именно Reader Controls Accessibility. Его paths не охватывают ряд изменённых Reader/Gill компонентов. 572/572, axe, светлая/тёмная/сепия указаны автором для локальной проверки; это отдельное свидетельство. Для rail оценить scroll area и фокус при 1440×900, для mobile — реальные точки нажатия после открытия меню, для dark/sepia — снимки фактических контролов. Сначала использовать существующий артефакт или точечный прогон владельца. |
| #2482 bafccf75 | **REJECT текущего кандидата, решение о закрытии владельческое.** 69 success, 11 failure, 1 cancelled. Конфликты guard затрагивают в том числе #2451, #2459, #2466. В .github/dependabot.yml одно групповое правило patterns [*] складывает независимые действия в один PR. Наименьшая правка — убрать catch-all для github-actions version updates, сохранить weekly schedule, limit 3 и security updates. Одно обновление общего checkout всё равно затронет много файлов; разбиение группы изолирует несовместимую версию одного action, но не гарантирует малый diff. |
| #2488 3625ae04 | **13/13 успешных workflow**, отдельный владелец PDF. Print Paper и Journal G3 дают разные свидетельства. Имена G3 артефактов содержат merge SHA 0f53b4e4, Print Paper — PR head 3625ae04. Это не доказательство ошибочной маркировки. При ссылке на конкретные байты сначала установить checkout и конфигурацию. |

[Меню #2419](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47551622690/artifacts/15947227661) · [Reader assertion](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47551622672/job/145772387796) · [#2451 guard](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47702977383/job/146251016785) · [#2464 guard](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47571951678/job/145836577075) · [#2485](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2485) · [#2488](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2488).

**Merge checks.** Branch metadata вернул protected=true, enforcement_level=everyone; contexts guard и Validate source metadata without building dist, у обоих app_id 15368. На ee9fd816 есть два успешных guard с IDs 146683939278 и 146683889123 того же App. Этого недостаточно для вывода об ошибочном merge. Ответ полного protection endpoint в этой среде — 401; публичные rulesets и effective rules — пустые массивы. Bypass и все административные исключения не установлены. По документированным правилам required check может завершиться success/skipped/neutral; cancelled и отсутствующий применимый required status не эквивалентны успешному завершению. Большинство специализированных имён не входят в наблюдаемый список двух required. Для агента прикладной красный результат остаётся блокирующим по правилам проекта. Не добавлять 86 required статусов и не переименовывать guard до согласования владельца. [GitHub protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) · [reruns](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/re-run-workflows-and-jobs).

## D. Где уменьшение расходов обосновано

12 последних **успешных PR runs** Bible App на момент запроса, 24 завершённых jobs. Это выборка успешных запусков, исключающая отмены и отказы. По GitHub step timestamps медиана build 159 с, сумма двух build на run — медиана 295 с. Медиана от создания run до старта ячейки — 716,5 с; от создания до завершения более поздней ячейки — 1126,5 с. В этом workflow нет needs перед стартом матрицы. На #2490 WebKit ждал 1460 с, Chromium — 1163 с. Эти величины не являются прогнозом очереди третьей задачи. Таблица ниже позволяет перепроверить выборку.

Решение: прежний совет внедрять общего producer **сразу отозван**. Если сохраняется потребность после исправлений, один ограниченный сравнительный прогон на одинаковом SHA: независимые consumer, проверенный archive digest, суммарные runner-seconds, wall time до обоих результатов, очереди, артефакты и отмены. Принять только при выигрыше в полном контуре. Денежная экономия не измерялась. Trusted deploy не потребляет PR-архив. Более дешёвый первый рефакторинг — два подтверждённых повторных вызова в Shared Files Guard, оставить канонические в engine:contracts и все остальные проверки текущего шага. После решения судьбы #2482. Ранний возврат на edited событии пока не обоснован: metadata PR влияет на ownership.

## E. Достаточность продуктовых проверок

**Triggers.** В app/index.astro прямой импорт ReaderPreferencesHead; Genesis6ArticlePage импортирует его же, SeriesReaderChrome, series config/data, Seo, site data и assetUrl. Bible App PR paths не покрывают часть этих точных путей. Закрыть подтверждённые зависимости малыми изменениями фильтра; не растягивать его на всё дерево. Проверить changed-file-only fixtures на обе стороны. GitHub документирует лимит **3000**, а не 300 файлов для path filtering; при большом PR могут быть пропущены совпадения за этим пределом. Считать отдельно от внутреннего git diff. [GitHub syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#git-diff-comparisons).

**Mobile.** Bible App задаёт размер viewport, кликает мышью. Из него нельзя вывести touch semantics; Reader residual отдельно использует isMobile и hasTouch. Для Bible App рассмотреть один tap на критической CTA, только если он закрывает пользовательский пробел и проверяет действие. Лабораторный WebKit не заменяет настоящий Safari. Pointer size 44 — проектный стандарт для ряда контролов, WCAG 2.5.8 имеет собственные минимум и исключения. Для dragging проверять доступную альтернативу одного указателя там, где она требуется. [Playwright emulation](https://playwright.dev/docs/emulation) · [WCAG dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements).

**Reader/SW/Search.** Существуют home-browser-lifecycle, reader-w57-two-tab, reader-library-v3-progress, sw-root-generation и отдельные search cold bootstrap/runtime checks. Успешный goBack сам по себе не доказывает восстановление из bfcache. Доказательство для конкретного Reader требует persisted на реальном pageshow вместе с восстановленной позицией; проверка события только на Home не доказывает Reader. Из текущих данных не следует новый продуктовый баг. Удалять дополнительные Firefox/WebKit, A→B, A→неудачный B, TTS ownership и touch-контуры нельзя. Один смешанный сценарий A→B с заметкой оставить кандидатом владельцу Reader после #2451.

**PDF/Atlas/Genealogy.** Есть реальные PDF и raster, print-pagination, журнал по теме, восстановление Atlas, независимые full/reduced-motion genealogy матрицы. Переписывание ради симметрии не обосновано. В этом проходе реальные браузерные инъекции выполнялись на Bible App. Аварийный Atlas и пагинация ранее принятых PDF не выдаются за заново исполненные negative controls.

## F. Конечная программа

1. **SYSTEM Browser, без захвата чужого PR.** Сначала исправить потерю late diagnostics и dist fallback на одной Bible App поверхности; доказать чистый штатный CI и отказы ранней/поздней ошибки, 404, сетевого обрыва. Отдельно разобрать сообщение Home. Включить свежесть и завершённость producer в том же семействе после развязки workflow ownership. Не создавать альтернативный adjudicator.
2. **SYSTEM Release scope.** Один компактный helper для двух существующих callers, отдельный тест на невалидную baseline и неизвестное событие, полный genealogy при неопределённости. Проверить negative/positive controls, не менять состав browser-матриц. В этой же очереди — узкое исправление фильтра favicon с прежним положительным сетевым контролем.
3. **Убрать подтверждённые дубли Guard** при первом согласованном касании YAML. Затем закрыть результаты этой волны. Shared build и консолидация Reader/Menu остаются отдельным условным экспериментом. Обязательное условие для переноса residual — исправленная provenance на фактическом checkout и union trigger sets.
4. **Владельческие решения.** Disposition #2482, приёмка #2451 → #2464 → повторная сертификация #2419, просмотр #2485. Аудитор не сливает чужие PR. Точный rollback для будущего внедрения фиксировать по базе соответствующего PR. Существующая штатная интеграция через main/deploy и канонический rollback на доверенного ancestor сохраняются.

Не создавать постоянных веток для экспериментов, общий dispatcher, глобальный mutation framework, новые SLA по числу workflow, кеш dist на имя ветки и формальный Lighthouse gate. Достаточно текущих журналов Actions, проверяемых артефактов и воспроизводимых отрицательных контролей.

## Исходные данные · открытые PR на момент проверки

| PR | Head | Файлов |
|---|---|---:|
| [#2488](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2488) | `3625ae04cf4bf1aec221556fb23d26f88ac5bce3` | 1 |
| [#2486](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2486) | `28ca64b8432e07cd1d1013b4db01e5b5dfbe9d82` | 4 |
| [#2485](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2485) | `d6975fafec6b148a1e893415e781e15f63a4e97a` | 9 |
| [#2482](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2482) | `bafccf755cca032ee5da1a6c62ad7afab1d8e338` | 82 |
| [#2481](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2481) | `7bbdd56de7c9c521116f332a5e6f231fb58ae03e` | 2 |
| [#2467](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2467) | `187d030651e5d39236292cb52f4427899954c87b` | 7 |
| [#2466](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2466) | `460557bbd2f6eff36ed3205b737a40e8a0a9ddec` | 35 |
| [#2464](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2464) | `be95178fef369e1e8464f8a5012512a74e72805c` | 5 |
| [#2463](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2463) | `6086112214d50c845719775a00ec06e9ca99d28e` | 1 |
| [#2462](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2462) | `a530abc873b0e60a3d66072a9052698a351c18ca` | 35 |
| [#2461](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2461) | `be38c1d7ca8840c0406fc06b456a724cc095e4e4` | 1 |
| [#2460](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2460) | `a2fdc9f6bfff742638172dbd5c8b5b3f5ad74f64` | 1 |
| [#2459](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2459) | `7a7792e1ea34689a7e08f32ddeab33ad22c53ca9` | 22 |
| [#2454](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2454) | `dd86e9c1d44e387a9c41a4c0978f2c8df67f7186` | 11 |
| [#2453](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2453) | `2d7ced9a6a88a806e2c3cfd501806217aba472b7` | 4 |
| [#2452](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2452) | `cbabcd2e17d7562a315dffb7a182d2a681c00311` | 5 |
| [#2451](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2451) | `1bf7a02dcc9c589fa33072d726a49f5cc10e918e` | 14 |
| [#2448](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2448) | `71b2d960af272ab857bd8b0807d5407add1be044` | 10 |
| [#2446](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2446) | `15694da6795793a4d3cc3681e685fccc509d7a51` | 2 |
| [#2445](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2445) | `ceb11aff8dc929cc2943c23d8323862de0b4cd71` | 3 |
| [#2444](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2444) | `a464f0f46eecb0155995e9e778e4ec3f94b7804f` | 1 |
| [#2443](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2443) | `6e20891f0d4b78bc4585eee5ce8bd14fd8c7d9de` | 5 |
| [#2419](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2419) | `f5b36ef5b40a1bf589fa67cb657a38618eb73d8b` | 10 |
| [#2409](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2409) | `55ffbca04f70180c0c3b60a654ebbeea885548bb` | 16 |
| [#2404](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2404) | `6183b59f75fec1ffe09c83b53cf09622b403e80a` | 2 |
| [#2403](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2403) | `5177cf9d9bcbf20f8479ec01491e4cc5c6c5ed6f` | 2 |

## Выборка времени Bible App · секунды

| Run | Head | Chromium build | До старта | Job | WebKit build | До старта | Job |
|---|---|---:|---:|---:|---:|---:|---:|
| [47835140123](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47835140123) | ee9fd816 | 101 | 1163 | 215 | 186 | 1460 | 301 |
| [47832170785](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47832170785) | 7a7792e1 | 102 | 1366 | 210 | 188 | 629 | 331 |
| [47815151250](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47815151250) | d6975faf | 189 | 679 | 274 | 111 | 1982 | 203 |
| [47814933786](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47814933786) | bafccf75 | 179 | 734 | 272 | 167 | 936 | 280 |
| [47815868254](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47815868254) | a8d4a3da | 170 | 2313 | 259 | 107 | 1832 | 210 |
| [47727415835](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47727415835) | 9fbd847b | 161 | 1 | 238 | 107 | 2 | 220 |
| [47727716005](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47727716005) | 397a357c | 197 | 725 | 285 | 106 | 830 | 207 |
| [47747756278](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47747756278) | 19821ada | 158 | 151 | 237 | 169 | 2 | 285 |
| [47804488507](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47804488507) | a8b950f8 | 100 | 523 | 188 | 103 | 15 | 244 |
| [47810036769](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47810036769) | 07169e96 | 100 | 1139 | 206 | 100 | 1162 | 245 |
| [47718156513](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47718156513) | 1bc95447 | 160 | 167 | 237 | 157 | 120 | 274 |
| [47720804765](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/47720804765) | 2527825a | 185 | 17 | 272 | 187 | 708 | 308 |

Контроль исходного producer без инъекции при такой же изоляции внешних ответов дал 328/328, exit 0. Прототип продления диагностики выявил дополнительные сообщения даже без инъекции, поэтому его production acceptance остаётся открытой.
