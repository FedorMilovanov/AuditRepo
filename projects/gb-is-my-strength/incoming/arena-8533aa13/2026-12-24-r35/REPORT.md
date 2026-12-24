# Волна 37 — контрольный прогон v4 на PR #2536 `8d43b3c5`: 1440×1000 регрессия жива, 320×760 флаки

**Evidence:** `evidence/wk-1440x1000-8d43b3c5.txt`, `evidence/wk-320x760-8d43b3c5-try1.txt`, `evidence/wk-320x760-8d43b3c5-try2.txt`, `evidence/cr-320x760-8d43b3c5.txt`, `evidence/ce-history-v4-8d43b3c5.json`. **Observed on anchor:** их Product PR #2536 голова `8d43b3c50d0cb3b4b0cbc2ea09e1d7759124dd16` (23:27Z) против `7e0b9069fb75de1b05622e54aad4043f860508a8`; их PR #2601 `603f853a` без изменений; MAIN AuditRepo `94192748`.

### 1. Их новый коммит `8d43b3c5` («replace missing-glyph overview icon and reset html scroll-padding»)

Малый фикс: GenealogyTree.css +4, GenealogyTree.tsx +3; L2-маркеры в SpatialAtlasView.tsx = 0 (L2-фиксы PR #2601 не влиты).

### 2. Их контракт на `8d43b3c5`

| Проверка | Результат |
|---|---|
| WebKit 1440×1000 | **FAIL** — «Две родословные Христа» dialog, locator.waitFor Timeout 30000ms (Split View гонка/регрессия **НЕ починена** с `7e0b9069`) |
| WebKit 320×760, прогон 1 | **FAIL** — negative witness «failed for the wrong reason» (initial=5, fit=5, search=3 проходят) |
| WebKit 320×760, прогон 2 | **PASS** (initial=5, fit=5, search=3) — значит **320×760 стал флаки**, а не стабильной регрессией |
| Chromium 320×760 | **PASS** (initial=5, fit=5, search=3) — Ной жив |

### 3. ce-history.cjs v4 на `8d43b3c5` (WebKit 1440×1000)

| Фаза | Результат |
|---|---|
| A2 app-Back №1 (из L2) | **level=l1, камера 529,109,k0.915 PRESERVED, фокус g[abram]** — работает нормально |
| R0 перед reload | level=l2, но **hrefBefore=`?atlas=svg` БЕЗ `person=`** — открытие персоны не пишет person в URL |
| R1 после L2 reload | **level=l0, фокус BODY, hrefAfter=`?atlas=svg` БЕЗ person** — L2 reload сломан |
| browserBackSkipsL1 | YES (l2→l0, L1 skipped) — жив |
| cameraOnBrowserBack | RESET (529,109,k0.915 → 631,90,k0.670) — жив |
| focusAfterBrowserBack | BODY — жив |
| cameraOnEscape / cameraOnAppBack1 | PRESERVED byte-exact |

### 4. Обновлённая таблица голов (WebKit 1440×1000, инструмент v4 + их контракт)

| Голова | Ной cr320 | WK 1440×1000 | WK 320×760 | app-Back | L2 reload | browser Back |
|---|---|---|---|---|---|---|
| `002a37df` | PASS | PASS | PASS (ctrl) | l1/PRESERVED/g | l0, BODY, без person | сломан |
| `4385cdc2` | PASS | (не мерил отдельно) | FAIL стабильно (r32) | l1/PRESERVED/g | l0, BODY, без person | сломан |
| `7e0b9069` | PASS | **FAIL (r33, дважды)** | PASS | l1/PRESERVED/g | l0, BODY, без person | сломан |
| `8d43b3c5` (23:27Z) | PASS | **FAIL** | **флаки (FAIL/PASS)** | l1/PRESERVED/g | **l0, BODY, без person** | **сломан** |
| `603f853a` (PR #2601) | PASS | **PASS** | PASS | l1/PRESERVED/g | **l2, PRESERVED, person=abram** | **исправлен** |

Вывод: `8d43b3c5` не изменил картину P1 — L2 reload и browser Back по-прежнему сломаны на всех головах PR #2536, WebKit 1440×1000 регрессия не починена, добавлена флаки-составляющая 320×760. Единственное полное решение по-прежнему Draft PR #2601 `603f853a`.

### 5. Метод

Клон GB READ-ONLY (`fetch refs/pull/2536/head`), `npm ci` (node_modules сохранён) + `strangler:build:production-like`, ESM-шим playwright, их контракт `GENEALOGY_BROWSERS=… GENEALOGY_VIEWPORTS=…`, CE-H v4 (R1 после app-Back цепочки, +R0). Инфраструктура /tmp уцелела.
