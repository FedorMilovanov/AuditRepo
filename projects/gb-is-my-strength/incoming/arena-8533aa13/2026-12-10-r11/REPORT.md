# GB Biblical Atlas — волна 13: H8 — pinch через реальный touch-пайплайн, drift 0px ×2 контекста

**Дата:** 2026-12-10 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Prototype Lab эксперимент; Product/Research — read-only; MASTER не тронут.
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
Хост-интеграция touch-модуля: pointer events (pan с порогом 2px, pinchStep,
wheel-zoom) в index.html — математика `ts/src/touch.ts` дословно. Замер
`checks.pinch` через CDP `Input.dispatchTouchEvent` (реальный конвейер touch →
pointer events): симметричный зум ×1.8 и комбинированный зум+пань.
**PASS ×2 контекстов** (desktop 1440×1000, mobile 390×844): symmetric/panCombined
anchor drift **0px**, kRatio 1.799/1.795.

## 2. Гипотеза
Инвариант «мировая точка под точкой-якорем не двигается», доказанный юнитами
на pinchStep, сохраняется и через реальный браузерный конвейер событий.

## 3. Метод
CDP touch: две точки → touchMove (расстояние 0.40W→0.72W, середина фиксирована),
затем комбинированный шаг (середина сдвигается, расстояние 0.72W→0.30W). Пробы
`window.__INPUT_PROBE__` (cam + toWorld) до/после каждого шага; drift — в экранных
px (world-Δ × k). Кадр 14 — mid-gesture.

## 4. Найдено (и исправлено по ходу)
- `setPointerCapture` на pointerdown ретаргетит pointerup → click не доходит до
  карточек сыновей (упал блок 3b раннера) — убрано; отслеживание пальцев идёт
  через Map на window, capture не нужен.
- Порог движения 2px для pan сохраняет клики как клики (клики не панятся).
- CDP touch даёт настоящий конвейер touch→pointer — юнит-инвариант подтверждён
  на уровне браузера (0px в обоих контекстах).

## 5. Что изменилось
index.html (H8-разводка pointer/touch/wheel + `__INPUT_PROBE__`), tools/run-lab.cjs
(helpers.pinchCheck, кадр 14/15), README; `checks.pinch` в measurements-desktop/mobile.

## 6. Проверка (критерий волны)
checks.pinch PASS (drift 0px, kRatio≈1.8) ×2; полный прогон PASS ×3 контекста,
errors 0; тесты ts/ 45/45; строгие гейты PASS; push + readback.

## 7. Ограничения
Multi-touch координация между pointer events и существующими кликами проверена
на кейсах лаборатории (tap, drag>2px, pinch) — не на всех устройствах. Reduced
context: жесты = direct manipulation (GESTURE_REDUCED_RULE) — отдельный замер
не требуется; командные анимации по-прежнему гасятся (checks.reduced).

## 8. Предложения
(а) Кадры 14–15 и checks.pinch — в пакет передачи АСТРОЛЯБИЯ-SVG/TACTILE как
пример хост-интеграции. (б) Прежние: голосование по строке
`GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT`; pre-layout decomposition в
спецификацию RUN-TELESCOPING.
