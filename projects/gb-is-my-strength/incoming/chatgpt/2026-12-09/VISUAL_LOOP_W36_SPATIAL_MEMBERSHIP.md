# W36 — usable spatial model for G09, not raw-draft admission

Source Product main 6519eb63146b59e29b765a512f4fd9c65e35823a. G09 first candidate unchanged 45fcdb436e14a1014d50590d2dce0941e8d9bfea at check. #707 merged; #2506 live P0 closure independently reported in Product #2479 comment 7546505728 (not our own browser run). W35 source review remains open for current candidate. Exact source link prefix: https://github.com/FedorMilovanov/gb-is-my-strength/blob/6519eb63146b59e29b765a512f4fd9c65e35823a/

## Recover composition without admitting historical raw data
July interface spec §1/4 and engine contract §2 specify semantic zoom and anchor continuity. Existing data/genealogy/v2/build/layout-l0.json contains 24 nodes (10 spine +14 mega), 23 edges, six era bands, bbox 1360×1388. All ten spine IDs exist in publishable persons. Current theme.ts COSMIC_ANCHORS contains five; semanticGraph.ts filters/collides them, no actual mega nodes. Original layout is a draft and edge semantics/counts not publication authority. Original reference image files were not re-opened W36; this wave reads the original plans and layout data, not artistic approval.

## Exact source computation
Fetched actual src/components/genealogy/publishableAdapter.mjs and data/genealogy/v2/publishable/{persons,relations,gospel-sequences}.json plus data/genealogy/v2/groups.json and build/layout-l0.json at anchor. Executed adapter as JS by removing module export keywords, otherwise exact source, and calling adaptPublishableGenealogy({persons,relations}). 154 adapted people, 170 materialized parent links. Input relations: 170 parent,10 spouse,1 legal-parent. Legal-parent stays non-topological. Adapted era counts: creation2,antediluvian11,postdiluvian28,patriarchs42,kings36,exile30,incarnation5. No person admission changed.

Historical cluster member ID intersection with publishable IDs (not approval of heuristic classification):
| group | historical | admitted intersection |
|---|---:|---:|
| antediluvian-patriarchs |25|14|
| nations-of-noah |63|25|
| abraham-descendants |764|102|
| ishmaelites |19|0|
| esau-edom |17|1|
| tribes-12 |12|12|
| levites |266|10|
| priests |61|3|
| house-of-david |173|70|
| return-from-exile |583|0|
| matthew-1 |42|42|
| luke-3 |76|76|
| lords-relatives |4|0|
| disciples-apostles |14|0|

355 membership occurrences /143 unique persons; 121 appear in multiple groups; all ten spine anchors also in groups. Eleven admitted identities absent from all historical groups: eve,canaan,rahab,ruth,rebekah,bethuel,leah,rachel,laban,bathsheba,tamar. Old groups are not a partition. Counter must refer to the current group definition and admitted members; do not sum overlapping memberships, present duplicates as separate people, or create false parent paths. Raw membership metadata explicitly phase1-draft heuristic; intersection alone does not establish editorial qualification.

## Distinguish collection types using current authority
BFS through adapted children only (exclude root, deduplicate visited): Abraham 102 reachable, exactly matches draft intersection; David 69 reachable, draft 70 includes root; Levi 8 reachable, draft 10 includes root and Mary outside current reachable topology. This is a graph measurement, not independent historical/theological verification. Distinguish graph traversal, textual sequences and contextual collections. Mt42/Lk76 occurrences and distinct IDs each, shared16, union102, exact set agreement with historical clusters. Follow published sequence authority and its non-biological-parent caveat.

Suggested first coherent L1: 12 actual adapted persons with father=jacob: Judah,Reuben,Simeon,Levi,Issachar,Zebulun (mother Leah); Joseph,Benjamin (Rachel); Dan,Naphtali,Gad,Asher (mother null in runtime). All twelve IDs match the draft tribes membership. Use as Jacob's sons, not a claim about territorial allotment or new maternal facts. Keep current valid relation inspector and L2, expand real identities and preserve anchor/camera on return. Do not equate group membership with a parent link. Empty groups can be explicitly unavailable or omitted; never show raw-draft counts as navigable admitted people. Proposed implementation direction not owner approval. Actual render, original/current/candidate comparison, both themes, short landscape, full branch->person->evidence->return remain required.

Reproduction: for each g in groups.clusters use new Set(g.members.filter(id=>publishableIds.has(id))); count occurrences per id across groups, calculate union. Map publishable id -> v1Id for comparison against adapted children reachability. Traverse queue from root with visited initialized to root, add each new child to visited and result. For Gospel sets use occurrences.map(o=>o.personId), compare set symmetric difference (0 in both). All computed by executing actual adapter and current JSON, not synthetic genealogy.
Handoff: https://github.com/FedorMilovanov/gb-is-my-strength/issues/2479#issuecomment-7547519273. No Product writes, second runtime, new MASTER, raw corpus admission, fresh build/browser or visual PASS.
