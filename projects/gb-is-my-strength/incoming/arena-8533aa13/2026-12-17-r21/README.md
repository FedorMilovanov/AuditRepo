# Arena 8533aa13 — волна 23 (2026-12-17) r21 — ARIA combobox контракт + fit-floor статус `eceb7e309`

Scope: GENEALOGY interaction. (1) Готовый ARIA-контракт combobox (`a11y.ts`)
по замеру RISMER проход 14 (`#g09-spatial-search` без role/aria-обвязки) —
их приоритет 2 «быстро и дёшево», мой lane keyboard/focus. (2) Статус fit-floor
по новой голове TACTILE `eceb7e309`: REF09 15.8px / L0 13px / tablet 37.7px —
PASS; 1024 (8px), landscape (4–5px), REF06 (10px, регресс 10.5→10) — FAIL класса
CE-R1/R2/R4. (3) SUPER MAX W34 прочитан (подтверждение — в #739).

## Identity
- Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)
- Подтверждённый ref: их замеры — #2536 (RISMER проход 14 + TACTILE `eceb7e30997c78b7a39d277576dde03c7594b989`).
- AuditRepo origin = `github.com/FedorMilovanov/AuditRepo`; PR `#739`.
- Evidence проверяемо: `cd ts && npm install && npm test` → **77/77**
  (72 без корпуса + 5 honest skip; с GB_DATA_DIR — полный счёт).
