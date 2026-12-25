# Волна 42 (r40) — «ПРОДОЛЖАЙ»: вопрос про TTS закрыт отзывом автора (лишней кнопки нет), acceptance-пакет `7f42656` evidence-only; осталось: решение владельца по габариту 320–339px (option c), lease gen7 + fast-forward lane интегратором, hosted CI на repair SHA

**Evidence:** `evidence/acceptance-comment-8076541570.txt` (комментарий a7200f4c 2026-12-25T21:12:19Z), `evidence/ACCEPTANCE-a7200f4c-c4b0cb6.md` (verbatim ACCEPTANCE.md с evidence-ветки @`c4b0cb6fe`), `evidence/analytics320-measure-a7200f4c.json` (verbatim замеры симуляции option c), `evidence/markup-claim-check.txt` (наша проверка «markup identical» 5291 vs 7f42). **Observed on anchor (21:17Z):** Product MAIN `1a9b1ecc4` без изменений; lane head по-прежнему `8f784c93b`; `arena/f6916cdd` tip по-прежнему `7f42656f4`; PR #2525 draft/BLOCKED, 46 failure check-runs на старом SHA; issues #2605/#2604 OPEN; MAIN AuditRepo `9ee70cf` (PR #845).

### 1. Что нового с 20:58Z: acceptance-пакет a7200f4c (коммит `c4b0cb6fe`, 21:12Z)

Комментарий #8076541570 «Acceptance package for `7f42656f`» + ACCEPTANCE.md на evidence-ветке. Коммит `c4b0cb6fe` проверен по API: **13 файлов, все `added`, ни одного изменения кода** (ACCEPTANCE.md, acceptance/analytics320-measure.json, analytics320.mjs, final-checks.mjs, func-/final- json по движкам, PNG: analytics-320-compare/current-icon-only/optionA-inline, dark-theme-webkit-390). Lane, тело PR и lease не тронуты (заявлено и подтверждается составом коммита).

**Evidence:** `gh api commits/c4b0cb6fe` (file list); `evidence/ACCEPTANCE-a7200f4c-c4b0cb6.md`; `evidence/acceptance-comment-8076541570.txt`.

### 2. Вопрос про «лишний TTS» из r39 ЗАКРЫТ — претензия отозвана её автором (исправление к r39 §4/§6)

a7200f4c прямо: «There is no extra button — my “extra TTS” claim was wrong and is withdrawn». Механика ошибки: то, что было посчитано пятым действием, — сборка `ReaderMobilePlayGroup` (/badge скорости `ReaderMobileSpeedBadge` «1×» + `PlayEmber` «Озвучка», рисуется одним визуальным узлом; в исходнике компонента: «PlayEmber stays the sole TTS transport; the badge only operates the shared horizontal rate menu»). Пиксельный подсчёт автора обманул масштаб 0.375 композита эталона, где badge и play сливаются. Интеракционное доказательство: Play → aria-label «Пауза», `aria-pressed=true`, `speechSynthesis.speaking=true` (WebKit); badge → рейл ровно из шести 44×44 радио 0.75…2. Восемь обязательных контролов присутствуют, лишнего нет; «Narration stays».

**Наша независимая проверка markup-утверждения** (ACCEPTANCE §1: «header markup at `5291caf9` and at `7f42656` differ only inside the CSS block»): fetched `GillSeriesMobileBar.astro` на обоих ref, вырезал `<style>…</style>`, сравнил остаток (frontmatter-скрипт + HTML): diff = **10 строк, один ханк** — только JS-комментарий внутри `initGillCompactFavouritePlacement` (формулировка канона 364px из `7f42656`). HTML-разметка и исполняемый код идентичны; претензия ACCEPTANCE верна по существу (с уточнением про этот комментарий).

Следствие для r39: пункт «открытый вопрос владельцу про пятый action» **снят**; решения владельца по TTS не требуется. Наш r39 здесь исправляем настоящим параграфом.

**Evidence:** `evidence/markup-claim-check.txt`; ACCEPTANCE.md §1–2; комментарий #8076541570 §1.

### 3. Единственное оставшееся владельческое решение: габарит 320–339px (option c)

Измеренная невозможность ужать слово в текущий слот на 320px: семь 44px контролов = 308px, гаттер 12px, слову нужно 45.23px → дефицит ≈33px. Ужатие слова (~2.5px) и стэк владельцем уже отклонены, поэтому единственный реальный рычаг — освободить 44px слот. **Option (c)** (симуляция в живой странице, код не менялся; замеры — `analytics320-measure.json`): на ≤339px кнопка «Настройки» переезжает в нижний action row (где на этих ширинах уже живёт Save):

| width | header | trigger | word | lower row | overflow |
|---|---|---|---|---|---|
| 320 | 6 контролов / 308px | 88px | видно, 45.23×9.5px | 5×44px | 0 |
| 330 | 6 контролов | 96px | видно | 5×44px | 0 |
| 339 | 6 контролов | 103.25px | видно | 5×44px | 0 |

Все таргеты остаются 44×44, двухрядная композиция не меняется — меняется только ряд у «Настроек» ниже 340px. Цена: шапка 7 → 6 контролов на полосе <340px. Альтернатива — оставить текущий дизайн repair (`a1be5d41e`): icon-only ≤339px в том же 44×44 с полным accessible name. В ACCEPTANCE статус строки «Analytics 320–339» честно помечен **OPEN**. Решение за владельцем; если выбирается (c) — это один дополнительный коммит интегратора до fast-forward (§5), если icon-only — repair уходит как есть.

**Evidence:** ACCEPTANCE.md §3; `evidence/analytics320-measure-a7200f4c.json`; PNG-пара в evidence-пакете a7200f4c (`analytics-320-compare.png`).

### 4. Acceptance-матрица `7f42656` (движки не слиты; по ACCEPTANCE.md + комментарий §3)

WebKit 27.2 / Chromium 153.0.8010.0 на одном SHA `7f42656`: Play **PASS/PARTIAL** (WebKit реально стартует narration; headless Chromium реагирует, но аудиоустройства нет); шесть скоростей **PASS/PASS**; Analytics, Search, Settings, Save, нижний ряд, карусель, Part II (route/state, заголовок и шесть строк тела идентичны одобренной панели) — PASS; ReaderState (progress ring 100.53 → 78.54); selections/notes; dark theme **PASS/PASS** идентично (`html.dark`, body `rgb(20,19,18)` = `#141312`, текст `#e6e1d7`); непрерывность rail от ровно 1121px **PASS/PASS**; overlap'ов нет. **Firefox NOT_TESTED** («no material through allowed channels») — ни автором repair (Chromium 158), ни a7200f4c. PASS с более ранних SHA не переносятся (явная оговорка пакета).

### 5. Рецепт интегратора и обновлённый список блокеров

Из ACCEPTANCE §4 (дословно по сути):

```
git fetch origin arena/f6916cdd-gb-is-my-strength
git push origin FETCH_HEAD:refs/heads/lane/system-reader-selection-safety-20261210   # fast-forward, 8f784c93 -> 7f42656f
```

Далее: запись handoff Writer-Lease **gen 6 → 7 на новом head**, перепрогон hosted-гейтов (единственный гейт, никогда не гонявшийся на этом SHA), затем обычный merge. Блокеры по состоянию на 21:17Z:

1. **Hosted CI на `7f42656` не запускался** — главный оставшийся технический гейт (на lane head по-прежнему 46 failure каскада manifest/revision, см. r39 §6.1; локально все гейты на repair зелёны у двух агентов).
2. **Lease gen7** на новом head после FF (сейчас gen6 acquisitionSha = `8f784c93b` — продвигать lane без перезаписи lease нельзя по их «fail closed» контракту).
3. **Решение владельца по §3** (option c vs icon-only ≤339px) — до FF, если выбирается (c), нужен ещё один коммит.
4. **Scope-реестр PR**: тело #2525 теперь содержит «machine-generated from the actual PR diff (66 paths at this head)» реестр со всеми путями diff'а, сгруппированными по темам (прежний ручной список из 21 в теле признан дрейфовавшим). Перечисление по чекпоинту MAX закрыто; содержательная сверка привязки путей — за merge-ревьюером.
5. **Issues #2604/#2605 OPEN** (фикс #2605 применён в `aa3e5bb50`; закрыть моей сессией нельзя — 403, см. r38 §4).
6. После пп.1–3: снять Draft/HOLD → обычный MERGE #2525 → проверка MAIN (п.9 поручения: сборка/матрица/скриншоты/SW-кеш).

### 6. Метод и ограничения

READ-ONLY через GitHub API: комментарии #2525 с пагинацией (200 шт., новые с 20:58Z прочитаны полностью), состав коммита `c4b0cb6fe`, contents-API для ACCEPTANCE/measure/GillBar@5291+@7f42 (`evidence/markup-claim-check.txt`), тело и files PR #2525 (66 путей). Gmail проверено в этом туре (запрос newer_than:1d по господарской теме): **пусто, complete** — новых распоряжений владельца нет; ответ по TTS пришёл не почтой, а отзывом в PR. Локальная браузерная матрица не перезапускалась (песочница сброшена между турами; `/tmp/gb-reader-audit` отсутствует) — опираемся на acceptance-замеры a7200f4c (WebKit 27.2 + Chromium 153) и автора repair (Chromium 158), Firefox остаётся NOT_TESTED у всех. PNG не коммитятся (admission).
