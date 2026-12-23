# Prototype: Genealogy Anchored Expansion (L0→L1)

**Роль:** прототип главной интеракционной гипотези G09 — раскрытие семьи Иакова
«прямо в пространстве графа» (REF06-радиал) поверх L0-композиции REF04 с нулевым дрейфом
опорной персоны. **НЕ Product** — эксперимент Prototype Lab; принадлежит исследователю
`arena/8533aa13` (Arena), экспериментальное решение, не продуктовая архитектура.

**Статус:** ALTERNATIVE → кандидат на ADAPT после юзабилити-проверки. Замеры PASS
(см. `evidence/`), визуальная проверка кадров пройдена (W1).

**Связь с Product (read-only anchor `850a1ca48`):**
- issue #2520 (G09): acceptance «Семантический переход сохраняет позицию опорной персоны;
  reduced motion» — проверено измерением (`evidence/measurements-*.json`);
- `data/genealogy/v2/build/layout-l0.json` / `layout-l1-tribes-12.json` — геометрия взята
  как есть (провенанс в `data.js`); даты АМ — исправленные значения после #2515;
- evidence-статусы рёбер — из `publishable/relations.json` (1 reviewed / 11 pending).

## Запуск

```bash
# любой статический сервер или просто открыть index.html в браузере
python3 -m http.server 8000   # затем http://localhost:8000/index.html
```

Кнопка «Замеры → JSON» прогоняет самозамер и пишет результат в `window.__LAB_RESULTS__`.
Для headless-доказательств используется `tools/run-lab.cjs` (Playwright + Chromium):
рецепт браузерного стека — `projects/gb-is-my-strength/reverify/evidence/2026-10-01-fresh-browser-pass-at-anchor.txt`
(@sparticuz/chromium + playwright-core + nspr/nss из исходников; `LD_LIBRARY_PATH` на их lib).

## Что проверяется (подробно — `research/INTERACTION-CONTRACT.md`)

| Гипотеза | Критерий | Результат |
|---|---|---|
| H1 anchored expansion | anchor Δ ≤ 1px, world drift ≤ 1px, restore Δ ≤ 1px | **PASS ×3 контекста** (0px везде) |
| H2 staged animation | порядок deletion→movement→addition | реализовано; юзабилити-эффект HOLD |
| H3 evidence-слой | reviewed/pending разные стили; мать — текст, не ребро | реализовано |
| H4 дeклаттер подписей | overlaps = 0 при любом числе подписей | PASS (hidden ≤ 3 — штатный declutter) |
| H5 телескопические раны (L2 «Мессианская цепь Мф 1») | 39 персон → 7 run-глифов; раскрытие рана локально; Иуда закреплён | **PASS ×3 контекста** (0px везде) |
| H6 текстовые типы рана (Мф 1:17 declared 3×14; Лк 3 spine-anchors 76→9) | переключение столбцов и раскрытие рана не двигают якорь | **PASS ×3 контекста** (0px везде) |
| H7 полный граф (154→75 units, 5 ранов, MATCH с #736) | run-telescoping = pre-layout декомпозиция; раскрытие флагмана ×40 не двигает якорь | **PASS ×3 контекста** (0px везде) |
| H2 staged + прерывание mid-flight (волна 9) | ESC во время раскрытия → точный restore pre-expand; фазы deletion→movement→addition в логе | **PASS ×3 контекста** (restore 0px) |
| H8 pinch через реальный touch-пайплайн (волна 13) | CDP touch → pointer events → pinchStep: инвариант «мировая точка под серединой пальцев» | **PASS ×2 контекста** (drift 0px, k×1.8) |
| H9 кросс-модальный барьер (волна 16) | A/B/C: пань ВНУТРИ хореографии откладывается (0px mid-phase), применяется ровно один раз в settle; ESC mid-drag → deferred dropped + stale rejected + restore 0px | **PASS** (все метрики 0) |

Путь взаимодействия: L0 → «Раскрыть семью Иакова» (L1-радиал) → клик по Иуде →
«Мессианская цепь →» (L2) → переключатель столбцов: **Мф · цепь Иуды** (7 граф-ранов) /
**Мф 1:17 · 3×14** (3 declared-рана) / **Лк 3 · якоря** (9 anchor-ранов) /
**Граф 154 · 5 ранов** (весь publishable-граф, правило #736, 75 units) → клик по рану —
stacked list внутри глифа (Соломон → Иосиф ×27 несёт 25 царей; Маттафа → Мария ×40 — 38 имён)
→ Esc/«← к L1» — контекст сохраняется.

## ts/ — transferable interaction/state module (волна 8, по распоряжению MAX ATLAS)
TypeScript-модуль взаимодействия (не рендерер): anchored-камера (0px инвариант),
обратимая машина уровней, epoch-отмена/reentrancy, true reduced-motion, input-map
(тач/мышь/клавиатура + focus return). 25 тестов (`cd ts && npm install && npm test`).
Решение «View Transition vs явная интерполяция» — в `ts/README.md` (выбрана явная
интерполяция; VT — опциональный presentation-слой). Потребители: #742 (АСТРОЛЯБИЯ-SVG),
#2520 (TACTILE).

## Файлы

- `index.html` — самодостаточный прототип (zero deps): сцена, камера, раскрытие, LOD,
  GridIndex-подписи, самозамер.
- `data.js` — immutable-копия реальных данных Product (провенанс в шапке файла).
- `research/INTERACTION-CONTRACT.md` — гипотезы, критерии, негативные контроли, границы.
- `evidence/` — скриншоты кадров (L0 / L1 / L2 / mobile), замеры JSON (desktop,
  reduced-motion, mobile), лог ошибок раннера (пустой = 0 ошибок).
- `tools/run-lab.cjs` — воспроизводимый прогон доказательств (Playwright-раннер).

## Известные границы (не прячем)

- Кадры desktop и mobile сняты в двух разных проходах; мобильная L0-композиция —
  упрощённая (камера на хребте), полная мобильная геометрия L0 — задача G09-writer'а.
- Веера-россыпи на кластерных карточках — **орнамент композиции** (REF04), не affordance:
  они не кликабельны и не обещают раскрытие (критерий arena-084415e4: REJECT как
  affordance / REFERENCE как композиция). Кликабельно только раскрытие Иакова.
- Счётчики кластеров показывают оба числа: «сырой TIPNR · сертифицировано» —
  пересчитано независимо (members ∩ publishable = 355 membership; 4 кластера с 0).
