# r36 (волна 38, 2026-12-25) — Reader-унификация Gill Mobile + Desktop W57: откуда «левые» версии и первопричины

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Independent audit pass / интейк:** волна 38, r36 — независимая проверка по новому поручению владельца о едином Reader (Gill Mobile + Desktop W57), цепочка PR #2525 → #2583.
- **Evidence anchor:** Product `gb-is-my-strength` MAIN `1a9b1ecc492639e521ecacff04434e5443861110`; PR #2525 Draft head `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b`; PR #2583 Draft head `f35a3c983efebe39e2dd952aa39363f96919a190` (READ-ONLY клон + production build из этой головы)
- **Продукт (READ-ONLY):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`
- **Повод:** новое прямое поручение владельца (2026-12-25) с 4-панельным скриншотом сравнения и вердиктом «справа эталон, слева баговые рефакторинги, откуда они появились».

## Главный результат

«Левые» версии на 4-панельном скриншоте владельца — это **не другие версии приложения**, а **та же самая сборка** PR #2583 head `f35a3c98`, показанная на других viewport (320×700 и 1121 px). Production-сборка из этой головы в Chromium и WebKit на 18 ширинах воспроизвела все четыре панели скриншота дословно; движки идентичны между собой («браузерной разницы» нет).

## Содержимое

- `REPORT.md` — полный отчёт: ответ «откуда левые версии», первопричины file:line (M1 скрытая «Аналитика» <375px; M2 кикер «Сейчас читаете» 1×1px ≤360px; M3 карусель ниже кадра 320×700; D1 светлая `#npUOutline` вместо W57 rail на 1121–1359px из-за «замороженного» 1360px в `reader_argon_first.css:595` и др.), визуальный контракт (п.5), хирургическая матрица (п.6), актуальные сведения GitHub (п.7), разделение дефектов (п.8), внешний блокер MERGE — активный Writer Lease v1 `max-gb-solo-reader-20261219@4` без handoff + параллельный писатель + привязка сессии Arena к AuditRepo (п.10/11), готовые хирургические фиксы (п.4).
- `evidence/full-matrix.json` — 36 прогонов (18 ширин × Chromium/WebKit): mobile 320/360/375/390/414/430, desktop 1121/1199/1200/1280/1359/1360/1440/1600/1920, маршрут `/articles/dzhon-gill-chast-2-uchenyi/`, голова `f35a3c98`.
- `evidence/webkit-matrix.json` — отдельный прогон WebKit-матрицы с DOM-признаками (analyticsLabel, carousel, intRail, outline, btocLabel, overflow).
- `tools/reader-matrix.cjs` — воспроизводимый скрипт матрицы (Chromium + WebKit, одинаковые условия, launcher.sh для WebKit).
- `tools/reader-diag.cjs` — диагностика: bbox кикера «Сейчас читаете» (1×1px на 320px против 101×9px на 390px) и позиция блока серии (y=701 на 320×700 против y=680 на 390×700).

## Ограничения

Firefox в песочнице отсутствует — локально 2 из 3 движков их «three-engine» контракта; PNG-скриншоты осознанно не коммитятся (admission), их пути и SHA-256 эталона приведены в `REPORT.md` §3.
