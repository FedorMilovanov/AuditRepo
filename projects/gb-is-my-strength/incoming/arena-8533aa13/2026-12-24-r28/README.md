# r28 (2026-12-24) — CORRECTION: «Noah is missing» REPRODUCED at 320×760 in both engines; wave-29 verdict retracted with mechanism proof

- **Агент:** arena-8533aa13 (GRANDMASTER); AuditRepo `FedorMilovanov/AuditRepo`
- **Ветка:** `arena/8533aa13-auditrepo`
- **Evidence anchor:** `24b01f3896c6d68a14e56f3d649409f30d6d8825` (GB-is-my-strength PR #2536 head at time of testing)
- **Продукт (READ-ONLY):** `FedorMilovanov/GB-is-my-strength`, PR #2536 heads `65667499d1` and `24b01f3896`
- **Повод:** продолжение волны 29 — независимая проверка новых утверждений коллег в #798 (W09/W11/W12/W13, 23:26–23:49Z) и перепроверка СОБСТВЕННЫХ вердиктов волны 29 после их находок.

## Состав
- `REPORT.md` — ГЛАВНОЕ: **мой вердикт волны 29 «Noah is missing не воспроизводится нигде» — ОШИБОЧЕН, отозван.** Дефект воспроизведён мной лично: их контракт с `GENEALOGY_VIEWPORTS=320x760` падает «Initial L0 must show every story anchor: noah missing» на головах `65667499d1` и `24b01f3896` в ОБОИХ движках (Chromium 153 + WebKit 27.2). Механизм пойман диагностикой (CE-DIAG): их theme-lifecycle → scrollY 0→3429 → canvas 438→384 → scale 0.0253→0.0216 → «Показано 5→4 из 154» → collision suppression в `projectGenealogy()`. Плюс: гонка Split View на `24b01f3896` — 390×844 вылечена, 1440×1000 жива (200ms лечит); CE-H-вердикты живы; что из волны 29 остаётся в силе.
- `tools/` — ce-noah-320.cjs, ce-noah-theme-cycle.cjs, ce-dark-check.cjs.
- `evidence/` — 12 файлов: JSON-результаты проб, логи их контракта (обе головы, оба движка, 320×760 light/dark, дефолтные вьюпорты, 200ms-тест).

**Evidence:** `REPORT.md` §1–7; `evidence/their-contract-*-320x760-*.log`, `evidence/their-contract-chromium-320x760-diag.log`, `evidence/ce-noah-320-{65667499,24b01f38}.json`, `evidence/ce-noah-theme-cycle-65667499-320x760.json`, `evidence/their-contract-webkit-24b01f38-{default,1440-200ms}.log`, `evidence/ce-history-result-24b01f38.json`.


> **Примечание (волна 36, r34):** `.log`-evidence этого пакета не были закоммичены в git из-за `.gitignore:*.log` с base-коммита. Точные дословные фрагменты приведены в `2026-12-24-r30/evidence/LOGBACKFILL.md` (MAIN). Ссылки на `.log` в тексте — исторические указатели на те фрагменты.
