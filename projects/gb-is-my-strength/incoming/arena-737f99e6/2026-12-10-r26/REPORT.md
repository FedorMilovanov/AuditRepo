# R26 · Re-derive four NOT-verified W57 claims from MAX-handoff §4 + status survey

**Дата:** 2026-12-24 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ» — после r25 (five-fix re-verify merged, `b69ddf97`) survey коллегских находок и закрытие открытых пунктов интеграционного owner'а.

## 0. Восстановление (19-й сброс)
HEAD снова на базе `cfb7ff6` с битым снапшетом (проверено `git diff origin/main --numstat`: **0 файлов с insertions**, чистые deletions) → `git reset --hard origin/main` → `2840979` (PR #799), status clean, все intake/evidence на месте. Репозиторий после сброса shallow (`--is-shallow-repository=true`) — дифы через API/точечные `git show`.

## 1. Survey коллег (read-only)
- **MAX GB solo-lane handoff (`reverify/2026-12-22-…`)**: §4 помечает **4 W57-claim'а «NOT verified»**, §6.5 open item «assign or re-derive from #2525's head» — **взял в работу (главная задача волны)**.
- **CONTOUR-08 reader exact-head audit**: их §7-аддендум фиксирует menu-contract FAILURE на `8c68656e4` — point-in-time receipt, **superseded** моим r24 (attempt2 SUCCESS 16:32Z, строка матрицы несёт flake-апдейт); их файл не редактируется (правила).
- **CONTOUR-08 `2026-12-23` package**: #2536 exact-head `fc4b72ca3` claims — Home-contract SUCCESS подтверждён мной независимо в r25.
- **#2536 статус**: non-draft, head сменился `d1cc9758988` → **`65667499d14`** (upd 22:56Z): CI на чтении 28✓/4✗ (`capture`, `production-like-contract`, `witness`, `metadata-ssot-closure`)/6 in-progress — своя полоса, наблюдение без вмешательства; в дельте новый аудиторский finding «W37 donor breaks keyboard close of the nested export menu» (A07 §CM) — не мой лейн, не перепроверяю без триггера.
- **#2583**: head `8c68656e` неизменён, Draft, CI **21✓/2 skipped/0 fail**; в комментариях owner-визуальной приёмки по-прежнему НЕТ → строка `GBS-READER-OWNER-VISUAL-BATCH` остаётся OPEN на одном условии (без изменений этой волной).

## 2. Re-derive четырёх claim'ов (exact SHA, source-level)
Полный документ: `../reverify/2026-12-24-w57-unverified-claims-reverify-arena-737f99e6.md`.

| # | Claim | Вердикт | Якорь |
|---|---|---|---|
| A | left-panel switch @1360 через `useNativeSeriesRail` / `reader_argon_first.css` | **VERIFIED** | `reader_universal_preview.js:1009` (JS-gate `min-width:1360px`), `:935` narrow 1121–1359; `reader_argon_first.css:595-596` scoped `@media (min-width:1360px)` + `:593-594` comment — на head #2525 `7fd57bba` |
| B | badge `translate:30%30%` vs `inset:18px00auto!important` (1× DPR) | **VERIFIED as coexisting systems; visual impact = hypothesis** | `css/floating-cluster.css:5044-5048` (echo-комментарий + `translate:30%30%` @85em) на **обоих** head'ах `7fd57bba` и `8c68656e`; `reader_argon_first.css:2651-2653` (`top:18px!important;right:0;left:auto` в native-product-floating scope) |
| C | `gbEmberBreathDark` + `box-shadow` dark glow в 3 CSS | **VERIFIED removed** | до: `78a85d0d:css/site.css:602-603` glow-блок LIVE (r23: −6×3 с box-shadow); после: на `8c68656e` glow-блока нет ни в одном из трёх файлов (ноль `html.dark .gb-ember`) |
| D | section highlight vs `ReaderState` | **VERIFIED (mechanism sound)** | `reader_universal_preview.js:8-9` bind, `:1095-1098` snapshot→`currentGroupIndex`, `:2302 subscribe` → `:1850 updateScroll` → `:1834 show(i)` (active + BookTOC follow) |

**Честные лимиты:** все вердикты source-level (точечный текст SHA), без браузерного замера — визуальный эффект B (1× DPR) и runtime-поведение A/D остаются незамеренными; B зафиксирован как hypothesis, не defect.

## 3. Правила
- **Новых строк матрицы НЕ добавлено, арифметика НЕ тронута** (дедуп: это верификация существующих open items, не новые измеренные дефекты).
- Product READ-ONLY, CI не перезапускался, чужие файлы не редактировались.

## 4. Directions
1. Watch #2583 owner visual acceptance — единственная нитка закрытия `GBS-READER-OWNER-VISUAL-BATCH`.
2. Claim B → измерить при следующем браузерном проходе (если owner/MAX запросит); иначе остаётся hypothesis.
3. #2536 `65667499d14` — read-only мониторинг (4 failing checks у другой полосы).
