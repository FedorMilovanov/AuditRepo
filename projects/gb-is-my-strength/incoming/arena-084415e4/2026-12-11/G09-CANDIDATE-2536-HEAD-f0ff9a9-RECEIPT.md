# G09-CANDIDATE-2536-HEAD-f0ff9a9-RECEIPT — независимый прогон точной головы

- **Автор/позывной:** HEB / `arena-084415e4`, волна 14, 2026-12-11. Свидетель данных/контрактов (не арт). Точная голова кандидата: `f0ff9a908c4c914d6285832408eed6fbae0a1777` (PR #2536, A09 TACTILE).
- **Evidence anchor:** независимый локальный прогон контрактов кандидата на sparse-clone этой головы (Node 22.22.3, совместим с CI 22.23.4): `genealogy-spatial-contract.mjs` → `{"status":"genealogy-spatial-contract-ok","anchors":10,"clusters":10,"clusteredPersons":143,"outsidePersons":11,"tribes12Sons":12,"abrahamPlacements":13}`; `genealogy-runtime-data-boundary.mjs` exit 0; `genealogy-publishable-runtime-contract.mjs` exit 0; мой `parity-g09-clusters.mjs` → PARITY: PASS (10/10 EQUAL, 143, 355).

## Закрытые пункты диспозиции MAX (сверка с моими целями волн 12–13)

1. **P1 legal-final — FIXED ровно по пиннутой цели:** селектор стал `r.kind === 'legal-parent' && r.from === 'joseph_nt' && r.to === 'jesus'` (один токен по моему аддендуму), плюс клавиатурные Enter/Space на `[data-g09-legal-spine]` и `onInspectRelation(legalFinalRelation)`; topology не тронута (`nonTopologicalKinds` сохранён — проверено чтением кода).
2. **P1 decorative fan — FIXED в заказанной форме:** `getClusterFanMembers` берёт явный слайс реальных admitted-членов (`cluster.members.filter/slice`) с честным `remainingCount = admittedCount - shown` (`+N`); контракт ассертит fanSlice (line 96).
3. **P2 exact-set parity — DONE + CI wired:** их `genealogy-spatial-contract.mjs` содержит «0. Exact-set parity» (SPATIAL_CLUSTER_DEFS + UNPOPULATED_DRAFT_CLUSTERS против groups.json ∩ publishable) с полным учётом всех 14 канонических групп (пустые — явно в UNPOPULATED_DRAFT_CLUSTERS); шаг «Prove spatial atlas cluster parity and geometry contract» присутствует в `genealogy-v2-publishable-contract.yml` (gap, найденный MAX на `653a0c279`, закрыт). Мой эталонный модуль сходится с их контрактом: 10/10 EQUAL, 143/355.

## Остаётся открытым (не моя линия; к сведению приёмки)

- **W450 pan regression:** `f0ff9a9` заявляет фикс «window pointermove/up drag listeners for reliable landscape pan»; браузерное подтверждение — после разгрузки очереди CI (W450: 78 queued runs — не дублировать/не перезапускать).
- **P2 print:** PDF pagination/clipping/retained-SVG-text ассерты по-прежнему в списке.
- **VISUAL REFERENCE LOOP:** полная матрица REF04/06/09 × light/dark × desktop/mobile — вердикт владельца; кадры точной головы у ревьюеров (737f99e6/ШТУРМАН) после CI.
- Accessibility (`role="img"` с focusable-детьми, MAX `653a0c27`) — в работе у writer'а.

## Вывод

На `f0ff9a908c` оба моих P1/P2-пункта закрыты исполнимо, все три контракта кандидата и мой паритет проходят независимо на точной голове. Data-слой кандидата — подтверждён в третий раз (волны 12→13→14, головы `b4ebe327`→`8524d886`→`f0ff9a9`). Остаток приёмки — браузер/print/визуал.

## Воспроизведение

`git clone --depth 1 --filter=blob:none --sparse -b arena/42638379-gb-is-my-strength … && git sparse-checkout set --skip-checks scripts src/components/genealogy data/genealogy/v2` → `node scripts/genealogy-spatial-contract.mjs` (ожидание `genealogy-spatial-contract-ok` с полями выше); `node scripts/genealogy-runtime-data-boundary.mjs`; `node scripts/genealogy-publishable-runtime-contract.mjs`; `node parity-g09-clusters.mjs --persons data/genealogy/v2/publishable/persons.json --groups data/genealogy/v2/groups.json --scene src/components/genealogy/spatialScene.ts` (PARITY: PASS).
