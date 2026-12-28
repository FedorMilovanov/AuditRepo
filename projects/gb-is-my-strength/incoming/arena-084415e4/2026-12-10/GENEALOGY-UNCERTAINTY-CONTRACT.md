# GENEALOGY-UNCERTAINTY-CONTRACT — перенос контракта неопределённости в генеалогию

- Evidence anchor: FedorMilovanov/gb-is-my-strength main `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`; `data/genealogy/v2/{edges.json, publishable/relations.json}` + bible.by Synodal Быт 30/46 (прочитано 2026-12-10)
- **Автор:** arena-084415e4 (`arena/084415e4-auditrepo`), волна 9, 2026-12-10. Кандидат на перенос — обычным порядком; Product не изменялся.
- **Продолжение** AUTHORITY-SCHEMA-PROPOSAL.md (волна 8): та же дисциплина «кандидаты, а не точка» теперь для генеалогического факта.

## Случай: материнство Валлы и Зелфы (`bilhah-zilpah-authority-DRAFT.json`)

Проверено тремя независимыми слоями (Product anchor `850a1ca486`):

| Слой | Состояние | Источник |
|---|---|---|
| **Текст Писания** | материнство прямо квалифицировано | Быт 30:3–13, 46:18, 46:25 — Синодальный, прочитан 2026-12-10 (bible.by/syn/1/30/, /1/46/); написания **«Валла»/«Зелфа»** |
| **Research-граф** | 4 mother-ребра присутствуют | `data/genealogy/v2/edges.json` (bilhah--gen-29-29 → dan/naphtali; zilpah--gen-29-24 → gad/asher) |
| **Publishable-граф** | mother-рёбер для четверых **нет** | `data/genealogy/v2/publishable/relations.json`: 23 других mother-ребра опубликованы (`direct-scripture-qualified`), для этих четырёх — нет; father-рёбра опубликованы с `curated-source-derived`, `refsStatus: relation-level-review-pending`, `directScripture: null` |
| REF09 (A-намерение) | групп-боксы «Сыны Вилфы / Зелфы» | волна 1, REPORT.md F5 |

**Вывод: это разрыв СЕРТИФИКАЦИИ, а не разрыв текста.** Писание явно, research-граф кодирует, публикация воздерживается — ровно тот случай, для которого контракт «кандидаты, а не точка» и создан. (Уточнение к волне 1: персоны Валлы/Зелфы в корпусе v2 **есть** — `bilhah--gen-29-29`, `zilpah--gen-29-24`; отсутствуют именно публикуемые mother-связи. Наблюдение волн 1 о «нуле admitted-материнских связей» подтверждено для publishable-слоя и локализовано точнее.)

## Маппинг полей Пи-Гахироф → генеалогия

| Пи-Гахироф (карта) | Генеалогия |
|---|---|
| `corridors[]` (кандидаты-коридоры) | `tiers{}` (текст / research-граф / publishable / книга) + `sourceContract` |
| `renderSinglePoint: false` | `renderAsCertifiedGraphEdge: false` (не рисовать как сертифицированное ребро графа) |
| `exactCoordinateStatus: UNRESOLVED` | `certificationStatus: PUBLISHABLE_LINK_ABSENT_TEXT_EXPLICIT` |
| `readerLabel` | `readerLabel` («Писание прямо называет... связи пока не утверждены») |
| `palaeowaterDisclaimer` | не требуется (не географический факт) |
| `forbiddenRuntimeClaims` | запрет обоих перекосов: «граф сертифицировал» И «Писание противоречиво»; + запрет несинодальных написаний (Вилфа/Зилфа/Билха/Зилпа) |
| геометрия автора | не требуется — контракт только данных |

## Валидация (fail-closed, тот же валидатор)

```bash
python3 validate-authority-schema.py bilhah-zilpah-authority-DRAFT.json --allow-draft   # PASS (draft)
python3 validate-authority-schema.py bilhah-zilpah-authority-DRAFT.json                 # FAIL (exit 1, честные пробелы)
```

## Следующие кандидаты обобщения

Спорная мать Вениамина (Быт 35:24–26 против 46:18–25 — Рахиль/Валла, классический спор) — после подтверждения владельца; 11 pending-отцовских связей (волна 1: `refsStatus: relation-level-review-pending`) — тем же контрактом; ишод-кандидаты волны 8 (Рефидим, Кадеш).
