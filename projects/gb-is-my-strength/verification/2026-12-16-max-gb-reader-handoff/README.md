# MAX GB / ASTRA — Reader and mobile-touch audit handoff

**Назначение:** сохранить полезные результаты аудита в каноническом AuditRepo и передать их MAX GB (ASTRA). Это доказательная передача, не запрос на Product-изменения и не разрешение на публикацию.

## Критические ограничения

- Product-репозиторий `FedorMilovanov/gb-is-my-strength` в этой работе оставался **READ-ONLY**. Ветки/PR не менялись; Reader PR #2525 и #2583 не мержились.
- Визуальная приёмка владельца обязательна. Draft, чистое состояние слияния и успешные CI-контракты не означают одобрение дизайна.
- Не запускалась новая полномасштабная Reader-сертификация. Зафиксированы только уже имеющиеся источники, их точные refs и текущие GitHub checks.
- Полная копия исходного touch-intake находится в [`source-report/REPORT.md`](source-report/REPORT.md), с уникальными evidence/harness рядом. Исходная локальная `incoming/arena-touch-mobile-controls/` не редактировалась и остаётся нетронутой.

## Reader refs и состояние GitHub на момент read-only сверки

Прямые remote refs, API PR и Actions были сверены повторно; это важнее прежних HEAD из переписки. Все SHA полные.

| Объект | Текущий SHA / база | GitHub status |
|---|---|---|
| Product `main` | `c0200e456a509fc445cf3243c86ef641698e2123` | `main` |
| [PR #2525](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2525) | HEAD `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`; base `main@c0200e456a509fc445cf3243c86ef641698e2123` | Open, Draft, mergeable/clean; без review decision; **65 success + 3 skipped из 68 check-runs на точном HEAD** |
| [PR #2583](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583) | HEAD `8c68656e4efcbb16e6cd952d4260f930e7a84f3d`; base `#2525@7fd57bba81f1bdf2329fd9a54ba673fdead7a05b` | Open, Draft, mergeable, merge state unstable; без review decision; **20 success + 1 failure + 2 skipped из 23 check-runs на точном HEAD** |

Remote branch refs совпали с HEAD этих PR при `git ls-remote`. Для #2525 endpoint `commits/7fd57b…/check-runs` показал все 68 check-runs на том SHA. Точные representative runs: [build #2525](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/50660067681) и [Reader controls #2525](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/50660067909); API обоих подтверждает `head_sha=7fd57b…`, base `c0200e…`.

Для #2583 endpoint `commits/8c68656…/check-runs` показал 23 run на точном SHA. [Reader controls](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51309712560) и [Runtime Interactive Audit](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51309712495) успешны на `8c68656…`; **[Chromium + WebKit full-site menu contract](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51309712469) завершился failure на том же SHA**. Упал шаг `Run full-site menu behavior contract`. Получить его log в этой сессии не удалось (GitHub log endpoint вернул EOF), а комментарий к PR также оставляет причину необъяснённой: [checkpoint update](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583#issuecomment-7989063710). Не классифицировать причину без лога.

**Устаревший статус из прежней сверки:** `0ee6162a2c45bfbbbcbc52c99acc6dc0218f09c8` был предыдущим HEAD #2583. Его зелёные runs `509234…` не относятся к нынешнему `8c68656…` и не доказывают прохождение нового HEAD. Текущий HEAD/refs проверены после обновления PR.

### Обязательная граница визуальной приёмки

- Оба PR остаются Draft; API не показывает review decision. В #2525 lane record прямо удерживает PR до просмотра реальных candidate screenshots владельцем против locked W57/V26 refs. В #2583 тело PR также требует owner visual acceptance и говорит не мержить до неё.
- Следовательно, **визуальная приёмка отсутствует в подтверждённых данных этого handoff**. Ни CI, ни локальные измерения, ни название “align … baseline”, ни зелёный mergeability не снимают это условие.
- #2525 описан как общая W57 annotation/selection-safety линия с desktop-панелью; #2583 — стековый Gill-native mobile follow-up, который меняет композицию мобильных controls (в описании: Search в существующей Analytics sheet, единый Save, quiz disclosure, library glyph). Это надо оценивать как композиционный кандидат, не автоматически одобренную «подгонку».
- Связанные owner/checkpoint записи — дополнительные свидетельства, но не текущие PR HEAD и не визуальный sign-off: [checkpoint audit на `5695c98b…`](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583#issuecomment-7951304383), [аудиторский разбор checkpoint](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583#issuecomment-7951384562), [read-only matrix audit](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583#issuecomment-7952142907), [локальная верификация прежнего PR HEAD `b9f10dd…`](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2583#issuecomment-7952246151). Сам checkpoint `5695c98b55e9135238b72a8b04366b366a58f5ff` по комментарию не имел check-runs (0), поэтому он не является сертифицированным кандидатом. Не переносить результаты `5695c98b…` или `b9f10dd…` на текущий `8c68656…`.

## Уникальное содержимое touch-intake

Полный исходный аналитический текст сохранён в [`source-report/REPORT.md`](source-report/REPORT.md); все неповторяющиеся JSON, screenshots, fixtures и harness сохранены в `source-report/evidence/` и `source-report/harness/`. Перечень девяти удалённых из новой копии **только побайтных дублей** с полными SHA-256 — [`DEDUPLICATION.md`](DEDUPLICATION.md). Локальный intake исходно содержал 99 файлов / 9.7 MB; в tracked handoff сохранено 90 уникальных payloads / около 8.5 MB.

На удалённой ветке AuditRepo уже была сохранена более ранняя версия intake по тому же пути [`incoming/arena-touch-mobile-controls/2026-12-16/`](../../incoming/arena-touch-mobile-controls/2026-12-16/): её старый `REPORT.md`, `commands.log` и `evidence/touch-run.log` остаются отдельными историческими файлами. Локальная более новая версия отчёта и добавленные probes сохранены здесь, не перезаписывая эти прежние raw files.

### Проверенные узкие наблюдения

- **Baptisty swipe resolver:** на `/baptisty-rossii/noch-na-kure/` правый/`prev` swipe показывал peek «НАЗАД · 1884: два съезда» и переводил на future/second-card route `/baptisty-rossii/dva-sezda-1884/`; левый/`next` переходил на `/baptisty-rossii/yuzhnaya-shtunda/`. Источник отчёта предполагает fallback по подписи «Дальше», но это не распространять на все серии без owner/route evidence. Сохранены matrix `probe12`, sequence `probe10`, cross-input keyboard `probe19`, card census и их harness.
- **Nagornaya:** touch swipe между частями не даёт перехода в проверенных пределах; при этом мобильное меню переходит по всем восьми доступным соседним направлениям, шесть направлений имеют end-of-article links. Условия swipe-контракта и роль SEO `head link[rel]` не подменять выводом о требуемой фиче.
- **Library sheet:** в текущем empty-state Gill проверены drag-жесты на handle/title/list — геометрия панели не менялась; backdrop, Escape и close button закрывали panel и возвращали focus. Handle 34×4 px сам по себе не доказывает drag-контракт; `probe28` также фиксирует `scrollHeight=clientHeight=318`, то есть список не переполнялся.
- **Gill mobile chrome:** report фиксирует Chromium touch emulation на шести Gill-маршрутах: scroll-down скрывает верхнюю полосу, оставляет нижнюю; tap по тексту её не показывает, scroll-up показывает. Сопоставление — с локальной ссылкой на Gill v2.9, а не с текущим owner sign-off; не считать утверждением о всех платформах.
- **Image/modal gestures:** кнопки close/Escape работают в тестах; article-viewer left/right swipes не закрывают viewer и не меняют underlying Gill URL. Atlas photo modal horizontal swipe с close-control target перелистывает так же, как swipe по изображению. Pinch/swipe-down как обязательный продуктовый контракт не установлен; synthetic 640×480 fixture ограничивает вывод о реальных фотографиях.
- **Подтверждённые отрицательные результаты:** 20 «антисоветов» quiz открывает один analytics-study вопрос, не второй quiz; desktop Nagornaya theme button видим; map landscape closed panel была ошибочно принята за off-canvas defect — open/deeplink состояния показали штатное открытие; on-demand фото gate работает штатно; swipe test по фиксированной координате был неопределённым и заменён image-target retest. Эти исключения важны для дедупликации, не превращать их в новые findings.

### Свежесть и границы Product witness

- Исходный audit anchor: `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`.
- Отчёт отдельно описывает production-like build и таргетированный refresh на Product `main@c0200e456a509fc445cf3243c86ef641698e2123` для probes `10,12,15,18,21,22,23,24,27,28`; **не** обновлялся весь остальной набор probes и **не** проведена новая полномасштабная сертификация. Build report указывает 115 Astro pages и 1087 legacy files copied; это локальный build, не production/live witness.
- Probe output `10/12/15/18` побайтно совпадает между сохранёнными копиями старого и обновлённого наборов; данные оставлены один раз и связаны crosswalk-ом, а не размножены. Другие current-main outputs и нужные harness сохранены отдельно.
- Использовались Chromium touch emulation (390×844, Pixel 7 UA; отдельные landscape/desktop probes), локальный production-like dist, без физических iOS/Android устройств и без Firefox/WebKit touch certification. Ошибка / отсутствие жеста в этом evidence не приравнивается автоматически к подтверждённому UX-дефекту.
- Исходник упоминает `commands.log`, но файл отсутствовал в папке intake и не включён. Отчёт также отмечает, что `probe3` output не был сохранён. Это provenance gaps, не восполненные догадкой.

### Ещё открытые вопросы, не превращать в новые task lanes

1. Для multi-card routes какая структурированная связь устанавливает authoritative previous/next adjacency, особенно когда карточка «Через две главы» соседствует с «Дальше»?
2. Являются ли body swipe в Nagornaya и Gill library handle drag обязательными взаимодействиями, или текущие menu/close affordances — согласованный контракт?
3. Является ли Gill v2.9 mockup binding для обеих Gill mobile bars и tap-to-toggle на текущих surface?
4. Обязаны ли article viewer и atlas photo modal поддерживать pinch/swipe-down; и должен ли swipe начинаться на close control перелистывать галерею?
5. Какие именно Desktop/Mobile Reader screenshots пользователь утвердил как canonical visual targets? В проверенных refs и PR metadata это не разрешено; owner screenshot acceptance остаётся обязательным.
6. Почему текущий exact-head `8c68656…` full-site menu contract упал? CI log retrieval вернул EOF; причина не установлена.

До разрешения контрактов эти touch-заметки не переводить автоматически в активную MASTER-работу и не смешивать с Reader visual review. См. [AuditRepo Issue #774, GB DOT — W01–W27](https://github.com/FedorMilovanov/AuditRepo/issues/774): это полезный исторический evidence register, не текущая истина; зафиксированные там старые PR heads сверять с текущими refs. Для нынешних #2525/#2583 check-run SHA сопоставлены напрямую, как выше.

## Временная аномалия источника

В момент GitHub API/`ls-remote` чтения ответы содержали `updated_at` и run timestamps до **2026-12-23**, позже даты этой сессии, заданной как **2026-12-16**. SHA были сверены непосредственно по remote refs и API, но конфликт временных меток сохранён явно; не нормализовать его и не представлять future timestamps как обычную хронологию.
