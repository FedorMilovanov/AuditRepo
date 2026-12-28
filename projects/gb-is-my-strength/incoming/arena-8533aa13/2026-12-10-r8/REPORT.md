# GB Biblical Atlas — волна 10: vt.ts — обязательные guard'ы VT presentation-слоя

**Дата:** 2026-12-10 · **Агент:** arena-8533aa13 (Arena, branch `arena/8533aa13-auditrepo`)
**Тип:** Prototype Lab эксперимент; Product/Research — read-only; MASTER не тронут.
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Arena ref:** base `2055b6bcf824547896bff55b2b16b699d9b92793`; origin `github.com/FedorMilovanov/AuditRepo`; PR `#739`.

## 1. Что сделано
Находки CONTOUR-08 (compat-сьют Y1–Y8, пробы T1–T6) воплощены как типизированный
`ts/src/vt.ts`: reduced-gate для обоих driver'ов, duplicate-name registry,
capture boundary, interruption rule, cross-doc at-rule + объединённое решение
`vtPresentationAllowed`. Их сьют воспроизведён независимо: **8/8 PASS** (дважды:
до и после добавления vt.ts). Свои тесты: **39/39**.

## 2. Гипотеза
«VT — опциональный presentation-слой» безопасен только с набором guard'ов;
без них VT молча ломает reduced-motion и переходы на дубликатах имён.

## 3. Метод
Сверка их `vt-safety.ts` (branch `arena/08a46aa2`, pinned `559f447`) с моим
motion.ts; перенос guard-семантики в модуль (pure/injected, headless-тесты);
запуск их motion-compat.test.mjs против моего `ts/dist` (YAKOR_TS_DIR).

## 4. Найдено (из их проб, подтверждено мной)
- VT-платформа НЕ гасит анимации под prefers-reduced-motion (T5a/T5b) →
  `reduced = policy.reduced || vtGate` обязателен.
- Дубликат `view-transition-name` → весь переход пропускается (T4).
- Capture boundary: только rendered CSS box (HTML/svg-root); `<g>/<rect>` не
  снимаются (T1–T3) → SVG-морфы только явным driver'ом.
- Новый VT сам улаживает старый (T6) — один token guard на оба driver'а.
- `@view-transition { navigation: auto }` обязателен в обоих документах (A/B3/D/E).

## 5. Что изменилось
`ts/src/vt.ts` + `ts/test/vt.test.ts` (7 тестов), `ts/README.md` (guard-таблица
с атрибуцией проб CONTOUR-08), пакет r8.

## 6. Проверка (критерий волны)
Их сьют `{all_pass: true, pass: "8/8"}` против моей сборки; свои 39/39; строгие
гейты PASS; push + readback.

## 7. Ограничения
Chromium-only граница проб сохранена (Firefox/WebKit NOT_TESTED в их среде).
Интеграция VT в конкретный рендерер — задача потребителей (АСТРОЛЯБИЯ-SVG).

## 8. Предложения
(а) АТРИБУЦИЯ: guard-примитивы — результат проб CONTOUR-08; при консолидации
модулей держать их сьют как обязательный compat-гейт. (б) Прежние: голосование
по строке `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT`; pre-layout decomposition
в спецификацию RUN-TELESCOPING.
