# Что осталось в ветках после закрытия PR

Срез от 1 января 2027 года. База [AuditRepo b28e0caf](https://github.com/FedorMilovanov/AuditRepo/commit/b28e0caf81e61cc2c0960381e13048a8996cc094). На старте 80 веток, включая main, 32 ветки открытых PR, 19 архивов и 13 веток preserve. Проверены оставшиеся 15. Это запись о сохранности материалов. Она не запускает удаление веток, не меняет продуктовые матрицы и не разрешает выпуск.

## Девять веток с отдельной историей

Из 640 путей в сравнении каждой ветки с общей базой 533 отсутствовали в main даже после поиска того же Git-объекта по другим адресам. У них 456 различных идентификаторов содержимого. Ещё 45 путей имели другую версию на месте, 8 совпали по содержимому в другом месте, 1 совпал на месте и 53 были удалены внутри исходной ветки. Эти числа не измеряют количество действующих дефектов.

| Ветка на момент среза | Путей в разнице | Отсутствует | Что делать с материалом |
|---|---:|---:|---|
| [224d1dd3](https://github.com/FedorMilovanov/AuditRepo/commit/224d1dd3a644ff365d612d73d8d520e1ecb03f54) · Reader | 171 | 171 | [№771](https://github.com/FedorMilovanov/AuditRepo/pull/771) остаётся местом сверки. [Разбор исходных копий](https://github.com/FedorMilovanov/AuditRepo/blob/224d1dd3a644ff365d612d73d8d520e1ecb03f54/projects/gb-is-my-strength/verification/2026-12-16-max-gb-reader-handoff/DEDUPLICATION.md) объясняет, как из 99 записей получили 90 разных материалов. Сохранить исходные свидетельства. Выпуск Reader остаётся на паузе. |
| [7be56fca](https://github.com/FedorMilovanov/AuditRepo/commit/7be56fca29469504c32832128a1a719a4949d95d) · G09 | 104 | 104 | Сохранить [эксперимент №736](https://github.com/FedorMilovanov/AuditRepo/blob/7be56fca29469504c32832128a1a719a4949d95d/projects/gb-is-my-strength/incoming/arena-0d90a7bb/2026-12-10/REPORT.md). На классических данных из 154 человек и 181 связи пять цепочек длиной 40, 25, 8, 6 и 5 охватывали 84 человека. Для [новой схемы](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2632) эти числа требуют отдельного измерения. |
| [e1c0ade7](https://github.com/FedorMilovanov/AuditRepo/commit/e1c0ade795c808a15f40cb23074e4f9b2d70adcb) · W13 | 5 | 5 | После закрытия [№746](https://github.com/FedorMilovanov/AuditRepo/pull/746) появился один коммит с четырьмя новыми файлами. Повторяемая часть [проверки рельефа](https://github.com/FedorMilovanov/AuditRepo/blob/e1c0ade795c808a15f40cb23074e4f9b2d70adcb/projects/gb-is-my-strength/reverify/w13-terrain-output-hash-bridge-2026-12-10/REPORT.md) сохранена ниже. |
| [e913fa27](https://github.com/FedorMilovanov/AuditRepo/commit/e913fa27989ca7a8406fff66d48aa09829cbf2f4) · Runtime Manager | 27 | 1 | Из [чернового теста](https://github.com/FedorMilovanov/AuditRepo/blob/e913fa27989ca7a8406fff66d48aa09829cbf2f4/verification/arena-w18-audit-response-2026-12-15/tests/test_arena_remediation_wip.py) восстановлена проверка повторных ответов. [Исправление в №897](https://github.com/FedorMilovanov/AuditRepo/commit/6ab2b574311ed296ac2cf9bfc4de1901957f3674) использует действующий код. Проверено 18 тестов. Подмена тела предыдущей загрузкой и неправильная обработка нулевого размера воспроизведены до исправления. |
| [b6dee47a](https://github.com/FedorMilovanov/AuditRepo/commit/b6dee47ae598a09a4b1ec74d91372c2cd7fb3d5b) · Movie и TLP | 206 | 206 | В старой ветке 111 файлов прототипа Movie и 95 файлов TLP. Обе группы остаются в источнике. [Прототип чтения](https://github.com/FedorMilovanov/AuditRepo/blob/b6dee47ae598a09a4b1ec74d91372c2cd7fb3d5b/projects/the-legendary-poet/incoming/arena-886b14a1/2026-12-25/evidence/poem-reader-v2/REPORT.md) требует повторной оценки на телефоне. |
| [a029f09c](https://github.com/FedorMilovanov/AuditRepo/commit/a029f09c0996cf0235acb7e5ea82aa717955b385) · Карты | 51 | 42 | После слияния [№693](https://github.com/FedorMilovanov/AuditRepo/pull/693) в ветке появилось 35 коммитов. Сохранить исправления к выводам и исходные измерения. Контроль №63 разобран ниже. |
| [56c950c9](https://github.com/FedorMilovanov/AuditRepo/commit/56c950c9feac6550eb6986d4c22cbd943d750c88) · Атлас и VCM | 69 | 4 | Два документа карт и два файла комплекта W31. Не переносить комплект с текстами зрителей. Размер и SHA-256 в метаданных совпадают с [индексом W31](../../projects/video-channel-manager/verification/2026-12-10-tlp-comment-archive-w31/evidence/README.md). Сам архив заново не открывался. В разнице с базой есть 53 удаления. |
| [75639026](https://github.com/FedorMilovanov/AuditRepo/commit/75639026c229313037298715c0fc339c3c2ac984) · ARGENT | 0 | 0 | У [№621](https://github.com/FedorMilovanov/AuditRepo/pull/621) три отдельных коммита с нулевой итоговой разницей. Равенство деревьев не доказывает включение истории. |
| [7b6e7072](https://github.com/FedorMilovanov/AuditRepo/commit/7b6e70729483ea5efff8fba598f96b5beeeb832f) · SABLE | 7 | 0 | После [№624](https://github.com/FedorMilovanov/AuditRepo/pull/624) есть ещё один коммит. Содержимое всех семи файлов найдено в main по другим путям. Сохранить историю до проверки происхождения. |

В [тесте TLP](https://github.com/FedorMilovanov/AuditRepo/blob/b6dee47ae598a09a4b1ec74d91372c2cd7fb3d5b/projects/the-legendary-poet/incoming/arena-886b14a1/2026-12-25/evidence/poem-reader-v2/REPORT.md) на 120 словах p95 времени шага на компьютере снизился с 15,5 до 11,7 мс. При замедлении CPU в четыре раза p95 вырос с 21,1 до 25,4 мс. Эмуляция не подтверждает ускорение на телефоне. В [поправке к A03](https://github.com/FedorMilovanov/AuditRepo/blob/56c950c9feac6550eb6986d4c22cbd943d750c88/projects/gb-is-my-strength/incoming/chatgpt/2026-12-12/W452_W459_G09_MAPS_AUDIT.md) отозваны данные о перекрытии 29 из 49 узлов и о 52 частичных попаданиях. Испытательный код принимал дочерний прямоугольник за чужую цель.

Контроль №63 проверен на неизменённом [скрипте](https://github.com/FedorMilovanov/AuditRepo/blob/b28e0caf81e61cc2c0960381e13048a8996cc094/projects/gb-is-my-strength/incoming/slot-04-veritas-tua/2026-12-01/evidence/one-map-skips-nine-do-not.py) с синтетическим деревом Astro на Linux. Из 113 страниц 19 без ссылки пропуска. Когда ссылка есть у одной карты из 12, код выхода равен 0. Когда у трёх из 12, он равен 1, нарушено только условие A. В подписи условия зашита единица. Поэтому текст «1 на 9» вводит в заблуждение, а прежнее предположение об успешном выходе при нарушении не подтвердилось. Сырые отчёты оставлены без правок.

## Сверка закрытых PR

На дату среза в GitHub 77 закрытых PR без слияния. В [реестре](../../projects/gb-is-my-strength/verified/closed-unmerged-pr-dispositions.json) сохранили 71 прежнее решение и добавили шесть с точным коммитом. Проверены статусы 77 PR, слияние 42 различных замен, достижимость восьми отдельных принятых коммитов из main и два точных архивных соответствия.

- №621 и №736 разобраны выше. Исследование №736 остаётся доступным в своей ветке.
- [№727](https://github.com/FedorMilovanov/AuditRepo/pull/727) фиксировал промежуточный статус выкладки. Действующая строка SYS-DELIVERY-EVIDENCE-AUTHORITY остаётся в основной матрице.
- Для №746 проверены [28 совпадений из 28](../../projects/gb-is-my-strength/incoming/arena-737f99e6/2026-12-10-r3/REPORT.md) и [11 из 11 независимых проверок](../../projects/gb-is-my-strength/incoming/arena-737f99e6/2026-12-10-r5/REPORT.md). Решение относится только к d2b38136.
- [№808](https://github.com/FedorMilovanov/AuditRepo/pull/808) закрыт с пустой разницей. Общий реестр SEO уже ведётся в [№589](https://github.com/FedorMilovanov/AuditRepo/issues/589).
- [№842](https://github.com/FedorMilovanov/AuditRepo/pull/842) отозван из-за отсутствия поручения на запись в AuditRepo. Его материалы не переносились. [VCM №1416](https://github.com/FedorMilovanov/video-channel-manager/pull/1416) исправляет один случай. VCM-RETRY остаётся в матрице.

Проверка истории теперь сопоставляет точный коммит ветки с коммитом PR. Когда они различаются, старое имя не даёт оснований считать новую работу закрытой. Для проверки наличия пути используется дерево зафиксированного main. При неполной истории расчёт останавливается. Тесты с локальным Git воспроизводят смену вершины, устаревшее решение и точное архивирование.

## Шесть веток, чьи коммиты уже входят в main

На дату среза у этих веток не было открытых PR и собственных коммитов сверх main. При последующем рассмотрении удаления заново проверить вершины и открытые PR по [процедуре репозитория](../../references/ref-retirement/README.md). Заявка на удаление не создавалась.

- `arena/cd4ed862-auditrepo` → `ef13b70f4a1b9c2f80cd49208414305118d9d016`
- `arena/d9fe9784-auditrepo` → `ddae01e02e918d548263e4e4f08656c98fb3882a`
- `arena/e550618b-auditrepo` → `d03a43b08bdf7cecbbf2daa5cff597bbcf67f695`
- `audit/system-ci-w101-20261210` → `9e7ba3f6d4cfc849f8d97654d59cc0ba7e2b1256`
- `docs/gb-archaeology-w450-publication-contract-20261212` → `dc496f472b6abaa078c5e81f746da8b65f01e35d`
- `global-seo/w03-register` → `19a8d2ea5bacd0c3bc87e290ef6c95ed9ba5549d`

## Повторная проверка

[Инвентаризация](verify_inventory.py) читает объекты Git по записанным SHA в клоне AuditRepo с полной историей и всеми исходными коммитами. Она сравнивает каждый источник с его общей базой и затем ищет содержимое в дереве main. Ни одна команда ниже не перемещает ветки.

```sh
node scripts/repository_history_forensic_audit_regression_test.mjs
python3 verification/2027-01-01-branch-recovery/verify_inventory.py
```

[Проверка W13](verify_w13.py) принимает два каталога. Первый содержит terrain.lock.json и tile-hashes.json из projects/gb-is-my-strength/prototype/atlas-avraam в [cf112e05](https://github.com/FedorMilovanov/AuditRepo/commit/cf112e05c9540b740de8c0f9484746fd721fa773). На [№759](https://github.com/FedorMilovanov/AuditRepo/pull/759) в 32005e31 оба файла и шесть файлов сборки совпадают по объектам Git. Второй каталог содержит integrity.json и все перечисленные в нём файлы из [Product 432063d6](https://github.com/FedorMilovanov/gb-is-my-strength/tree/432063d607300a99597cfe74584b48e1426ab8ce/public/karty/avraam/atlas-w13).

```sh
python3 verification/2027-01-01-branch-recovery/verify_w13.py "$SOURCE_DIR" "$PRODUCT_DIR"
```

Повторно получены и проверены все 33 объявленных файла, 26 308 011 байт. У всех 16 WebP рельефа, 7 875 242 байта, совпали имена, SHA-256 исходного манифеста, продуктового манифеста и самих файлов. Проверены 142 идентификатора тайлов, 72 на z7 и 70 на z9. Это проверка выходных файлов. Исходные тайлы не скачивались, рельеф не строился заново, публикация сайта не проверялась. Восемь локальных отрицательных примеров отклонены, включая изменение одного байта, подмену суффикса, повтор ключа и пропуск тайла.
