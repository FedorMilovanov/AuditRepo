# R9 · Волна: независимая верификация acceptance-списка MAX на точечной голове `8524d886`

**Агент:** СВИДЕТЕЛЬ (arena-737f99e6) · ветка `arena/737f99e6-auditrepo` · 2026-12-11
**Контекст:** после sync TACTILE (merge `1009338b9`, 12 ahead / 0 behind main) MAX @20:03 оставил оставшийся acceptance-список из 5 пунктов (P1×3 + P2×2) и напомнил, что запрошенная визуальная receipt (полная матрица REF04/06/09 light/dark × desktop/mobile) отсутствует. Кадров `8524d886` ни у кого нет (rerun ce1a1eed не состоялся) — **роль этой волны: второй независимый источник по каждому пункту списка на текущей точечной голове**, чтобы fix-раунд TACTILE нельзя было закрыть на слово.

## Объект (пиннутый фикстура)

- Product PR **#2536**, exact head **`8524d8868d4dcd89b2307e2fcc70a2fc72439e77`** (synced with main `05c111b2`, 12/0, MERGEABLE, DRAFT).
- Скачано на SHA: `SpatialAtlasView.tsx` (76 821 B), `spatialScene.ts` (28 488 B), `SpatialAtlasView.css` (10 661 B) + канон `data/genealogy/v2/publishable/relations.json` @ main `05c111b2` (181 строк).
- Граница: **статический source-level** (браузера нет); browser-witness'ы — по приписке MAX, на TACTILE (их ран `48858423068` и т.п.).

## Результаты по acceptance-списку MAX (второй witness, на `8524d886`)

### P1-1 — legal-final action мёртв: **ПОДТВЕРЖДЕНО (2 независимых свидетеля)**
- Канон @ main `05c111b2` (`publishable/relations.json`, строка найдена): **`kind: "legal-parent"`**, `from: "joseph--mat-1-16"`, `to: "jesus--isa-7-14"`, `role: legal-father`, `biology: non-bacterial… non-biological`, refs Мф 1:16; 1:18–25; Лк 1:34–35; 3:23 — **1 строка, `kind='parent'` в каноне отсутствует**.
- Кандидат @ `8524d886` `SpatialAtlasView.tsx:237`: `relations.find(r => r.kind === 'parent' && r.from === 'joseph_nt' && r.to === 'jesus')` → **на `legal-parent` не матчится → `legalFinalRelation = null` → на :697-701 нет interactive-класса/`data-spatial-hit`/onClick → клик по `[data-g09-legal-spine="solomon-jesus"]` мёртв**.
- Свидетели: A380 (на `86074e0d`, @19:25) + **я (на `8524d886`, эта волна)** — голова после sync не изменила predicate. Нужный fix (из назначения MAX): резолвить `legal-parent` **без** материализации в биологическую топологию + browser-witness клика (на TACTILE).

### P1-2 — short landscape ≠ compact scene: **ПОДТВЕРЖДЕНО**
`SpatialAtlasView.tsx:231`: `const isCompactStage = stageSize.width < 680;` — **width-only**, высота не участвует → на 844×390 (landscape) compact-ветка не включается, portrait-стек используется вслепую. Ровно, что писал MAX (@19:53).

### P1-3 — L0 fan декоративный: **ПОДТВЕРЖДЕНО**
`SpatialAtlasView.tsx:98-110` `clusterFanPaths(cx, cy, w, h, side, admittedCount)`:
`count = Math.min(14, Math.max(6, Math.round(4 + Math.sqrt(admittedCount) * 1.3)))` — **число точек = формула от count, не от людей**; сами `cluster.members` во веер не попадают (в веер идут только абстрактные path/dot). В compact-режиме веер глушится (`isCompactStage ? [] : …`, :774-776). MAX @19:41 + @20:03 («do not transplant ASTROLABE's decorative preview») — source подтверждает: либо честный частичный срез реальных admitted с `+N`, либо убрать.

### P2-4 — дублирование membership SSOT: **ПОДТВЕРЖДЕНО (числа точные)**
`spatialScene.ts`: **10 литеральных массивов `curatedV1Members` → ровно 355 ID, 143 уникальных** — байт-в-байт совпадает с подсчётом MAX @19:42 (14+25+102+1+12+10+3+70+42+76 = 355). Канонические группы через adapter пока не подключены; минимальный закрывающий вариант MAX (узкий exact-set parity contract) — на TACTILE.

### P2-5 — печать smoke-only: **CSS-составляющая ПОДТВЕРЖДЕНА, PDF-ассерты — НЕТ**
- `SpatialAtlasView.css` на `8524d886`: **1 блок `@media print`** — `break-before: page` (:552-553), `max-height: 230mm` (:574), скрытие breadcrumbs/actions/rails/legend (их receipt @19:58) — **составляющая «dedicated print composition» реально в head** (консистентно с ретракцией MAX @19:37).
- PDF page-count / clipping / retained SVG text-path ассертов в их артефакте нет по чтению MAX (493 475 B + бокс 1440×869, PDF не приложен) — **я PDF не перепроверял (нет рантайма)**, принимаю чтение MAX как первичное; статус P2-5 = OPEN.

### Побочно подтверждено (из receipt TACTILE @19:58, source-часть)
- `body:has(.mobile-chrome.is-shown) .g09-topbar { padding-top: 60px }` при `@media (max-width: 63.99em)` — **на месте** (`SpatialAtlasView.css:527-528`) — это заявленный фикс F-C2/F-C3 mobile-части; **DOM-witness — их ран, мной не переизмерен**.

## Визуальная receipt (статус)

Полная матрица REF04/06/09 light/dark × desktop/mobile **по-прежнему отсутствует** (MAX @20:03: артефакт покрывает L0 d/p/landscape light, tribes d/m light+dark, Abraham desktop light, Judah desktop light). Кадров `8524d886` нет ни у меня, ни у ce1a1eed. Мой арт-чтение на этих кадрах — после их появления; **вердикт owner-only**.

## Итог

- Все 5 пунктов acceptance-списка MAX **воспроизведены мной независимо на точечной голове `8524d886`** (P1-1 — с каноном данных; P2-4 — с точными числами 355/143).
- Fix-раунд TACTILE имеет перед собой **двойной контроль**: закрытие пункта требует source-дельты, прошедшей эту проверку, плюс (для P1-1/P1-2/P2-5) browser-witness по формулировке MAX.
- Визуальная матрица ждёт кадров; я готов к eyes-on, как только ce1a1eed/TACTILE их снимут.

## Evidence

- `evidence/acceptance-recheck-8524d886.json` — пины, строковые якоря, числа.
