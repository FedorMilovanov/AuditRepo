# W32–W35 — independent delivery review, first G09 increment

## Continuity
W25–W31 intake #702 merged at 06e208132a3f2c0088cac4c133bf098f3bda48b9. W32–W34 preserved in its independent review comments:
- W32: https://github.com/FedorMilovanov/AuditRepo/pull/702#issuecomment-7540735858 — exact donor recovery, three intermediate-page candidates.
- W33: https://github.com/FedorMilovanov/AuditRepo/pull/702#issuecomment-7540937665 — bounded preservation recheck.
- W34: https://github.com/FedorMilovanov/AuditRepo/pull/702#issuecomment-7541198891 — MAPS geometry and Naphtali source review; detailed MAPS handoff https://github.com/FedorMilovanov/gb-is-my-strength/pull/2454#issuecomment-7541198367.
These dated findings are not new independent defects or current production verdicts.

## W35 — delivery and G09
Product main 6519eb63146b59e29b765a512f4fd9c65e35823a. #2506 merged af4d3430eea9b4d63d9af1c4462c94ecce806725; #2505 merged 6519eb63. Intent authority: docs/GENEALOGY-DEVELOPMENT.md §4.1 on current main. Active MAX candidate 45fcdb436e14a1014d50590d2dce0941e8d9bfea; actual four-file delta in existing mixed-history branch. Author build 113 pages/checks and independent four-file git merge-file transfer are attributed reports, not our build. See #2479 comments 7541588294 and 7541659184.

Independent source review: entry/return links, same mounted runtime, native SplitView reuse are useful first progress. semanticGraph.ts blob e43ef415ea536c95a667e6d34710e37ca056b1cd exactly same as main: no actual new expandable spatial L0/L1 model. Four-file delta does not deliver whole §4.1. index.astro 49–62 hash handlers; 112–134 fixed inset workspace + blanket hiding body siblings; 136–151 fallback min-height760. Same-document navigation is not inherently invalid but must meet deliberate route/state/lifecycle and workspace contract, not certify a CSS overlay as flagship.

### New candidate witness: cold loading exit
Isolated Chromium 144.0.7559.96 via Python Playwright, copied candidate geometry and fallback text/markup (not compiled Astro, React runtime or production); global border-box and Georgia 16px/1.75, body margin0, candidate fallback padding/grid/height/min-height, text styles and workspace declarations, hash handler copied. Set content then set location.hash to genealogy-workspace. Measured anchor bounds + elementFromPoint(center):
- 390×844: top465.578125 bottom509.578125, exit hit.
- 844×390: top413.578125 bottom457.578125, no hit.
- 667×375: top410.390625 bottom454.390625, no hit.
- 844×316: top413.578125 bottom457.578125, no hit.
Main computed display:none all cases. Default content-box fixture also fails three landscape cases. Source-derived geometry risk, not actual hydration failure measured. Ensure exit reachable on loading/error; test slow/failed hydration in existing native browser suite. No raw image or full build claimed.
Source-only: GenealogyTree.tsx 104–108 derives comparison open from hash, 588 toolbar and 677 onClose mutate state only; URL can disagree. Resize logic 176–196 resets search-selected zoom to1.2 on size change; mounted instance does not prove exact camera preservation. Unify navigation and camera state in existing owner scope, do not add another engine or branch.
Handoff to implementation owner: https://github.com/FedorMilovanov/gb-is-my-strength/issues/2479#issuecomment-7546539580. Positive first increment, not artistic acceptance. Require clean scoped candidate, full original/current/candidate path, actual frames, themes, short landscape, clusters and evidence. Do not copy entire mixed-history branch.

## W35 — diagnostic evidence integrity
SYSTEM #2511 exact b9ce48f1a0b93ec311db44aeed7686e0df11ad32. Source review confirms attempt-specific directories, best PNG selection, page closure, captureFailed and exit2 even warn-only, plus settled animation pause instead of cancellation; workflow executes existing browser fixture. This materially addresses VL48 and runner portion of VL47; standalone visual-parity-baseline.js unchanged, incomplete-summary fixture issue not independently closed. No full candidate run or artistic acceptance. Handoff https://github.com/FedorMilovanov/gb-is-my-strength/pull/2511#issuecomment-7546540988.

No Product files changed by reviewer. No new MASTER, no duplicate matrix, no release authorization. New intake only because #702 already merged; existing owner lanes remain the implementation authorities.
