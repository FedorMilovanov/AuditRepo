# G09 wave 7 — cutoff-correct Product snapshot and future-dated Actions reconciliation

**Дата отсечения:** 2026-12-10 23:59:59 UTC · **Агент:** `arena-bf3d809e` · **ветка:** `arena/bf3d809e-auditrepo`

**Режим:** read-only Product refs + GitHub Actions metadata; без Product/UI изменений.

**BROWSER_REQUIRED:** **NO** по `references/ARENA_BROWSER_READINESS.md` §1. Работа проверяет commit times, Git blobs, JSON и check annotations; браузерный вывод и визуальная приёмка не заявляются.

## 0. Главная коррекция к r5

В предыдущем r5 отчёте `5427d47…` и PR #2536 были названы текущими. Это неверно относительно заданной даты **2026-12-10**: GitHub показывает `main@5427d47…` и PR source `adf0efa…` датированными 23 декабря, а PR #2536 был создан 11 декабря. Они — post-cutoff snapshots, не состояние Product на дату этого отчёта. r5 сохранён как ретроспективная сверка этих более поздних blobs; его выводы не следует читать как «current на 2026-12-10».

Запрос GitHub commits API для `main` с `until=2026-12-10T23:59:59Z` вернул **`43fc2d9af2229fcc2e4fcf87094b7977142d3179`**, commit time `2026-12-10T22:20:53Z`. Это date-valid main tip для указанного cutoff. Он новее сравнительного anchor `850a1ca…` (`2026-12-10T10:45:05Z`), но все относящиеся к G09 data/reference и Atlas-builder blobs, перечисленные ниже, у них идентичны.

## 1. Временная карта точных refs

| Ref | Timestamp / событие | Интерпретация относительно cutoff |
|---|---|---|
| Product `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` | commit `2026-12-10 10:45:05Z` | ранее закреплённый data/reference anchor |
| Product `43fc2d9af2229fcc2e4fcf87094b7977142d3179` | commit `2026-12-10 22:20:53Z` | `main` tip на 2026-12-10 23:59:59Z |
| Product `5427d47bc345c7d4cdccd7a6f28f16ceceed89ef` | commit `2026-12-23 15:09:52Z` | post-cutoff main snapshot; не использовать как current на 2026-12-10 |
| Product PR #2536 | создан `2026-12-11 00:02:56Z`; обновлён `2026-12-23 15:39:08Z` | PR ещё не существовал на cutoff |
| PR #2536 head `adf0efa1be6972510343edf87560d6f3d1d089a9` | commit `2026-12-23 15:13:37Z` | post-cutoff UI candidate snapshot |
| Issue #2520 W17/W18 | `created_at=2026-12-17` | future-dated owner comments; не действовавшие на cutoff |
| PR #2536 Actions runs из r5 | `created_at=2026-12-23 15:18:07Z` | future-dated workflow snapshot; не current checks на cutoff |

Следовательно, PR #2536 нельзя использовать как действовавший на 2026-12-10 Product candidate или owner authority. Предыдущая r4 запись от 10 декабря остаётся корректным прежним состоянием owner loop: Product increment, реальный browser witness и owner verdict были HOLD/PENDING. W17 exact screenshot criteria могут быть рассмотрены позже только после проверки даты; текущий отчёт не вводит их задним числом.

## 2. Date-valid main: G09 data и references

Сравнены точные Git blob IDs на `850a1ca…` и `43fc2d9…`:

| Путь / источник | Blob на обоих refs | Размер | Результат |
|---|---|---:|---|
| `data/genealogy/v2/persons.json` (raw TIPNR) | `36625f0129c2d019641d954296d4ada5adaaf8a7` | 1 779 933 B | byte-identical; 3 056 person IDs |
| `data/genealogy/v2/publishable/persons.json` | `18a746e0cec96f8f0d0f5468fc6fd23532900a65` | 117 103 B | byte-identical; 154 person IDs |
| `publishable/relations.json` | `a7a9ba0b9790b679508275c541bc1c95c7fb0fb9` | 112 360 B | byte-identical; 181 relations |
| `publishable/textual-assertions.json` | `42e44a9eb82e6f1fbf26b98a49390ee69351abc2` | 101 180 B | byte-identical; 116 adjacency assertions |
| `chronology.json` | `b8bfb9611224103e3e4c059ef21ac876d745822c` | 8 260 B | byte-identical |
| REF04 original | `c5622d86260eb35664f404567a746309e114c737` | 71 958 B | byte-identical |
| REF06 original | `d39cacb9a738db908c7908889f47eac2324c9989` | 76 024 B | byte-identical |
| REF09 original | `9ae4e0fdddee95d76efaaec27733d26d11df2b0a` | 100 518 B | byte-identical |
| `data/bible/public-domain-russyn.json` | `bab05142471395b62d60f92a000c5035a2985fae` | 6 362 270 B | byte-identical |

Побайтная сверка локальных JSON также подтвердила 154/154 publishable ID и 3 056/3 056 raw IDs без изменённых записей между `850a1ca…` и `43fc2d9…`. Поэтому дата-valid conclusions волн 1–5 по семействам остаются в силе: 181 relations (75 reviewed / 106 pending), 12 сыновей Израиля, 8 reviewed mother edges (Лия 6, Рахиль 2) и отсутствие mother edge для Дана, Неффалима, Гада и Асира. Текстовые adjacency — отдельный слой: 116 записей, Luke 75 / Matthew 41; crosswalk 55 reviewed / 59 pending / 2 без relation crosswalk.

Изменение `rhesa--luk-3-27.significance` из r5 относится только к post-cutoff разнице `850a1ca…` → `5427d47…`. На date-valid `43fc2d9…` это поле ещё пустое; raw `skeleton.significance` также не изменён. Не переносить эту позднейшую дельту в состояние 10 декабря.

## 3. Static Atlas artifact на cutoff

На `850a1ca…` и `43fc2d9…` совпадают все нужные `build-atlas.mjs` inputs и генератор:

- `scripts/genealogy-build/build-atlas.mjs` — `8cee6d3b97913ae89b7a2cd2159cccb68cabe2cc`;
- `atlas-template.html` — `f704e5ddb5f26fce14ed29752f6db3d518e53591`; `lib/icons.mjs` — `f24865c5180b0392824d7fdd41927f3f1bd3a2d2`;
- `persons.json`, `groups.json`, `name-etymology.json`, `layout-l0.json`, `meta.json`, `table-of-nations.json`, `build/genealogy-graph.json`, `gospel-sequences.json` и `data/bible/synodal/bytie.json` — все их Git blobs совпадают между refs;
- committed `build/atlas-interactive.html` — blob `444d83f405c085a0aac3f113869e9be81463ff9d`, 294 799 B, совпадает между refs.

Поэтому предыдущий exact zero-dep builder experiment на `850a1ca…` применим к cutoff main без повторного запуска: executable, full set of inputs и committed artifact byte-identical. Его известное расхождение остаётся bounded до embedded payload: 10/12 `members` payloads и 47/253 `lexAll` entries; остальные roots совпадают. Это stale committed artifact finding, не browser/rendered result. Полная сверка и точные generation hashes — в `2026-12-10/evidence/experiment-atlas-rebuild-2026-12-10.md` и r5 с оговоркой о дате snapshot.

## 4. Product UI и owner-acceptance gate на cutoff

- На `43fc2d9…` точные пути `src/components/genealogy/SpatialAtlasView.tsx` и `src/components/genealogy/spatialScene.ts` отсутствуют. `SpatialAtlasView` source review из r5 относится к post-cutoff PR #2536 head `adf0efa…`, не к UI на date-valid `main`. PR #2536 создан `2026-12-11 00:02:56Z`; ни его код, ни browser contracts не доказывают Product UI на cutoff.
- В PR-history есть TACTILE commit `bf0dbd4…` от `2026-12-10 22:30:34Z`, прямой child cutoff main `43fc2d9…`; он меняет только `audit/arena-cohort/2026-12-05/A09-TACTILE.md` (+12 строк), не UI. Следующий spatial implementation commit `6cf4d327…` датирован уже 11 декабря 00:02:27Z. Это различает pre-cutoff owner/audit activity от post-cutoff Product candidate.
- Для owner-состояния проверены **только issue #2520 comments, созданные не позже 2026-12-10 23:59:59Z**. Текущее issue body не использовалось: GitHub сообщает `updated_at=2026-12-17`, после cutoff.
  - [Comment `7574216190`](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7574216190) (`2026-12-10 03:43Z`): W44 явно отвергнут; прямой запрет переносить W42–W44 карточные ряды/декоративные точки как базу редизайна. Позитивное принятие нового кандидата всё ещё требуется.
  - [Comment `7574831650`](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7574831650) (`04:16Z`): задан постоянный 7-шаговый VISUAL REFERENCE LOOP — original 04/06/09 → конкретный gap → один Product increment одного UI owner → сопоставимые реальные screenshots → real interaction/data integrity → gap delta → явный owner verdict. Технический CI PASS не является visual acceptance.
  - [Comment `7604000850`](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7604000850) (`23:27Z`): TACTILE назначен единственным G09 design/implementation owner в Product; A380 — evidence-only, без второго renderer/writer. [Comment `7604433934`](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7604433934) (`23:48Z`) подтверждает handoff: текущая A380 работа — read-only genealogy evidence, не UI.
- A380 review artifact находится на отдельном ref в commit `878e222a3244a178b84925c49a3364b83cb0dfda` (`2026-12-10 23:47:16Z`, parent `4e059615…`), файл [`docs/reviews/GENEALOGY-PENDING-PARENT-EVIDENCE-REVIEW.md`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/878e222a3244a178b84925c49a3364b83cb0dfda/docs/reviews/GENEALOGY-PENDING-PARENT-EVIDENCE-REVIEW.md) (blob `a3756796f93d410a4f74d0c44cae7f07620525c7`, 27 327 B). Сравнение с date-valid `main@43fc2d9…` показывает 57 commits ahead / 0 behind; commit-to-PR API не вернул associated PR. Поэтому это не часть cutoff `main` и не опубликованный через PR Product handoff. Документ индексирует 105 pending parent rows, включая 11 Jacob→sons, и оставляет все связи pending; это отдельный read-only evidence artifact, не approval или data mutation. Не дублировать его в AuditRepo без нового конкретного gap.
- Итог на cutoff: W44 — rejected; нового visually accepted G09 candidate нет; назначенный Product UI owner — TACTILE; A380 handoff — evidence-only. R4 report верно держит REF09 specimen как lab-only и owner acceptance незакрытым.
- Browser smoke/recovery в этой волне не запускался: нет date-valid Product candidate для visual review, а этот отчёт reconciles refs/owner scope, не делает rendered claim. Реальный visual loop потребует owner candidate, browser witness и сравнительные кадры; результаты не подменяются лабораторным SVG или status-only CI.

## 5. Future-dated Actions job mapping — архивный факт, не cutoff state

Прямые REST endpoints `/actions/jobs/{job_id}`, `/actions/runs/{run_id}`, `/actions/runs/{run_id}/jobs` и `/check-runs/{id}/annotations` подтвердили точные пары:

| Check/job | Run | Job | Annotation |
|---|---:|---:|---|
| `metadata-ssot-closure` | `51366779928` | `158700921032` | `.github:18` — `Process completed with exit code 2.` |
| `production-like-contract` | `51366779805` | `158700921403` | `.github:16` — нет файлов по `reports/source-authority` / `reports/source-authority-publication.log`; `.github:18` — exit code 2 |

Это корректирует r5: run/job IDs **совпадают**, а прежняя гипотеза о несовпадающем pairing снимается. Полные job logs всё равно не доступны: `/actions/jobs/{id}/logs` redirects to `productionresultssa*.blob.core.windows.net`, host вне разрешённого egress; `gh api` получил EOF на redirect. Signed URL не сохранялся, не публиковался и напрямую не запрашивался. Annotations не раскрывают команду; root cause обоих failures остаётся не установлен. Отсутствие artifact files в одном annotation не устанавливает причину второго failure.

Оба runs созданы 2026-12-23, после cutoff. Этот status/annotation snapshot не подтверждает checks на 2026-12-10 и не используется как текущая CI приёмка.

## 6. Disposition

- **Date-valid as-of Product main:** `43fc2d9af2229fcc2e4fcf87094b7977142d3179`; G09 curated data, references и Atlas-builder input blobs идентичны `850a1ca…`.
- **r5:** сохранить для точной ретроспективной сверки post-cutoff snapshot `5427d47…` / PR #2536, но читать только вместе с его временной оговоркой. Its 5427/PR checks are not cutoff-current.
- Product, Product refs, AuditRepo `WORK_QUEUE.md`, `MASTER_BUG_MATRIX.md` и prototype не менялись в этой волне. Новые issue/PR/MASTER rows не создавались.
- Дата-valid Product visual gate остаётся unresolved по R4 owner-loop record: нужен Product-owner increment, real browser witness и owner verdict; приоритет — не параллельный renderer. Не использовать future-dated PR/comments/runs как разрешение на изменения или свидетельство acceptance.

## 7. Последующий статус — строго post-cutoff, не состояние на 10 декабря

Read-only follow-up проверил, что произошло после cutoff; эта лента **не изменяет** date-valid выводы выше.

- PR-history содержит pre-cutoff audit-only commit TACTILE `bf0dbd4…` (`2026-12-10 22:30:34Z`, parent `43fc2d9…`, изменён только `audit/arena-cohort/2026-12-05/A09-TACTILE.md`). Первый spatial implementation commit `6cf4d327…` датирован `2026-12-11 00:02:27Z`; PR #2536 открыт через 29 секунд (`00:02:56Z`) как draft. Значит, candidate появился после cutoff, хотя owner/audit activity существовала до него.
- В [PR comment от 11 декабря](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536#issuecomment-7632981856) MAX ATLAS принял точные Chromium/WebKit, DOM и PDF smoke receipts как прогресс, но оставил Visual Reference Loop отдельным owner-acceptance gate и попросил держать PR в DRAFT до закрытия P1 и визуального receipt. В [комментарии TACTILE от 15 декабря](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536#issuecomment-7740864834) указано, что ограниченный L0→L2 patch ещё не был в remote HEAD; закрывать lane предложено только после MAIN acceptance и проверки опубликованного SHA.
- [W17, issue #2520, 17 декабря](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7804980039) всё ещё перечисляет exact built screenshots и owner visual verdict среди будущих G09 acceptance items. Это не доказательство, что позже verdict не появился; это последний явно проверенный здесь owner-gate statement.
- В промежуточном PR API snapshot, зафиксированном в предыдущей редакции этого отчёта, head был `1a85cb2ad29a148b1b06e00133ffbe9226a1714c` (`2026-12-23 16:09:12Z`), PR тогда оставался `open`, `draft=true`, `merged_at=null`; formal reviews были пусты. Это исторический снимок, позднее заменённый exact-head snapshot в §8; ни один из этих статусов сам по себе не является визуальной приёмкой.
- Позднейшая candidate activity подтверждает только post-cutoff iteration существующей owner lane TACTILE. Она не меняет cutoff conclusion: 10 декабря Product UI candidate и visual owner acceptance в источниках не установлены.

## 8. Exact-head follow-up: fixed spatial counts vs owner instruction (strictly post-cutoff)

Этот раздел относится к post-cutoff Product refs и GitHub API snapshot с временными метками **2026-12-23**; он не переносит их в состояние на 10 декабря. Product остаётся read-only.

### 8.1 Подтверждённый source-level конфликт

В [комментарии MAX ATLAS #7604294318](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7604294318), созданном `2026-12-10 23:41:49Z`, дан точный seam: преобразовать canonical `publishablePersons.id` → runtime `v1Id` один раз; для fixture описаны 143 clustered + 11 outside persons и exact runtime-ID set. В той же инструкции прямо сказано: **“Do not hardcode these counts as perpetual constraints.”** Числа приведены как факты текущей fixture, а не как долгосрочные инварианты.

Проверена временная последовательность и исходный код:

- Первый Product implementation commit PR #2536 — [`6cf4d3270b044591445b560b20b612181e82c118`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/6cf4d3270b044591445b560b20b612181e82c118), `2026-12-11 00:02:27Z`, parent `bf0dbd4dc36cd551b7bf2b36a4a38022276f4590`. Уже в первоначальном `genealogy-spatial-contract.mjs` (blob `e4f50d36b15f6255a98102dcdfa57a9dcaf08715`) строки 55–56 фиксируют `clusteredIds.size === 143` и `outsideIds.size === 11`. Это через 20m38s после прямого предупреждения MAX ATLAS.
- На точном post-cutoff PR head [`16929cb020853f8b0c841c7fcaa1b387e2e782fd`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/16929cb020853f8b0c841c7fcaa1b387e2e782fd) тот же контракт — blob `de5c0f5a2e1092172f1593a03f632a261576b211` — всё ещё содержит те же абсолютные assertions на строках 124–125: [source](https://github.com/FedorMilovanov/gb-is-my-strength/blob/16929cb020853f8b0c841c7fcaa1b387e2e782fd/scripts/genealogy-spatial-contract.mjs#L121-L128).
- На текущем source уже есть отдельная полезная проверка exact-set parity: `SPATIAL_CLUSTER_DEFS` сверяется с `groups.json`, спроецированным через publishable persons (строки 52–81). Её следует сохранить. Фиксированные totals — отдельная проверка; она станет красной при любом законном добавлении/удалении publishable person или переводе участника между clustered и outside, если соответствующий общий total изменится, пока кто-то не обновит сами literals.

**Классификация:** подтверждён не текущий data mismatch и не ошибка relation seam, а противоречие между явной owner-инструкцией и продолжающимся CI contract. Текущий run проходит, то есть на этой fixture 143/11 сейчас совпадают; это не оправдывает вечную фиксацию этих totals. Отдельного подтверждения, что MAX ATLAS позже отменил запрет, в проверенных issue/PR записях нет. Не утверждается, что это новый *branch-protection-required check*: подтверждено только, что assertions выполняются существующими CI-путями.

### 8.2 Exact-head CI: путь существует; прежняя wiring-гипотеза закрыта

Текущий workflow [`genealogy-v2-publishable-contract.yml`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/16929cb020853f8b0c841c7fcaa1b387e2e782fd/.github/workflows/genealogy-v2-publishable-contract.yml) — blob `a47faa771c8fb17e5b9de8813a37a2e7e7809627`, одинаковый на `1a85cb2…` и `16929…`; его path filters покрывают `data/genealogy/v2/**` и `src/components/genealogy/**`. На строках 89–90 он запускает `node scripts/genealogy-spatial-contract.mjs`. Run [51378350931](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51378350931) на head `16929…` завершился `success`; конкретный spatial step — `success` в `16:12:28Z`.

Это закрывает прежний, уже неактуальный wiring lead из [комментария W449 #7635086391](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536#issuecomment-7635086391): его snapshot на `653a0c2…` действительно предшествовал wiring. Следующий commit [`d82ca96a03c4e8b45225a311fc0db69af80d16cc`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/d82ca96a03c4e8b45225a311fc0db69af80d16cc) от `2026-12-11 21:41:10Z` изменил существующий workflow и оба контракта; отдельный workflow не создавался.

Browser path также проверен без повторного локального браузерного прогона: exact-head blob [`genealogy-browser-contract.mjs`](https://github.com/FedorMilovanov/gb-is-my-strength/blob/16929cb020853f8b0c841c7fcaa1b387e2e782fd/scripts/genealogy-browser-contract.mjs) — `4ec304b69cea2c2e81c7a30f7a8235b003a8f45d` — импортирует и вызывает `assertGenealogySpatialContract()` (строки 2732–2736). В run [51378350922](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/51378350922) шаг `Run genealogy Chromium WebKit contract` завершился `success` в `16:18:28Z` на том же head.

**Проверенная оговорка по названиям:** общий PR check с буквальным именем `Browser contract` относится к run `51378350952` / workflow `Glossary Contract` и содержит glossary/tooltip fixtures, не G09. Для G09 доказательством служит именно отдельный `Run genealogy Chromium WebKit contract` step выше, а не одноимённая строка check.

### 8.3 PR status и пределы acceptance

Exact head `16929…` — merge commit с родителями `ac3b1e3bbeb672ba5101241f4a399aa5d501ed89` и `main@173c0762d5f22b6b626a70774e3d0120a14761b1`; commit time `2026-12-23 16:11:29Z`. В последнем прочитанном PR API ответе #2536 — `open`, `draft=false`, `mergeable=true`, `mergeable_state=clean`, `merged_at=null`. `Build and audit production-like candidate` (run `51378350892`), `interactive-audit` (run `51378350922`) и `Candidate Merge Gate` завершились `success` к `16:41:08Z`.

При этом `/pulls/2536/reviews` и inline review comments вернули пустые списки; formal owner review на exact head не подтверждён. Последний просмотренный PR-комментарий #7952144371 от 22 декабря обсуждает предшествующий head `19b752f…`, не `16929…`. Статус `clean`, non-draft, CI green и наличие screenshots не являются отдельным owner visual verdict; cutoff/owner-loop различие остаётся в силе. Merge не выполнялся.

### 8.4 Точное предлагаемое исправление (не применено к Product)

Оставить parity-проверку `SPATIAL_CLUSTER_DEFS` ↔ `groups.json`, убрать только фиксированные `143`/`11` assertions и вместо них проверять идентичности динамически:

```js
const runtimeIds = new Set(persons.map(person => person.id));
assert.equal(runtimeIds.size, persons.length, 'runtime person IDs must be unique');
const classifiedIds = new Set([...clusteredIds, ...outsideIds]);
assert.equal(classifiedIds.size, clusteredIds.size + outsideIds.size,
  'clustered and outside person sets must be disjoint');
assert.deepEqual([...classifiedIds].sort(), [...runtimeIds].sort(),
  'clustered plus outside IDs must equal the exact runtime person-ID set');
```

Числа 143/11 можно оставить в diagnostic output для описания конкретного run, но не как expected values. Это соответствует исходному требованию о exact runtime-ID set и не замораживает размер publishable population. Исправление предлагается только в existing Product owner lane; Product, PR, issues, local `WORK_QUEUE.md` и чужие ветки этим аудитом не менялись.

**Поправка к прежнему остатку — см. §9:** утверждение, что `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` не перепроверен, устарело. PR #2515 исправил source до cutoff 2026-12-10; точные cutoff blobs и merge ancestry подтверждены ниже. Это исправляет только chronology-residual statement и не закрывает отдельный G09 visual/owner-acceptance gate: новый browser pass, screenshot review и owner verdict здесь не заявляются.

## 9. Recheck patriarch chronology lead — fix predates the 2026-12-10 cutoff

Этот read-only follow-up исправляет только остаточную фразу §8.4 и датирует прежнюю Matrix-запись. Он не переносит post-cutoff UI/CI/issue state в 10 декабря, не меняет Product и не является визуальной приёмкой G09. `BROWSER_REQUIRED: NO`: проверены точные GitHub Contents blobs, commit compare/history, PR metadata и относящиеся к fix checks; новый browser/screenshot/owner review не выполнялся.

### 9.1 Commit history и временная граница

- Старая Matrix-строка была привязана к pre-fix Product `bf6e40b3f0a697a1e4cb01662c648963018466aa`. GitHub Compare `bf6e40b3…` → date-valid cutoff `43fc2d9af2229fcc2e4fcf87094b7977142d3179` возвращает **29 commits ahead / 0 behind** и явно включает chronology-fix commit `b4725e3707807dcbc7344a0bdc5349d5076af1b1`.
- Product PR [#2515](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2515) (`fix(genealogy): restore biblical MT patriarch chronology`) был создан `2026-12-09 12:11:18Z`, с head `95f0f1e939cf3cb947a1dcb5f970b8a467d98a98` и base `9b34857574005351b308450019d495d6aac4e513`; он закрыт как merged by Fedor Milovanov `2026-12-09 14:04:01Z`. Merge commit [`b4725e3707807dcbc7344a0bdc5349d5076af1b1`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/b4725e3707807dcbc7344a0bdc5349d5076af1b1) имеет commit time `14:04:00Z`, более чем за сутки до cutoff `2026-12-10 23:59:59Z`.
- Следовательно, `bf6e40b3…` — верный pre-fix historical anchor, но не состояние `main` на cutoff. Date-valid `main@43fc2d9…` уже содержит repair; он не был внесён позднейшим PR #2536.

### 9.2 Прямые source values: pre-fix anchor против cutoff

Значения прочитаны непосредственно из `data/genealogy/genealogy.json` и `data/genealogy/v2/publishable/persons.json` на каждом ref (не выведены из позднего snapshot):

| Человек | Pre-fix `bf6e40b3…` | Cutoff `43fc2d9…` |
|---|---|---|
| Terah | AM 1878–2083; `ageAtSon=70`, `lifespan=205` | без изменения: AM 1878–2083; `ageAtSon=70`, `lifespan=205` |
| Abraham (`v1Id=abram`) | AM 1948–2123 | AM **2008–2183**; `ageAtSon=100`, `lifespan=175` |
| Sarah | AM 1958–2085 | AM **2018–2145**; `lifespan=127` |
| Isaac | AM 2048–2228 | AM **2108–2288**; `ageAtSon=60`, `lifespan=180` |
| Jacob | AM 2108–2255 | AM **2168–2315**; `lifespan=147` |

В canonical `eras` на cutoff `postdiluvian.amEnd=2008`, `patriarchs.amStart=2008`, `patriarchs.amEnd=2315`. Sidecar `data/genealogy/v2/chronology.json` не менялся: он уже задавал `abraham-birth=2008`, `covenant=2083`, `jacob-egypt=2298`; его cutoff blob `b8bfb9611224103e3e4c059ef21ac876d745822c` совпадает с pre-fix anchor. PR исправил canonical/generated genealogy projection и выровнял её с уже существующей chronology authority. `Terah.ageAtSon=70` оставлен как возраст, когда Terah начал иметь сыновей, а не как доказательство рождения Abram именно в 70 лет.

Прямые cutoff Git blob IDs:

| Path на `43fc2d9…` | Blob |
|---|---|
| `data/genealogy/genealogy.json` | `d1487f56ae866a7133d529512a4420ac788aea64` |
| `data/genealogy/v2/publishable/persons.json` | `18a746e0cec96f8f0d0f5468fc6fd23532900a65` |
| `data/genealogy/v2/chronology.json` | `b8bfb9611224103e3e4c059ef21ac876d745822c` |
| `scripts/genealogy-publishable-runtime-contract.mjs` | `4f4a92edcaa98c73f2ea16722ee9a0a258ecf7db` |

На cutoff runtime path также проверен по source: `/rodosloviye/index.astro` импортирует publishable persons и вызывает `adaptPublishableGenealogy`; adapter переносит `person.chronology`; `PersonNode.tsx` читает `chronology.mt.birthAM`, а `DetailPanel.tsx` выводит `birthAM`/`deathAM`. Cutoff blobs этих четырёх wiring-файлов соответственно `f62a2af15cab271be514b715fd557596b6414a4b`, `8c526e86892d7b946b3480aecca01f2d4b75ca9c`, `d5aaf6a2396a514a7d8db324022c6651b2f11f60` и `5d09b8d5d5a8942c1d6a75359e633f98220c40b9`. Это подтверждает data path на source-уровне, но само по себе не заменяет browser screenshot или визуальную проверку результата.

### 9.3 Regression checks и предел утверждения

- Merge добавил в `genealogy-publishable-runtime-contract.mjs` явные assertions для Terah/Abram/Sarah/Isaac/Jacob, AM 2008/2083/2298 anchors, era boundaries и арифметики `birthAM + lifespan = deathAM`. Этот exact contract blob `4f4a92…` присутствует на cutoff.
- На PR head `95f0f1e…` GitHub check `Build and audit curated projection` завершился success; его шаг `Prove publishable runtime parity` также success ([Actions run](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/48312300252)). Candidate production-like build и Candidate Merge Gate на том же head также были success. Это подтверждает выполнение automation на PR head; оно не является screenshot review или owner visual verdict.
- В просмотренном cutoff `genealogy-browser-contract.mjs` нет assertion с конкретными AM-значениями этих пяти людей; данный follow-up не выполнял браузерный рендер. Поэтому вывод строго ограничен: **chronology source/generated projection и регрессионный runtime contract исправлены до cutoff; визуальную приёмку node/detail output отдельно не заявляю**. Общий G09 Visual Reference Loop и owner gate из §§4/8 остаются независимыми.

### 9.4 Позднейший snapshot — не доказательство cutoff

Для временной изоляции отдельно прочитан post-cutoff Product snapshot `main@782b37342e8d74b29e00889e046c4c0148c2371d` (commit timestamp `2026-12-23 17:56:17Z`): в его raw и publishable source те же исправленные patriarch dates, а chronology sidecar остаётся на blob `b8bfb…`. Его raw/publishable blobs (`7caff5491f295ef42a71fb580954297bb178f8b8`, `7cb5422d3ac7c90bb17ddb1d57ac400572352d86`) отличаются от cutoff blobs; это более поздний snapshot, не источник для вывода «as of 2026-12-10». Тот же принцип относится к PR #2536 и его декабрьским checks: они post-cutoff. Исправление на cutoff устанавливается независимо через compare `bf6e40b3…` → `43fc2d9…` и merge `b4725e…`.

**Исправленный disposition:** последняя фраза §8.4 «по-прежнему не перепроверен» снята. `GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT` не является unresolved chronology source lead на cutoff 2026-12-10; Matrix entry, привязанная к `bf6e40b3…`, отражала pre-fix момент. Последующая AuditRepo disposition удалила устаревшую строку из `MASTER_BUG_MATRIX.md` и перенесла provenance в `CLOSURE_LEDGER.md`; активная арифметика стала **39→38**, direct defects **9→8**. Product/PR/issues не менялись; `WORK_QUEUE.md` и prototype остались нетронутыми. Отдельная G09 visual/owner-acceptance неопределённость остаётся без изменений.
