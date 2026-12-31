# GB Biblical Atlas — волна 11: touch.ts — пинч-зум с инвариантом «0px под серединой пальцев»

**Дата:** 2026-12-10 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Prototype Lab эксперимент; Product/Research — read-only; MASTER не тронут.
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
`ts/src/touch.ts`: двупалый пинч (`pinchStep`) — зум относительно движущейся
середины пальцев + пань; мировая точка под `mid(prev)` оказывается точно под
`mid(next)` (0px, тестами) — тот же инвариант, что и cursor-true zoom.
Стейт-машина `beginGesture/moveGesture/endGesture` с epoch-токенами (stale-move
отклоняется). Свои тесты: **45/45** (6 новых); compat-сьют CONTOUR-08 (11 чеков):
**11/11 PASS** на новой сборке.

## 2. Гипотеза
Touch-жесты должны подчиняться тем же world/screen-инвариантам, что и
командная анимация (H1–H7), — иначе mobile-контекст разойдётся с desktop.

## 3. Метод
Чистые функции поверх camera.ts (`screenToWorld`, `cameraKeepingAnchor`);
кламп minK..maxK с компенсацией пани по ПРИМЕНЁННОМУ k (инвариант держится и на
клампе — тестом); epoch-токены как в ChoreographyRunner. Запуск их
motion-compat.test.mjs против моего `ts/dist`.

## 4. Найдено
- Пинч = обобщение zoomAtScreenPoint на движущуюся точку-якорь: при равных
  дистанциях вырождается в чистую пань (пань = px/zoom) — проверено.
- На клампе зума naïve-компенсация ломает инвариант; компенсация по применённому
  k — нет (оба случая покрыты тестами).
- Жесты — direct manipulation: гейт reduced-motion неприменим (нет интерполяции);
  семантика зафиксирована константой `GESTURE_REDUCED_RULE` (для консистентности
  с Y11: командные анимации гасятся, жесты — нет).

## 5. Что изменилось
`ts/src/touch.ts`, `ts/test/touch.test.ts` (6 тестов), `ts/README.md`, пакет r9.

## 6. Проверка (критерий волны)
45/45 своих; 11/11 их сьюта (Y9–Y11 к staged.ts подтверждены ими же на моей
сборке); строгие гейты PASS; push + readback.

## 7. Ограничения
Реальные touch-события (pointer events, multi-touch идентификаторы) — сторона
хоста; модуль даёт математику и стейт-машину. Клампы k захардкожены дефолтами
camera.ts (0.05..64) — спан-бюджет конкретного рендерера передаётся параметрами.

## 8. Предложения
(а) Хост-интеграция pointer events в лаборатории (кадры mobile-жестов) — после
решения владельца о приоритете. (б) Прежние: голосование по строке
`GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT`; pre-layout decomposition в
спецификацию RUN-TELESCOPING.
