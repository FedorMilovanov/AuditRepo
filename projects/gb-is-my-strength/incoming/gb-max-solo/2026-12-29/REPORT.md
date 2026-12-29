# G09 candidate verification · 2026-12-29 UTC

| Field | Value |
| --- | --- |
| project | gb-is-my-strength |
| source_repo | FedorMilovanov/gb-is-my-strength |
| agent | MAX SOLO |
| date | 2026-12-29 UTC |
| audited_anchor | `43fa248f67549b8226029ee78add5715deccb8a5` |

[Product #2614](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2614#issuecomment-8199959372) is a draft stacked on [#2536](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536) at `462af36f17395d738391245877bba01a5eea9e38`. Product main at verification was `1ff91e9466840ab19ddc2dbca1923fdfc44063ca`. The following results apply only to the child candidate. No production closure, publication approval or change to the 66 active findings follows from this report.

## Reproduction

The runtime was built from `2108034d1e5fe13775a3541597cf68b9fe31167a`. The [final candidate](https://github.com/FedorMilovanov/gb-is-my-strength/commit/43fa248f67549b8226029ee78add5715deccb8a5) changes only the browser contract after that build. On Windows with Node 22 and the pinned Playwright Chromium, all four commands passed.

```powershell
node --experimental-strip-types scripts/genealogy-geometry-contract.mjs
node --experimental-strip-types scripts/genealogy-spatial-contract.mjs
npm.cmd run strangler:build:production-like
$env:GENEALOGY_BROWSERS = "chromium"
node scripts/genealogy-browser-contract.mjs
```

[Browser assertions](https://github.com/FedorMilovanov/gb-is-my-strength/blob/43fa248f67549b8226029ee78add5715deccb8a5/scripts/genealogy-browser-contract.mjs) cover the classic graph at 390×844 and 1440×1000 and the spatial atlas, including short landscape at 844×390. The landscape camera moved −160 px horizontally in empty space. Dragging a node left the camera in place. The mutation that shrinks the legal-relation touch target was rejected.

## What changed

| Finding | Candidate evidence | Boundary |
| --- | --- | --- |
| `GBS-GENEALOGY-EDGE-KEYBOARD-TRAVERSAL` | `assertGraphKeyboard` checks a single tabbable relation and person in the detailed graph, Russian relation labels, Enter and Space for Adam → Seth, Escape to return focus and Tab to Adam. A separate 320×760 Chromium probe passed too. | The earlier long Tab walk on main remains relevant until integration and live verification. |
| `GBS-GENEALOGY-L0-STORY-ANCHOR-NOAH-SUPPRESSED` | The geometry contract found zero overlapping pairs among 155 people. The browser required Adam, Noah, Abraham, David and Jesus together. A 320 px star-view probe also selected Noah by name. | The local narrow probe does not replace the required owner-head checks. |
| `GBS-GENEALOGY-CLASSIC-HISTORY-BACK-EXITS-PAGE` | From Benjamin in the 2D branch, switching to the classic graph and using Back restores the branch, camera, projection and focus. Forward returns to the graph. Repeated toggles keep the same history length. | Candidate-specific evidence only, consistent with [AuditRepo #918](https://github.com/FedorMilovanov/AuditRepo/pull/918). |

## Touch regression and residual gates

At 390×844, centre Jacob and zoom out to 0.28. On `94665e13b` the full Abraham branch selected Kohath under the Perez label. In the compact family the Abraham label opened relation evidence. The Naphtali label in the twelve tribes view did not move the camera. All three probes selected the named person without opening a panel after the fix. The grid also has a case with 330 blocked candidates before available labels.

The [previous run](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52610749091) failed while centring Benjamin. Check the [new three-engine run](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52614255724) by SHA independently. Visual approval, acceptance of the 155-person dataset and publication remain separate decisions.
