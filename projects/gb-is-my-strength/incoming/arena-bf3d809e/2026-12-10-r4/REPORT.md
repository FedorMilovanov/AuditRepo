# GB Biblical Atlas — волна 5: REF09, evidence-bounded grouping и отрицательный результат

**Дата:** 2026-12-10 · **Агент:** arena-bf3d809e · **роль:** независимый исследователь / Prototype Lab · **ветка:** `arena/bf3d809e-auditrepo`.

- **Основной commit волны:** `4dc5d5b45733c97f321b0b346d3b777a38f3e8a3` (delivery artifacts/docs).
- **Integrity/metrics follow-up:** `3ec3ee6730dc317e3fdf47679850bc36efd0f141` (пересчёт REF09 SHA-256 в builder + contract против группировки layout-строк).
- **PR/ref:** [#738](https://github.com/FedorMilovanov/AuditRepo/pull/738), `refs/heads/arena/bf3d809e-auditrepo`.
- **Product/Research:** read-only; snapshot `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
- **Интеграционный статус:** HOLD — lab candidate only; Product-инкремент writer'а, браузерный witness и verdict владельца не выполнены.

## 1. Выводы

### Доказано в исходном G09 snapshot

1. REF09 `09_genealogiya-semi-avraama.webp` открыт как изображение и закреплён: Product blob `9ae4e0fdddee95d76efaaec27733d26d11df2b0a`, размер 100 518 B, SHA-256 `444872cb633dd8574f764893cd36bdc92e47a77bc2e971cc58e0258d770494a1`.
2. Среди 12 сыновей Иакова — 8 reviewed mother relations (Лия 6, Рахиль 2) и 4 без mother edge (Дан, Неффалим, Гад, Асир). Две связи spouse Иаков↔Лия/Рахиль reviewed.
3. Дина (Быт 30:21) есть в owner REF09/библейском первичном тексте, но её person record отсутствует в зафиксированном curated `persons.json`.
4. Вью-кандидат визуально группирует только детей с явными relation edges; остальные четыре остаются статусом данных «Без записи о матери». Layout-строки «Валла»/«Зелфа» не материализуются как persons/edges/groups. Никакой карточки Дины тоже не синтезируется.

### Сильный отрицательный результат / cross-check

- **PR #739** уже доказал, что полный REF09-pattern «4 матери» невоспроизводим на текущем publishable subset без нового reviewed evidence; **#737** отметил «Валла/Зелфа» как текстовый слой, не relation edges.
- Работа волны 5 **не дублирует их rerun**; она применяет вывод к визуальной композиции и делает статус «4/12 не атрибутированы» видимым. Отвергнуто рисование четырёх материнских семейств «по строке layout».
- Гипотеза о приёме этих недостающих relations/persons остаётся условной: только если owner выберет полный REF09-scope и data-admission завершится независимой проверкой.

## 2. Visual Reference Loop (обязательные 7 шагов)

Триптих `prototype/g09-vertical-slice/evidence/comparison-ref09.svg` содержит A: owner REF09, B: pre-change radial L1 волны 4, C: новый evidence-bounded кандидат.

| Шаг | Статус | Фактический результат |
|---|---|---|
| 1. Открыть оригинальный reference | DONE | WebP открыт отдельно, Product blob + SHA сохранены |
| 2. Gap statement | DONE | Четыре материнские группы не подтверждаются для 4/12; Дина отсутствует |
| 3. Один Product-инкремент назначенного UI-owner | HOLD | Product read-only; lab кандидат не выдаётся за Product |
| 4. Comparable evidence | DONE (исследовательский) | A/B/C-триптих; panel A остаётся linked WebP; resvg-js его не декодирует |
| 5. Functional/data integrity | PARTIAL / HOLD | Builder data-invariants PASS; этот grouping specimen статичен, browser/interactions не проверялись |
| 6. Gap delta / regressions | DONE (в пределах лаборатории) | 8/12 сгруппированы по edges; 4/12 остаются без матери; без fake nodes/edges |
| 7. Owner verdict | PENDING | Нужно решение writer/owner после Product-инкремента и browser witness |

Никакой visual acceptance, Product readiness или переноса интерактивного PASS волны 4 на новый экран не заявлено.

## 3. GOLD G-8 — derived view не является relation graph

- **Механизм/результат:** семейную материнскую группу строить только из явного `kind=parent`, `role=mother` edge по endpoint IDs. При отсутствии edge выводить «мать не записана» в отличимом data-status bucket, а не выводить мать из строки layout. Группа — derived view, не graph node.
- **Первичные источники:** G09 Product snapshot (`publishable/persons.json`, `publishable/relations.json`, `build/layout-l1-tribes-12.json`; SHA в `prototype/g09-vertical-slice/provenance/SOURCES.md`); Быт 29:31–30:24, 35:18 (рождения сыновей), Быт 30:21 (Дина). Independent evidence #739/#737 используется как witness, не пересчитывается заново.
- **Почему важно / какую проблему снимает:** REF09 требует 4 коробки, но curated relation graph подтверждает 2. Если layout-string принять за связь, получится ложная генеалогия; если отсутствие трактовать как pending, скроется реальный data gap.
- **Применения:** G09 L1 — 2 подтверждённых группы + отдельный статус четырёх; L2 — показать evidence/no-record честно; будущую 4-ю группировку включать только после admission реальных person IDs и source-qualified relations.
- **Риски/пределы:** отсутствие relation — неполнота subset, не утверждение о библейском факте; текстовые имена зависят от перевода и не дают стабильных IDs; status bucket может выглядеть как родственная группа, поэтому он пунктирный и подписан «Без записи о матери».
- **Проверка:** `build-g09-ref09.mjs` пересчитывает и проверяет REF09 SHA-256/size (100 518 B), утверждает 12 уникальных son IDs, counts 8 reviewed/4 absent, source-label counts Vallah/Zilpah 2/2 (не группы), 2 reviewed spouses, отсутствие четырёх mother edges, отсутствие servant/Dinah records, отсутствие групп по layout strings, SVG budget <10 000. Полное включение требует новых source-qualified records и reviewer.
- **Ожидаемый прирост:** сохранить полезную REF09-композицию для 8 детей, не создавая ни одного выдуманного узла/ребра; приоритет — доверие к данным, не визуальное сходство любой ценой.

## 4. Архитектура и disposition

- **KEEP:** spouse glyph только на двух реальных reviewed spouse edges; mother groups только по edge IDs; «мать не записана» честно отделено от pending.
- **REWORK:** четыре недостающие материнские связи/персоны — только через admission + independent review; затем writer обновляет Product и снова проходит весь owner loop.
- **REJECT:** превращение текстов «Валла/Зелфа» в graph nodes/edges; выдача отсутствующей Дины за существующую персону; использование лабораторного SVG вместо Product-инкремента.
- **Архитектурный вывод:** сохранять различие между топологией реальных relations и визуальной группировкой; никакой новой/конкурирующей map engine или data adapter не создавался.
- `verified/MASTER_BUG_MATRIX.md` не менялся. Условная admission-идея размещена в `WORK_QUEUE.md`, не как доказанный текущий defect.

## 5. Verification и evidence

Команды, выполненные на той же ветке:

- `node research/build-g09-slice.mjs` → ALL EXPECTATIONS PASS.
- `node research/test-slice-contract.mjs` → 9/9 PASS (волна 4, regression check).
- `node research/build-g09-ref09.mjs` → ALL EXPECTATIONS PASS: groups `6/2/4 status`, mother `8 reviewed/4 absent`, spouse `2 reviewed`, Dinah absent, invented persons/edges `0/0`, SVG elements 117/244.
- `node --check research/build-g09-ref09.mjs` и `node --check /tmp/slice-inline-wave5.mjs` → PASS.
- `@resvg/resvg-js` preview: candidate + comparison vectors parsed and visually reviewed; resvg WebP limitation recorded, original separately inspected.
- `python3 scripts/validate_audit_repo.py` → PASS, unpiped.

Evidence locations:

- `prototype/g09-vertical-slice/research/REPORT-wave5.md` — full protocol + G-8.
- `evidence/comparison-ref09.svg`, `specimen-l1-ref09.svg`, `comparison-ref09-gaps.txt`, `metrics-v5.json`.
- `reference/ref09-original.webp`, `provenance/SOURCES.md`.
- `projects/gb-is-my-strength/WORK_QUEUE.md` — conditional scope-dependent data-admission candidate.

## 6. Next direction

1. G09 writer/owner executes Product step 3, then real-browser data/interaction witness (step 5) and owner verdict (step 7). This lab prototype must not substitute.
2. If full REF09 scope is selected, begin source-qualified data admission for absent mother records/edges and Dinah; otherwise retain current unassigned/gap states.
3. Do not reuse wave-4 radial interactive PASS as verification for this static grouping candidate.
