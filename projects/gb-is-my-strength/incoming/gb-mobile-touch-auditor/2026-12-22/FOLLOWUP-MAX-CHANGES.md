# Follow-up — changes by MAX since the main report (2026-12-22)

This addendum supersedes only the "current Product state" facts in `REPORT.md` where MAX's work has moved
them. The main report's anchors and measurements stand. No Product file was modified by this agent; no MASTER
row was added or changed.

## 1. What actually changed

| Surface | State at main report | State now |
|---|---|---|
| Product `main` | `c0200e45` (2026-12-19) | **Unchanged** — still `c0200e45`. Nothing MAX did landed on `main`. |
| Product PR #2575 (Gill settings touch targets) | head `f373e901`, CI green except lane-collision `guard`, BEHIND | **Unchanged** — same head `f373e901`, `mergeable: MERGEABLE`, `mergeStateStatus: BEHIND`, only failing check is `guard` (43 checks total). |
| Product PR #2525 (W57 annotations / selection safety) | head `7fd57bba` | **Same head** `7fd57bba`; re-run today (all sampled checks pass). |
| Product PR #2583 (Gill controls / W57 mobile baseline) | head `b9f10dd8`, stacked on #2525 | **Same head** `b9f10dd8`, `mergeStateStatus: UNSTABLE`, **one failing check: `interactive-audit`** (23 checks total). |
| Product PR #2584 (docs only) | not yet present | **New**: `audit/READER-MAX-CHECKPOINT-5695C98-REVIEW-2026-12-05.md` (+38 lines). Read-only MAX checkpoint review. Its body still quotes an older #2583 head (`78a85d0d`) — stale vs. the current `b9f10dd8`; harmless, but do not use it as the current-head witness. |
| AuditRepo | branch `arena/be43bc09-auditrepo` at `d925768` | **Unchanged** locally and on the remote (only the untracked `incoming/gb-mobile-touch-auditor/` from this audit). MAX's AuditRepo work lives on other branches; nothing was merged into this branch. |

## 2. The `interactive-audit` failure on #2583 — reproduced locally, narrowed, not yet explained

CI job `interactive-audit` (run `51066156268`, job `157680056534`) failed at step
"Runtime interactive audit with durable evidence". Job logs and the uploaded evidence artifact could **not** be
downloaded from this sandbox (`blob.core.windows.net` is outside the allow-list; `gh run view --log-failed` and
`gh run download` both fail with EOF), so the failing guard is not directly observable. Instead, the exact head
`b9f10dd8` was built locally (Node 22.23.4, `strangler:build:production-like`, exit 0) and the runner chain
(`scripts/interactive-audit-runner.js`) was re-run guard by guard with a Playwright `PLAYWRIGHT_BROWSERS_PATH`
shim pointing at Chromium 153:

| Guard | Local result on `b9f10dd8` |
|---|---|
| `reader-share-copy-outcome-contract.cjs` | **PASS** 12/12 |
| `reader-print-preflight-contract.cjs` | **PASS** 5/5 |
| `interactive-audit.js` | **PASS** (59 pages · 11 series · 6 quizzes … "Interactive audit passed") |
| `hermenevtika-regression-guard.mjs` | **PASS** 97/97 |
| `scripture-tooltip-projection-browser-test.mjs` | **PASS** (needs `BASE=http://127.0.0.1:<port>`; default `4179` is a local-server port, not `AUDIT_BASE`) |
| `chrome-label-focus-traversal-contract.mjs` | **PASS** (9 surfaces) |
| `home-ambient-cls-contract.mjs` | **PASS** (74 checks) |
| `nagornaya-justification-contract.mjs` | **PASS** (150 profiles) |
| `standalone-reader-layout-guard.mjs` | **PASS** 184/184 |
| `reader-controls-a11y-browser-contract.mjs` (#2583's own contract) | **PASS** 597/597 checks, 82 cases |

**Every Chromium-runnable guard passes.** The guards that could not be run here all require **WebKit**:
`reader-share-browser-outcome-contract.cjs`, `reader-mobile-print-lock-browser-contract.cjs`,
`w121-search-contract.mjs`, `homepage-resume-browser-contract.mjs`,
`series-quiz-source-handoff-browser-contract.mjs`, `lot-publication-browser-contract.mjs`,
`home-design-audit-pro.mjs` (webkit half). The CI failure is therefore either a **WebKit-only guard failure** on
`b9f10dd8` or an infrastructure flake (server/Pagefind startup) — this sandbox cannot distinguish the two, and
this addendum does **not** claim a product defect from it. The next auditor with WebKit access should re-run the
runner chain on `b9f10dd8` and record the first failing guard.

## 3. Regression of this audit's measurements on #2583 head

`probe1` (census + Gill settings sheet) was re-run against the #2583 dist (`evidence/probe1-2583.jsonl`) and
diffed against the `c0200e45` baseline (`evidence/probe1.jsonl`):

- **Gill settings sheet geometry is byte-identical**: 20.98×13 / 33.89×21 / handle 48×3.77 at 320/390/430/dark,
  and landscape handle 48×1.66 with the font row at y 408.8. **The admitted defect and the landscape finding
  (§4.2 of the main report) survive #2583 unchanged** — #2583 does not touch `GillReaderSettingsSheet`.
- **Census counts are identical** on all 12 route/viewport combinations (totals, under-24, thin-44) except
  one: `#mobSpdBadge` (Gill speed badge, "Выбрать скорость, сейчас 1×") is now enumerated at **28×44**,
  `hitSelf=true`. It was absent from the baseline census (the Gill badge then measured through a different
  render path). 28×44 is ≥24×24 and matches MAX's #2584 note that the compact **24×44 rate hit target is
  explicitly asserted by the candidate's own contract** — consistent with the reader-controls contract passing
  597/597 above. **Not a defect.**

## 4. Updated dispositions

1. **#2575 remains the only fix candidate** for the admitted Gill sheet row; still BEHIND main, still blocked
   only by the lane-collision `guard`. Merge decision stays with its lane owner.
2. **#2583 is UNSTABLE** (interactive-audit red) — do not treat its 597/597 reader-controls result as "all
   green". The red check is narrowed to the WebKit-only guards or infra (§2); resolving it is a prerequisite
   for the W57 baseline landing, not something this mobile audit can certify.
3. **Landscape finding (§4.2) is unaffected** by #2583 and should be extended into the admitted row's closure
   boundary as proposed in the main report.
4. **#2584's checkpoint note is consistent** with this audit on the speed-chip-over-Play behaviour (intentional,
   contract-asserted) and on the Hermenevtika speed badge (44×44). Its head reference (`78a85d0d`) is stale.
