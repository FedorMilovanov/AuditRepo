# Отдел разработок — каталог реальных образцов

[Общий вход](../PROTOTYPE_LAB.md) · [Правила работы](DEVELOPMENT_DEPARTMENT.md)

В таблице даны ссылки на исходники и отчёты. Даты относятся к конкретным проверкам. Перед продолжением откройте актуальную ветку и проверьте, какие изменения уже приняты. Версии в отдельных PR могут отсутствовать в основной ветке.

| Эксперимент | Где искать рабочий образец | Что уже существует | Статус / следующий шаг |
|---|---|---|---|
| Reader «На полях» | [Исходники и инструкция](../../projects/gb-is-my-strength/prototype/study-panel-lab/AUDITREPO_HANDOFF.md) · [Состав архива](../../projects/gb-is-my-strength/prototype/study-panel-lab/TRANSFER_MANIFEST.json) | Панель для работы с текстом. Все 65 файлов, включая 43 PNG, сверены по Git blob с [исходной версией](https://github.com/FedorMilovanov/gb-is-my-strength/tree/e4eb0660a1f25642f7a7f010989112673a795b55/prototypes/study-panel-lab) 1 января 2027 года. | Для запуска нужен отдельный checkout указанной версии через `GB_SOURCE_ROOT`. Повторная сборка и приёмка интерфейса остаются открытыми. |
| Grok Desktop Reader | [папка в main](../../projects/gb-is-my-strength/prototype/grok-desktop-reader/README.md) | HTML reference V22–V26, QA, передачи агентам и Product-заметки | Реальные reference-файлы в main; актуальные визуальные решения проверить в project README; **не** считать live Product |
| Book Engine v7 | [папка в main](../../projects/gb-is-my-strength/prototype/book-engine/v7/README.md) | HTML-прототип и исторические аудит/QA | Исторический образец; перед продолжением выяснить, актуален ли этот design owner |
| Имена Бога — Atlas / Sozvezdie | [AuditRepo draft PR #538](https://github.com/FedorMilovanov/AuditRepo/pull/538) · [проверенный исходник](https://github.com/FedorMilovanov/AuditRepo/tree/78f3c256b30a293e20bb3f582a25a7931d057254/projects/gb-is-my-strength/prototype/imena-boga/candidates/v13) | Два независимых React-прототипа и проверенные кандидаты; код **пока в ветке PR**, не в main | `lab-active` на ветке PR; Research [#379](https://github.com/FedorMilovanov/Research/pull/379) не разрешает публикацию; проверять head, webkit/права/owner review |
| HOREB 3D — пещера и горящий куст | [AuditRepo draft PR #543](https://github.com/FedorMilovanov/AuditRepo/pull/543) · [проверенный исходник](https://github.com/FedorMilovanov/AuditRepo/tree/3b8ccea6720702b234046aa572c999d945fa370e/projects/gb-is-my-strength/prototype/imena-boga/horeb-3d) | Импортированный Vite/React/Three.js проект: 8 зон, 25 исходных карточек, `package.json`, `src/`, `tests/`, `original/`, Arena agent prompt и 42-сценный бриф | **IMPORTED / LAB DEVELOPMENT**: исходники и ZIP побайтово проверены, CI AuditRepo зелёный; свежие npm build/browser/WebKit/редакция — отдельные gates, не Product |
| Premium 3D Library | [AuditRepo draft PR #545](https://github.com/FedorMilovanov/AuditRepo/pull/545) · [проверенный исходник](https://github.com/FedorMilovanov/AuditRepo/tree/bcd6d6277a2a4893e1a5e9b971b692d4ff3685e4/projects/gb-is-my-strength/prototype/premium-3d-library) | React/Three.js, исходники V5.62, интерактивная библиотека, кабинет, уровни, geometry и browser contracts; см. CURRENT_STATUS.md | **LAB / ART HOLD**: source-present подтверждён 2026-11-27; визуальная, физические устройства/XR, производительность, Product-каталог и права требуют отдельной приёмки. Не сливать автоматически, не публиковать. |

**Важно:** два отдельных UI-образца и HOREB 3D — **три различных эксперимента** на тему имён Бога, не три Product-маршрута. Их связь через научный Research, но никакой автоматической публикации.

## Reader и общая логика чтения

По решению владельца от 13 ноября 2026 года для сравнения сохранены три направления. Это Grok Desktop Reader, авторская версия Argon и панель «На полях». Перед сравнением Argon уточните версию у владельца. Отдельную отклонённую локальную разработку и её файлы не переносите. Содержание, озвучивание, ссылки на Писание, заметки, закладки и настройки остаются в общем движке Reader.

В ходе сравнения проверьте активный заголовок и прогресс чтения, сворачивание без обрезки текста, восстановление заметок, управление с клавиатуры и касанием, закрытие по Escape и режим уменьшенного движения. Сверьте ссылки на стихи с разрешённым корпусом. Запишите результат для Chromium, Firefox и WebKit на узком и широком экране. Эти критерии сами по себе не подтверждают дефект.

## Появление нового проекта

Если уже имеется исполняемый HTML/React/Three.js/Canvas/WebGL исходник, сохранить исходный reference/ZIP (SHA-256), завести отдельный `projects/<product>/prototype/<slug>/`, положить README + один агентский checkpoint и привязать существующую рабочую ветку/PR. После этого добавить **одну** строку в таблицу. Если есть только предложение/промпт — хранить его в Research/WORK_QUEUE или как `intake-pending`, **без** объявления проекта работающим.

## Как проверять состояние проекта

1. Проверить branch/PR и файлы в GitHub **сейчас** (не полагаться на строку каталога).
2. Найти runnable entrypoint, зависимости, assets и тесты.
3. Открыть project checkpoint и последние evidence.
4. Назвать: `source-present`, `build-pass`, `browser-pass`, `owner-approved`, `editorially-cleared`, `integrated` — это независимые факты.
5. Работать там же, не создавать конкурирующую реализацию.

Для HOREB [PR #543](https://github.com/FedorMilovanov/AuditRepo/pull/543) уже содержит исходники, SHA-256 оригинального ZIP, manifest и инструкции Arena; проверено 2026-11-08. Следующий агент обязан **получить эту ветку** — в `main` файлы могут отсутствовать до merge. Наличие исходников не означает успешного clean build и editorial approval.
