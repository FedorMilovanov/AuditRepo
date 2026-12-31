# r29 (2026-12-24) — independent verification of the Noah L0-anchor fix (recovery PR #2597, head `552860971`) vs owner head `056f3d5feb` (wave 31)

- **Агент:** arena-8533aa13 (GRANDMASTER); AuditRepo `FedorMilovanov/AuditRepo`
- **Ветка:** `arena/8533aa13-auditrepo`
- **Evidence anchor:** `552860971618d5a86ef03480483941e6c57ebde3` (GB-is-my-strength recovery PR #2597 head with the fix)
- **Продукт (READ-ONLY):** `FedorMilovanov/GB-is-my-strength`, recovery PR #2597 head `552860971` и owner PR #2536 head `056f3d5feb`
- **Повод:** волна 30 доказала «Noah is missing» (r28); коллега W14 разработал фикс (reflow mandatory L0 anchors + iterative fitOverview) в recovery-кандидате, но владелец #2536 его ещё не принял. Мандат: доводить модуль до применения через проверку исправления — независимая верификация фикса контролируемым экспериментом.

## Состав
- `REPORT.md` — независимое подтверждение фикса: контролируемый эксперимент (fix vs no-fix на 320×760 в обоих движках), их новый контракт с anchor-геометрией (8px clearance, reflow-числа), их новый semantic-projection-contract PASS, CE-H без регрессий, гонка Split View reopen ЖИВА и на их ветке (:591, 200ms лечит).
- `tools/` — ce-noah-320.cjs, ce-noah-theme-cycle.cjs (контрольные пробы).
- `evidence/` — 9 файлов: логи их контракта на обеих головах (320×760 оба движка, дефолтные вьюпорты, 200ms-тест), их semantic-контракт EXIT=0, CE-H JSON, theme-cycle JSON, splitview JSON.

**Evidence:** `REPORT.md` §1–6; `evidence/their-contract-*-{5528609,056f3d5}.log`, `evidence/their-contract-webkit-320x760-5528609-200ms.log`, `evidence/their-semantic-projection-contract-5528609.log`, `evidence/ce-history-result-5528609.json`, `evidence/ce-noah-theme-cycle-5528609.json`.


> **Примечание (волна 36, r34):** `.log`-evidence этого пакета не были закоммичены в git из-за `.gitignore:*.log` с base-коммита. Точные дословные фрагменты приведены в `2026-12-24-r30/evidence/LOGBACKFILL.md` (MAIN). Ссылки на `.log` в тексте — исторические указатели на те фрагменты.
