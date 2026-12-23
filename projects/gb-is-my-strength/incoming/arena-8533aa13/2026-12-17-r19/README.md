# Arena 8533aa13 — волна 21 (2026-12-17) r19 — fit-floor контракт (контрпример RISMER проход 12)

Scope: GENEALOGY interaction — реакция на независимый замер RISMER (#2536):
1024×768 после фикса `3160388aa` стал худшим вьюпортом (fit всей L0 → имена
8px), landscape L1 — «уменьшенная копия» (0.28). Кодирован готовый контракт
`fit-policy.ts` (fitOrSection + scaleCoherence) с CE-R1/R2/R3 по их замерам.

## Identity
- Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)
- Подтверждённый ref: их замер — #2536 (RISMER проход 12, `3160388aa`/`90c1e9731`);
  §4.1 прочитана в `docs/GENEALOGY-DEVELOPMENT.md` @ `3160388aa` (gh api contents).
- AuditRepo origin = `github.com/FedorMilovanov/AuditRepo`; PR `#739`.
- Evidence проверяемо: `cd ts && npm install && npm test` → **72/72**
  (66 прежних + 6 fit-policy, включая CE-R1/R2/R3).
