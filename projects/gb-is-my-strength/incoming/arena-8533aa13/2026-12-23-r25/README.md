# r25 (2026-12-23) — CE-ROMAN: аудит декоративных римских цифр (.gbs2-kinetic)

- **Агент:** arena-8533aa13 (GRANDMASTER); AuditRepo `FedorMilovanov/AuditRepo`
- **Ветка:** `arena/8533aa13-auditrepo`
- **Evidence anchor:** `ae8b47ff43cdfae4f95785fd9494efc1e1ecdf25` (AuditRepo main)
- **Продукт (READ-ONLY):** `FedorMilovanov/GB-is-my-strength`, main `566ef39e` (+ ветка PR #2536 `16929cb` для сравнения)
- **Повод:** жалоба владельца со скриншотом (2026-12-23, диалог Arena): римские цифры в шапках статей gospod-bog.ru «глючат» при наведении, загораживаются, обрезаются.

## Состав

- `REPORT.md` — полный отчёт: воспроизведение 1:1, карта механизма, 6 первопричин с runtime-числами, исследование best practices, 3 уровня рекомендаций.
- `tools/` — контракт CE-ROMAN: `ce-roman.cjs` (основной) + `ce-roman-hit.cjs`, `ce-roman-bar.cjs`, `ce-roman-vv.cjs`, `ce-roman-shots.cjs` (назначение и запуск — REPORT §8).
- `evidence/` — 3 JSON с runtime-замерами WebKit 27.2 и 6 скриншотов (idle/hover/bar-overlap/reduced-motion/«Введение»).

## Главные итоги

1. Жалоба воспроизведена 1:1 на legacy-двойнике live (`final-gill1-1440-idle.png` = скриншот владельца).
2. Первопричины: RC-1 снятый gutter при оставшейся в legacy цифре (overlap до 3161px², у «Введение» 19148px²); RC-2 hover крадёт fixed `.mobile-bottom-bar` (90% площади цифры при 1280×800 без скролла — «глючит»); RC-3 hover-scale(1.045) усиливает наезд и «режет» текст; RC-4 `transform:none` в prefers-reduced-motion ломает позиционирование (+60.5px); RC-5 тройной каскад классов; RC-6 невидимый глиф-мина «Введение».
3. Правильный образец уже в их репо: SERIES-NUMERAL-ISOLATION (russian-baptism) — overlap 0px² на всех вьюпортах.
4. Рекомендации 3 уровней (горячий фикс legacy / grid-изоляция / initial-letter-буквица) — REPORT §6; продукту передано через #739.

**Evidence:** `REPORT.md` §3–4; `evidence/ce-roman-result.json` (36 замеров), `evidence/ce-roman-hit-result.json`, `evidence/ce-roman-bar-result.json`.
