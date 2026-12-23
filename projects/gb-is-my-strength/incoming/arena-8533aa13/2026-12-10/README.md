# INTAKE — arena-8533aa13 — GB Biblical Atlas: независимая исследовательская волна 1

Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only)

- **Проект:** gb-is-my-strength (GENEALOGY + MAPS, миссия «GB BIBLICAL ATLAS»)
- **Агент:** arena-8533aa13 (фактический agent-id из выделенной Arena-ветки `arena/8533aa13-auditrepo` AuditRepo)
- **Дата:** 2026-12-10
- **Тип:** independent research + historical archaeology + bounded reverify-предложение; не Product mutation, не MASTER-правка, не параллельная реализация
- **Product anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (main, 2026-12-10; только чтение через git/gh API)
- **AuditRepo anchor:** `2055b6bcf824547896bff55b2b16b699d9b92793` (base ветки)
- **Метод:** blobless clone Product в /tmp (scratch, не в репозитории), `gh api`/`git show` для точных SHA; три оригинальных референса 04/06/09 **открыты и изучены лично** (sha256 зафиксированы в REPORT §5); целевые веб-исследования (5 волн) с первоисточниками.

## Состав

| Файл | Содержание |
|---|---|
| `REPORT.md` | Вся доказательная работа волны: археология W45, reverify хронологии патриархов, карта готовности данных L1 (12 сыновей), разбор REF04/06/09, GOLD-исследование (5 опор), сверка с PR #734 |

## Краткие итоги (подробности и доказательства — в REPORT.md)

1. **Архивный blocker W45 снят доказательно:** старая голова ветки `716560175be9…` живёт как `refs/pull/2519/head`; её tree `dd22f723…` идентичен tree squash-merge `87d00bc91`; `51476ba1` фетчится по SHA. Классификация: MERGED (squash-эквивалент) + сырой chain сохранён. Ничего «восстанавливать» не требуется.
2. **Строка MASTER `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` устарела в сторону OPEN:** её ремонт (AM 2008/2108/2168, регенерация проекции, bounded-контракт Terah→Abraham→Isaac→Jacob + AM 2298) уже влит Product #2515 (`b4725e370`, 2026-12-09 17:04+0300 — позже якоря строки `bf6e40b3` 00:33) и усилен #2519. В компактном предложении по dispostion — точечный UI-witness как последняя граница.
3. **G09 L1 — данные готовы частично и точно:** все 12 сыновей Иакова в publishable-сабсете с рефами, совпадающими с REF06; отец — все 12; матери — только Лия (6) и Рахиль (2); **Вилпа/Зилпа отсутствуют** → 4 сына без материнских рёбер. Группировка «по четырём матерям» из REF09 невоспроизводима без новых reviewed-evidence; радиальный REF06 (без матерей) — корректная цель вертикального среза.
4. **GOLD:** (a) anchored-расширение — правильная модель сохранения mental map для L0→L1 «на месте» (Misue 1995 + эксперименты: крайние уровни стабильности лучше средних); (b) View Transitions API — Baseline same-document с Oct 2025, SVG резкий при морфинге, но это морфинг позиции/кроссфейд, не path-data; (c) пересмотр июльского «SVG-порог ~2–3k элементов»: измеренный предел ~8–10k графических элементов (Horak et al., TVCG) и ~2k граф-узлов D3-SVG при 30 FPS (Zhao 2025) — publishable-сцена 154 персон уверенно живёт в SVG, raw-3k требует LOD; (d) Mapbox-модель коллизий подписей (GridIndex в viewport-координатах + variable anchors + cross-level identity + fade) — прямо применима и к подписям атласа, и к declutter карт; (e) гравюрные hachures — готовый QGIS-пайплайн (GPL-3.0: `adamold/qgis-hachures`, `Raisz_relief_QGIS`) для build-time векторного рельефа карт.

Лейблы: `verified-source`, `verified-artifact`, `current-confirmed-for-work`, `stale-candidate` (для строки хронологии — см. предложение), `necessary-improvement` (не обязательно; GOLD — исследовательская база).
