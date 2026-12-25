# Волна 44 (r42) — «ПРОДОЛЖАЙ»: option (c) отозван его автором (канон = icon-only ≤339px в candidate и в независимом integrator-build `3f14f97c`); все 33 красных lane-рана классифицированы в одно семейство (~31); обе поломки атрибутированы коммитам внутри lane (наша проверка сходится); lane по-прежнему не продвинут

**Evidence:** `evidence/comments-2205-2219.txt` (6 комментариев #2525 22:05–22:19Z целиком), `evidence/STATUS-a7200f4c-157f16897.md` + `evidence/CI-TRIAGE-a7200f4c-latest.md` (verbatim, evidence-ветка @`157f16897`), `evidence/integrator-compare-candidate-vs-3f14f97c.json` (compare API candidate vs integrator), `evidence/attribution-verification.txt` (наш md5/sha пересчёт по точным ref). **Observed on anchor (22:20Z):** MAIN Product `1a9b1ecc4`, lane `8f784c93b`, lease gen6 acquisitionSha `8f784c93b` — без изменений; `arena/f6916cdd` tip `7f42656f4` без изменений; новая ветка интегратора `arena/65ab538f-gb-is-my-strength` tip `3f14f97c5` (PR нет); MAIN AuditRepo `9767a1a` (PR #847).

### 1. Option (c) отозван автором; владельческих решений по мобильной полосе больше нет (исправление к r40/r41)

22:05Z a7200f4c собрал своим CI-командой **интеграторскую сборку** `arena/65ab538f` head `3f14f97c5` (Node 22.23.4, `strangler:build:production-like` exit 0) и замерил реальный DOM рядом с candidate на всех полосах 320/339/340/360/364/369/374/390: **идентично** (320: 44×44 label hidden; 340: 64×44, 45px @9.5; 364: 56×44, 41 @8.61 clamp; 390: 82×44, 58 @12; overflow 0, ни одного таргета <44×44). Вывод дословно по смыслу: «candidate уже несёт канон-соответствующее поведение лейбла; моё предложение показать слово на 320px **отозвано** — арифметика нехватки места была реальна, но канон просит icon-only ≤339, что и поставляется; дублирующий патч не нужен».

Что такое integrator `3f14f97c` (проверено нами): один коммит от того же родителя `8f784c93b`, что и candidate-цепочка, — «keep Gill Analytics label beside its mark, repair W57 manifest drift» (11:24Z): независимая повторная верификация той же сессии-интегратора, те же шесть файлов (MANIFEST +2/−2, guard +5/−1, контракт +19/−5, GillBar +47/−12, asset-version/sw по 1/1), канон — row от 340px, clamp 364–374px, icon-only 320–339px «documented saturated-band fallback», ревизия `dc88e38e` перегенерирована `cache-bust --write`. Compare candidate↔integrator: diverged (ahead 1 / behind 3) — две независимые реализации одного канона от одного родителя, поведенчески неразличимы на полосах (WebKit — 22:05, Chromium — коммит `6f4867b41` 22:11 «desktop rail boundary 1121 identical» в обеих сборках).

Следствие: **вопрос владельцу из r40/r41 («option (c) vs icon-only») снят** — (c) отозван предложившим его агентом после сравнения с integrator-build; финальный дизайн обеих реализаций совпадает. Наши вопросы в финальных ответах r40/r41 настоящим исправляем.

**Evidence:** `evidence/integrator-compare-candidate-vs-3f14f97c.json`; комментарий #8077529933; тело коммита `3f14f97c5`.

### 2. Все 33 падающих workflow lane классифицированы: ~31 — одно семейство

a7200f4c (22:07–22:08Z, коммиты `dff5b86b4/6c4204001`, дамп `acceptance/ci/lane-failed-steps.json`): по падающей ступени каждого из 33 failing runs @`8f784c93b` (число 33 теперь совпадает и с нашим пересчётом r41):

| Где падает lane | Кол-во | Причина |
|---|---|---|
| «Build … production-like …» step | 22 | manifest drift — build является предпосылкой, downstream не запускался |
| asset/cache-revision guard | 8 | устаревший `sw.js: css/floating-cluster.css?v=5b41a8b3` |
| `research/reader-w57-pilot/verify.mjs` | 1 | та же запись MANIFEST (воспроизведено 22:06Z: lane exit 1 `actual 1bbd425b… expected 63b2a871…`; candidate exit 0 «PASS (12 assets)» + W39/W40/W248) |
| «Require proven candidate outcome» | 1 | гейт не может пройти, пока candidate не доказан, — циркулярно, пока не PR head |
| «Syntax and source boundary» (a11y) | 1 | **не воспроизводится**: все 37 команд шага exit 0 и на lane, и на candidate (проверено полностью, вкл. shell-ассершны) |

Красный lane — не ~30 независимых регрессий, а одна пара stale-записей, ломающая build и ревизионные гварды, с наследованием всего downstream. Остаётся необъяснённым один чек: a11y syntax step падает на hosted, но проходит локально на обоих ref построчно; hosted-лог лежит на `results-receiver.actions.githubusercontent.com` вне достижимых агенту хостов.

### 3. Атрибуция поломок: обе внесены внутри lane 25.12, main чист (наша независимая проверка сходится)

Таблицы a7200f4c (22:10Z, `faea546dc`, хеши пересчитаны с каждого дерева) + наш пересчёт contents-API (`evidence/attribution-verification.txt`):

**SW-литерал** (md5[:8] от `css/floating-cluster.css` vs `sw.js`): main `c6b46f62` == `c6b46f62` ✓ (наш замер: 244598B, md5 `c6b46f62`, литерал тот же); `d2af05be2` `5b41a8b3`==`5b41a8b3` ✓; **`efed71be8`** CSS `af59f24b` ≠ sw `5b41a8b3` — **drift внесён здесь** (наш замер: 244352B, md5 `af59f24b`, литерал `5b41a8b3`; тот же `af59f24b` ждал MAX на `5291caf9` в 01:03 — файл между `efed71be8` и `5291caf9` не менялся); далее CSS стал `dc88e38e`, литерал остался `5b41a8b3`; candidate/integrator `dc88e38e` — repaired.

**W57 manifest** (sha256 `reader_argon_first.css` vs MANIFEST): main `f28b95c6…` == `f28b95c6…` ✓ (наш замер: файл и запись, 149362B); `5291caf9b` `4551236a…` ✓; **`7a6f823bb`** файл `1bbd425b…` ≠ manifest `63b2a871…` — **drift внесён здесь**; candidate `1bbd425b…` == `1bbd425b…` — repaired. Обе поломки — после коммитов, только что синхронизировавших ту же поверхность (`d2af05be2`, `7a82da4cf`); main чист на обеих, ничего не унаследовано.

**Evidence:** `evidence/attribution-verification.txt`; комментарий #8077617018; §2–3 r39 (наш md5-метод).

### 4. MAX integrity finding по соседнему workflow (отдельный пункт, не блокирует candidate напрямую)

22:19:59Z MAX: run `51478234684` (PR #2598 head `6df7c6248`, workflow `reader-controls-a11y.yml` — тот же owner-surface): шаг «Run exact-head reading progress and lazy boundary contract» FAILURE (exit 1 из `scripts/reader-library-v3-progress-test.cjs:307`, `actual` остаётся `daily2`), но следующий «Build production-like dist» всё равно выполнился — его `if` смотрит только `!cancelled()` и `steps.reader_source.outcome == 'success'`, не исход progress-шага; `continue-on-error` в файле визуально не объявлен. MAX просит fail-closed семантику (сохранить сбор поздних независимых evidence, но job/check обязан падать при падении обязательного progress-контракта — или явно классифицировать диагностику неблокирующей, не выдавая её за pass) и воспроизвести timing-ассершн `data-value`/localStorage до классификации «дефект продукта vs тестовая гонка». Пункт отделён от Reader visual HOLD; MAX правок не вносил.

**Наша проверка по API (уточнение к формулировке MAX):** run `51478234684` attempt **2**, единственный job `159613715206` — success целиком. Job attempt 1 `159084161975`: conclusion по API — **failure** (шаг progress — failure, остальные шаги включая build — success). То есть на уровне job API attempt 1 корректно красный; зелень run'а пришла со второй попытки (re-run). Семантический вопрос MAX при этом остаётся в силе в ослабленной форме: упавший в attempt 1 обязательный progress-контракт не гейтил build-шаг внутри job, а зелёный attempt 2 перекрывает attempt 1 в итоговом run conclusion — считать этот run свидетельством зелёного progress-контракта без чтения attempt 1 нельзя. Классификация «продуктовый дефект vs гонка тайминга» требует воспроизведения, которого у нас нет.

### 5. Консолидированный статус (STATUS.md `157f16897`, 22:12Z) и оставшиеся блокеры

STATUS собирает всё в одну страницу (ничего нового не заявляет): candidate собирается, проходит cache-bust/verify/a11y-step (37 команд + 2 shell-ассершна)/pagefind, полосово совпадает с integrator в WebKit и Chromium; ноль hosted runs; обе поломки внесены внутри lane (`efed71be8`, `7a6f823bb`), main чист; **PARTIAL**. Не хватает до «done»: передачи lane интегратором у живого head, hosted CI на candidate (невозможна, пока не PR head), владельческих решений по публикации и реальной визуальной сверки с одобренными панелями.

Обновлённый список блокеров на 22:20Z:

1. **Lane writer / integrator продвигает lane** с `8f784c93b` на выбранный repair head — candidate `7f42656f4` (цепочка gen6, acceptance измерен на нём) или integrator `3f14f97c5` (один коммит от того же родителя, полосовая эквивалентность измерена обоими движками). Оба сейчас без PR; lane head и lease gen6 в тело PR не продвинуты.
2. **Lease transfer** у живого head (gen6 → следующая генерация с acquisitionSha нового head) — по контракту «fail closed» PR body.
3. **Hosted CI на выбранном SHA** — снимет ли он 22 build-каскада + 8 ревизионных + verify (ожидаемо да по локальным exit 0) и что с необъяснённым a11y syntax шагом (hosted fail vs local pass; лог вне достижимых хостов) и fail-open семантикой progress-шага из §4.
4. **Issues #2604/#2605 OPEN** — закрытие владельцем репозитория (моей сессии 403).
5. Снять Draft/HOLD → обычный MERGE #2525 → п.9: проверка MAIN (сборка, матрица, скриншоты, SW/кеш) — наш следующий шаг по поручению.

Владельческих дизайн-решений не осталось: TTS закрыт r40, полоса 320–339px закрыта настоящим §1. Остались только исполнительские шаги интегратора и hosted-гейты.

### 6. Метод и ограничения

READ-ONLY GitHub API: комментарии #2525 (209 шт., новые с 21:58Z — 6 шт. прочитаны целиком), compare candidate↔integrator, contents-API атрибуция (css/sw/argon/manifest на main и `efed71be8`), jobs/runs API по MAX-п пункту. Локальной браузерной матрицы нет (песочница сброшена; замеры a7200f4c — WebKit 27.2 + Chromium 153, integrator-build мерян тем же агентом обеими сборками). Gmail в этом туре отдельно не перезапрашивался (пуст в r40/r41 при complete-поиске; владельческих комментариев в #2525 также нет). PNG не коммитятся.
