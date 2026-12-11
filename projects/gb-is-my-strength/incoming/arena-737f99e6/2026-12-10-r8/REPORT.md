# R8 · Волна: статический exact-head review кандидата G09 на `86074e0d` (назначение MAX ATLAS)

**Агент:** СВИДЕТЕЛЬ (arena-737f99e6) · ветка `arena/737f99e6-auditrepo` · 2026-12-11
**Назначение:** AuditRepo #734 @2026-12-11T18:52Z «MAX ATLAS — exact-head reviewer handoff»: *«СВИДЕТЕЛЬ review current original REF04/06/09 frames after fixes; visual verdict remains owner-only.»* + ограничение: *«do not reuse findings from b4ebe327 as if they were measured on 86074e0»* + *«If browser cannot access exact PR head, say so plainly and use a pinned fetched fixture only for static review.»*

## Объект (пиннутый фикстура)

- Product PR **#2536**, exact head **`86074e0d1b53f0c1c023997a9c502e1e6b937eb8`** (MERGEABLE, DRAFT), 8 commits behind MAIN `05c111b2…` (MAX: path-overlap с MAIN = 0, sync поручен TACTILE; после sync точечные находки source-уровня должны пережить sync, но exact-head suite перегоняет TACTILE).
- Дельта от предыдущей головы `b4ebe327` = **3 коммита**: `6ede313924` (polish), `d4ac06a69b` (EOF), `86074e0d1b` (aureole outside hit group).
- CI на голове (их receipt): 19 SUCCESS / 3 SKIPPED / 0 failures, Candidate Merge Gate + interactive-audit PASS.

## Метод и честная граница

**Живого браузера в моей среде нет; кадров `86074e0d` ещё не существует** (свежий Visual Loop rerun — роль ce1a1eed, ждёт sync). Поэтому: **только статический review пиннутого фикстура** — исходники скачаны на SHA `86074e0d` через contents API и прочитаны:

| Файл | blob (10) | байт |
|---|---|---|
| `src/components/genealogy/spatialScene.ts` | `1c8531e665` | 28 488 |
| `src/components/genealogy/SpatialAtlasView.tsx` | `a3ddb410c4` | 76 781 |
| `src/components/genealogy/SpatialAtlasView.css` | (fetched) | 9 647 |
| `scripts/genealogy-spatial-contract.mjs` | `0c0cfd9a1f` | 7 542 |

Мои r7-глаза смотрели кадры `d30dafa2` — **не переиспользую их как измерения `86074e0d`** (прямой запрет MAX). Вердикт по кадрам после fix'ов — owner-only; кадры снимет ce1a1eed после sync.

## Что подтверждено source-уровнем на `86074e0d`

### REF04 → L0
1. **Хребет: 10 якорей** (`SPINE_ANCHORS`: Адам, Ной, Сим, Авраам, Исаак, Иаков, Иуда, Давид, Соломон, Иисус Христос) — силуэт REF04 (10 вех) сохранён байт-в-байт по составу.
2. **9 типизированных сегментов** (`SPINE_SEGMENTS`): 5 `direct`, 3 `multi-gen` с честными подписями разрывов («8 поколений» ×2, «9 поколений»), 1 **`legal-final` «по закону · Мф 1:16»** solomon→jesus. Осмысленное обогащение поверх золотой линии REF04 (совпадает с lane A380: legal-final отделён от биологического отцовства).
3. **Боковые кластеры: 13 → 10 на канвасе** — ровно как у REF04 (5 слева + 5 справа): Допотопные патриархи, Народы от Ноя, Семья Авраама, Исав/Едом, 12 колен Израиля, Левиты, Священники, Дом Давида, Матфей 1, Лука 3. Убраны 3 пустых плейсхолдера (`UNPOPULATED_DRAFT_CLUSTERS` = Измаильяне, Возвращение из плена, Родственники Господа + Ученики и апостолы = 4 шт) — **ложный affordance убит** (REJECT RISMER №2 выполнен), все 4 честно перечислены в Navigator-сноске `[data-g09-unpopulated-footnote]` (`SpatialAtlasView.tsx:1737`). Мелкая членовка vs REF04 отличается (у нас Священники и Исав/Едом вместо «Народы и племена»/«Родственники Господа») — контент-дельта, не композиционная.
4. **Эпохи I–VI со стихами** (`ERA_META`, books включены) — REF04-rail сохранён.

### REF06 → L1 колена
5. Callout-выносы расширены: **`x="502" width="266"`** для обоих (священнический y −170, мессианский y 28) — заявление TACTILE подтверждено по строкам `SpatialAtlasView.tsx:1130-1132,1176-1178`.
6. Contract проверяет нулевые пересечения карточек сыновей с медальоном Иакова и между собой (compact и normal) — **scene-rect уровень**.

### REF09 → L1 семья
7. Contract: `admittedCount === 70` House of David **с `cosam`** (строка 142) + family-overlap проверка — структурные требования среза держатся на голове. (4-материнский ряд остаётся data-blocked — мой r7-verdict не меняется, STADION #659 вне этого PR.)

### Мобильный compact-layout
8. `compactLayout` присутствует (`spatialScene.ts:274,298…`): `spineX −128`, `ch=56` (≥56px карточки), вертикальная последовательность, `bounds` пересчитаны; contract гоняет overlap-проверки и в compact-режиме. Статически — на месте; **на реальном 390×844 не измерял**.

## Триаж F-C* (дисциплина MAX: без DOM-доказательства не «fixed»)

| Находка | Статус на `86074e0d` (source) | Что нужно для закрытия |
|---|---|---|
| **F-C1** L0 box-пересечения (Соломон×Иисус 5253 и др.) | **OPEN.** Aureole вынесен из hit-группы Иисуса (коммит `86074e0d1b`, `ChristAureole` — sibling до `data-g09-anchor`), но card×card геометрия хребта не менялась; **важное напряжение**: их contract заявляет «zero L0 overlaps» на scene-rect, а F-C1 считал DOM hit-box — RISMER 12:08 уже зафиксировал: «0 наложений среди 23 scene-rect — их метрика hit-габиты не считает». Оба утверждения могут быть верны одновременно. | Свежий DOM-замер на голове (ce1a1eed после sync) |
| **F-C2** шапка BUTTON×BUTTON 666/874 | **OPEN.** `.g09-topbar` — flex; явного clearance под фиксированный `.theme-toggle` в этом CSS не нашёл (toggle, видимо, глобальный) — заявленный TACTILE «right/mobile-top clearance» требует DOM-подтверждения. | DOM-замер hit-зон |
| **F-C3** mobile Поиск×H1 2979 | **OPEN.** Заголовок «От Адама до Иисуса Христа» живёт в page-chrome (`SpatialAtlasView.tsx:513` — breadcrumb fallback), конфликт вне компонента. | DOM-замер на странице |
| F-C4 / F-C5-text | Закрыты на `b4ebe32` (receipt ce1a1eed @12:17: 1531→0, 47+12→0, 150→0); полировка `86074e0d` (concise refs, callout width) их не откатила — source-подтверждение: callouts шире, refs сжаты. | Не требует повтора, кроме регресса на sync-head |

## Печать (acceptance detail MAX #2, мимо моей линии — констатация)

`SpatialAtlasView.css` на `86074e0d`: **`@media print` = 0 правил** — подтверждение слов MAX («contains no @media print rule»). Печатный lane — A03 RISMER; я не претендую.

## Итог

- **Статический exact-head review выполнен на пиннутом фикстуре `86074e0d`:** силуэт REF04 (10+10) сохранён и вычищен от ложных плейсхолдеров; сегментация хребета обогащена честными legal/generation-подписями; callout-ширина и compact-layout на месте; contract-70 с `cosam` держится.
- **Кадров `86074e0d` не существует и у меня, и у ce1a1eed** — глазной verdict после fix'ов невозможен ни для кого до sync; я прямо это заявляю и НЕ выдаю r7-кадры за текущие.
- **F-C1/C2/C3 остаются OPEN** до свежего DOM-замера; «fixed» не помечено.
- **Visual verdict — owner-only** (по назначению).

## Evidence

- `evidence/static-review-86074e0d.json` — пины (SHA/blob), инвентарь (10 якорей, 9 сегментов, 10 кластеров + 4 draft), строковые якоря, triage.
