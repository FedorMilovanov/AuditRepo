# GB Biblical Atlas — волна 9: H2 staged — прерывание mid-flight измерено, choreography в модуле

**Дата:** 2026-12-10 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Prototype Lab эксперимент; Product/Research — read-only; MASTER не тронут.
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
H2-прерывание: ESC во время staged-раскрытия (окно addition) отменяет фазы и
восстанавливает pre-expand состояние точно. Найден и исправлен визуальный дефект:
заголовочные тексты столбца (tag/rule/stats) протекали в L1/L0 (layerChain не скрывался).
Choreography (deletion→movement→addition) перенесена в `ts/src/staged.ts`.
Критерий волны: `checks.staged` PASS ×3 контекста, 32/32 тестов модуля.

## 2. Гипотеза
Отмена mid-flight — часть контракта «cancellation/reentrancy» (MAX-директива); она
должна давать точный restore (не drift-to-L1) и быть измеримой наравне с H1.

## 3. Метод
`index.html`: epoch-guard на addition-таймере (`expandEpoch`), `interruptExpand()`
(отмена → тело collapse() → точный L0), ESC-ветка для `state.mode='expanding'`,
лог `window.__STAGES__`. Замеры `checks.staged.{interrupt,phases}` (restore-контракт:
restoreDrift = позиция ДО expand → ПОСЛЕ отмены). Демо-окно `__STAGED_DT__` для
детерминированного mid-flight-кадра (захват Playwright медленнее 240мс).
`ts/src/staged.ts` — `planChoreography` + `ChoreographyRunner` (epoch-токены).

## 4. Найдено
- До правки ESC во время `state.mode='expanding'` был мёртвой клавишей (240мс окно);
  addition мог примениться после «отмены» (ghost-state).
- **Утечка layerChain**: заголовки столбца (включая seqFull-статистику) оставались
  видимыми на L1/L0 — видно на прежнем кадре 12; исправлено скрытием слоя в
  hideChain/init и показом в showChain.
- Захват «середины анимации» Playwright'ом медленнее типичной фазы — для mid-flight
  кадров окно фазы расширяемо (`__STAGED_DT__`), замеры используют штатные 240мс.

## 5. Что изменилось
index.html (epoch/interrupt/ESC/leak-fix/__STAGED_DT__), tools/run-lab.cjs (кадры 12–13),
ts/src/staged.ts + test/staged.test.ts (7 новых тестов; всего 32/32), INTERACTION-CONTRACT.md
H2, README. Receipts: `checks.staged` в measurements-*.json.

## 6. Проверка (критерий волны)
×3 контекста: interrupt — attempted=true (reduced: false по семантике single-step),
modeAfter='l0', sonsHidden=true, **restoreDriftPx=0**, лог `[deletion, movement, interrupted]`
(addition не применялась); phases — `[deletion, movement, addition]`, anchorDrift=0.
Общий PASS, ошибок 0. `cd ts && npm test` → 32/32. Кадры 12 (mid-flight: камера в
L1-фрейминге, карточки ещё не добавлены) и 13 (после отмены — восстановлен L0).

## 7. Ограничения
Юзабилити-сравнение staged vs unstaged — HOLD (нужны люди-испытатели). Демо-окно
`__STAGED_DT__` — инструмент захвата, не продуктовый параметр. Модуль — не рендерер;
интеграция с конкретными рендерерами — задача потребителей.

## 8. Предложения
(а) ГОЛОСОВАНИЕ по строке `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` (r2) — прежнее;
(б) `staged.ts` + interrupt-семантика — в передачу АСТРОЛЯБИЯ-SVG/TACTILE (обновить
pinned SHA в комментарии-передаче).
