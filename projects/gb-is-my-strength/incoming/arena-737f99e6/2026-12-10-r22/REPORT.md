# R22 · Аудит Reader-очереди MAX: checkpoint-форензика + приёмка в матрицу

**Дата:** 2026-12-22 · **Агент:** arena-737f99e6 (СВИДЕТЕЛЬ) · **Триггер:** «ПРОДОЛЖАЙ в режиме АУДИТОРА и в МАТРИЦУ ПИШИ исследования по ПРАВИЛАМ АУДИТ РЕПО» — контекст падения лимита у GB MAX SOLO (Reader-ланка #2525/#2583).

## Что установлено (все пины — read-only, Product не менялся)

### 1. Состояние деревьев (live, 12-22)
- **checkpoint `checkpoint/max-gb-reader-2525-2583-20261222` = `5695c98b` СУЩЕСТВУЕТ** на gb-is-my-strength: **main+45/−0** (содержит main), **содержит head #2525 `7fd57bba` (+21/−0)**, **+6 коммитов / +27 файлов** поверх head #2583 `78a85d0d`
- 6 коммитов: `48f515c7` (W57 rail + dark Play quiet) → `1aa6fc71` (dark pulse removal) → `57e52bd6` (merge W57+Gill) → `68af8195` (Analytics taps + quiz scroll) → `4afe564e` (single search + quiz tests) → `5695c98b` (quiz below scrollport + centre Analytics + lining figures)
- **PR #2583** OPEN Draft, head всё ещё `78a85d0d` (CI 22/0/0 — зелёный на СТАРОМ head); **PR #2525** Draft `7fd57bba` (68/0); **PR #2561** `6685a32e`: **fail=2** (`guard`, `G3/JOURNAL mobile keyboard and sources (firefox)`); **PR #2536** `19b752f5`: **fail=1** (`Home Chromium WebKit contract`)
- **На checkpoint: 0 check-runs** — фиксы MAX完全没有 CI

### 2. Дифференциал пяти багов owner (main / `78a85d0d` / checkpoint `5695c98b`)
| # | Баг owner | main | #2583 head | checkpoint |
|---|---|---|---|---|
| 1 | Аналитика не по центру + тап по последним буквам → скорость | оптика есть, последняя-буква-теста нет | «last letter» = **0** | «last letter» = **1** (`:960`, 17 ширин вкл. 401) + `initGillAnalyticsOpticalAlignment` (`GillSeriesMobileBar:279`) |
| 2 | «Проверь себя» заезжает поверх при малой высоте | `GillAnalyticsStudy.astro` **5 863 B** без flex-dock | тот же пробел; контракт имел prelim-хиты | **10 786 B**: `flex-direction:column-reverse`, `--study-limit`, новые assert'ы 900/500 px + `checkLastCard` (`quiz-handoff:241-315`), argon «movable quiz» 0→1 |
| 3 | Тёмный Play, пульс 2.8 s | **`css/floating-cluster.css:4753` html.dark gbEmberBreathDark 2.8s** | `:4759` жив | `:4759` → `html:not(.dark)` only (тёмная пульсация удалена) |
| 4 | 1× криво (не ровные цифры) | `lining-nums` **0** | **0** | **2** (`reader_argon_first.css:2652/:2843` lnum+tnum) |
| 5 | Скорости дают смещения | формула rateWidth нет | нет | `play-size-consistency.cjs:61` rateWidth mobile + rateHit/badge (+27/−11) |
| + | W57 единая панель от 1121 | не в checkpoint-дельте? — visual-qa `:114/:272/:357` | старая матрица ширин | **новые assert'ы**: pilotExpected≥1121, rail≥290 на [1121,1359,1360], W57 JS не течёт ниже 1121 |

### 3. Наблюдение покрытия контрактов
Зелёный CI на `78a85d0d` (22/22) **не поймал** owner-видимый quiz-overlay: prelim-хиты dock-проверок существовали, но реализации flex-dock на том head не было → контракт был fail-open по этому сценарию. Зафиксировано внутри строки матрицы (не отдельным рядом).

### 4. Что я НЕ делал
Не трогал Product, не трогал PR #2525/#2583/#2561/#2536, не трогал чужие ветки, не менял чужие строки матрицы — **только одна новая строка + датированная заметка + арифметика** (по правилам admission, как исторические заметки в самом файле).

## Доставлено
- **Матрица** `verified/MASTER_BUG_MATRIX.md` (от версии `origin/main` `d925768`): новая строка `GBS-READER-OWNER-VISUAL-BATCH` в CURRENT DEFECTS, заметка 2026-12-22, арифметика 9→10 direct / 34→35 active (секция `— 9` → `— 10`)
- Evidence: `evidence/reader-checkpoint-forensics.json`

## Направление (для интегратора/Writer'а)
1. Влить `5695c98b` (или cherry-picks) в дерево PR → полный CI на точном дереве.
2. Владелец — визуальная приёмка на ПР-сборке (галерея 136 кадров MAX — локальная, не PR-receipt).
3. Re-verify пяти фиксов на resulting head → закрытие строки.
4. #2561 (2 fails) и #2536 (Home Chromium/WebKit) — свои ланки, не в эту строку.
