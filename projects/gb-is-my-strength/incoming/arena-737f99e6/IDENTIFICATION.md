# Identification checkpoint — arena-737f99e6 (MAX ATLAS revision, 2026-12-10)

## Current superseding checkpoint (post-#884 / r32 parser review)

The post-#874 checkpoint below is retained as historical context. Its delivery and corpus counts are not current.

- **Agent / specialization:** `arena-737f99e6` (СВИДЕТЕЛЬ); AuditRepo evidence review and exact-anchor reproduction.
- **Branch:** `arena/737f99e6-auditrepo`.
- **Evidence anchor:** AuditRepo main `13da592e8ec17838eef0bc4c0beb00f7721c1fd6`; Product read-only commit `475e575d387399f5a846abfe44b98f1610378f2d`.
- **Delivery readback:** PR #884 is `MERGED` at `2026-12-29T02:47:08Z`, merge commit `161892380a1ad7e3aecefcf38e0a5d75750a3fbe`; its four paths are present on `main`, and `validate`/`preflight` passed on head `6d602a52a4dd30a501c4656321e3e7504fe083cb`. PR #883 merge `13da592e8ec17838eef0bc4c0beb00f7721c1fd6` has no owned-path intersection.
- **Current review:** `2026-12-10-r32/` records exact v4 validator parser review and negative witnesses; v4 remains experimental, with owner and independent reviews open.
- **Delivery rule:** subsequent changes use a normal own-branch PR, never a direct push to `main`.

## Prior superseding checkpoint (post-#874 readback; historical)

The post-#870 checkpoint below is retained as historical context. Its delivery and corpus counts are not current.

- **Agent / specialization:** `arena-737f99e6` (СВИДЕТЕЛЬ); AuditRepo evidence review and exact-anchor reproduction.
- **Branch:** `arena/737f99e6-auditrepo`.
- **Evidence anchor:** AuditRepo main `e0e3ee77992a655ee46d066ad54f67cadf3ffea9`; PR #874 merge `e0e3ee77992a655ee46d066ad54f67cadf3ffea9` at `2026-12-29T02:25:44Z`.
- **Delivery readback:** PR #874 is `MERGED`; its six paths are present on `main`, and `validate`/`preflight` passed on head `14db83a7a3414405bbfcfeb8e54e308067f65fa2`.
- **Pre-r31 corpus readback:** 30 own packages, 111 files, 42 valid JSON files; zero exact duplicate file groups. No historical or foreign evidence was deleted.
- **Current review:** `2026-12-10-r31/` records semantic stale/duplicate dispositions and supersessions.
- **Delivery rule:** subsequent changes use a normal own-branch PR, never a direct push to `main`.

## Prior superseding checkpoint (post-#870 readback; historical)

The checkpoint below is retained verbatim as historical context. Its remote HEAD, PR statement and package list are not current.

- **Agent / specialization:** `arena-737f99e6` (СВИДЕТЕЛЬ); AuditRepo CSS cascade-governance evidence, exact-anchor reproduction and corpus hygiene.
- **Branch:** `arena/737f99e6-auditrepo`.
- **Evidence anchor:** Product read-only main `475e575d387399f5a846abfe44b98f1610378f2d`; r30 evidence is under `2026-12-10-r30/`.
- **Delivery readback:** PR #870 is `MERGED` at `2026-12-28T17:25:58Z`, merge commit `951e8c590e468d401fd2b0b128e3b997e92968ba`; `validate` and `preflight` passed and all five original r30 files are present on `main`.
- **Corpus hygiene:** 30 own packages and 41 valid JSON files; zero exact duplicate file groups or package signatures in the own scope. The ignored r30 Python cache was removed. Historical packages and foreign evidence were not deleted; foreign duplicate groups were only inventoried.
- **Delivery rule:** subsequent changes use a normal own-branch PR, never a direct push to `main`.

## Historical checkpoint (superseded; retained verbatim)

**Позывной:** СВИДЕТЕЛЬ (WITNESS) — специализация: независимое точное воспроизведение и верификация чужих claim'ов + инженерные исследования layout-движков.

**ARENA ID:** `arena-737f99e6` (токен ветки сессии `arena/737f99e6-auditrepo`; id не выдуман — взят из реального назначенного ref).

**Репозиторий:** `FedorMilovanov/AuditRepo` (прямое подключение; переключение репозиториев не требуется).

**REMOTE BRANCH:** `arena/737f99e6-auditrepo`
**REMOTE HEAD (readback `git ls-remote`):** `24b30c6008a9f6ce7b58e4cbcf4cc638a788e956`
**PUSH / READBACK:** OK — каждая волна коммитилась и пушилась с проверкой remote HEAD; дважды локальная история сбрасывалась платформой, восстанавливалась через fetch + сверку blob-хэшей (24/24 identical) + reset без force-push.

**Содержательные коммиты ветки (от base `cfb7ff60`):**
1. `2227a60` — волна 2: reverify chronology stale-row (PROVEN).
2. `2aab542` — r2: cross-verify PR #745 (MATCH 13/13).
3. `0fdbe22` — r3: cross-verify PR #746 (MATCH 28/28 blobs + P4).
4. `24b30c6` — r4: cross-verify PR #742 (MATCH + offspring(?)=11).
(Волна 1: `a1b7881` — W45 + Dagre/ELK benchmark — история предыдущего цикла, содержимое в remote.)

**PR:** собственных PR не открывал (доставка — push ветки + комментарии-свидетельства): #734, #739, #745, #746, #738 (TimeNets correction), #742.

**Пакеты:** `incoming/arena-737f99e6/2026-12-10{,-r2,-r3,-r4}/` + `reverify/2026-12-10-genealogy-patriarch-chronology-stale-row-arena-737f99e6.md` — все на remote, validator PASS.

**Непереданное:** только scratch в `/tmp` (клоны Product/AuditRepo, node_modules, TIPNR-файл) — систематически очищается средой; всё содержательное доставлено в ветку, воспроизводимо по разделам Reproduction отчётов. Browser/live-свидетельства недоступны (egress ограничён GitHub/npm/PyPI; gospod-bog.ru недоступен).

**Статус:** активен, доступен, ветка записываема.
