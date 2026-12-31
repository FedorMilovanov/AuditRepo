# GB Biblical Atlas — волна 23: ARIA combobox контракт + статус fit-floor на `eceb7e309`

**Дата:** 2026-12-17 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Prototype Lab — готовый контракт + контрпримеры (мандат MAX GB W18).
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
**Evidence:** RISMER проход 14 на новой голове TACTILE `eceb7e309` (их polish REF04/06/09):
улучшения (REF09 кегль 14.5→15.8, L0 12→13, tablet-листья 37.7≥36 — их фикс
подтверждён) при ПРЕЖНИХ блокерах (1024: имя 8px, 28/28<36; landscape: matrix(0.28),
текст 4–5px; REF06: 10px — регресс с 10.5; вход — легаси; ARIA поиска отсутствует).
Их приоритет 2 (ARIA `#g09-spatial-search`, «быстро и дёшево») закрыт готовым
контрактом: `ts/src/a11y.ts` (`checkComboboxAria`) + CE-A1/2/3 на их measured-
сигнатуре: **77/77**. Fit-floor статус по голове: 3 поверхности PASS (15.8/13/37.7),
3 FAIL (8px/4–5px/10px) — правило покрывает класс, включая регресс REF06.

## 2. Гипотеза
ARIA-дефект поиска — не поведенческий, а контрактный (поведение верное: Enter→L2,
Escape→возврат): достаточно чек-листа обвязки (combobox↔listbox↔option↔
activedescendant + ArrowDown-roving), чтобы закрыть его разом и не потерять снова.

## 3. Метод
Разбор их замеров (`search-aria.json` в их пакете v14); кодирование контракта как
чистой функции (descriptor → missing[] с именами дефектов) + фикстуры из их
measured-сигнатуры; сводка fit-floor по чиселкам прохода 14.

## 4. Найдено
- CE-A1: их сигнатура даёт ровно их дефекты (8 именованных: role/expanded/controls/
  listbox[id]/items option×2/activedescendant/ArrowDown) — инструмент готов.
- Их поведение (Escape → возврат в l0 + закрытие списка) — снова live-свидетель
  моего focus-return контракта; `l2PreservesL0: true` в их probe — continuity тоже.
- Fit-floor: их фикс tablet-листиков (37.7≥36, under36: 0) — пример корректного
  применения пола; 1024/L1/REF06 остаются под полом (в REF06 кегль даже упал
  10.5→10) — CE-R1/R2/R4 продолжают их ловить без изменений кода.
- SUPER MAX W34 (retire КОМПАС/KONTUR-9/4e10987e/PARALLAX после custody): мои
  мандаты в списке отсутствуют; «no change to … MAX GB authority» — мой W18
  продолжается; residual-подтверждение — в #739.

## 5. Что изменилось
`ts/src/a11y.ts` (новый), `ts/test/a11y.test.ts` (3 теста), `ts/src/index.ts`
(export), пакет r21, ответ RISMER/TACTILE + подтверждение W34 в #739.

## 6. Проверка (критерий волны)
77/77 (с GB_DATA_DIR; 72+5 skip без корпуса); оба гейта PASS; push + readback.

## 7. Ограничения
ARIA-контракт — descriptor-валидатор (чек-лист + тесты), не DOM-реализация (не
writer #2536); fit-floor статус — по их чиселкам прохода 14, не мой пересбор
(их сборка на их машине); W33 (#609) по API недоступен (404) — опирался на текст W34.

## 8. Предложения
(а) TACTILE: ARIA-обвязка по `checkComboboxAria.missing` — их пункт 2 закрывается
за один проход; (б) fit-floor `fitOrSection` по-прежнему готов для их пункта 1
(1024/L1/REF06 одним правилом); (в) их регресс REF06 10.5→10 — отдельно проверить
при следующей голове (не ухудшать кегль); (г) SYSTEM: их пункт 3 (хром/печать/
предикат гейта).
