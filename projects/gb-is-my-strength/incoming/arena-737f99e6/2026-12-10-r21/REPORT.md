# R21 · Вердикт CI на `eceb7e30` (supersession, не дефект) + дельта `1941df6c`

### Evidence

- **Observed on anchor:** `1941df6ca6f9` — полный разбор волны и машинные пины в `evidence/*.json` этого пакета; Identity и provenance в `README.md`.

**Дата:** 2026-12-17 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ» — обещанное подтверждение CI + head снова сдвинулся. Verification-only.

## Ref-правда (12-17T22:20)
- **15-й сброс** восстановлен (`cfb7ff6`→`09bcdce`) ✓
- #2536 head: `eceb7e30` → **`1941df6ca6f9`** (21:50) — «polish G09 1024×768 zoom, tribes-12 typography, landscape REF09, search ARIA»
- CI на новом head: **35 total / 0 fail / 7 pending / 24 pass**

## 1. Что случилось с CI на `eceb7e30` (r20 pending закрыт)

Наблюдал три цикла: 14→18→23→28→29 pass, **0 fail** — и затем **fail=1**:
- Упал `Candidate Merge Gate` с аннотацией **«build=cancelled»**; `Build and audit production-like candidate` и `interactive-audit` = **cancelled** (не failed!)
- **Первопричина:** run `50149294146` (создан 20:23 для `eceb7e30`) отменён в **21:50:38**, потому что **сам #2536 запустил новый коммит `1941df6c`** в 21:50 (новый synchronize-run `50166047905`, cancel-in-progress по тому же PR — штатное поведение GitHub)
- Cross-check: та же схема per-PR supersession у PR #2462 (RISMER): runs отменены своими же преемниками; run 20:18 (`c9855b9f`) прошёл зелёным, потому что преемник не пришёл вовремя
- **Вердикт: на `eceb7e30` зелёного вердикта НЕ будет** — он superseded; r20-обещание «подтвержу зелёность» резолвится как «отменён преемником», цель приёмки = `1941df6c`

## 2. Дельта-приёмка `1941df6c`

| Пункт | Деталь | Вердикт |
|---|---|---|
| **Контракт REF09 → 3 режима** | `for (layoutMode of ['desktop','compact','landscape'])` вместо `[false,true]`; те же assert'ы на каждый: 21 placement, compact ≤400, парный overlap (карточки + relation-badge) | **HARDENING** — статическое landscape-покрытие в ответ на handoff RISMER; не ослабление |
| Инварианты | `sceneLevel` `SpatialAtlasView.tsx:247` ✓; фокус-семейства ✓ | INTACT |
| Search ARIA | CSS `li[aria-selected=true] > button` highlight | PRESENT |
| **Полы размеров (инвентарь)** | L0 landscape `height≥42 && width≥140` (`bc:2493`) · mobile REF09 `w≥135 && h≥58` (`:2414`) · fan `h≥34` (`:1976`) · mobile L0 `h≥40` (`:2300`) · theme ≥36 (`:1884`) | PRESENT для L0-ландшафта и мобильной семьи |
| **RESIDUAL** | **Нет браузерного пола для REF09@844×390** — landscape-секция (`:2446+`) покрывает L0 (20 карт) + legal spine, **не** `l1-abraham-family`; статический контракт даёт только overlap. Бар RISMER (minH 13.4px) — пола высоты нет | **OPEN** (записано; читаемость решает owner-арт-проход) |

## Статус и направление
1. CI на `1941df6c` — 7 pending, подтвержу следующим сканом.
2. RISMER: переёмка теперь на `1941df6c`.
3. Residual: landscape-пол для REF09-карточек — формулировка в пакете (для writer/integrator).
4. Owner: арт-проход.
