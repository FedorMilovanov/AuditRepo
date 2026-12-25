# GB Biblical Atlas — волна 6: полный граф, run-telescoping как pre-layout декомпозиция (H7)

**Дата:** 2026-12-10 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Prototype Lab эксперимент; Product/Research — read-only; MASTER не тронут.
**Product anchor (read-only):** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793` (owner commit, `#735`);
AuditRepo origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
Независимое воспроизведение декомпозиции ранов #736 над publishable-проекцией + новый
столбец лаборатории «Граф 154 · 5 ранов» (H7). Критерий волны выполнен: **MATCH 75/79**,
замеры H7 PASS ×3 контекста (0px), кадры 09–11.

## 2. Гипотеза
Проблема «long-chain composition» (по #745 её не решают ни Dagre, ни d3-dag) решается
ДО раскладки: детерминированной декомпозицией графа на раны. Декомпозиция воспроизводима
независимо от layout-движка и пригодна для демонстрации взаимодействия (H5).

## 3. Метод
`tools/run-telescope-full.py` (правило #736 verbatim: paternal-граф без
`curated-v1-children-index`, isMid = 1 ребёнок & ≤1 отец, раны ≥3) читает
`data/genealogy/v2/publishable/{persons,relations}.json` Product (sha256 в receipt).
Результат — `research/full-graph-runs.json` + столбец `D.seqFull` в data.js. Замеры
`checks.columns.seqFull` в `evidence/measurements-{desktop,reduced-motion,mobile}.json`.

## 4. Найдено
- **MATCH с #736: 75 units / 79 рёбер** (независимый скрипт, их правило). 5 ранов
  поглощают 84 из 154 персон: Маттафа→Мария ×40 (inner 38), Ровоам→Иаков (Мф) ×25 (23),
  Сиф→Ламех ×8 (6), Фарес→Салмон ×6 (4), Сала→Серуг ×5 (3).
- **Форма данных:** drawable-граф замыкает Лк-линию на **дочь Илия (Марию)** — ран
  «Маттафа→Мария» кончается Марией (Мф 1:16), legal-parent Иосиф→Иисус исключён из
  drawable-графа. Конфляция Илий/Иаков проявляется в структуре данных явно.
- Разные правила рана для разных целей: «≥3» (граф, #736) vs «in=1/out=1» (текстовые
  цепи, H5) — двухузловые цепи не требуют глифа.
-12 maternal-рёбер — вторичный слой (не drawable-граф), консистентно с H3 (матери).

## 5. Что изменилось
prototype: data.js LAB-DATA-4 (+`seqFull`), index.html (4-я кнопка столбцов,
noConnector-режим, замер по самому длинному рану), tools/{run-telescope-full.py,run-lab.cjs},
INTERACTION-CONTRACT.md H7, README. Evidence: кадры 09 (Лк Давид→Иосиф ×42, inner 40,
флагманский раскрыт), 10 (5 глифов + статистика), 11 (Маттафа→Мария ×40, 38 строк).

## 6. Проверка (критерий волны)
`checks.columns` ×3 контекста: seqFull 5/5 глифов, innerRowsShown 38 (флагман),
anchorDriftPx 0 при переключении и цикле раскрытия; общий PASS, ошибок 0. H1/H5/H6 без
регрессий (39→7; seqMf 3/14; seqLk 9/40). Гейт `validate_audit_repo.py` + artifact
admission — PASS.

## 7. Ограничения
Правило ≥3 и стилистика глифов — редакционные решения. Раскладка 75 units остаётся
задачей layout-модели (#736/#742) — этот прототип её не решает и не подменяет.
Кадры флагманских раскрытий сняты на увеличенном вьюпорте (1440×1560) — это указано
в раннере; замеры — только на стандартных 1440×1000 / 390×844.

## 8. Предложения
(а) ГОЛОСОВАНИЕ за закрытие строки `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` (r2);
(б) «Pre-layout run decomposition» — включить в спецификацию GBS-GENEALOGY-RUN-TELESCOPING
как обязательный шаг перед выбором layout-движка (ответ на открытый вопрос #745);
(в) форму данных «Илий → Мария» вынести на редакционное рассмотрение вместе с конфляцией.


> **Примечание (волна 36, r34):** `tools/run-telescope-full.py` не коммитился в git (ранний формат пакета); замеры и вердикты описаны в тексте.
