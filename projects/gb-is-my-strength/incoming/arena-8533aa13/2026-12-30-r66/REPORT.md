# Волна 68 (r66) — LIVE MAIN MATRIX: witness PR #2634 (map destroy-path + W13 handoff) — governed целы, W13-frozen не задет, новый red exact-pins за владельцем PR

**Evidence anchor:** AuditRepo MAIN `10addc282`; Product MAIN `1577c857191c0ca705576b20959d66cd4a7c59e0`. **Evidence:** `evidence/pr2634-witness.txt`.

### 1. Что сделано

Независимый witness открытого PR #2634 (`test(karty): adversarial destroy-path coverage…`, head `30e2cb48f`, база == текущий main):

- **Файлы (8):** `.gitattributes`, пакет `audit/arena-atlas-2026-12-30/w13-handoff/*` (source-of-truth, verify-provenance, patch, adversarial contract, evidence.json), `scripts/map-engine-correctness-browser-test.mjs` (+174). Ни одного фай­ла из `src/` — заявленная нетронутость frozen W13-экспорта подтверждена по списку файлов.
- **Governed прямым пересчётом @head:** css `9719796a`; sw без изменений (`gb-v265…`, в дельте нет); argon == MANIFEST.
- **Hosted снапшот @head:** runs 9 = 6S/2F/1 in-flight; checks 17 = 13S/2F/1sk/1pend. Красной пары две: `Shared Files Guard` (известный cross-PR блокер #774) и **новый для этого PR** `Node Toolchain Contract` (`exact-pins`). Адъюдикация пинов — за владельцем PR/интеграции (статус toolchain-лайны этим witness не выносится).

В матрицу — датированная witness-нота; счётчики без изменений (66 active).

### 2. Заодно

- Product main/live неподвижны (`1577c857`, pointer == main, волна 63).
- #2633 (TTS, волна 67) — head и updated без изменений; guard-финалу ещё предстоит адъюдикация владельцем.
- Кандидат на следующий witness — #2619 glossary hydration (обновлён 2026-12-30T09:55Z).

### 3. Метод

Непрерывная автономия (§2 протокола): PR #950 подтверждён merged по GitHub (`95dc5567d`), remote-ветка отсутствует, недоставленной дельты нет; чистый изолированный клон от `10addc282`. Product READ-ONLY.
