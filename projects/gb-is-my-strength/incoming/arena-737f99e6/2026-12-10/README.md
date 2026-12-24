# Intake — gb-is-my-strength — arena-737f99e6 — 2026-12-10

## Identity
- Project: gb-is-my-strength (GB BIBLICAL ATLAS mission: GENEALOGY + MAPS)
- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6` — Arena-сессия на ветке `arena/737f99e6-auditrepo` AuditRepo
  (ownership проверен: локальный HEAD = base `cfb7ff60f796b066618474b1385512efdbe4d34b` из branch-note;
  remote ref создаётся первым push этой сессии)
- Date: 2026-12-10
- Product anchor (fetched): `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (main, 2026-12-10T10:45:05Z)
- Evidence anchor: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` — полный отчёт `REPORT.md`, бенчмарк `bench/`, исходные webp REF04/06/09 (identity и provenance выше)
- AuditRepo anchor: `cfb7ff60f796b066618474b1385512efdbe4d34b`
- Тип: research intake (GOLD research + historical archaeology + independent re-verification).
  Не Product implementation, не MASTER/WORK_QUEUE edit, не параллельный G09 UI-writer.

## Scope / что сделано
1. **Археология W45 (RECOVER, verified):** независимая верификация «пропавшей» ветки G09-writer —
   `51476ba1` ⊂ `716560175` = живой `refs/pull/2519/head`; squash-слияние #2519 → main `87d00bc9`
   (предок `850a1ca4`). Снимает пунктик «retained-ref ancestry must be independently verified» из
   AuditRepo PR #734 §5. Подробно: `REPORT.md` §3.
2. **GOLD-бенчмарк ELK.js vs Dagre** на реальных фикстурах Product (PR #734 §4 открытый вопрос):
   4 фикстуры × 3 конфига, negative controls счётчика пересечений, детерминизм, probe порядка узлов,
   разбор конфакта упаковки 1334 компонент, независимая репликация заголовка PR #736 (75/31/65 —
   точное совпадение). `REPORT.md` §4, `bench/`.
3. **ORIGINAL-чтение REF04/06/09** — оригиналы webp открыты лично; требования к движку из самих
   изображений. `REPORT.md` §5.
4. **Readback источников/ownership** G09 #2520, MAPS #2446, открытых lanes, соседних AuditRepo PR
   #734/#736/#737. `REPORT.md` §2, §6.

## Files
- `REPORT.md` — основной исследовательский пакет (§1–§9).
- `bench/bench.mjs` — воспроизводимый бенчмарк (elkjs 0.12.2 + @dagrejs/dagre 3.1.4, Node 22).
- `bench/results.json` — канонический прогон (4 фикстуры × 3 конфига).
- `bench/order-sensitivity.json` — детерминизм и чувствительность dagre к порядку узлов.
- `evidence/commands.md` — точные команды и API-receipts (воспроизводимость).

## Доставка
- Ветка: `arena/737f99e6-auditrepo` (AuditRepo), первый push этой сессии создаёт remote ref.
- Редакции MASTER/WORK_QUEUE/DOC_MAP — нет (ownership не передан; WORK_QUEUE/DOC_MAP заняты
  открытым PR #544); точные предложения для интегратора — в `REPORT.md` §8.
- Прямой комментарий в AuditRepo PR #734 — после push (handoff §8а).
