# GB Biblical Atlas — волна 16: H9 — кросс-модальный барьер, continuity между модальностями

**Дата:** 2026-12-17 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Prototype Lab эксперимент; Product/Research — read-only; MASTER не тронут.
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
`ts/src/barrier.ts` — InteractionBarrier: continuity-контракт между модальностями
(жест vs staged-хореография vs навигация). Замер `checks.barrier` A/B/C в
лаборатории — **все метрики 0, PASS**. Тесты: **60/60** (6 новых).

## 2. Гипотеза
Инвариант H1 «раскрытие не двигает якорь» измерим только при замороженной камере
во время хореографии; пользовательский pan/zoom/pinch в этом окне должен
откладываться (не теряться и не применяться посреди фаз), а навигация/ESC должны
убивать призрачные жесты кросс-модально.

## 3. Метод
Pure-барьер (epoch = поколение навигации; begin не бьёт эпоху — жесты
ДЕФЕРИТЬСЯ, а не умирают; invalidateAll/cancel — бьют). Лабораторный замер A/B:
одинаковое раскрытие с панью и без — mid-phase камера идентична контролю (пань
не применилась), после settle разница = ровно дельта пани (применена один раз);
C: ESC mid-drag → deferred dropped + ghost-движения stale + restore точный.

## 4. Найдено
- Дыра закрыта: до барьера pan во время `state.mode='expanding'` применялся
  сразу — камера двигалась посреди фаз (искажало бы контракт H1 и спутниковые
  замеры); pinch в этом окне конфликтовал с movement-фазой.
- Семантика «begin НЕ бьёт эпоху» выбрана против «мгновенной смерти жеста»:
  палец, начатый до раскрытия, продолжает вести камеру после settle (UX);
  умирает только при навигации (Back/ESC/collapse) — это и есть continuity.

## 5. Что изменилось
`ts/src/barrier.ts` + `ts/test/barrier.test.ts` (6 тестов), index.html (барьер в
expand/interrupt/collapse + offer-обёртки pan/pinch), tools/run-lab.cjs (блок 3g
A/B/C), README/README-ts, пакет r14.

## 6. Проверка (критерий волны)
**Evidence:** checks.barrier в evidence/measurements-desktop.json — panNotAppliedMidPhasePx=0,
panAppliedExactly=0, panYSideEffectPx=0, kUntouchedByPan=true, cancelRestoreDriftPx=0;
кадр 13 волны 9 идентичен кадру 01 попиксельно (sha256 равен — доказательство точного
restore после прерывания; дубликат удалён по правилу admission).
checks.barrier: panNotAppliedMidPhasePx=0, panAppliedExactly=0,
panYSideEffectPx=0, kUntouchedByPan=true, cancelRestoreDriftPx=0 → PASS.
Полный прогон PASS ×3 контекста, errors 0; 60/60 тестов; гейты PASS; push + readback.

## 7. Ограничения
Один сценарий пани измерен A/B (80px горизонтально); pinch-отложение покрыто
тестами модуля, не лабораторным замером. Навигационные точки (selectSon/closeChip)
в барьере — по тому же контракту, отдельно не замерялись.

## 8. Предложения
(а) TACTILE: барьер + `touch.ts` — готовое решение для CE1 + continuity в #2536
(drag+Back+panel). (б) Прежние: pinch-фикс TACTILE (по их ответу), meet-фикс
АСТРО, голосование по хронологической строке.
