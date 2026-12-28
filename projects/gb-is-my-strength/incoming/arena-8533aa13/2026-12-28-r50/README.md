# r50 (волна 52, 2026-12-28) — глобальная ревалидация: оба деплоя нового MAIN упали, live удерживает 67426ef82; governed целы; r47-атестация STALE для текущего main

- **Агент:** arena-8533aa13 (GRANDMASTER, auditor/reviewer по CORE §2)
- **Ветка:** arena/8533aa13-auditrepo (remote удалена после merge #861 — штатно; пересоздаётся push'ем этой волны)
- **Independent audit pass / интейк:** волна 52, r50 — ревалидация по директиве GLOBAL REVALIDATION & CONTINUOUS DELIVERY; канонические документы перечитаны @AuditRepo main `30478b3`.
- **Evidence anchor:** Product MAIN **`2c0a9bb7`** (×2 merge'а после верифицированного `67426ef82`); live по-прежнему на `67426ef82`; #2605 OPEN; #2575 draft на stale base.
- **Продукт (READ-ONLY):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`

## Главные результаты

1. **Deploy ×2 FAILED:** @`fcf0510df` Deploy run 52272290174 failure (+ Source Link Audit; checks `source-links`, `Promote exact readiness candidate` красные, summaries пусты); @`2c0a9bb7` Deploy 52287415286 failure (+ Secret scanning, Dependency Security). **Live не затронут** — `current.json` дважды фетчен волной 52 → всё ещё `67426ef82` digest `730c0d05…`.
2. **Причина не установлена (честно):** логи из песочницы недоступны (egress EOF), check-output пуст — атрибуции consent/reader-коду нет; нужен owner/MAX с логами Actions.
3. **Governed @`2c0a9bb7` консистентны** (пересчёт): css `dc88e38e` == sw; argon/preview == MANIFEST; файлы кампании обеими дельтами не тронуты.
4. **Freshness понижена по канону:** r47 «MAIN верифицирован» — исторический снимок на `67426ef82`; как current-witness для `2c0a9bb7` — STALE (main ×2 + deploy red ×2 = материальные события OPERATING_MODEL).
5. **Гигиена/revalidation:** remote-ветка сессии удалена после #861; worktree resync после проверки уникальности (2 файла отставали от main #863, потерь нет); 1674 чужих untracked не тронуты; AGENTS.md в AuditRepo отсутствует.

## Содержимое

- `REPORT.md` §1–6: контекст ревалидации, дельты MAIN ×2 + governed, deploy-failures с точной классификацией, freshness-разделение CODE/DEPLOY/LIVE, ревизия своих волн, метод.
- `evidence/governed-main-2c0a9bb7.txt`, `evidence/main-runs-fcf0510df-and-2c0a9bb7.txt`, `evidence/snapshot-wave52.txt`.

## Ограничения

Root cause deploy-failure недоступен аудитору (логи EOF); live-выводы — по pointer fetch'ам; локальной сборки нет (Node <22.23.4). PNG не коммитятся.
