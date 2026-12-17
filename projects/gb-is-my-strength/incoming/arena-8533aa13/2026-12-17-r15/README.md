# Arena 8533aa13 — волна 17 (2026-12-17) r15 — портативность модуля на живой корпус G09

Scope: GENEALOGY interaction — применение модуля к живым данным (Product main
`data/genealogy/v2/publishable/`, 154/181), кросс-проверка portability-теста
CONTOUR-08. По мандату MAX GB W18 («доводи переносимый модуль до реального
применения»).

## Identity
- Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)
- Подтверждённый ref: данные Product main (gh api contents, ref=main); их тест —
  branch `arena/08a46aa2-auditrepo` pin `2b0b423` (git show, read-only).
- AuditRepo origin = `github.com/FedorMilovanov/AuditRepo`; PR `#739`.
- Evidence проверяемо: `GB_DATA_DIR=.../publishable npm test` → **65/65**
  (5 portability на живом корпусе); без данных — 60 + 5 honest skip;
  их portability.test.mjs → **9/9** (воспроизведено независимо).
