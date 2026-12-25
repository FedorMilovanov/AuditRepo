# r40 (волна 42, 2026-12-25) — «ПРОДОЛЖАЙ»: TTS-вопрос закрыт отзывом автора (лишней кнопки нет, markup идентичен — проверено нами); acceptance `7f42656` готов; осталось решение владельца по 320–339px (option c), lease gen7 + FF lane, hosted CI

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Independent audit pass / интейк:** волна 42, r40 — продолжение поручения владельца «ПРОДОЛЖАЙ» по доведению Reader-унификации (Gill Mobile + Desktop W57) до MAIN Product.
- **Evidence anchor:** Product `gb-is-my-strength` MAIN `1a9b1ecc492639e521ecacff04434e5443861110`; PR #2525 head `8f784c93b5bff4505de124427e7f0034fb3d3e00` (неизменен, draft/BLOCKED, 46 failure); repair tip `7f42656f4c0c23a29cab162fa9e02d82f6b40d73` на `arena/f6916cdd-gb-is-my-strength`; evidence-пакет `arena/a7200f4c-gb-is-my-strength@c4b0cb6fe` (ACCEPTANCE.md); lease gen6 acquisitionSha `8f784c93b`; MAIN AuditRepo `9ee70cf` (PR #845).
- **Продукт (READ-ONLY):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`
- **Повод:** поручение владельца «ПРОДОЛЖАЙ» после r39.

## Главные результаты

1. **Вопрос про «пятый TTS-action» из r39 закрыт отзывом его автора.** Агент a7200f4c (21:12Z, ACCEPTANCE §1–2): лишней кнопки нет — «TTS» оказался узлом `ReaderMobilePlayGroup` (badge «1×» + PlayEmber, один assembly; «PlayEmber stays the sole TTS transport»), пиксельный подсчёт обманул масштаб 0.375 эталона. Интеракционно доказано: Play → «Пауза»/`speechSynthesis.speaking`, badge → 6 радио скоростей. **Решения владельца по TTS не требуется**; r39 §4/§6 исправлен настоящим отчётом.
2. **Наша проверка markup-утверждения:** `GillSeriesMobileBar.astro` @`5291caf9` vs @`7f42656` вне `<style>` различаются ровно одним JS-комментарием (10 строк diff'а, `evidence/markup-claim-check.txt`) — разметка и исполняемый код идентичны, претензия ACCEPTANCE верна по существу.
3. **Acceptance-пакет `7f42656` evidence-only** (`c4b0cb6fe`: 13 added-файлов, 0 правок кода): WebKit 27.2 + Chromium 153 — Play PASS/PARTIAL (headless без аудио), скорости PASS/PASS, dark theme идентична (`#141312/#e6e1d7`), rail от ровно 1121px PASS/PASS, overlap'ов нет; **Firefox NOT_TESTED** у всех измерявших.
4. **Единственное оставшееся владельческое решение — полоса 320–339px.** Слово нужно 45.23px при гаттере 12px (дефицит ≈33px). **Option (c)** (симуляция a7200f4c, замерена: header 6 контролов, trigger 88px @320, слово видно 45.23×9.5, низ 5×44, overflow 0): «Настройки» уезжает в нижний ряд ниже 340px. Альтернатива — текущий repair-дизайн: icon-only ≤339px. Статус в ACCEPTANCE: OPEN.
5. **Рецепт интегратора записан в ACCEPTANCE §4:** FF lane `8f784c93b → 7f42656f4` одной командой, затем handoff lease gen6→7 на новом head, hosted-гейты, обычный merge. Тело PR уже несёт machine-generated реестр всех 66 путей diff'а (scope-перечисление MAX закрыто по форме). Lane по-прежнему не продвинут (21:17Z), issues #2604/#2605 OPEN.

## Содержимое

- `REPORT.md` §1–6: acceptance-пакет, закрытие TTS-вопроса с нашей верификацией, option (c) с цифрами, acceptance-матрица, рецепт интегратора и обновлённые блокеры, метод/ограничения.
- `evidence/acceptance-comment-8076541570.txt` — комментарий a7200f4c целиком.
- `evidence/ACCEPTANCE-a7200f4c-c4b0cb6.md`, `evidence/analytics320-measure-a7200f4c.json` — verbatim-снимки из Product evidence-ветки.
- `evidence/markup-claim-check.txt` — наша проверка «markup identical» (diff вне `<style>` между `5291caf9` и `7f42656`).

## Ограничения

Локальной браузерной матрицы в этой волне нет (песочница сброшена); acceptance-замеры — агентские (WebKit 27.2/Chromium 153 + Chromium 158 автора repair), Firefox — NOT_TESTED. Gmail проверен (пусто). PNG не коммитятся.
