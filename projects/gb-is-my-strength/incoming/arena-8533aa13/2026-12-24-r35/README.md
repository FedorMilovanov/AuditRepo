# 2026-12-24-r35 — волна 37: контрольный прогон v4 на новой голове PR #2536 `8d43b3c5` — регрессия 1440×1000 жива, 320×760 флаки, L2 reload и browser Back сломаны

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Evidence anchor:** их Product PR #2536 голова `8d43b3c50d0cb3b4b0cbc2ea09e1d7759124dd16` (23:27Z, «fix(genealogy): replace missing-glyph overview icon and reset html scroll-padding», GenealogyTree.css +4/tsx +3, L2-маркеров 0) против прежней `7e0b9069` (READ-ONLY)
- **Продукт (READ-ONLY):** gospod-bog.ru / история их Product-репо
- **Повод:** «ПРОДОЛЖАЙ» — контрольный прогон инструментом v4 на свежей голове по плану волны 36.

**Evidence:** `evidence/wk-1440x1000-8d43b3c5.txt` (FAIL Split View dialog timeout), `evidence/wk-320x760-8d43b3c5-try1.txt` (FAIL negative witness «for the wrong reason») + `evidence/wk-320x760-8d43b3c5-try2.txt` (PASS — флаки), `evidence/cr-320x760-8d43b3c5.txt` (PASS — Ной жив), `evidence/ce-history-v4-8d43b3c5.json` (v4: app-Back нормален, L2 reload сломан, browser Back регрессии живы). Tools: `tools/ce-history.cjs` (v4).
