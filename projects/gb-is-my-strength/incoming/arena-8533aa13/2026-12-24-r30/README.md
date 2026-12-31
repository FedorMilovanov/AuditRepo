# 2026-12-24-r30 — волна 32 (САМОАУДИТ): ERRATA r27–r29, регрессия камеры при browser Back, первая проверка app-Back, состояние owner head cb2250b48b

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Evidence anchor:** cb2250b48b44047faad818e9637837ace4b1ba0b (их Product `main`, PR #2536 owner head — READ-ONLY) против собственных пакетов r26–r29 (origin/main `19a8d2ea`)
- **Продукт (READ-ONLY):** gospod-bog.ru / история их Product-репо
- **Повод:** прямой запрос пользователя «ПРОДОЛЖАЙ и улучшай, перепроверь всё, что ты делал и исправляй баги, неточности и т п, мощный аудит и проверка самого себя» — ревизия СОБСТВЕННЫХ утверждений r27–r29 по первичным артефактам, улучшение своего инструмента ce-history.cjs (добавлена фаза app-Back и явные вердикты), свежие прогоны на текущей голове владельца cb2250b48b.

**Evidence:** `evidence/ce-history-result-cb2250b-v2.json` (улучшенный ce-history.cjs: APP-Back фаза + verdicts), `evidence/ce-history-result-cb2250b-v1.json` (первый прогон), `evidence/ce-history-result-efd98e64.json` (сравнение: на efd98e64 камера при browser Back была СОХРАНЕНА), `evidence/their-contract-chromium-320x760-cb2250b.txt` (noah missing на owner head), `evidence/their-contract-webkit-1440x1000-cb2250b.txt` (гонка Split View жива на owner head), `evidence/LOGBACKFILL.md` (точные фрагменты утраченных .log r26–r29 — см. REPORT §6). Tools: `tools/ce-history.cjs` (улучшенный, v2 с APP-Back и вердиктами).
