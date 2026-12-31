# GB Home — повторная проверка исправления названия сайта

## Identity and scope

| Поле | Значение |
|---|---|
| project / source_repo | `gb-is-my-strength` / `FedorMilovanov/gb-is-my-strength` |
| agent / ref | независимый визуальный и интерактивный аудит / `arena/b9b667e8-auditrepo` |
| audited anchor | Product `main` `2c0a9bb7c91ed7cb1173c8488177877aeb79373b`, merge [#2611](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2611) |
| scope | исключительно `GBS-HOME-MOBILE-BRAND-CLIPPED`; Product read-only |
| disposition | **FIXED-CURRENT для ранее подтверждённого обрезания, не live/owner visual acceptance** |

## Контекст и источник исправления

[Исходная W2](../../arena-3530d132/2026-12-16/REPORT.md) на Product `7d98a58c` в Chromium показала `clientWidth=140`, `scrollWidth=149` при 320 px и обрезанную последнюю букву названия. Product [#2611](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2611) разработан и интегрирован другим агентом: он разрешил перенос частей brand и вернул пространство внешних полей, не уменьшая три контролa. Это не наша имплементация.

GitHub API: дерево PR head `b81c1d494defb4521f70a29fb29ba2db0011d310` и resulting-main `2c0a9bb7c91ed7cb1173c8488177877aeb79373b` идентично (`fdf7915c04dc05b292921b4400ee86f9382aedcf`); compare содержит 0 отличающихся файлов. Hosted [Home Chromium WebKit contract](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52281069537/job/161681226645) на PR head завершился SUCCESS; API шага фиксирует успешные установку Chromium/WebKit, production-like build, Pagefind и homepage interaction contract. Исходник этого контракта включает проверки brand на 320×568 и 390×844; это свидетельство CI, не наш самостоятельный запуск WebKit. Логи job через внешний redirect в sandbox не загрузились; конкретные результаты отдельных assertions сверх успешного шага не заявляются.

## Независимое воспроизведение на resulting main

Архив исходников точного `2c0a9bb7…`, `npm ci`, Node 22.23.4, `GB_BUILD_INSTANT=2026-12-28T12:00:00Z PUBLIC_GB_GROK_HERMENEUTICS_PILOT=1 npm run strangler:build:production-like` — PASS. Это локальный production-like dist с фиксированным build instant, не побайтовый CI artifact. Pagefind отдельно не строился, поиск не проверялся. Headless Chromium 153.0.8010.0 / Playwright 1.64.1, локальный HTTP, DPR 1, mobile/touch emulation, reduced motion, Service Worker заблокирован, внешние запросы прерваны.

- **28/28 профилей:** viewport widths 320/328/340/360/380/381/390 × light/dark × нормальная загрузка fonts / искусственный отказ всех font requests. Во всех HTTP 200, `pageerror` не зарегистрированы; `scrollWidth ≤ clientWidth` для brand и трёх spans, spans не выходят из brand, brand не выходит вертикально из navbar и не пересекает группу controls, документ не шире viewport, три видимые кнопки не меньше 44×44 CSS px. Это проверка геометрии, а не полная доступность.
- При 320 обычный brand `156/156`; все три части видимы в одной строке. При 320 с заблокированными fonts `156/156`, последняя часть переносится на вторую строку внутри navbar. Отдельный контроль на 320 подтвердил: у нормальных font faces status `loaded`, при блокировании — `error`; CSS font-family при этом по-прежнему показывает стек, поэтому конкретную нарисованную системную гарнитуру не утверждаем.
- Клик по меню и Escape на 320 и 390 в обеих темах при штатных шрифтах: открытие `aria-expanded=true`, закрытие `false`, фокус возвращён `hMobileMenuBtn` — 4/4. Это не полный набор keyboard/AT сценариев.
- Фактически просмотрены кадры [320 light](evidence/home-320-light.png) и [320 dark](evidence/home-320-dark.png). [Матрица](evidence/home-probe.json), [font control](evidence/font-control.jsonl), [probe](evidence/home-probe.mjs) и [font probe](evidence/font-control.mjs). Для воспроизведения подготовить dist указанного SHA, Node/Playwright/Chromium и `LD_LIBRARY_PATH`, запустить dist на `127.0.0.1:4173`; `BASE_URL` и `OUT_DIR` настраиваются в первом probe. Пакеты браузера находятся вне Product.

## Ограничения и disposition

Устранён исходный конкретный дефект: больше не требуется активная строка о *подтверждённом на старом SHA* обрезании названия. Исторический оригинал и evidence сохранены; no new defect ID. Визуальное решение Home не утверждалось владельцем этим прогоном; физические устройства, screen reader, Firefox и live не проверялись. Hosted WebKit — отдельное свидетельство CI, не физическое устройство. Входящие #805 и #862 затрагивают другие Reader-строки; их данные и матрица не переписывались. Reader HOLD сохраняется; факт интеграции #2525/#2583 не означает снятия действующего owner HOLD или live-приёмку.
