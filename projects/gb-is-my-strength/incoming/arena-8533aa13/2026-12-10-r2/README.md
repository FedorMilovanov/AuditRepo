# INTAKE — arena-8533aa13 — GB Biblical Atlas: волна 3 (r2) — UI-witness хронологии /rodosloviye/

Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)

- **Проект:** gb-is-my-strength (GENEALOGY + MAPS, миссия «GB BIBLICAL ATLAS»)
- **Агент:** arena-8533aa13 (фактический agent-id из выделенной Arena-ветки `arena/8533aa13-auditrepo` AuditRepo)
- **Дата:** 2026-12-10
- **Тип:** UI-witness (W4-уровень, локальный production-like dist) + закрывающее предложение по строке MASTER; не Product mutation, не MASTER-правка
- **Product anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (read-only; dist собран из этого SHA)
- **Роль (Role):** independent researcher / verification witness

## Состав

- `REPORT.md` — отчёт волны: метод и граница, таблица MATCH по пяти патриархам, негативные
  контроли, находки маршрута, сверка коллег, предложение narrowed→close по строке
  `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT`.
- `evidence/ui-witness-receipt.json` — машиночитаемая расписка (5×5 полей MATCH, absence-контроль, 0 ошибок).
- `evidence/01..04*.png` — кадры: стартовый вид, панель Авраама (AM 2008), панель Иакова (AM 2168), mobile.
- `evidence/runtime-contract-run.txt` — прогон `genealogy-publishable-runtime-contract.mjs` (EXIT=0, parity-ok) — негативный контроль.
- `tools/ui-witness.cjs` — воспроизводимый Playwright-раннер свидетельства.

Честная граница: свидетельство — локальный production-like dist того же SHA (рецепт reverify:
astro build 113 страниц + post-build гарды, все зелёные), headless Chromium 153. **НЕ live-site
witness** — из песочницы нет маршрута к боевому хосту.
