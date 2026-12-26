# GB Spatial Atlas — QUALITY FIRST: исследование архитектуры и направления разработки

Дата: 2026-12-10. Автор: G09 COORDINATOR (ChatGPT). Тип: source-grounded strategic synthesis / owner-direction handoff; не Product implementation, не новый MASTER и не параллельный прототип.
Audited anchor (Product): [87d00bc91a6a06e649b95b2e4ac3500c2779c48d](https://github.com/FedorMilovanov/gb-is-my-strength/tree/87d00bc91a6a06e649b95b2e4ac3500c2779c48d). AuditRepo anchor: 21ab23888c67bc1280015add0a9c658f257737d2. Состояние относится к этому срезу, не заменяет актуальный GitHub readback.

## 1. Решения владельца и пределы

- Максимальное долгосрочное качество генеалогии; собственный SVG-first GenealogyEngine. Действующий ReactFlow сохраняется до подтверждённого паритета и приёмки нового движка.
- Стратегия QUALITY FIRST распространяется на географические карты и карту связей сайта. Единая визуальная система и повторно используемые примитивы, не единый принудительный renderer.
- 3D-карта с шарами в разделе русского баптизма — прежде всего красивый, интересный творческий эксперимент; не обязательный практический инструмент. Сохранить характер и текущую реализацию, не навязывать 3D другим разделам, не превращать дальнейшее развитие 3D в блокер базового атласа.
- Имена Бога / HOREB: перспективные самостоятельные лаборатории, а не существующие маршруты GB. Сохранять самостоятельность и оригинальные исходники.
- Предложения TimelineEngine, переиспользуемых компонентов диаграмм, связи с биографиями и конфессиями — перспективные направления, не авторизация на параллельные PR/массовую миграцию.

Реальные рабочие поручения: [G09 owner direction](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581036452), [MAX W428](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581213185), [G09 QUALITY FIRST](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581734536), [MAPS living plan](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2446#issuecomment-7581733337). Эти Product threads — рабочие точки координации, этот документ — исследовательское обоснование, не замена ownership.

## 2. Где сохраняется результат

- AuditRepo incoming: этот доказательный срез и решения/ссылки. Отдел разработок: существующий [Prototype Lab](https://github.com/FedorMilovanov/AuditRepo/blob/main/references/PROTOTYPE_LAB.md) и [PR #544](https://github.com/FedorMilovanov/AuditRepo/pull/544). Не создавать второй каталог; после интеграции этой записи добавить ссылку через владельца текущего каталога.
- Product: [GENEALOGY-DEVELOPMENT](https://github.com/FedorMilovanov/gb-is-my-strength/blob/main/docs/GENEALOGY-DEVELOPMENT.md), [G09 #2520](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520), [docs/atlas/README.md](https://github.com/FedorMilovanov/gb-is-my-strength/blob/main/docs/atlas/README.md), [#2446](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2446). Согласование текущих контрактов за designated integrator.
- Research: source dossiers and editorial authority. No promotion by renderer, no copying mutable Product state into AuditRepo. Existing MASTER/PROGRAM/WORK_QUEUE remain canonical under DOC_MAP; no duplicated matrix.

## 3. Source inventory and applicability

Inventory from full Product git tree (not truncated), route-search-policy.json (113 routes, 104 indexed). Ten thematic map routes, two indexed (Avraam/Ishod) and eight noindex at anchor. Index policy not permission to promote drafts.

| Surface | Existing source and authority | Recommendation |
|---|---|---|
| /rodosloviye/ | src/components/genealogy/*; data/genealogy/v2/publishable | Primary client; custom SVG-first engine and migration |
| /karty/ and individual geographic routes | karty/_engine/map-engine.js; data/atlas; route.json; coordinate-spaces.json | Evolve existing MapEngine; no second map engine |
| /map/ research relations | src/lib/relations/engine.mjs; src/runtime/atlas-runtime.js; AtlasBody.astro; data/relations.json, links-graph.json, series.json | Primary client; preserve compiler and typed article relationships, improve graph presentation later in authorized scope |
| Kings/prophets chronology | data/atlas/generated/timeline-kings-prophets.json | Future specialized timeline view; 43 kings,21 prophets,13 emperors,23 events in generated snapshot; chronology/source issues still under review |
| /konfessii/russkij-baptizm/ | _build-tools/konfessii-baptizm/reconciled-app; native Astro wrapper and iframe; Three.js/R3F/react-force-graph-3d | Optional visual experiment; preserve, not mandatory engine migration |
| /baptisty-rossii/ | data/baptisty-rossii-visual-atlas.json | Ten local SVG diagrams marked production; candidates for shared visual primitives, not blanket replacement |
| /biografii/, /konfessii/ | Native Astro section components | Potential historical timeline/network views; no confirmed migration assignment |
| Article diagrams | LotFamilyDiagram, LotJourneyDiagram, LawsonTimelineOverview, GillEditorialAtlas, GillSpravochnikSectionTimeline, article-strategic-map.js | Reuse lightweight static SVG/HTML and interaction patterns; no full engine for tiny diagram |
| Names of God / HOREB | AuditRepo [#538](https://github.com/FedorMilovanov/AuditRepo/pull/538) and [#543](https://github.com/FedorMilovanov/AuditRepo/pull/543) | Existing lab projects; preserve originals; radial semantic view possible; not current GB route |
| Print | scripts/lib/sheet-engine.js, atlas-build-sheet.js, atlas-export-sheet.js | Vector-first publishing using authoritative geometry; maintain dedicated composition |
| Reader, TTS, search, ordinary navigation/forms | Existing Reader/Astro runtime | Integrate by links/contracts only; do not migrate to spatial renderer |

Source presence is not live browser proof. Do not equate noindex with broken or catalog counts with currently visible nodes. relations.json has 27 authored entries; links-graph.json 21 nodes / 87 edges, not the compiled runtime total; compiler integrates series and other sources.

## 4. Technology research / choice

| Technology | Intended role | Limit / decision |
|---|---|---|
| Own TypeScript SVG scene + D3 zoom/interpolate | Genealogy target, shared semantics only where proven | Full geometric freedom; implement lifecycle, focus, accessibility, culling, motion and tests |
| React Flow 12/13 | Current working fallback and comparison | Existing package 12.12.1 range at earlier source read; proposed #2404 13.0.3. Update not migration prerequisite. No numerical superiority claim |
| ELK.js | Candidate for complex L2 hierarchical layout, preferably precomputed | Compare actual family fixtures against Dagre; not automatic art direction |
| Dagre | Current detailed layout, useful baseline | Preserve verified relationship routes until alternative is proven |
| AntV G6 / G6Lite | Comparative graph rendering/LOD reference | Not selected dependency; check real feature fit and licenses before adoption |
| yFiles | Industrial layout and UX reference | Commercial license; not approved acquisition |
| PixiJS, Canvas, WebGL/WebGPU, Sigma | Optional acceleration research | GPU only after realistic measured SVG bottleneck; no initial dependency or 3D by default |
| Three.js | Existing optional Baptist 3D visualization | Retain separate runtime; no forced port |
| D3 Geo, GIS/QGIS/mapshaper | Geographic data/projection preparation | Coordinate authority and rights; distinguish map family, approximate and uncalibrated scale |

Research anchors: [D3 zoom](https://d3js.org/d3-zoom), [ELK](https://eclipse.dev/elk/), [elkjs](https://github.com/kieler/elkjs), [React Flow performance](https://reactflow.dev/learn/advanced-use/performance), [G6](https://g6.antv.antgroup.com/), [yFiles examples](https://live.yworks.com/demos/), [PixiJS](https://pixijs.com/), [ZMLT](https://arxiv.org/abs/1906.05996), [TimeNets](https://idl.uw.edu/papers/timenets). Links are technical research entrypoints, not a claim that the latest releases were independently benchmarked in Product. Historical July byte/FPS estimates are not December measurements. No artificial ranking scores.

## 5. Recover, adapt, retire

### Genealogy
- Recover original [July Claude strategy](../../claude-genealogy-atlas-strategy/2026-07-11/REPORT.md), [July milestone](../../claude-genealogy-atlas-strategy/2026-07-14/REPORT.md), [engine contract](https://github.com/FedorMilovanov/gb-is-my-strength/blob/87d00bc91a6a06e649b95b2e4ac3500c2779c48d/docs/GENEALOGY-ENGINE-CONTRACT-2026-07-11.md), REF04/06/09 and layouts under scripts/genealogy-build/lib/layout-l0.mjs, layout-l1.mjs, layout-l1-lineages.mjs. July standalone atlas is historical, not production authority.
- Preserve publishableAdapter, current search disambiguation, focusGraph, gospelSequences, SplitView, DetailPanel, RelationshipInspector, folded-path/edge evidence and validated accessibility behaviors. 154 canonical IDs ↔154 unique v1 IDs; nine ref corrections in #2519 preserved. No raw 3056 person admission. Ten nonempty clusters, 355 admitted memberships,143 distinct admitted people,11 outside all clusters; four empty clusters and 76 nations with zero admitted members. Recompute from current sources. No fabricated points or counts.
- July 10 anchors and 14 clusters → 10 anchors and 10 nonempty clusters. RISMER content bbox 1280×1308 →1020×1150, ~30% less area. Desktop calculated fit .744; independent mobile composition required. Source geometry, not rendered successor. Distinguish the nine spine connections (five direct, four folded, one folded contains legal-parent) from direct biological claims.
- Replace legacy 5-anchor suppression oracle with semantic overview invariants and actual scene; retain topology/source/gesture tests. No blanket hidden nodes, second camera or fixed-frame animation. SVG text, cancellation, screen-space labels, focus, minmap, back/forward, responsive composition.
- Historical W45 SHA 51476ba113334aace87885ecb4151bde58c2bd3f was reachable via former branch head 716560175be9f51f120527c79ac2acc2f22e2eb9 before squash. [Archive/ownership blocker](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581812468): designated branch disappeared; retained-ref ancestry must be independently verified or restored by authorized integrator. Do not recreate as new implementation branch by inference.

### Maps
- Current MapEngine ~4042 lines at source anchor: preserve load/normalize/mount/cleanup, route capabilities, story/tour/place navigation, URL state, theme, viewBox conversion, declutter and hit targeting, minimap, authored route overlays, archaeological panel, fallback. Avraam native Astro uses shared runtime; historical legacy flagship not current renderer. Preserve signature art only by selective review.
- Keep existing coordinate-space authority, separate projection families, approximate vs uncalibrated scale, non-point corridor semantics and archaeological review HOLD. #2448 resolver/export work and #2454 non-point runtime are candidates at anchor, not merged features. Keep existing ownership and correctness integration independent.
- Sheet-engine (~1252 lines), art/typography/glyphs, existing export and RISMER #2462 evidence reusable after rights, geometry, effective route and render-input verification. Avoid contradictory print vs runtime authority.
- Sources: [Atlas contract](https://github.com/FedorMilovanov/gb-is-my-strength/blob/main/docs/ATLAS-CONTRACT-2026-07-10.md), [flagship architecture](https://github.com/FedorMilovanov/gb-is-my-strength/blob/main/docs/MAPS-FLAGSHIP-ARCHITECTURE-2026-06-18.md), [existing plan #2446](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2446).

### Relations / timeline / other
- Keep compiler (engine.mjs) and domain relation kinds; no second graph authority or confusion between article relations and kinship. Improve overview grouping and semantic zoom, meaningful labels, focus and graph/list parity; later authorized vertical slice only.
- Timeline needs interval precision, calendar, competing chronology models, phase-specific regnal coregencies and source-qualified dates; do not treat current generated dates as newly certified. BEROEA/Research [#667](https://github.com/FedorMilovanov/Research/pull/667), [#672](https://github.com/FedorMilovanov/Research/pull/672); existing Research handoff, not new mass-data mutation.
- Baptist 3D preserve original creative character; useful lightweight 2D visualizations remain separate. Ten diagrams: Kura route, Shtunda network, 1884 split, Petersburg influence, conscience decision tree, Soviet night, ВСЕХБ, Initiative Group, underground press, source matrix. Their registry marks production, no fresh browser audit claimed.

## 6. Shared architecture and delivery

Use shared primitives only after two concrete clients demonstrate matching semantics: theme tokens, typography, screen/world coordinate conversion contracts where compatible, cancelable motion, input/focus lifecycle, label/collision primitives, SVG/export helpers, accessibility patterns. Different coordinate systems and data adapters remain separate. No speculative monolithic Knowledge Core, mega-engine, duplicate registry or universal interface that forces all clients to use one renderer.

- E0/E1 G09: actual route candidate, one internal temporary switch, 10 anchors/10 real thematic clusters + Jacob discovery + inspector return, independent responsive geometry.
- E2 L1/L2: actual twelve sons, separate mobile composition, accurate typed relations and evidence, Abraham and Gospel comparison.
- E3 parity: search, identity, filters, focus, keyboard/touch, tour, mini-map, back, deep links, print. No new public demo route. E4 controlled replacement only after parity/visual acceptance and rollback plan.
- Geographic vertical slice: existing correctness lane closure, Avraam/Ishod reference quality, separately validate Mediterranean family, propagate only verified shared changes; preserve author-specific map style.
- Relations next: bounded actual /map/ semantic overview candidate from existing compiler and route owner; verify graph/list, search, navigation, evidence, responsive labels. Not a new active writer assignment.
- Chronology, optional visual experiments, diagrams follow after concrete owners, source authority and justified reuse. Independent lanes may proceed without blanket HOLD.

Quality targets, not results: desktop 60 FPS, mobile 40–60 FPS, frame-time percentiles and long tasks under same browser/hardware; 154 real admitted persons, 3056/10000 synthetic stress (not admission). Exact SHA screenshots 1440×1000,390×844,844×390, light/dark, short landscape, real route and gestures, keyboard and reduced motion, source/rights contracts, WCAG 2.2 AA goal with actual checks. Compare against original refs and current baseline. SVG/PDF with real text and same authoritative geometry. Owner visual acceptance separate from CI; no fabricated green results or benchmark claims.

## 7. Coordination / owner boundaries

- G09: existing sole writer arena/a380967a was designated, but [ref disappearance/ownership blocker](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581812468) after #2519 squash requires SYSTEM MAX to confirm active access or explicitly hand off to one successor. Do not infer agent active from branch name. No confirmed new implementation in inspected open PR list.
- RISMER A03: independent geometry/interaction/print; [baseline](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7579975801), [geometry](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581484726), [identity](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581522425), [optimized layout](https://github.com/FedorMilovanov/gb-is-my-strength/issues/2520#issuecomment-7581654244). No duplicate renderer.
- BASALISK/MERIDIAN: graph/data/identity review; TACTILE: mobile/accessibility review; VISUAL REFERENCE LOOP: original-art direction and actual route review. Roles are requested, not proof of accepted task or current activity.
- MAPS MAX: existing #2446 plan and active lanes #2445/#2466/#2454/#2448; no second geographic engine. GNOMON and research reviewers preserve source and projection authority.
- SYSTEM MAX: sole designated integration/ownership decision, archival preservation, exact release gate. G09 COORDINATOR tracks actual delivery and hands off evidence; no competing writer.
- Relations, timeline, diagram and lab owners to be explicitly identified in their existing scopes before implementation; 3D optional. No universal new multi-agent bureaucracy.
- API/local-first, no needless paid/metered tools; actual site and direct evidence preferred.

## 8. Evidence limits

This is architecture research, not delivered runtime or completed visual certification. Full tree + selected source inspection, not browser audit of all 113 routes. No new comparative renderer benchmark, no measured performance promise, no independently verified latest-version ranking. Research PR merge is not Product adoption. Existing branch ownership and current main must be checked again before edits. No source mutation by this intake.
