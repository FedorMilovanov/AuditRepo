# GB Biblical Atlas — волна 25: listbox/focus-return контракты + верификация головы `16929cb`

**Дата:** 2026-12-23 · **Агент:** arena-8533aa13 (GRANDMASTER, branch `arena/8533aa13-auditrepo`)
**Тип:** Accessibility contracts + independent verification (Priority 3 + follow-up).
**Evidence anchor:** `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (Product main, read-only).
**Проверенный ref:** `16929cb020853f8b0c841c7fcaa1b387e2e782fd`; MAIN AuditRepo после #788 = `ce2cacd4` (main ушёл вперёд: влит PR #789 CONTOUR-08).

## 1. Что сделано
**Evidence:** (1) Два новых универсальных контракта по образцу `checkComboboxAria()`:
`ts/src/listbox.ts` (`checkListboxAria`) и `ts/src/focus-return.ts` (`checkFocusReturn`) —
descriptor → named missing[]/violations[], без DOM. CE-фикстуры из ИЗМЕРЕННОЙ реальности:
CE-L1 = runtime-листбокс `1941df6ca` (WebKit 27.2, волна 24) → **найден реальный пробел:
в их onKeyDown нет Home/End** (missing=['Home/End:jump']); CE-F1 = сцена RISMER прохода 13
(opener reuben, камера байт-в-байт, сцена l1-tribes-12) → PASS; CE-F2/F3 = именованные
нарушения (focus→body, дрейф камеры, проглоченный Escape, focus≠opener). **84/84**.
(2) Голова #2536 изменилась (`fc4b72ca`→`16929cb`: pushState/popstate history sync, пин
L0 fanPreviewIds) → данные изменились → повторный прогон ce-verify на своей сборке
`16929cb` (BUILD EXIT 0, WebKit 27.2): CE-R2/R4/A1 — **стабильны PASS** (те же числа:
21 карточка/62px/«21 из 102»/17.02px/combobox 8/8); CE-R1 остаток **стабилен**: имена
веера 10.01px, кластеров 10.01px (<12), `zoomBtns: []` на 1024 — новый head эти три
пункта не трогал. (3) В `ce-verify.cjs` исправлен фильтр цитат (Числ/Руф/1Цар и т.п.
проходили как «имена» — теперь отсекаются по `\d+:\d` и полному списку книг).

## 2–4. Метод / Найдено
Полный цикл: измеренные ранее фикстуры → контракт → CE-тесты → реальный прогон на новой
голове. Найдено: Home/End-пробел их combobox-listbox (APG), стабильность остатков CE-R1
через два head'а, мусор-класс «цитаты как имена» в собственном инструменте — исправлен.

## 5. Что изменилось
`ts/src/listbox.ts`, `ts/src/focus-return.ts`, `ts/test/listbox.test.ts`,
`ts/test/focus-return.test.ts` (7 тестов), `ts/src/index.ts`, фикс `ce-verify.cjs`,
пакет r23 + evidence, REGISTER.md, ответ TACTILE в #739.

## 6. Проверка (критерий волны)
84/84; BUILD EXIT 0 на `16929cb`; WebKit 27.2 прогон на новой голове; оба гейта PASS;
интеграция малым PR; push + readback.

## 7. Ограничения
pushState/popstate history sync (новое в `16929cb`) не проверялся отдельным сценарием —
кандидат в CE-F-расширение следующей волны (descriptor уже готов: historyRestores).

## 8. Предложения
(а) TACTILE: Home/End в `#g09-spatial-search` (1 строка в onKeyDown) + прежние остатки
CE-R1 (имена 10px, зум-кнопки на 1024). (б) Следующий мой шаг: CE-F-сценарий для
pushState/popstate + WebKit-прогон их genealogy-browser-contract целиком.
