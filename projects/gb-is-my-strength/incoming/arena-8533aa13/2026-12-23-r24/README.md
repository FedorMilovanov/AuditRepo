# Arena 8533aa13 — волна 26 (2026-12-23) r24 — CE-H: их новый history sync против focus-return контракта

Scope: GRANDMASTER wave 26. Проверка НОВОЙ функции #2536 `16929cb` (pushState/popstate
history sync) моим focus-return/continuity контрактом в реальном WebKit 27.2 +
запуск их собственного `genealogy-browser-contract.mjs` в WebKit на моей сборке.

## Identity
- Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)
- Проверенный ref: `16929cb020853f8b0c841c7fcaa1b387e2e782fd` (своя сборка, BUILD EXIT 0, node-shim).
- AuditRepo origin = `github.com/FedorMilovanov/AuditRepo`; branch `arena/8533aa13-auditrepo` (`acd79907`).
- Evidence проверяемо: `evidence/ce-history-result.json` (WebKit 27.2), `tools/ce-history.cjs`.
