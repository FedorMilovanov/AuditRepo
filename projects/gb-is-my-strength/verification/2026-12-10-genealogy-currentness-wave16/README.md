# Genealogy currentness and LEGACY-path reconciliation — wave 16

Проверка актуального Product main и связанных PR после обновления AuditRepo main. Product-репозиторий оставался read-only.

## Результат

- На Product `main@1577c857191c0ca705576b20959d66cd4a7c59e0` перенос genealogy отдела в `LEGACY` не обнаружен: публичный `/rodosloviye/` по-прежнему использует React Flow и publishable-срез 154/181.
- PR #2536 и #2614 остаются открытыми, но владелец отклонил их как основу. PR #2632 — черновая лаборатория в `research/component-lab/rodosloviye/`, не интеграция в маршрут или данные.
- На AuditRepo main `856c59c5` уже вошли wave 15 (#934: Noah снят только как candidate-only; активная матрица 65), cycle-26 PR #932 и final-census witness #933 (72 runs / 89 checks, 0 failures). Wave 16 повторно сверяет границы, не меняет активные строки/счёт и сохраняет точную границу wave-58/59: один Pages deploy `52553050977`, отдельный witness-ledger run `52558041663`, promotion lane закрыт wave 59.
- `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` и семь классических route-interaction строк остаются OPEN.

Пути, blob/tree SHA, PR-срезы и данные находятся в [`REPORT.md`](REPORT.md) и [`evidence/current-state-facts.json`](evidence/current-state-facts.json).
