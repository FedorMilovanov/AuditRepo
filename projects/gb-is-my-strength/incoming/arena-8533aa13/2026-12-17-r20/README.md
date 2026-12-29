# Arena 8533aa13 — волна 22 (2026-12-17) r20 — CE-R4/R5: REF06-кегль vs fit-floor

Scope: GENEALOGY interaction — реакция на RISMER проход 13 (#2536): REF06 имя
10.5px CSS / 11px рендер ниже пола читаемости (прецедент REF09 = 14.5px). Тесты
CE-R4/R5 доказывают: мой fit-floor контракт ловит КЛАСС «дизайн ниже пола» —
такую сцену нельзя «спасти» fit-ом, только сменой композиции/кегля.

## Identity
- Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)
- Подтверждённый ref: их замер — #2536 (RISMER проход 13, `3160388aa`).
- AuditRepo origin = `github.com/FedorMilovanov/AuditRepo`; PR `#739`.
- Evidence проверяемо: `cd ts && npm install && npm test` → **74/74**.
