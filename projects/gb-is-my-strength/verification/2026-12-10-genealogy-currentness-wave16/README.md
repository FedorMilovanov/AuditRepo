# Genealogy currentness and LEGACY-path reconciliation — wave 16

Проверка актуального Product main и связанных PR после обновления AuditRepo main. Product-репозиторий оставался read-only.

## Результат

- На Product `main@1577c857191c0ca705576b20959d66cd4a7c59e0` перенос genealogy отдела в `LEGACY` не обнаружен: публичный `/rodosloviye/` по-прежнему использует React Flow и publishable-срез 154/181.
- PR #2536 и #2614 остаются открытыми, но владелец отклонил их как основу. PR #2632 — черновая лаборатория в `research/component-lab/rodosloviye/`, не интеграция в маршрут или данные.
- На AuditRepo main `3441bcd2`: wave 15 (#934) сняла Noah только как candidate-only, cycle-26 #932 и final-census #933 вошли без изменения genealogy-строк, scoped wave-41 #935 добавила Reader-свидетельства без счёта. Wave 64 / #937 отдельно добавила Reader SVG-detach строку (`65 → 66`); #938 обновила порядок и суженные состояния Reader-строк, а #939 добавила live-source witness для уже учтённой строки — оба без дополнительного счёта. Merged #936 добавила cycle-27 witnesses к четырём genealogy-строкам, оставив все OPEN и без изменения счёта. Merged #940 — отдельная wave-16 source/currentness reverify для других SYS/Chrome/Library/Baptist/Reader строк; genealogy rows не затронуты. Merged #943 добавила независимое wave-66 свидетельство по Product #2632: это draft только в research/component-lab, без src/ и пересечения файлов с #2536; witness не означает интеграцию в маршрут/данные и не меняет строки или счёт. Merged #942 отдельно проверила cycle-28 deep links и печать той же лабораторной заготовки: claim про 13 листов в Chromium не воспроизвёлся; это не интеграция и не меняет статусы/счёт, отдельно от cycle-27 #936. Общая матрица остаётся **66**; ни #936, #937, #938, #939, #940, #942, ни #943 не меняют genealogy disposition. Wave 16 сохраняет точную границу wave-58/59: один Pages deploy `52553050977`, отдельный witness-ledger run `52558041663`, promotion lane закрыт wave 59.
- `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` и семь классических route-interaction строк остаются OPEN.

Пути, blob/tree SHA, PR-срезы и данные находятся в [`REPORT.md`](REPORT.md) и [`evidence/current-state-facts.json`](evidence/current-state-facts.json).
