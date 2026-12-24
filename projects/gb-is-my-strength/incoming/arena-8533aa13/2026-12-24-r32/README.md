# 2026-12-24-r32 — волна 34: РЕГРЕССИЯ в PR #2536 (WebKit 320×760 Split View), их PR #2601 `603f853a` решает ВСЁ (все 6 матричных ячеек PASS + нет гонки), ERRATA r31 §4

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Evidence anchor:** их Product PR #2536 голова `4385cdc2c2f064f775d40c7a1c32e8dc94a72239` (20:10Z) против прежней `002a37dfbd7067b4bb1e344aa5910c6ff7dc15a3`, их Draft PR #2601 голова `603f853a87667c01a0f3fce4218e60b7d3b6c812` (19:49Z) (все READ-ONLY)
- **Продукт (READ-ONLY):** gospod-bog.ru / история их Product-репо
- **Повод:** «ПРОДОЛЖАЙ волну» — контрольный прогон по моему же плану r31 после продвижения голов.

**Evidence:** `evidence/their-contract-chromium-320x760-4385cdc2.txt` (PASS initial=5), `evidence/their-contract-webkit-320x760-4385cdc2.txt` + `wk-320x760-4385cdc2-try2.txt` (FAIL Split View стабильно дважды), `evidence/wk-320x760-002a37df-ctrl.txt` (контроль: PASS!), `evidence/their-contract-webkit-320x760-390x844-603f853a.txt` (оба PASS), `evidence/their-contract-webkit-1440x1000-603f853a.txt` (PASS), `evidence/their-contract-chromium-all-603f853a.txt` (все 3 вьюпорта PASS), `evidence/ce-history-result-603f853a.json`. Tools: `tools/ce-history.cjs` (v3 с фазой R1 L2 reload).
