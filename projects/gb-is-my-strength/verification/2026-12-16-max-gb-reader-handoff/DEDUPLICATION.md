# Дедупликация перед сохранением в verification

- Исходный intake: `projects/gb-is-my-strength/incoming/arena-touch-mobile-controls/2026-12-16/` (99 файлов).
- В `source-report/` сохранено уникальных payloads: 90 файлов (отчёт включён); исключено повторных путей: 9.
- Удалены только байтовые дубликаты; различающиеся JSON, harness, снимки и фикстура сохранены. Исходная untracked incoming-папка не редактировалась и не удалялась.
- В локальном intake `commands.log` и `evidence/touch-run.log` отсутствовали. В более ранней, уже опубликованной версии intake на AuditRepo branch эти два файла есть: [commands.log](../../incoming/arena-touch-mobile-controls/2026-12-16/commands.log) и [touch-run.log](../../incoming/arena-touch-mobile-controls/2026-12-16/evidence/touch-run.log). Они относятся к исходному anchor `7d98a58…`, не к более позднему current-main refresh. Ссылка в canonical local-copy report ведёт сюда, а не притворяется локальной копией.
- Один source reference на Gill v2.9 (`references/gill-mobile/README.md`) указан исходником, но его target отсутствует в этой AuditRepo checkout; источник не подменялся другим mockup/README.

| Исключённый дублирующий путь | Единственная сохранённая копия | SHA-256 (полный) |
|---|---|---|
| `evidence/current-main-c0200e4/noch-na-kure-wrong-prev-peek.png` | `evidence/noch-na-kure-wrong-prev-peek.png` | `3e232acdb6795f53431d38b938d561a56cfef0127cf283d187955bc502d77dbe` |
| `evidence/current-main-c0200e4/probe10.json` | `evidence/probe10.json` | `c1fdcfecfef6a92629e6ab5883df0f52c0e3e46af8bd12ba12ecf396cbf86baa` |
| `evidence/current-main-c0200e4/probe12.json` | `evidence/probe12.json` | `0ea553eba96781f439ec1aa4ecb58090c1a1ecf59c93a190d4e265fbd107b432` |
| `evidence/current-main-c0200e4/probe15.json` | `evidence/probe15.json` | `8bbb7f5e6995d9a80f84dd1b848336129a1fb4835cd3b0f3ed67c749222a06a8` |
| `evidence/current-main-c0200e4/probe18.json` | `evidence/probe18.json` | `2da9a89ffe16cf56ff59662352497dfbbd36e66609436fcac1c70f1c6af8fb5f` |
| `evidence/map-deeplink.png` | `evidence/map-panel-swipe-controls.png` | `6607e00cb0b532b671add0843270cfbd9393c688e6bd1f1efc1405ce2ece9792` |
| `harness/current-main-c0200e4/probe10.mjs` | `harness/probe10.mjs` | `bf44a10f97b516849802411c5bd179a7a8bec4d40c3d297cd8a8e9ebdb57a8bc` |
| `harness/current-main-c0200e4/probe12.mjs` | `harness/probe12.mjs` | `0b074af327b48f6c97928795a8633238d29ddb7c76b1b416e9d1186ad58139fb` |
| `harness/current-main-c0200e4/probe15.mjs` | `harness/probe15.mjs` | `c6824db44c21398887c395147090d8970525aaaf7a301eff1452fd3d35b06470` |
