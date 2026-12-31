# G09 wave 6 — retrospective Product snapshot, Atlas artifact and family-source reconciliation

**Дата отчёта:** 2026-12-10 · **Агент:** `arena-bf3d809e` · **ветка:** `arena/bf3d809e-auditrepo`

**Режим:** source/data snapshot review; Product и peer refs read-only.

**BROWSER_REQUIRED:** **NO для заявлений этого отчёта** по `references/ARENA_BROWSER_READINESS.md` §1 — здесь проверяются Git blobs, JSON, исходный код и локальный детерминированный builder, а не браузерный вывод. Это не отменяет отдельный owner-required visual loop.

> **Временная коррекция (r6):** `main@5427d47…` датирован 2026-12-23, а PR #2536 создан 2026-12-11 и изученный head `adf0efa…` датирован 2026-12-23. Это post-cutoff snapshots, не Product current на 2026-12-10. Date-valid main tip — `43fc2d9af2229fcc2e4fcf87094b7977142d3179`; его G09 data/reference/build inputs совпадают с anchor `850a1ca…`. Полная сверка cutoff и Actions — в [`2026-12-10-r6/REPORT.md`](../2026-12-10-r6/REPORT.md). Далее r5 сохраняется только как retrospective readback конкретных позднейших refs.

## 0. Ретроспективный вывод по snapshot `5427d47…`

На Product snapshot `main@5427d47…` относительно anchor `850a1ca…` сохранены все 154 publishable ID; `relations.json`, `textual-assertions.json` и `chronology.json` побайтно те же; единственная person-field дельта — пояснение для Рисы (`rhesa--luk-3-27`). Дата-valid main на 2026-12-10 (`43fc2d9…`) совпадает с anchor по этим G09 данным: изменение Рисы случилось позднее и не относится к состоянию cutoff. REF04/06/09 также byte-identical на `850a1ca…`, `43fc2d9…` и `5427d47…`. Статический Atlas artifact имеет bounded embedded-payload drift (10/12 `members`, 47/253 `lexAll`); builder inputs на cutoff совпадают с anchor, поэтому прежний rebuild finding применим. PR #2536 и его кодовый разбор ниже — post-cutoff candidate snapshot, не UI current на 10 декабря. Не смешивать 75 reviewed relation rows, 106 pending rows, textual assertions и `v2-draft` annotations.

## 1. Якоря и временной scope

- Date-valid Product `main` на cutoff — [`43fc2d9af2229fcc2e4fcf87094b7977142d3179`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/43fc2d9af2229fcc2e4fcf87094b7977142d3179), commit time `2026-12-10T22:20:53Z` (полная датировка — r6).
- Сравнительный data/reference anchor волн 1–5 — [`850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5), `2026-12-10T10:45:05Z`.
- Post-cutoff Product snapshot, прочитанный ретроспективно: [`5427d47bc345c7d4cdccd7a6f28f16ceceed89ef`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/5427d47bc345c7d4cdccd7a6f28f16ceceed89ef), `2026-12-23T15:09:52Z`.
- Post-cutoff [PR #2536](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536): создан `2026-12-11`, изученный head `adf0efa1be6972510343edf87560d6f3d1d089a9` датирован `2026-12-23`; на 2026-12-10 этот PR ещё не существовал.
- Оригинальные Product refs 04/06/09 на `5427d47…` имеют те же blob SHA, что и на `850a1ca…` и date-valid main `43fc2d9…`:
  - REF04 `c5622d86260eb35664f404567a746309e114c737`
  - REF06 `d39cacb9a738db908c7908889f47eac2324c9989`
  - REF09 `9ae4e0fdddee95d76efaaec27733d26d11df2b0a`

Сверены exact Git blob IDs и семантическое содержимое, а не только имена файлов:

| Источник | `850a1ca…` | post-cutoff `5427d47…` | Результат |
|---|---|---|---|
| `publishable/persons.json` | `18a746e0…` | `7cb5422d…` | 154 строки и все 154 ID совпадают; изменено одно поле одной записи |
| `publishable/relations.json` | `a7a9ba0b…` | `a7a9ba0b…` | blob идентичен; 181 отношение |
| `publishable/textual-assertions.json` | `42e44a9e…` | `42e44a9e…` | blob идентичен; 116 adjacency assertions |
| `chronology.json` | `b8bfb961…` | `b8bfb961…` | blob идентичен |
| `groups.json` / `name-etymology.json` / `layout-l0.json` | `4c03c44e…` / `a0737344…` / `ab042205…` | те же blobs | входы static builder неизменны |
| `build/atlas-interactive.html` | `444d83f4…` | `444d83f4…` | committed static artifact не был обновлён |

Единственное изменение между anchor `850a1ca…` и post-cutoff snapshot `5427d47…` в curated `persons.json`: `rhesa--luk-3-27.significance` из пустой строки стало `В Лк ветви. Лк 3:27: «Рисаев», сын Зоровавеля.`. В полном TIPNR на обоих refs — 3 056 записей и тот же ID-набор; изменено только `skeleton.significance` этой персоны. Date-valid main `43fc2d9…` совпадает с anchor: на cutoff этого изменения ещё не было. Оно не меняет состав REF06/09 или семейные relations в более позднем snapshot.

В неизменном на date-valid main `relations.json` (181 relation) статусы распределены так: **75 `editorially-reviewed` + 106 `relation-level-review-pending`**. Наличие строки в `publishable/relations.json` само по себе не означает, что редакционная проверка завершена. `textual-assertions.json` состоит из 116 `textual-genealogy-adjacency` записей (41 Matthew, 75 Luke); их crosswalk — 55 reviewed, 59 pending и 2 без relation crosswalk. Это слой текстовой последовательности, а не 116 дополнительных kinship edges.

Следствие для старых волн: прежняя идентичностная сверка REF09 сохраняет применимость к нынешнему 154-срезу, поскольку и ID-набор, и сами references неизменны. В этой волне не пересчитывался OCR-мэппинг изображения `20/25`; этот прежний счёт не выдаётся за новый визуальный прогон.

## 2. Static Atlas rebuild на post-cutoff snapshot (и применимость к cutoff)

В изолированной копии `/tmp/g09-current` запущен Product `scripts/genealogy-build/build-atlas.mjs` (`8cee6d3b…`) с inputs из post-cutoff snapshot `5427d47…`. Использованы Product blobs `persons.json` `5446eec0…` (1 780 010 B), `groups.json` `4c03c44e…`, `name-etymology.json` `a0737344…`, `layout-l0.json` `ab042205…`, template и icons. Большой JSON был взят через Git Blob API; пустой ответ Contents API на файл >1 MiB не считался успешным входом.

В r6 отдельно сверены на `850a1ca…` и `43fc2d9…` все script/template/icon/data inputs и committed artifact, которыми пользуется zero-dep builder: blob IDs совпадают. Поэтому этот exact output/drift применим к date-valid main без повторной сборки, несмотря на то, что сам повтор в r5 был выполнен на post-cutoff копии.

Результат zero-dep builder:

- exit 0; 9 spine segments, 12 cluster/list groups, 5 history sections;
- полный generated HTML: 293 693 B, SHA-256 `fa65f80364cd25b7f0c9177e0e98ba21b1aa318e4f33e36b6f22572883ca3553`;
- template body fragment без HTML-обёртки при двух сборках побайтно идентичен: 293 410 B, SHA-256 `7a610a63704bd8c6d211d9dac1b4b5f0ffb3f92dc85a3ec2570dc8f478fe4810`;
- committed HTML snapshot `5427d47…` (тот же artifact blob на date-valid main `43fc2d9…`): 294 799 B, локальный SHA-256 `27508e6ea093e55143cba917a6feb1f0a0f6e9299373f265feba0915d28d5b9e`;
- после нормализации embedded `ATLAS` JSON внешний HTML committed snapshot и пересобранного файла совпадает; payload roots различаются только в `members` и `lexAll`;
- изменяются только `members` и `lexAll`: **10 из 12** member-key payloads и **47 из 253** lexical entries. `spine`, cluster definitions, counters и другие payload roots в этом сравнении равны.

Это тот же bounded drift, что уже зафиксирован в `2026-12-10/evidence/experiment-atlas-rebuild-2026-12-10.md`; post-cutoff snapshot `5427d47…` содержит его, а date-valid main `43fc2d9…` содержит тот же committed artifact и все те же builder inputs. `build-atlas.mjs` читает полный `data/genealogy/v2/persons.json` / `groups.json`, а не 154-строчный `publishable/persons.json`; это отдельный static corpus, не G09 scene PR. Сборка выполнялась только в `/tmp`, Product и AuditRepo prototype inputs не переписывались.

## 3. L0 spine — связь и статус review не одно и то же

Path counts ниже рассчитаны по relation blob `a7a9ba0b…`, одинаковому на date-valid main `43fc2d9…`, anchor `850a1ca…` и post-cutoff snapshot `5427d47…`. Наименования сегментов `SPINE_SEGMENTS` и их `direct` / `multi-gen` / `legal-final` type взяты из post-cutoff PR #2536: кодовой композиции на main в дату cutoff эти labels не доказывают. Счёт поколений в PR notes — число промежуточных персон, не число relation edges.

| Сегмент сцены | Путь в cutoff-valid publishable relations | `refsStatus` |
|---|---:|---|
| Adam → Noah (`8 поколений`) | 9 father edges / 8 промежуточных персон | все 9 pending |
| Noah → Shem (`direct`) | 1 father edge | pending |
| Shem → Abram (`8 поколений`) | 9 father edges / 8 промежуточных персон | все 9 pending |
| Abram → Isaac | 1 father edge | reviewed, `Мф 1:2` |
| Isaac → Jacob | 1 father edge | reviewed, `Мф 1:2` |
| Jacob → Judah | 1 father edge | reviewed, `Мф 1:2` |
| Judah → David (`9 поколений`) | 10 father edges / 9 промежуточных персон | все 10 reviewed, `Мф 1:2–6` |
| David → Solomon | 1 father edge | reviewed, `Мф 1:6` |
| Solomon → Jesus (`legal-final`) | 27 edges: 26 father + финальная legal-parent | все 27 reviewed; финал Joseph → Jesus — `Мф 1:16`, `Мф 1:18–25`, `Лк 1:34–35`, `Лк 3:23` |

Текстовый crosswalk отдельно показывает последовательность Luke 3:36 для Shem/Noah, но связывает её с relation `noah → shem`, отмеченным pending, с `directScripture: null`. Поэтому «текстовая последовательность в Лк» здесь не превращается автоматически в reviewed edge. Обратное тоже важно: pending в проектной review-метке не является утверждением, что библейский текст исторически не содержит этого звена.

**Граница интерпретации будущего PR-кода:** на post-cutoff exact HEAD `adf0efa…` `SPINE_SEGMENTS` кодирует только `direct` / `multi-gen` / `legal-final`. В его `SpatialAtlasView.tsx` пунктир выбирается по `kind === 'multi-gen'`; эта логика не читает `refsStatus`. Поэтому в том candidate штриховка — тип/сжатие сегмента, а не reviewed-vs-pending legend: direct Noah → Shem остаётся pending, тогда как dashed Judah → David состоит только из reviewed edges. Это source-level вывод о snapshot 23 декабря, не вывод о UI на cutoff и не проверка восприятия пользователем.

## 4. REF06 / REF09 — publishable edges, текстовые подписи и draft

### REF06 — 12 сыновей Иакова

В date-valid `relations.json` все 12 отцовских строк `Israel/Jacob → sons` присутствуют, но только Jacob → Judah имеет `editorially-reviewed` (`Мф 1:2`); остальные 11 — `relation-level-review-pending`, `refs: []`. Материнские строки: Лия → 6 сыновей и Рахиль → 2 сына — все восемь reviewed с Genesis refs. Для Dan, Naphtali, Gad и Asher материнской relation-строки в 154-срезе нет; Bilhah/Zilpah как person records там тоже отсутствуют.

В post-cutoff exact-head коде REF06 это разделено на `scriptureMother` (текстовая метка из сценической спецификации) и `motherRelation` (relation из runtime data). Для четырёх сынов `motherRelation === null`, а подпись содержит «Валла/Зелфа (вне среза)»; кодовой контракт REF06 запрещает фабриковать motherRelation для этих четырёх. Точный PR L1 contract был запущен с script bytes из `adf0efa…` и exact data blobs, совпадающими с позднейшим `main@5427d47…` (семейные relations также совпадают с cutoff data): **PASS**, 12 sons / 6 Leah / 2 Rachel / 4 without a materialized mother. Это контракт будущего candidate data, не browser или owner-visual pass.

### REF09 — что cutoff-valid publishable projection подтверждает

Relation rows ниже относятся и к date-valid main `43fc2d9…`, поскольку его `relations.json` byte-identical к anchor и post-cutoff snapshot. Есть reviewed: Abraham—Sarah spouse, Sarah → Isaac, Abraham → Isaac; Isaac—Rebekah spouse, Isaac → Jacob, Rebekah → Jacob/Esau; Jacob—Leah/Rachel spouse; Leah → 6 sons и Rachel → 2 sons. Isaac → Esau и 11 из 12 отцовских связей Jacob → sons остаются pending; Judah — reviewed. Для детей Leah/Rachel источники в relation rows включают `Быт 29:31–35`, `Быт 30:17–24`, `Быт 35:16–19`; супруги Jacob—Leah — `Быт 29:23–27` и `Быт 29:31–32`, Jacob—Rachel — `Быт 29:28–30`.

В cutoff-valid `publishable/persons.json` нет записей Hagar, Ishmael, Keturah, Midian, Dinah, Bilhah или Zilpah; соответствующих publishable relations нет. Product text corpus `data/bible/public-domain-russyn.json` (blob `bab05142471395b62d60f92a000c5035a2985fae`, одинаковый на `850a1ca…`, `43fc2d9…` и `5427d47…`) содержит прямые текстовые основания: Gen 16:15 (Hagar/Ishmael), Gen 25:1–2 (Keturah и её сыновья, включая Midian), Gen 30:21 и 34:1 (Dinah), Gen 30:5–13 и Gen 35:25–26 (рождения и перечень сынов Bilhah/Zilpah). Следовательно, «нет в 154-срезе» — ограничение опубликованного entity/relation набора, а не вывод об отсутствии этих сюжетов в первичном тексте.

Post-cutoff exact-head #2536 source (на 2026-12-10 ещё не существовал) различает несколько статусов; это анализ позднейшего candidate, не UI текущего main:

- DESKTOP SVG source содержит отдельные пунктирные `v2-draft` annotations Hagar → Ishmael и Keturah → Midian; это написанные в view подписи, не nodes/relations из publishable data.
- В REF09 layout Bilhah/Zilpah группы созданы вручную с `draft: true` и `v2-draft`; в них помещены реальные карточки сынов, но мамы и соответствующих relation edges в curated projection нет. Это draft composition, не publishable family edges.
- В REF06 подписи «Валла/Зелфа» показывают «вне среза»; в compact REF09 сыновние карточки и секционные заголовки маркируют их `v2-draft`, а footer относит имена к вне-slice scope. Ни тот, ни другой способ не добавляет mother edge.
- Dinah в REF09 записана как outside-slice footnote, без person node.

Небольшие source-level вопросы для будущей owner visual/source pass (не классифицируются здесь как новый data defect):

1. Draft captions групп Bilhah/Zilpah ссылаются только на Gen 30:3 / 30:9 (служанка передана Иакову); явные рождения детей перечислены в Gen 30:5–8 / 30:10–13 и Gen 35:25–26. Индивидуальные карточки детей уже несут собственные стихи. Если group caption претендует обосновывать именно состав пары детей, ссылку стоит сделать точнее.
2. Compact REF09 footer перечисляет Hagar, Ishmael, Bilhah, Zilpah и Dinah, но не Keturah/Midian; full desktop/landscape `pendingNotes` упоминает Keturah, а desktop source имеет для неё draft marker. Это различие строк в layout-коде, не screenshot finding.
3. Parent connector source в REF09 задаёт стиль по `father`/`mother`, а не по `refsStatus`; 11 pending father rows Jacob → sons в desktop/landscape не получают per-edge evidence badge (код выдаёт такие badge только для parent edges `tier < 4` или compact layout). Поэтому наличие линии в candidate source нельзя описывать как подтверждённый reviewed relation.

В REF09, как и в REF06, publishable edge / biblical text / UI caption / v2-draft group — четыре разные уровня. Draft labels относятся к post-cutoff PR source; они не появились как relations в неизменном cutoff-valid projection.

## 5. Post-cutoff candidate и owner gate

- На date-valid main `43fc2d9…` exact paths `src/components/genealogy/SpatialAtlasView.tsx` и `spatialScene.ts` отсутствуют. PR #2536 был создан 2026-12-11 — после cutoff; изученный exact head `adf0efa…` датирован 2026-12-23. Поэтому source-level выводы r5 о `SPINE_SEGMENTS`, maternal caption logic, draft annotations и layout semantics относятся только к этому позднейшему candidate, не к Product UI на 2026-12-10.
- Данные candidate PR (`publishable/persons`, `relations`, `textual-assertions`) были равны post-cutoff `main@5427d47…`; date-valid `main@43fc2d9…` отдельно проверен в r6 и совпадает по своим G09 data с `850a1ca…`. Data equality не переносит позднейший UI-код назад во времени.
- Issue comments W17/W18 имеют `created_at=2026-12-17`, а PR-body section содержит дату 2026-12-20; не считать их owner instructions, существовавшими на cutoff. W17 описывает future acceptance checklist ([comment W17](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7804980039)); W18 касается персональных ролей/границ интеграции ([comment W18](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7805174101)). Проверять временную согласованность перед их применением.
- Date-valid issue #2520 comments за 10 декабря уточняют owner lane: W44 отвергнут, TACTILE назначен единственным Product UI owner, A380 — evidence-only. У A380 есть отдельный source-index review для 105 pending parent relations на commit `878e222a…`, но compare показывает, что этот ref не входит в cutoff `main`; все строки остаются pending. Подробная временная привязка и ссылки — в r6.
- R4 owner-loop record от 10 декабря остаётся действующей acceptance-границей: нужен один Product increment назначенного UI owner, реальный browser witness и owner verdict; owner visual approval нового кандидата не найден. Локальный browser recovery/smoke test в этой source/data волне не выполнялся. Это не означает, что Chromium/WebKit недоступны и не закрывает визуальную приёмку.
- Future-dated Actions mapping и доступные annotations исправлены/уточнены в [`2026-12-10-r6/REPORT.md`](../2026-12-10-r6/REPORT.md); ни один check result из 23 декабря не считается состоянием на cutoff.

## 6. Disposition / continuation

- Результаты оставлены только в этом incoming evidence addendum; прототипы `850a1ca…` и `provenance/SOURCES.md` не переписывались.
- `WORK_QUEUE.md`, `MASTER_BUG_MATRIX.md`, Product и peer branches не менялись; новый issue/PR/MASTER row не создавался.
- Старый artifact drift остаётся подтверждением прежнего finding; не создавать параллельную UI-реализацию. На cutoff единственный Product UI owner — TACTILE, A380 lane — evidence-only. Для нового candidate остаются Product increment, реальный browser witness и owner verdict; requirements из future-dated W17 не включать ретроактивно. Отдельный, не входящий в cutoff `main` source-index review `878e222a…` не дублировать без нового конкретного evidence gap. При любом handoff сохранять границу между line topology и relation review status.
