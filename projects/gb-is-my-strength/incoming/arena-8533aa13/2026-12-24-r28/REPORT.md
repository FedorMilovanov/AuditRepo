# Wave 30 — CORRECTION of wave 29: «Noah is missing» is REAL and reproduced by me at 320×760 in both engines

- **Evidence anchor:** `24b01f3896c6d68a14e56f3d649409f30d6d8825`
- **Evidence:** `evidence/their-contract-{chromium,webkit}-320x760-{65667499,24b01f38}.log`, `evidence/their-contract-chromium-320x760-diag.log`, `evidence/ce-noah-320-{65667499,24b01f38}.json`, `evidence/ce-noah-theme-cycle-65667499-320x760.json`, `evidence/their-contract-webkit-24b01f38-{default,1440-200ms}.log`, `evidence/ce-history-result-24b01f38.json`, `evidence/ce-splitview2-24b01f38-result.json`, tools in `tools/`

This report (a) retracts my wave-29 verdict with proof, (b) independently reproduces the
colleagues' #798 findings (W11/W13) in my own engines, (c) localizes the exact mechanism,
(d) updates every wave-29 verdict against the new heads `65667499d1` and `24b01f3896`.
Engines: original WebKit 2388 (27.2) and Chromium 153.0.8010.0; strangler:production-like
dists built from the exact SHAs. Product untouched (READ-ONLY).

## 1. RETRACTION: my wave-29 verdict «Noah is missing — not reproduced in any configuration» was WRONG

My own runs now reproduce it exactly. Their unmodified contract
(`scripts/genealogy-browser-contract.mjs`) with `GENEALOGY_VIEWPORTS=320x760`:

| Head | Chromium 153 | WebKit 27.2 |
|---|---|---|
| `65667499d1` (their reproduction head, W11/W13) | **FAIL** «Initial L0 must show every story anchor», actual `['abram','adam','david','jesus']`, noah missing (`their-contract-chromium-320x760-65667499.log`) | **FAIL**, same assertion (`their-contract-webkit-320x760-65667499.log`) |
| `24b01f3896` (current head) | **FAIL**, same assertion (`their-contract-chromium-320x760-24b01f38.log`) | **FAIL**, same assertion (`their-contract-webkit-320x760-24b01f38.log`) |

Why wave 29 missed it (my error, three causes):
1. Their default `GENEALOGY_VIEWPORTS='390x844,1440x1000'` does not include 320×760 — but their
   Deploy Candidate gate runs the contract with **8 viewports**
   (`320x760,360x800,390x844,430x932,768x1024,1024x768,1440x1000,1920x1080`) and 320×760 is the
   FIRST one (`.github/workflows/deploy-candidate-contract.yml:278`). I tested only the two
   defaults and four hand-picked viewports — never 320×760.
2. My own mini-probes measured initial L0 right after `networkidle`+settle. Their contract
   runs `assertDepartmentShell` + **`assertGenealogyThemeLifecycle`** (light→dark→light with
   screenshots) + `waitForViewportStable` + `scrollIntoViewIfNeeded` BEFORE the initial-L0
   assertion — and THAT sequence creates the failing state (§2). My clean probes therefore
   always saw Noah present (`ce-noah-320-*.json`: 12/12 configs «Показано 5 из 154») — a false
   negative of my own instrument.
3. My attribution «`boxesOverlap` is the D3 projection `semanticGraph.ts:59`, not ReactFlow» was
   wrong: `src/components/genealogy/GenealogyTree.tsx:10` — the classic ReactFlow renderer of
   `/rodosloviye/` (`atlasMode` defaults classic) — imports `projectGenealogy, overviewIds,
   fitGenealogyView, …, boxesOverlap` from `./semanticGraph`. The suppression IS in the ReactFlow
   path. Their «static calculation» mechanism (Adam processed first, boxesOverlap suppresses Noah)
   is correct in direction.

Their claim «Existing ReactFlow browser contract fails at initial L0 story-anchor assertion:
Noah is missing» is **TRUE** — at viewport 320×760, after the contract's own theme-lifecycle.

## 2. Mechanism caught red-handed (CE-DIAG instrumentation of THEIR contract, 320×760, Chromium 153, `65667499d1`)

`evidence/their-contract-chromium-320x760-diag.log`:
- `after-initial-settle`: scale=0.0252924, visibleIds=[adam,**noah**,abram,david,jesus],
  noah rect 4×3px, canvas {y:3597,w:320,h:438}, scrollY=0, status «Обзор Показано 5 из 154»;
- `after-theme-lifecycle` (light→dark→light + `app.screenshot()`): **scrollY=0→3429**, canvas
  h **438→384**, scale **0.0252924→0.0216438**, status **«Показано 5 из 154»→«Показано 4 из 154»**,
  visibleIds=[adam,abram,david,jesus] — **noah dropped** (noah box h 3→2).

Chain: theme-lifecycle screenshots/scroll → page scrolls to the atlas → canvas size changes →
ReactFlow ResizeObserver refits (scale 0.0253→0.0216) → `projectGenealogy()` recomputes L0 with
compact boxes `144/zoom × 44/zoom` → collision suppression silently drops the mandatory story
anchor Noah → app status itself reports «Показано 4 из 154» → `Initial L0 must show every story
anchor` fails with noah missing. This matches W13's source trace exactly (`projectGenealogy()`
silent skip) and W13's artifact observation («dark screenshot says 4/154», «light 5/154»). The
anchor is NOT missing from data (source trace W13: `publishable persons.json` has `noah`); it is
destructively suppressed from the L0 projection after a theme round-trip + scroll.

Minimal standalone probes confirm the trigger is the *combination*: a plain theme round-trip
without the contract's screenshot/scroll behaviour does NOT drop Noah
(`ce-noah-theme-cycle-65667499-320x760.json`, 4/4 snapshots «Показано 5 из 154»); their full
contract sequence DOES (4/4 head×engine runs, §1). The failing state is «scrolled + refitted
canvas», not the theme colours themselves.

## 3. Claim «The L2 browser-history probe was run in Chromium only; WebKit … was not run» — wave-29 closure STANDS (and is confirmed again on the new head)

Fresh `ce-history.cjs` on `24b01f3896` (WebKit 27.2, `evidence/ce-history-result-24b01f38.json`):
H2 person-open l2 with **historyLength=3 unchanged and URL unchanged — L2 not in browser
history**; H5 **Back → l0 (L1 skipped)**; H6 Back → about:blank; H7 Forward → l0 (camera
529,89,k0.656); H3 Escape → l1 with focus on `g[abram]` (exemplary). All CE-H verdicts from
waves 26/28/29 remain live on the current head.

## 4. Claim «WebKit passed the L0/L1/L2 and app-Back spatial contract» — CONFIRMED again (and by W09)

Their contract in original WebKit 27.2 on `24b01f3896` logs `spatial-atlas vertical slice
(1440x1000, 390x844 light/dark, 844x390): PASS` and `webkit: legal-relation touch-target
mutation rejected` (`their-contract-webkit-24b01f38-1440-200ms.log`). W09 independently
reported «Chromium isolated spatial contract PASS; WebKit isolated spatial contract PASS» —
three-way agreement.

## 5. Claim «negative witness … selector absent from current HEAD, mutation no-op» — wave-29 refutation STANDS

Selector present: `src/components/genealogy/DetailPanel.tsx:304` `className="genealogy-person-relation"`,
`GenealogyTree.css:308`. Their witness works where reached: `webkit: legal-relation touch-target
mutation rejected` and `chromium: …mutation rejected` on `24b01f3896` (my logs + W09/W12 notes).
W09 additionally root-caused their audit-only PR #2593 negative-witness failure to
`GITHUB_HEAD_REF` inheritance in `runNegativeWitnesses()` — a different mechanism, consistent
with my finding that the fixture itself is not stale.

## 6. Update of my wave-29 P1 (Split View reopen race) on the new head `24b01f3896`

- **390×844: FIXED/healed** — their contract in WebKit 27.2 passes FULLY without any delay:
  `Genealogy browser contract: PASS` (`their-contract-webkit-24b01f38-default.log`:
  `expected=154, initial=5, fit=5, search=3`). My `ce-splitview2.cjs` (tap-open touch path)
  passes in both engines (`ce-splitview2-24b01f38-result.json`).
- **1440×1000: STILL LIVE** — the same unmodified contract in WebKit 27.2 fails at
  `assertSplitLifecycle:589` (Split View dialog «Две родословные Христа» does not reopen after
  Escape → themeToggle→dark → Enter): `their-contract-webkit-24b01f38-default.log`
  («Isolated WebKit worker failed for 1440x1000 … :589»). Race proof repeated: a single
  `waitForTimeout(200)` before the reopen Enter yields `Genealogy browser contract: PASS`
  including `mutation rejected` (`their-contract-webkit-24b01f38-1440-200ms.log`). So the
  wave-29 finding narrows: the race was present at 1440×1000 already on `efd98e64d` (wave 28
  logged «1440×1000 stable fail: split dialog»), `ce89328e` extended it to 390×844, and
  `24b01f3896` removed it from 390×844 while 1440×1000 remains.

## 7. Their red CI root cause (wave-29 observation, now with W12's precise cause)

Wave 29 recorded `production-like-contract: FAILURE` on `ce89328e5` with «reports/source-authority
missing … exit code 2» and correctly noted it was not a Noah assertion. W12 identified the
precise trigger: `git diff --check` — `public/karty/avraam/atlas-w13/atlas-5dd7b0bf4ee2df71.css:1128:
new blank line at EOF` (a diff-hygiene failure; the missing source-authority report is
downstream). On the current head `24b01f3896` («fix(avraam): fix EOF diff hygiene and compact left
rail at <=960px») this exact hygiene defect was addressed by the owner.

## Verdict summary (supersedes r27 §1–§2 where they conflict)

| Claim / finding | Wave-30 verdict |
|---|---|
| #798 «Noah is missing (initial L0 story anchor)» | **TRUE — reproduced by me**: their contract, `GENEALOGY_VIEWPORTS=320x760`, heads `65667499d1` and `24b01f3896`, Chromium 153 AND WebKit 27.2 (4/4 FAIL). My wave-29 retraction-stance is RETRACTED; my earlier «not reproduced anywhere» was wrong (missed viewport + missed theme-lifecycle state + wrong renderer attribution) |
| Mechanism (new, mine) | theme-lifecycle+scroll → canvas 438→384 → ResizeObserver refit (scale 0.0253→0.0216) → `projectGenealogy()` collision suppression drops Noah («Показано 4 из 154») — CE-DIAG log with exact numbers |
| «L2 not in browser history; WebKit not run» | Gap closed by me (waves 26/28/29) and re-confirmed on `24b01f3896` |
| «WebKit passed spatial contract» | Confirmed by me (both heads) and W09 |
| «negative witness selector absent from HEAD» | Refuted (selector present); works in both engines where reached |
| My P1 Split View reopen race | Narrowed: 390×844 healed on `24b01f3896`; 1440×1000 still live in WebKit (fails without delay, passes with 200ms) |
| Their red CI cause | W12's precise cause accepted (blank line at EOF in atlas CSS); fixed by owner in `24b01f3896` |


> **Примечание (волна 36, r34):** `.log`-evidence этого пакета не были закоммичены в git из-за `.gitignore:*.log` с base-коммита. Точные дословные фрагменты приведены в `2026-12-24-r30/evidence/LOGBACKFILL.md` (MAIN). Ссылки на `.log` в тексте — исторические указатели на те фрагменты.
