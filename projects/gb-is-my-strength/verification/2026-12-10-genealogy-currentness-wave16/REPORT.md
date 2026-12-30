# Genealogy currentness and LEGACY-path reconciliation — wave 16

## Scope and decision

Read-only re-audit of Product genealogy at the latest observed Product `main`, with exact Git-tree paths and the current Product/AuditRepo PR diffs. No Product files were changed.

**No genealogy-to-`LEGACY` move is present on Product main.** The live `/rodosloviye/` route still mounts the classic React Flow app and its 154-person / 181-relation publishable projection. Product #2536/#2614 remain unmerged, owner-rejected foundations; #2632 remains a draft laboratory isolated under `research/component-lab/rodosloviye/`. The current-main Nahor/Bethuel data defect and seven classic-route interaction rows remain open.

This is a **genealogy no-count recheck**, not a second Noah retirement or a new Product closure. Latest AuditRepo main is `a194fc2b18b76e98af3396fc09a451de581cf34a`; it includes wave 15 (#934, `67 → 65`), cycle-26 #932, wave-63 #933, scoped wave-41 #935, wave-64 #937, wave-42 #938, wave-65 #939, cycle-27 #936, separate wave-16 matrix reverify #940, #943’s wave-66 witness that Product #2632 is lab-only, #942’s cycle-28 probe, merged #949’s cycle-29 correction to that lab probe, merged #948’s separate wave-43 Reader/SVG-detach witness, and #952’s wave-68 witness for Product PR #2634, plus #947’s separate wave-17 system-lane reverify, #945’s validator-only worktree-pointer support, #944’s glossary recovery recheck, #950’s unrelated TTS-label witness, #951’s cross-project dependency/security audit, and #953’s separate Milovi School / Legendary Poet dependency audit, plus merged #954’s five-path wave-69 witness of Product PR #2619’s glossary-hydration candidate and merged #955’s wave-44 targeted Reader measurements at the same Product main anchor, merged #956’s wave-70 Drive tactile-bundle / Product #2634 candidate witness, and merged #957’s wave-71 Product #2632 new-head witness. #949 adds candidate-only evidence to the AuditRepo matrix, not Product integration; #948/#950/#951/#952/#953/#954/#955/#956/#957 add no GB genealogy disposition or count change. Merged AuditRepo #954 is in current main as a witness-only record for Product PR #2619. Its captured Product evidence is from Product main `1577c857` and shows #2619 OPEN at head `24aa0b760` with the known Shared Files Guard and new npm-audit failures; this AuditRepo merge is not Product-main integration and does not alter genealogy status or count. It is separate from #944’s Product-current-main glossary recheck. #937 separately admitted the Reader SVG-detach row, moving the overall matrix from 65 to **66**; #938 refined other Reader-row current-state notes, #939 added live-source evidence to that already-admitted row, and #940 reverified/narrowed other cross-lane rows. Merged #936 added current witnesses to four genealogy rows; all remain OPEN. None of #936/#938/#939/#940/#942/#943/#944/#945/#947/#948/#949/#950/#951/#952/#953/#954/#955/#956/#957 changes arithmetic or genealogy disposition. #942’s cycle-28 probe tested the lab’s single-sheet path because the spread dialog was not opened; merged #949 later records the intended dialog path (13 spread pages and a 13-page Chromium PDF), correcting that candidate-only print result. This remains isolated Product #2632 lab evidence, not Product-main integration; the EDGE row stays OPEN. #943’s lab-only witness, #947’s system-lane reverify, #945’s validator-only support, #944’s glossary recheck, #950’s unrelated TTS witness, and #951’s other-project audit each remain distinct. Wave 16 changes no genealogy-row disposition. The assigned branch preserves three narrative-only historical corrections against current main and adds a dated no-count genealogy note to the shared matrix. Current arithmetic is **42 direct + 3 improvements + 1 residual + 20 systems = 66**.

## 1. Current Product tree and live route

Product `main` resolves to `1577c857191c0ca705576b20959d66cd4a7c59e0`, tree `ef894937906ff2f3949258a28f92d65f2acb1583`.

Exact current route/data paths:

- `src/pages/rodosloviye/index.astro` imports `src/components/genealogy/GenealogyTree.tsx` and `data/genealogy/v2/publishable/{persons,relations}.json`.
- `src/components/genealogy/GenealogyTree.tsx` imports `ReactFlow` from `@xyflow/react`.
- Canonical source remains `data/genealogy/genealogy.json`; current projection files are `data/genealogy/v2/publishable/persons.json`, `relations.json`, and `meta.json`.
- The tree has 4,646 recursive path entries. Case-insensitive path-substring counts are 183 containing `genealogy`, 12 containing `rodosloviye`, 195 in their union, and 23 containing `legacy` (these counts include directory entries).

The exact 23 `legacy`-matching tree paths are:

- `audit/reader-579-two-tab/legacy-compat.mjs`
- `data/legacy-reference-ledger`
- `data/legacy-reference-ledger/manifest.json`
- `data/legacy-reference-ledger/references-1.json`
- `data/legacy-reference-ledger/references-2.json`
- `data/legacy-reference-ledger/references-3.json`
- `data/legacy-reference-ledger/references-4.json`
- `docs/LEGACY-SHADOW-RETIREMENT-READINESS-2026-08-06.md`
- `docs/archive/lanes/search-legacy-lazy-init-2026-07-04.md`
- `docs/archive/legacy-audits-retired-2026-07-23.md`
- `docs/refactor-2026/LEGACY_TO_ASTRO_PAGE_MAPPING.md`
- `migration/legacy-reference-path.js`
- `scripts/bible-legacy-authority-regression-test.mjs`
- `scripts/copy-legacy-to-dist.js`
- `scripts/legacy-generators` and `scripts/legacy-generators/cache-bust-source-rewriter-v1.js`
- `scripts/legacy-reference-inventory-audit-contract-test.mjs`
- `scripts/legacy-reference-inventory-audit.mjs`
- `scripts/legacy-reference-path-contract-test.js`
- `scripts/legacy-shadow-retirement-readiness.mjs`
- `scripts/legacy-shadow-wrapper-audit.js`
- `scripts/legacy-source-authority-regression-test.js`
- `scripts/lib/legacy-source-authority.js`

None is a genealogy or `/rodosloviye/` source path. The recursive tree evidence and full exact lists are in `evidence/current-state-facts.json`.

## 2. Mainline and PR-diff check for a move

Product compare windows were checked by exact changed-path list:

| Product compare | Changed paths | Paths containing `genealogy` or `legacy` |
|---|---:|---:|
| `077097203acb57556fc18fbc50c70e0763cafb4c` → `226411435dc5343749f000c1eb2e98833df13a8f` | 142 | 0 |
| `226411435dc5343749f000c1eb2e98833df13a8f` → `1577c857191c0ca705576b20959d66cd4a7c59e0` | 11 | 0 |

Relevant Product pull-request diffs were also inspected at their current heads:

| PR | Current GitHub state | Exact diff result | Disposition |
|---|---|---|---|
| [#2536](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536) | OPEN, non-draft, behind; 44 paths; head `462af36f…`, base `8d88d384…` | Includes `src/pages/rodosloviye/index.astro`, genealogy components, map and contract paths; no path contains `legacy`. It is not merged into current main. | Owner rejected it as a foundation; its candidate witnesses are not resulting-main acceptance. |
| [#2614](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2614) | OPEN, draft; 25 paths; head `43fa248f…`, base `462af36f…` | Includes `data/genealogy/**`, genealogy components and contracts; no path contains `legacy`. It is based on #2536 and is not merged. | Owner rejected it as a foundation; its 155/182 projection is comparison input only. |
| [#2632](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2632) | OPEN, draft; 14 paths; head `4a0ce6f…`, base current main `1577c857…` | All 14 paths are under `research/component-lab/rodosloviye/`; no `src/`, canonical `data/genealogy/`, generator, route, or `legacy/` path changed. | The PR body says the owner rejected #2536/#2614. It calls for a separate integration step after direction selection; its draft is not an integration or release. |

The isolated #2632 candidate checks observed at head `4a0ce6f` (including `Candidate Merge Gate`, `Build and audit production-like candidate`, and `production-like-contract`) were successful. That candidate result does not change the current Product tree. AuditRepo #930’s folio inventory references an earlier #2632 revision `488b0b5`; the later Product delta to `4a0ce6f` changes `README.md`, `plates.js`, and `verify.cjs`, so #930 is not an exact-current-head runtime witness.

## 3. Current-main genealogy data and row boundary

A fresh read of the Product-main blobs confirms:

- Raw genealogy: 154 persons; publishable projection: 154 persons / 181 relations.
- `nahor_serug.children` still contains `terah` and `bethuel`; `bethuel.father` remains `nahor_serug`.
- `terah.children` still references the absent `nahor_haran`.
- The publishable relation `nahor--gen-11-22 → bethuel--gen-22-22` remains; `nahor--gen-11-26` is absent.
- A fresh count finds 59 raw `children` references whose target IDs are absent from the person set.

Thus `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED` remains OPEN. Merged AuditRepo #932 adds cycle-26 evidence and supersession clauses to the matrix’s EDGE and NAHOR rows: its #2632 show-slice demonstrates a candidate navigation result, while the 154/181 control slice excludes the disputed relation by construction. This is useful candidate provenance, not a Product-main repair.

Wave 15 already retired `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` as **candidate-only**, not as a shipped Product fix. The gate run `52647769744` at `f2563e0d5d34a9c5bc4b50456d82306636b30725` passed on tree `ef894937…`, identical to current Product main. Wave 16 confirms that disposition; it does not remove another row. The seven classic-route interaction rows remain OPEN, and no new interaction acceptance is claimed here.

## 4. AuditRepo main and relevant PR status

The live AuditRepo main is `a194fc2b18b76e98af3396fc09a451de581cf34a`, tree `69165c38cff81de0c10a1527de058fd6d578dbb7`:

| PR | Current state | Effect relevant to this recheck |
|---|---|---|
| [#931](https://github.com/FedorMilovanov/AuditRepo/pull/931) | Merged at `dec61c0c…` | Previous wave-62 baseline was 67 after source-link closure. |
| [#934](https://github.com/FedorMilovanov/AuditRepo/pull/934) | Merged at `2cb7a73d…` | Wave 15 closed the map-engine row and retired Noah as candidate-only; matrix became 65 (41 direct + 3 + 1 + 20). |
| [#932](https://github.com/FedorMilovanov/AuditRepo/pull/932) | Merged at `fdec6122…` | Adds the cycle-26 folio evidence, two frame images, and matrix-only candidate supersession clauses; no arithmetic/status change. |
| [#933](https://github.com/FedorMilovanov/AuditRepo/pull/933) | Merged at `856c59c5…` | Final census at Product `1577c857`: 72 runs / 89 checks, zero failures. Its five-path AuditRepo update makes no genealogy-row or count change. |
| [#935](https://github.com/FedorMilovanov/AuditRepo/pull/935) | Merged at `67db8b4f…`; head `54cdb128…` | Eleven AuditRepo paths add scoped wave-41 Reader evidence and matrix brackets; no Product-source paths and no genealogy-row/arithmetic change. Its body headline still says 68, while its report and resulting main record 65 after #934. |
| [#937](https://github.com/FedorMilovanov/AuditRepo/pull/937) | Merged at `ec7dc0c4…` | Wave 64 admits `GBS-READER-THEME-SVG-DETACHED-TARGET-RECONCILE` (`+1 direct`, `65 → 66`) on the unchanged Product main. This is a separate Reader issue, not genealogy evidence. |
| [#936](https://github.com/FedorMilovanov/AuditRepo/pull/936) | Merged at `f6af6e14…`; head `eff5b30a…`, base `62f8ebc8…` | Cycle-27 reverify adds fresh witnesses to SEARCH-KEYBOARD, PANEL, SPLIT, and TOUR (plus a BQ witness); all remain OPEN. `validate` and `preflight` passed at the merged head. The PR body still quotes 65 from before #937; the merge preserves the current 66-unit arithmetic. |
| [#938](https://github.com/FedorMilovanov/AuditRepo/pull/938) | Merged at `af794562…` | Six-path Reader matrix-order pass; no rows closed or upgraded and no genealogy-row change. Its overlay-sync commit carries #937's 66-unit state into resulting main; #938 adds no further count movement. The original PR body headline remains stale at 65. |
| [#939](https://github.com/FedorMilovanov/AuditRepo/pull/939) | Merged at `62f8ebc8…` | Wave 65 adds live-source identity evidence to the already-admitted SVG-detach row (#937): production `reader-preferences.js` matches the defective Product-main blob. No new matrix row, count change, or genealogy disposition change. |
| [#940](https://github.com/FedorMilovanov/AuditRepo/pull/940) | Merged at `5874970a…`; head `d5456906…`, base `f6af6e14…` | Nine-path multi-project wave-16 exact-source/currentness reverify; its GB matrix changes narrow SYS/Chrome/Library/Baptist/Reader rows, not genealogy rows. `validate` and `preflight` passed. Arithmetic remains 66; this is adjacent, non-overlapping evidence for the genealogy recheck. |
| [#943](https://github.com/FedorMilovanov/AuditRepo/pull/943) | Merged at `b9482f35…`; head `21146384…`, base `5874970a…` | Five-path wave-66 independent witness for Product PR #2632: its 14 new Product files are lab-only, with zero `src/` changes and no file overlap with #2536. This AuditRepo addition is a witness note only—not route/data integration—and changes no active genealogy row or count. `validate` and `preflight` passed. |
| [#942](https://github.com/FedorMilovanov/AuditRepo/pull/942) | Merged at `3441bcd2…`; head `d4a09afd…`, base `b9482f35…` | Three-path cycle-28 deep-surface probe of Product #2632’s lab candidate: deep links work in Chromium; the test did not open the spread dialog and therefore exercised the single-sheet print branch (main view 1 page, Jacob view 2). Merged #949 later corrects this lab-only test path to the intended dialog flow (13 sheets / 13-page Chromium PDF), superseding the cycle-28 print conclusion without Product integration or genealogy status/count change. Cycle 28 remains distinct from #936’s cycle-27 re-verification. `validate` and `preflight` passed. |
| [#947](https://github.com/FedorMilovanov/AuditRepo/pull/947) | Merged at `78bcd7a9…`; head `d7ea1840…`, base `3441bcd2…` | Ten-path wave-17 reverify across Milovi_School and GB system lanes. The GB matrix narrows four existing `SYS-*` rows; it changes no genealogy row, disposition, or active count. Product main remains `1577c857`; this is separate system-lane work, not a substitute for the genealogy recheck. `validate` and `preflight` passed. |
| [#945](https://github.com/FedorMilovanov/AuditRepo/pull/945) | Merged at `8bc86f6f…`; head `77be832a…`, base `78bcd7a9…` | Two-path AuditRepo validator fix: accept only Git’s explicit `.git` worktree-pointer format and add a malformed-pointer negative regression. No GB/Product matrix or genealogy changes; `validate` and `preflight` passed. |
| [#948](https://github.com/FedorMilovanov/AuditRepo/pull/948) | Merged #948 at `10addc28…`; head `fa34f3d8…`, base `98477da7…`; `validate` and `preflight` passed | Fifteen-path wave-43 full re-attestation plus a separate browser witness for the existing Reader SVG-detach row. This is Reader evidence, not a genealogy-row recheck or substitute for assigned PR #946; no genealogy disposition/count change. |
| [#944](https://github.com/FedorMilovanov/AuditRepo/pull/944) | Merged at `d6f19454…`; head `277b98f9…`, base `8bc86f6f…` | Four-path wave-17 current-main glossary recovery recheck. `GBS-GLOSSARY-HYDRATION-NETWORK-FAILURE-NO-RECOVERY` remains OPEN; the map-engine positive control remains closed. No genealogy-row or arithmetic change; `validate` and `preflight` passed. |
| [#949](https://github.com/FedorMilovanov/AuditRepo/pull/949) | Merged at `fa7e46b8…`; head `79f57900…`, base `95dc5567…`; `validate` and `preflight` passed | Three-path cycle-29 follow-up for Product #2632’s isolated folio lab. Adds 2D/3D keyboard census and corrects #942’s print test path: the intended spread-dialog route builds 13 `.spreadPage` sheets and Chromium prints 13 pages. This supersedes only #942’s lab-path print conclusion; it does not integrate the candidate into Product main or change the EDGE row’s OPEN disposition. |
| [#950](https://github.com/FedorMilovanov/AuditRepo/pull/950) | Merged at `95dc5567…`; head `8fa21f1d…`, base `d6f19454…`; `validate` and `preflight` passed | Five-path wave-67 witness for Product PR #2633’s TTS speed-label candidate. Its GB matrix change is a witness note only, with 66 active units and no genealogy-row change. Distinct from #936 and all Product #2632 lab genealogy evidence. |
| [#951](https://github.com/FedorMilovanov/AuditRepo/pull/951) | Merged at `98477da7…`; head `aab61727…`, base `fa7e46b8…`; `validate` and `preflight` passed | Fifteen-path wave-18 audit for bible-bot, deep-movie-review, and mp3telegrambot. It contributes no GB genealogy paths or GB row/count change; separate from assigned #946. |
| [#952](https://github.com/FedorMilovanov/AuditRepo/pull/952) | Merged #952 at `d62648f3…`; head `61376e19…`, base `10addc28…`; `validate` and `preflight` passed | Five-path wave-68 witness for Product PR #2634 (map-engine adversarial destroy-path / W13 handoff). Matrix note reports no row/count changes; the new `Node Toolchain Contract` exact-pins failure is candidate/owner evidence, not a GB genealogy disposition. |
| [#953](https://github.com/FedorMilovanov/AuditRepo/pull/953) | Merged #953 at `e683ce63…`; head `d22eae66…`, base `d62648f3…`; `validate` and `preflight` passed | Ten-path wave-19 dependency/advisory audit for Milovi School and The Legendary Poet. The merge has no GB paths and no GB genealogy-row or count change. |
| [#954](https://github.com/FedorMilovanov/AuditRepo/pull/954) | Merged at `8cbe9be2…` (2026-12-30T10:59:27Z); head `5f185b32…`, base `e683ce63…`; `validate` and `preflight` passed | Five-path wave-69 witness record for Product PR #2619’s glossary-hydration candidate. The captured Product snapshot was OPEN at head `24aa0b760…` on Product main `1577c857`; its known Shared Files Guard and new `npm-audit` failures remain candidate-only evidence. #954 is merged into AuditRepo, not Product; no Product-main integration, genealogy disposition, or active-count change. Separate from merged #944’s Product-current-main glossary recheck and from wave-16 genealogy. |
| [#955](https://github.com/FedorMilovanov/AuditRepo/pull/955) | Merged at `ce9ca66c…` (2026-12-30T11:05:14Z); head `e0b8e957…`, base `8cbe9be2…`; `validate` and `preflight` passed | Fifteen-path wave-44 targeted Reader measurement at Product main `1577c857` (expanded-host occlusion, all-rates badge/pill geometry, and series-settings theme path). It updates existing Reader evidence only: no closure, genealogy-row disposition, or active-count change. Separate from wave-16 genealogy and not a substitute for PR #946. |
| [#956](https://github.com/FedorMilovanov/AuditRepo/pull/956) | Merged at `c1918d56…` (2026-12-30T12:19:24Z); head `d5a716db…`, base `ce9ca66c…`; `validate` and `preflight` passed | Five-path wave-70 integrity witness for the owner-provided Drive tactile bundle and Product PR #2634 candidate delta. The bundle MANIFEST says the #2632 folio package is not in Product main or deployed and awaits owner; the #2634 candidate head `330074559` is hosted-green, not Product-main acceptance. Witness note only; no genealogy disposition or active-count change. |
| [#957](https://github.com/FedorMilovanov/AuditRepo/pull/957) | Merged at `a194fc2b…` (2026-12-30T13:52:43Z); head `7de988b8…`, base `c1918d56…`; `validate` and `preflight` passed | Five-path wave-71 witness of Product PR #2632’s new head `a6ceba375` (17 lab files, zero `src/`, still a draft on exact Product-main base) and the separate #2536→#2614 draft stack. Product main/live unchanged; candidate remains lab-only, with no genealogy-row disposition or count change. |
| [#922](https://github.com/FedorMilovanov/AuditRepo/pull/922) | OPEN, non-draft, behind; head `1754a503…`, base `8bc86f6f…` on `arena/72d45781-auditrepo`; `validate` and `preflight` passed at queried head | Thirteen paths cover a broad resulting-main refresh plus a separate wave-16 Chrome-label check and program-currency update; its matrix edit concerns that Reader accessibility row, not genealogy dispositions. The base predates #944/#949/#950/#951, and the Chrome-label note overlaps merged #940. Treat as adjacent work, not a duplicate of this genealogy-only recheck or a substitute for #946. |
| [#929](https://github.com/FedorMilovanov/AuditRepo/pull/929) | OPEN, dirty/conflicting; head `b61c9975…` | Forensic proposal; not a current Product integration. |
| [#930](https://github.com/FedorMilovanov/AuditRepo/pull/930) | OPEN, draft, behind; head `6500429f…` | Frame folio only; bound to an earlier Product #2632 revision as noted above. |

During evidence refresh, the assignment said `pr_open`, but the exact assigned ref `arena/4e10987e-auditrepo` had no active PR. GitHub showed only its earlier PRs #786 and #896, both merged; the pre-refresh remote tip was `6ec951e8`. PR #946 was then opened on this same assigned branch against `main`. After #943, #942, #947, #945, #944, #950, #949, #951, #948, #952, and #953 advanced main to `e683ce63`, merged #954 advanced AuditRepo main to `8cbe9be2`, #955 to `ce9ca66c`, #956 to `c1918d56`, and #957 to `a194fc2b`. This no-count refresh merged current main locally as `f4691178eb2e3a56df742edfa32a85c4e6d51750` and pushed the five-artifact refresh as `32991bf2972b750f328427f35e913272317c96ce`. GitHub verified PR #946 is OPEN and unmerged on the assigned ref, based on `a194fc2b`; its merge state is clean and all five changed paths are the wave-16 artifacts. `validate` and `preflight` passed on that pushed head (runs [52809690758](https://github.com/FedorMilovanov/AuditRepo/actions/runs/52809690758) and [52809690617](https://github.com/FedorMilovanov/AuditRepo/actions/runs/52809690617)). No other branch or PR substitutes for #946. Related open PRs #922, #929, #930, and #941 use other branches; #935–#940, #942–#945, and #947–#957 are merged on other branches.

## 5. Matrix and promotion guardrails

- Latest main count: **42 direct + 3 improvements + 1 residual + 20 systems = 66 active units**. Wave 16 adds a dated currentness note to `verified/MASTER_BUG_MATRIX.md` but changes no genealogy-row disposition. The separate #937 admission accounts for the 65→66 overall change; #938, #939, #940, #942, #943, #944, #945, #947, #948, #949, #950, #951, #952, #953, #954, #955, #956, and #957 do not add further units. Merged #949 adds only a candidate-lab witness/correction; Product-main disposition and the active count remain unchanged.
- The Noah candidate-only retirement and map-engine closure were already recorded in merged wave 15; do not apply them again. #937's SVG-detach row and #939's live-source witness for that same row are separate Reader work, not genealogy evidence.
- Nahor/Bethuel remains OPEN; the seven React Flow interaction rows remain OPEN. Merged #936's cycle-27 witnesses corroborate four of those rows but close none; #938's Reader matrix-order changes, #939's live-source witness, #940's separate matrix reverify, #943's #2632 lab-surface witness, #942's cycle-28 probe, #947's system-lane reverify, #945's validator-only fix, #944's glossary recheck, #950's unrelated TTS-label witness, and #951's other-project audit also changes no genealogy disposition; merged #954's Product-candidate witness, #955's Reader measurements, and #956/#957's Product-candidate witness records likewise change no genealogy disposition. Merged #949 adds candidate-only keyboard evidence to the EDGE row and corrects the lab print probe, but does not change Product-main disposition.
- The assigned branch's three historical matrix corrections retain the exact wave-58/59 distinction: `52553050977` is the single Pages deploy; `52558041663` is the separate witness-ledger run. The wave-59 paragraph records the closed promotion lane, and the wave-10 paragraph records its hosted-pointer chronology. These corrections and the wave-16 note do not alter active-row status or arithmetic.
- Product remains read-only. No new owner sign-off, live browser acceptance, physical-device verification, or screen-reader acceptance is claimed.

## Evidence file

`evidence/current-state-facts.json` records the Git tree, public-file blob SHAs, exact path inventories and compare lists, current Product/AuditRepo PR refs, checks, and the raw/publishable data counts used above.

## AuditRepo validation

- `python3 scripts/validate_audit_repo.py` — PASS.
- `python3 scripts/check_matrix_coverage.py --project projects/gb-is-my-strength --verbose` — PASS: 66 active IDs, 0 closed / 66 open rows; 1,493 evidence files, 544 historical files, 1,124 legacy/archive IDs, 129 registry entries; 0 direct-witness gaps, 0 historical-only active IDs; 2,301 evidence-only IDs are non-blocking.
- `python3 -m json.tool projects/gb-is-my-strength/verification/2026-12-10-genealogy-currentness-wave16/evidence/current-state-facts.json` — PASS.
- `python3 scripts/check_artifact_admission.py --changed-paths <tracked paths changed against latest main>` — PASS.
- `python3 scripts/check_artifact_admission.py --audit-tracked-sidecars` — PASS (`16` sidecars).
- Full local validate-workflow checks (Python compile; structure, artifact-admission, workflow-syntax, repository-validator, scaffold, and ref-retirement regression/checks) — PASS.
- Focused wave-16 Product path/data, current-main count, all seven genealogy-prefixed OPEN-row status fields against latest main, historical-boundary, #922/#940/#942/#943/#944/#945/#947/#948/#949/#950/#951/#952/#953/#954/#955/#956/#957 overlap, assignment resolution, exact five-artifact scope, `git diff --check`, and exact-ref PR #946 OPEN/unmerged/base/head/check assertions — PASS.
