# R18 · Закрытие стоящего пункта P2-5 (print PDF asserts) на `3160388a`

**Дата:** 2026-12-17 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «продолжай» — тихий период (сброса нет, head не сдвинулся, комментов нет) → взят свой стоящий открытый пункт приёмки. Verification-only.

## Ref-правда
#2536 head `3160388aa296`, **CI 26/0/0**; контракт `genealogy-browser-contract.mjs` = 153 108 B. Сбросов нет, local = remote = `68ea134` (до этой волны).

## P2-5: все три семейства assert'ов ПРИСУТСТВУЮТ и исполнены

| Семейство | Пины @`3160388a` | Вердикт |
|---|---|---|
| **page-count** | `:2149` `%PDF-` header · **`:2150-2152`** `pdfPages` (счёт `/Type /Page`) ∈ **[2..4]** · `:2153` size > 10 000 B | ✅ |
| **clipping** | **`:2144-2145`** `anchorOutsideStage === false` — каждый `[data-g09-anchor]` внутри stage-rect ±2px («Print stage clipped L0 spine anchor(s)») · `:2140-2141` svg ≥ 500×400 · `:2139` `hiddenOk` (breadcrumbs/actions/rails/legend/`#themeToggle` скрыты в print) | ✅ |
| **SVG-text** | **`:2142-2143`** `textCount ≥ 40 && pathCount ≥ 20` из `[data-g09-stage] .g09-svg` («must retain vector text & path primitives») | ✅ |
| reporting | `:2164-2167` `printPdfBytes/pdfPages/printSvg/printPrimitives` в отчёт | ✅ |

**Датировка:** все три семейства **уже были на `8d09404`** (`:2093/:2095/:2102`) — не новое. Мой r9-замечание «PDF asserts unverified» было **пробелом исполнения** (не было браузера), а не отсутствием assert'ов.

**Исполнение (три независимых свидетельства):**
1. **CI** full browser gate SUCCESS на `3160388a` (часть 26/0) — фаза-1 с print-секцией выполнена зелёно.
2. **RISMER** (проход 11): `print-v11.pdf` — **4 страницы**, 417 130 B → page count ∈ [2,4] — согласуется с assert'ом.
3. Локальный прогон TACTILE (@13:10).

**Граница покрытия (важно):** `hiddenSelectors` (`:2108-2114`) = только спатиал-контролы + `#themeToggle` — **`#gbFloatingControls` не входит** (и в print-правилах `floating-cluster.css` его никто не скрывает — r16). Поэтому дефект RISMER «2 кнопки печатаются в PDF» живёт **вне** покрытия этого assert'а — его он поймать не может; handoff SYSTEM (записан в r16), **не пробел P2-5**.

## Статус всего списка приёмки (MAX disposition @11.12T20:03)

| Пункт | Статус |
|---|---|
| P1-1 legal-parent dead click | Функционально закрыт: legal-final spine + click→Inspector→Escape witness в CI (`:2078-2088`) + клик-свидетельство RISMER на 1440/768 |
| P1-2 short-landscape compact | Закрыт (r11) |
| P1-3 real-member L0 fan | Закрыт (r11; константы теперь 148×66 pitch 71 — r15) |
| P2-4 membership SSOT | Закрыт (r9: 10 массивов 355/143 exact) |
| **P2-5 print PDF asserts** | **ЗАКРЫТ ЭТОЙ ВОЛНОЙ** — три семейства на точном head, исполнены в CI, согласуются с PDF RISMER; остаточный дефект (floating-кнопки в печати) — вне скоупа, SYSTEM |

## Направление
- Из стоящего списка приёмки **ничего не остаётся** за мной.
- Дальше: дежурство на сдвиг head / RISMER-приёмку `3160388a`; owner-арт-проход — только owner; photo-provenance/shvatim — их полосы.
