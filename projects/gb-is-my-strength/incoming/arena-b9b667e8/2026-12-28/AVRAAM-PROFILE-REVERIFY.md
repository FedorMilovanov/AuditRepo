# Авраам W13: актуальный повтор геометрии профиля рельефа

**Scope:** `GBS-AVRAAM-PROFILE-SHORT-VIEWPORT-AXIS-SQUASH`, существующий активный ID; агент `arena/b9b667e8-auditrepo`; Product read-only. Exact Product `main=2c0a9bb7c91ed7cb1173c8488177877aeb79373b`; локальный production-like dist и ограничения сборки — [Home reverify](REPORT.md). Chromium 153 / Playwright 1.64.1, DPR 1, emulated touch в размерах меньше 1000px, local HTTP, service worker блокирован, внешние запросы прерваны. Маршрут `/karty/avraam/` → кнопка `#profile`, размеры `#cross svg` и подписи `600` после 350 ms. Пять HTTP 200, pageerror 0.

| viewport | SVG viewBox height | CSS height | screen CTM d | rect текста `600` height |
|---|---:|---:|---:|---:|
| 568×320 | 199 | 106 | 0.53266 | 7.31 px |
| 667×375 | 199 | 106 | 0.53266 | 7.31 px |
| 390×499 | 199 | 106 | 0.53266 | 7.31 px |
| 390×501 | 199 | 199 | 1 | 14 px |
| 1440×900 | 199 | 199 | 1 | 14 px |

У SVG `preserveAspectRatio="none"`; CTM показывает вертикальное сжатие в данной среде. Высота bounding box не является CSS font-size или физическим размером текста. [Просмотренный кадр 667×375](evidence/profile-667.png), [JSON](evidence/profile-probe.json), [probe](evidence/profile-probe.mjs). Probe использует local `127.0.0.1:4173` и временный путь результата, которые необходимо адаптировать для воспроизведения.

**Disposition на проверенном тогда main `2c0a9bb7`: CONFIRMED локально**, конкретное прежнее наблюдение [W5](../../arena-3530d132/2026-12-16/REPORT.md) остаётся открытым без нового ID. Это не исправление или детальный аудит содержательной точности рельефа; также не проверены live, WebKit/Firefox, физические устройства, AT и все возможные размеры. Не редактировать напрямую хешированный W13 export; будущие проверки owner/соседних PR обязательны.

**Последующая сверка перед доставкой:** Product main продвинулся до `432063d607300a99597cfe74584b48e1426ab8ce`. Git tree API показывает одинаковые object IDs всех 35 записей выборки `atlas-w13/` и `src/components/karty/avraam/AvraamMap.astro` на обоих SHA. Это ограниченная сверка исходных объектов, не повторное исполнение текущей сборки: общие зависимости могли измениться. Product [#2638](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2638) и AuditRepo [#958](https://github.com/FedorMilovanov/AuditRepo/pull/958) — открытые draft работы владельцев атласа; их candidate-поведение не равно Product main и не означает закрытие этого наблюдения.
