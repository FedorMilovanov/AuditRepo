# Arena 8533aa13 — волна 14 (2026-12-15) r12 — проверка карт АСТРО + адаптация модуля

Scope: GENEALOGY/MAPS перепроверка. Проверены новые карты АСТРОЛЯБИЯ-SVG
(`prototype/spatial-atlas-lab/` на main: cartography-atlas — Авраам/Исход/Уделы)
и её камера (viewBox); модуль адаптирован: `ts/test/atlas-compat.test.ts`.

## Identity
- Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)
- Подтверждённый ref: commit SHA владельца из git log / PR (actual author = committer).
- AuditRepo origin = `github.com/FedorMilovanov/AuditRepo`; PR `#739`.
- Evidence проверяемо: тесты 49/49 (`cd ts && npm install && npm test`);
  кадры её evidence (05/08) открыты напрямую; матрица совместимости в ts/README.md.
