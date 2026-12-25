# r41 (волна 43, 2026-12-25) — «ПРОДОЛЖАЙ»: functional-верификация `7f42656` закрыта в обоих движках; CI-triage назвал две причины красного lane (обе чинит repair, сходимся побайтно); hosted runs на candidate = 0 по топологии; решение по 320–339px всё ещё за владельцем

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Independent audit pass / интейк:** волна 43, r41 — продолжение поручения владельца «ПРОДОЛЖАЙ» по доведению Reader-унификации (Gill Mobile + Desktop W57) до MAIN Product.
- **Evidence anchor:** Product `gb-is-my-strength` MAIN `1a9b1ecc492639e521ecacff04434e5443861110`; PR #2525 head `8f784c93b5bff4505de124427e7f0034fb3d3e00` (неизменен; runs: 50 = 11 success/37 failure/2 cancelled — пересчитано нами); candidate `7f42656f4c0c23a29cab162fa9e02d82f6b40d73` на `arena/f6916cdd-gb-is-my-strength` (hosted runs = 0 по топологии); evidence-ветка `arena/a7200f4c-gb-is-my-strength@5cba5016c`; lease gen6 acquisitionSha `8f784c93b`; MAIN AuditRepo `400f737` (PR #846).
- **Продукт (READ-ONLY):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`
- **Повод:** поручение владельца «ПРОДОЛЖАЙ» после r40.

## Главные результаты

1. **Functional PASS по candidate в обоих движках** (a7200f4c, WebKit 27.2 + Chromium 153, один скрипт): search («Гилл» → 13 узлов → `/biografii/#dzhon-gill-series`), notes CRUD+delete, font scale 16→18.4px с персистом, rate authority (`gb:audio:rate` авторитетен, зеркало переписывается на boot), TTS две реплики `ru-RU` speaking, две вкладки видят записи друг друга, **backup export→import round-trip** работает в обоих движках. «Partial-wipe import failure» оказался артефактом харнесса агента (mutation-слой отказывает в несогласованном частичном состоянии, которое сам продукт не создаёт) — не дефект; остаток — общий текст ошибки.
2. **Progress ring измерен правильно со второй попытки** (первая версия автора была ошибочна дважды — атрибут SSR вместо style + `window.scrollTo` в обход гейта `userInteracted`): restore ручной, с гранулярностью секции («Продолжить» → старт секции, не пиксельный офсет); точный scroll-restore не заявляется. Три прочие свои претензии агент отозвал до публикации (неверные локаторы).
3. **CI-triage сходится с нашими находками побайтно:** lane head падает ровно на (a) `sw.js: floating-cluster.css?v=5b41a8b3 (expected dc88e38e)` и (b) `Desktop reader manifest drift: reader_argon_first.css` (`reader-desktop-contract.js:46`) — первая причина = наш md5-пересчёт r39, вторая = наш issue #2605. На candidate обе команды exit 0 (cache-bust: 54 литерала synchronized; build drift → 0, G-1…G-8 зелёны). Наш пересчёт runs подтверждает 50 = 11/37/2; 27 из падающих workflow зелёны на main.
4. **Hosted runs на candidate = 0 — факт топологии** (проверено нами по API: workflows триггерятся на pull_request → main; candidate не head ни одного PR). FF lane на candidate — единственный способ получить hosted-верификацию; решение интегратора/владельца, агент ничего не двигал.
5. **Организационно без изменений:** lane head/lease gen6/`f6916cdd` tip неизменны на 22:03Z; option (c) по 320–339px не реализован, решение владельца не зафиксировано (комментариев владельца в #2525 нет, Gmail пуст). Статус candidate — **PARTIAL** (FUNCTIONAL/ACCEPTANCE-формулировка a7200f4c).

## Содержимое

- `REPORT.md` §1–6: functional-итоги с correction-цепочкой ring'а, backup round-trip и урок про partial-wipe, CI-triage (топология, две ошибки дословно, зелень candidate локально, ловушка Node <22.23.4), статус-блокеры, метод.
- `evidence/FUNCTIONAL-a7200f4c-5cba5016.md`, `evidence/CI-TRIAGE-a7200f4c-88105e3a8.md` — verbatim-снимки из Product evidence-ветки.
- `evidence/ci-runs-verification.txt` — наш пересчёт runs @`8f784c93b` и @`7f42656` по API.

## Ограничения

Локальной матрицы нет (песочница сброшена); functional — агентские замеры (WebKit 27.2/Chromium 153; автор repair — Chromium 158), Firefox NOT_TESTED. Gmail проверен (пусто). PNG не коммитятся.
