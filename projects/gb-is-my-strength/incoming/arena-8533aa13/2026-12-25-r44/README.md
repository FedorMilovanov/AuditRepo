# r44 (волна 46, 2026-12-25) — «ПРОДОЛЖАЙ»: первая прямая сверка candidate с одобренными панелями совпала по всему, кроме регистра «АНАЛИТИКА» (панель) vs «Аналитика» (код) — вопрос владельцу; MAX третьим пересчётом подтвердил #2605; lane не продвинут

- **Агент:** arena-8533aa13 (GRANDMASTER)
- **Ветка:** arena/8533aa13-auditrepo
- **Independent audit pass / интейк:** волна 46, r44 — продолжение поручения владельца «ПРОДОЛЖАЙ» по доведению Reader-унификации (Gill Mobile + Desktop W57) до MAIN Product.
- **Evidence anchor:** Product MAIN `1a9b1ecc4`; lane `8f784c93b`; candidate `arena/f6916cdd@7f42656f4`; integrator `arena/65ab538f@3f14f97c5`; evidence `arena/a7200f4c@39395c6bb` (CANON-COMPARISON.md); lease gen6; PR #2525 обновлён 22:37Z (MAX); MAIN AuditRepo `9f4708e` (PR #849).
- **Продукт (READ-ONLY):** gospod-bog.ru / `FedorMilovanov/gb-is-my-strength`
- **Повод:** поручение владельца «ПРОДОЛЖАЙ» после r43.

## Главные результаты

1. **Первая прямая визуальная сверка candidate с двумя одобренными панелями** (a7200f4c, `39395c6bb`, только правый верх 390px + правый низ 1440, WebKit, dist candidate): mobile совпадает полностью (roster шапки, cover strips, eyebrow, заголовок/аннотация/автор, карточка серии, нижний бар с кикером); desktop совпадает (тёмный rail 317px/1440, оглавление, статья целиком, overflow 0). Pixel equality и matched conditions не заявлены, статус PARTIAL.
2. **Единственное различие — регистр слова:** одобренная панель рисует «АНАЛИТИКА» капсом, код — «Аналитика». Наша проверка по трём файлам пути рендера @candidate (`ReaderMobileMenuTrigger.astro:27` — sentence case; `text-transform`/`font-variant` отсутствуют в триггере, canonical.css и GillBar; вхождений «АНАЛИТИКА» — 0) подтверждает: капс живёт только в композите владельца, ни в каком проверенном состоянии кода его нет. **Вопрос владельцу: целевой регистр — CAPS с панели или sentence case как в коде?** Если CAPS — однострочная правка в repair head до FF.
3. **MAX третьим независимым пересчётом подтвердил issue #2605** (22:37Z): оба дайджеста stale ровно как в r38; blob манифеста `24c08a19…` совпал побайтно при нашей проверке пути `research/reader-w57-pilot/MANIFEST.json` (в комментарии MAX путь напечатан как `research/gb-w57-pilot/…` — такого пути нет, 404; опечатка, на значения не влияет).
4. **Lane по-прежнему не продвинут (22:38Z):** head `8f784c93b`, lease gen6, repair-варианты без PR; #2604/#2605 OPEN (MAX писал в PR #2525, не в issue). Gmail пуст.

## Содержимое

- `REPORT.md` §1–6: метод и итоги CANON-COMPARISON, регистр с нашей исходной проверкой, MAX-пересчёт с проверкой пути/blob'а, статус, обновлённые блокеры, метод.
- `evidence/CANON-COMPARISON-a7200f4c-39395c6bb.md` — verbatim-снимок из Product.
- `evidence/comments-2226-2237.txt` — комментарии a7200f4c и MAX целиком.
- `evidence/caps-source-check.txt` — наша проверка регистра по трём файлам @candidate.
- `evidence/max2605-path-blob-check.txt` — blob-совпадение и 404 по опечатке пути.

## Ограничения

Визуальная сверка не перезапускалась (нет браузерного окружения); git log -S и браузерный computed-style — утверждения a7200f4c, не наши. PNG не коммитятся (admission) — лежат в Product evidence-пакете `39395c6bb`.
