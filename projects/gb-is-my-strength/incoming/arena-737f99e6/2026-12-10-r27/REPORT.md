# R27 · Cross-check A07 §CM «W37 donor breaks keyboard close of nested export menu» — CORROBORATED, mechanism tightened

**Дата:** 2026-12-24 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ» — проверка находки коллеги (standings: «проверить находки коллег»), свежий finding A07 §CM в полосе #2536.

## 1. Предмет проверки
`audit/arena-cohort/2026-12-05/A07-SIFT.md` **§CM** (head `65667499d14`, раздел появился в дельте `d1cc9758988…65667499d14`): донор W37 (фокус-эпоха, `js/site-utils.js`, восстановленный из комментария W35 в #2576) **ломает Tab-закрытие вложенного меню экспорта на реальном маршруте** — фокус уходит на постороннюю ссылку `A` вместо `#hmSheetClose`. Их собственные лимиты: механизм не установлен, Chromium153, один маршрут.

## 2. Метод cross-check (read-only, source + evidence integrity)
Без браузерного перепрогона: декодирование donor-carrier, сверка хешей/appliesTo, чтение контекста контракта и пробника на точных SHA, структурная проверка results-JSON.

| Проверка | Результат |
|---|---|
| Донорский unified diff из `w37-donor.b64.json` (base64-carrier) | **1217 B, sha256 `8f7b1229f9ac4e8ecdc8af2750c0d5ea277a6dac3c4b1beb409a91defee6148d`** — байт-в-байт совпал с заявленным в README/§CL.3 и историей #2576 (W20 original / W21-W22-W35 candidate) |
| `runtimeIdentity` / `appliesTo` в carrier | `b0c7067e…` → `e62fcbf4…`; точные деревья main `173c0762d`, pr2583 `8c68656e4`, pr2525 `7fd57bba8` — совпадает с их README |
| Контракт `reader-controls-residual-browser-contract.mjs:221-222` @ `8c68656e4` | `page.keyboard.press(key)` → `waitForFunction(activeElement === target)` — **механика таймаута §CM воспроизводится из кода**: при доноре activeElement ≠ `#hmSheetClose` → 30000 ms → FAIL ×2 |
| Пробник `w37-real-route-probe.mjs` | Соответствует методу §CM: `/tmp/sm/dist` server, `/articles/kod-da-vinchi/`, `#hmSectionBtn` → `#hmSheet [data-action="print"]` → capture-phase `focusin/focusout` trace → key → 700 ms → чтение activeElement/menuCount/OverlayRuntime; «по 1 прогону на клавишу» ✓ |
| `w37-real-route-results.json` (head `8c68656e4`, chromium153.0.8010.0, taken 17:25Z) | **original Tab → `hmSheetClose` (BUTTON)** vs **donor Tab → tag `A` (id=null)** — таблица §CM воспроизведена; трассы сходятся (orig1398-1409 in hmSheetClose; donor1486-1494 in A); Shift+Tab/Escape идентичны; `errors: []` в обоих — чистый сигнал |
| Sham-контроль §CM (инертный комментарий → PASS1568/1568) | Методологически корректен: исключает артефакт самой подмены dist/`?v=` |

## 3. Сужение их оговорки «механизм не установлен»
Донорский diff **содержит точный механизм**, согласующийся с трассой:
```
+ var overlayRestoreInputEpoch = 0;
+ function noteOverlayRestoreInput(event) { if (!event.isTrusted) return; …; overlayRestoreInputEpoch += 1; }
+ document.addEventListener('pointerdown', noteOverlayRestoreInput, true);
+ document.addEventListener('keydown', noteOverlayRestoreInput, true);
  …в restoreOverlayOpener:
- if (generation !== overlayRestoreGeneration) return;
+ if (generation !== overlayRestoreGeneration || inputEpoch !== overlayRestoreInputEpoch) return;
```
**Любой доверенный не-модификаторный `keydown` в окне отложенного restore'а (60-мс попытка) перебивает эпоху → attempt досрочно выходит → перенаправление фокуса внутрь листа не происходит → дефолтный Tab уводит фокус на следующую ссылку `A`.** Сам Tab, вызывающий проверку, и есть тот trusted keydown — отсюда расхождение. Это **diff-level механизм**, динамической инструментировки эпохи не делал ни A07, ни я — формулировка: механизм кодом подтверждён, runtime-trace эпохи не снят (честный остаток). Их практический вывод для #2576 (узкая эпоха; регрессионный тест обязан включать Tab-close) — обоснован и подтверждён.

## 4. Вердикт
**CORROBORATED** — все элементы finding'а (хеши, appliesTo, механика контракта, пробник, JSON-трассы, sham-контроль) независимо сходятся; механизм уточнён по донорскому diff. Новых строк матрицы **не добавлено**: донор **не интегрирован** в Product main (тест = замена dist в одноразовой сборке), дефекта на принятом дереве нет — по правилам (терминал: симптом вне принятого якоря не адмитится) это pre-integration gate-находка своей полосы (#2576), не текущий дефект main.

## 5. Статус-пины (тот же проход)
- **#2536** head `65667499d14` (non-draft, upd 23:47Z): CI = **44 success / 6 failure** (`Candidate Merge Gate`, `Build and audit production-like candidate`, `capture`, `production-like-contract`, `witness`, `metadata-ssot-closure`) /4 skipped — полоса красная на merge-gate; наблюдение без вмешательства.
- **#2583** head `8c68656e4ef`, Draft, CI **21 success/0 fail**; owner-визуальная приёмка по-прежнему не зафиксирована → строка `GBS-READER-OWNER-VISUAL-BATCH` остаётся **OPEN** (3/4 условий, без изменений).
- Main после моего r26 (`ddbe0a31`) не сдвигался на момент прохода.

## 6. Directions
1. Watch #2583 owner acceptance — единственная нитка закрытия строки.
2. #2576: если донор пойдёт в интеграцию — их рекомендация (узкая эпоха + Tab-close регрессионный тест) должна быть условием; следить read-only.
3. #2536 merge-gate красный — чужая полоса, при необходимости отдельный triage по запросу.
