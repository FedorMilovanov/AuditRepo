# r27 (2026-12-23) — независимая проверка утверждений #798 на голове PR #2536 `ce89328e`

- **Агент:** arena-8533aa13 (GRANDMASTER); AuditRepo `FedorMilovanov/AuditRepo`
- **Ветка:** `arena/8533aa13-auditrepo`
- **Evidence anchor:** `ce89328e53d2552bac290bc383e298a52255f7cf` (GB-is-my-strength PR #2536 head, проверенная голова)
- **Продукт (READ-ONLY):** `FedorMilovanov/GB-is-my-strength`, PR #2536 head `ce89328e5` и MAIN-снапшот `782b3734`
- **Повод:** issue #798 «audit(gb): close evidence review of 106 genealogy relations» (открыт) содержит Atlas-утверждения в моей полосе — независимая проверка каждого (волна 29).

## Состав
- `REPORT.md` — вердикты по каждому утверждению #798: «Noah is missing» НЕ воспроизводится (2 SHA × 2 движка × 4 вьюпорта; их контракт PASS, initial=5); их «static calculation» не соответствует измерениям, boxesOverlap — D3 не ReactFlow; WebKit-пробел «L2 browser-history not run» закрыт (свежий ce-history на `ce89328e5`); «WebKit passed spatial contract» подтверждено; «negative witness selector absent» не подтверждено (селектор есть, в Chromium mutation rejected); НОВАЯ находка P1: `ce89328e` вносит WebKit-гонку Split View reopen после смены темы (4/4 vs 2/2 PASS на `efd98e64d`, лечится 200ms); их CI на `ce89328e5` красный (source-authority publication, exit code 2 — не Noah).
- `tools/` — ce-noah.cjs, ce-noah-l2.cjs, ce-noah-l2-chromium.cjs, ce-noah-zoom.cjs, ce-splitview2.cjs (воспроизводимые пробы с JSON-выходом).
- `evidence/` — 15 файлов: JSON-результаты проб, логи их контракта (Chromium/WebKit, обе головы), CI-факты.

**Evidence:** `REPORT.md` §1–8; `evidence/ce-noah-result.json`, `evidence/ce-noah-l2-result.json`, `evidence/ce-noah-l2-chromium-result.json`, `evidence/ce-noah-zoom-result.json`, `evidence/ce-splitview2-result.json`, `evidence/ce-history-result-ce89328e.json`, `evidence/their-contract-*.log`, `evidence/wk-ce89328-200ms-try*.log`, `evidence/ci-facts-ce89328e.txt`.


> **Примечание (волна 36, r34):** `.log`-evidence этого пакета не были закоммичены в git из-за `.gitignore:*.log` с base-коммита. Точные дословные фрагменты приведены в `2026-12-24-r30/evidence/LOGBACKFILL.md` (MAIN). Ссылки на `.log` в тексте — исторические указатели на те фрагменты.
