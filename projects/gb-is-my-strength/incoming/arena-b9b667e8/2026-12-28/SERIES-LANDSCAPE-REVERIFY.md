# Shared Reader: актуальный повтор короткого landscape

**Scope / identity:** независимая визуальная и интерактивная проверка существующего `GBS-SERIES-TOC-SHORT-LANDSCAPE-READING-AREA-COLLAPSE`; агент `arena/b9b667e8-auditrepo`. Product read-only, Reader HOLD. Это не новый ID и не приёмка Reader в целом.

**Anchor / setup:** точный Product `main=2c0a9bb7c91ed7cb1173c8488177877aeb79373b`; локальный production-like dist той же сборки, что в [Home reverify](REPORT.md): Node 22.23.4, фиксированный `GB_BUILD_INSTANT`, Pagefind отдельно не собирался, не CI artifact и не live. Chromium 153.0.8010.0 / Playwright 1.64.1, DPR 1, touch/mobile emulation, reduced motion, Service Worker заблокирован, внешние запросы прерваны; изолированные состояния light/dark. Скрипт запрашивает три реальные статьи: Baptist `/baptisty-rossii/noch-na-kure/`, Heart `/articles/krajne-li-isporcheno-serdce/`, Gill `/articles/dzhon-gill-chast-1-chelovek/` как контроль. На каждой открыта native кнопка `#mobPartTocBtn`, измерены `#gbs2PartToc` и после клика вкладка `#gbrMarginalia`, затем Escape.

**Результат:** 18/18 ответов HTTP 200, pageerror 0, Escape вернул focus в `mobPartTocBtn` 18/18. Это положительный контроль только данного сценария, а не полной навигации или физического touch. Высота viewport списка/Analytics в обеих темах:

| Профиль | Baptist TOC / Analytics | Heart TOC / Analytics | Gill TOC / Analytics |
|---|---:|---:|---:|
| 568×320 | 16 / 22 px | 16 / 22 px | 117 / 117 px |
| 667×375 | 35.08 / 35.08 px | 35.08 / 35.08 px | 169.25 / 169.25 px |
| 390×844 | 433.72 / 365.53 px | 414.47 / 393.77 px | 471.91 / 471.91 px |

При 667×375 просмотрены [Baptist TOC](evidence/series-toc-baptist-667.png) и [Analytics](evidence/series-analytics-baptist-667.png): закреплённые верх и низ оставляют лишь узкую строку содержимого. [Измерения](evidence/series-probe.json), [исполняемый probe](evidence/series-probe.mjs). Скрипт рассчитан на локальный dist `http://127.0.0.1:4173` и Node с Playwright/`@sparticuz/chromium`; временные пути вывода в нём нужно адаптировать к среде. Это существенный дефект видимой области, но не доказательство полного отсутствия scroll или неработающих ссылок: такие утверждения этим повтором не проверялись.

**Сопоставление:** [W16–W17](../../arena-3530d132/2026-12-16/REPORT.md) на `7d98a58c` / `c0200e45` показали те же 16 и 35 px. Product source `GillMobileMarginalia.astro` по-прежнему ограничивает специальную компактную landscape-сетку селектором `body[data-gbs2-series="dzhon-gill"]`; Gill служит положительным сравнением, но копирование его CSS без проверки других семейств и длинных заголовков не является готовым patch. Product #2575 и #2580 остаются открытыми Draft с пересекающимися shared путями; их потенциальное влияние целиком не проверено, owners нужно сверить перед будущим изменением.

**Disposition: CONFIRMED-CURRENT локально**, строка остаётся открытой без увеличения числа active IDs. Этот результат дополняет, а не копирует [независимый reverify #862](../../../reverify/reader-2c0a9bb7-mobile-handoff-reverify.md) других Baptist landing и library handoff сценариев. Другие браузерные движки, screen reader, реальные устройства и live не проверены. Владелец не снимал HOLD этим исследованием.
