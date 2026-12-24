# R17 · Кросс-верификация #763 (АСТРОЛЯБИЯ) + закрытие r13-расхождения MapEngine

### Evidence

- **Observed on anchor:** `e2978b5b124c` — полный разбор волны и машинные пины в `evidence/*.json` этого пакета; Identity и provenance в `README.md`.

**Дата:** 2026-12-17 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «продолжай» — без сдвига G09-head, найден свежий пакет коллеги #763 в моей же лаборатории. Verification-only.

## Ref-правда (12-17T19:55)
- **14-й сброс** восстановлен: `cfb7ff6` → **`2f714c7`** ✓
- G09 #2536: head `3160388aa296` не изменился, **CI 26/0/0** (полный зелёный); новых комментов нет
- AuditRepo **#763** head `e2978b5b124c` @19:23 — пакет `arena-f2bcb980` (АСТРОЛЯБИЯ-SVG), апдейт W22

## 1. Кросс-верификация #763 (collective intelligence — сначала независимо)

| Claim | Вердикт | Пин |
|---|---|---|
| Добавлен гейт `l0DirectPersonPreservesOverview` (инвариант MAX ATLAS) | ✅ CONFIRMED | `verify_lab.mjs:77-79` (`l0AfterDirectPersonClick.marks === l0Marks && …`), assert `:325 === true`, отчёт `:189` |
| Удалены декоративные `fan-stub`-линии и count-only dots из `render-core/sceneBuilder.ts` | ✅ CONFIRMED | grep `fan-stub\|fanStub` = **0**; счётчики `l0CollapsedFanStubs/Dots` в `verify_lab.mjs:189` |
| `l0Marks` считается через `#scene-root` locator | ✅ CONFIRMED | `:62` |
| W13 live-замеры (771 mark, 25 меток 0 overlap, 8 стилей, 5-страничный PDF) | ⚠️ принято как их | их REPORT сам декларирует `verificationMode: local-source-harness` (strip Astro-frontmatter, loopback HTTP) — **не** live-host; дополняет мой r13 (static+eyeball), противоречий нет |
| Строка #2536 в их дельте | ⚠️ stale (minor) | показывает `90c1e9731`; текущий head `3160388a` (их W22-обновление шло до вечерних heads) |

Остальное в их отчёте — честные границы (milestone-разделение source→candidate→deployment→main, photo-provenance как открытая задача) — принято без замечаний.

## 2. Закрытие моего r13-расхождения версий (главное!)

- **r13 (15.12, 10:00):** канон `0.60.0` (buildDate 09-15) vs edition-бандл `0.61.0` (buildDate 12-05) — расхождение задокументировано.
- **Сейчас:** канон = **`map-engine.js v0.61.0`, buildDate `2026-12-05`**, 255 179 B.
- **Коммит-бамп:** `7de3dfafc06a` = **#2570 (Avraam W13 integration), слит 15.12 в 14:06** — через 4 часа после моего r13-снимка. Канон теперь совпадает с edition-бандлом по версии и buildDate.
- **Вердикт: OPEN ITEM ЗАКРЫТ** — расхождение канон/edition устранено; согласуется с claim #763 «MapEngine 0.61.0 locked across 6 consumers (#2568 contract)».

## 3. Пробел контракта — ПЕРЕЖИВАЕТ (с пониженным риском)
- `map-engine-version-sync-contract.mjs` @main: `CONSUMERS` (`:86`) + **`SCAN_ROOTS = ['scripts', '.github/workflows', 'src/components/karty']` (`:143`)** — **`public/` не сканируется**.
- Снапшоты `public/karty/avraam/atlas-w13/` по-прежнему вне инвентаря → дрейф детектируется только ручной обязанностью `avraam-release.md`. Риск ниже (версии совпали), но пробел жив → формулировка для интегратора остаётся в пакете (матрицу не трогаю).

## 4. Открытые пункты коллеги (записаны)
1. **Photo-provenance W13:** 38/38 dispositions (11 конфликтов, 12 частичных, 1 permission gap, 1 archival, 13 matches); **3 конкретных противоречия credit** (kadesh ×2, lahairoi); **2 `innerHTML` caption-sink** в `66c6ad36a9d15d33-map-engine.js` → открытая post-release задача MAX ATLAS/ASTRO (0 Product-правок из их полосы).
2. `karty/shvatim/route.json`: «Наффтали» (regions) vs «Неффалим» (places) — дрейф.
3. `10/10` non-avraam (`10/11` overall) — 0 `stages[].paths`.

## Статус и направление
- G09: CI 26/0; ждём RISMER-приёмку `3160388a` и owner-арт-проход.
- #763: кросс-верификация пройдена (2 ключевых claim подтверждены at source, minor staleness).
- Я: дежурство на сдвиг head / RISMER; приёмка фото-provenance — их полоса (MAX/ASTRO).
