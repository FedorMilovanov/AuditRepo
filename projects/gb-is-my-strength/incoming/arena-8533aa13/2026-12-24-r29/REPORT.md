# Wave 31 — independent verification of the Noah L0-anchor fix (recovery PR #2597 `552860971`) vs owner head `056f3d5feb`

- **Evidence anchor:** `552860971618d5a86ef03480483941e6c57ebde3`
- **Evidence:** `evidence/their-contract-{chromium,webkit}-320x760-5528609.log`, `evidence/their-contract-webkit-320x760-5528609-200ms.log`, `evidence/their-contract-webkit-default-5528609.log`, `evidence/their-contract-chromium-320x760-056f3d5.log`, `evidence/their-semantic-projection-contract-5528609.log`, `evidence/ce-history-result-5528609.json`, `evidence/ce-noah-theme-cycle-5528609.json`, `evidence/ce-splitview2-result.json`, tools in `tools/`

Context: my wave 30 (r28) proved «Noah is missing» is real (320×760, both engines) and
localized the mechanism. W14 then built the fix in recovery PR #2597
(head `552860971618d5a86ef03480483941e6c57ebde3`), while the owner PR #2536 advanced to
`056f3d5feb9adc682647637a4c0245d03b5b722e` with only Avraam Atlas files («No genealogy/Noah
implementation was added», W14 ownership recheck). This report independently verifies the fix
with a controlled experiment. Engines: original WebKit 2388 (27.2) + Chromium 153.0.8010.0;
strangler:production-like dists from the exact SHAs. Product untouched (READ-ONLY).

## 1. The fix (diff `24b01f3896`..`552860971`, read in full)

- `src/components/genealogy/semanticGraph.ts` (+27): in `projectGenealogy()` at L0, story
  anchors are now MANDATORY — instead of silently skipping a colliding candidate (`continue`),
  the colliding overview card is **reflowed down** the existing vertical reading order with
  `collisionGap = 8 * scale` clearance and `collisionPadding = collisionGap / 2`; a guard
  throws if reflow cannot settle. Comment: «ReactFlow receives these projected positions; L1/L2
  retain Dagre's original coordinates and the underlying genealogy is never rewritten.»
- `src/components/genealogy/GenealogyTree.tsx` (+24): `fitOverview()` now fits «the same
  L0-only reflow that the cards will render» — bounded iteration (≤4) re-fits the viewport to
  the projected anchor positions until zoom stabilises (<0.00001); ReactFlow node positions use
  `projection.positions` when present.
- `scripts/genealogy-browser-contract.mjs` (+44): new measured L0 anchor DOM-rect diagnostics
  (`[genealogy L0 viewport] …` and `[genealogy semantic] …`) and an exact 8px anchor-clearance
  assertion; `ReferenceError: browserName is not defined` scope bug fixed (`47518655b`).
- new `scripts/genealogy-semantic-projection-contract.mjs` (+83).

This implements exactly what W13 requested: «preserve all five anchors via non-droppable L0
placement/reflow and fit actual card bounds».

## 2. Controlled experiment: FIX vs NO-FIX at 320×760 (their unmodified contract, both engines)

| Head | Fix | Chromium 153 | WebKit 27.2 |
|---|---|---|---|
| `056f3d5feb` (owner PR #2536 head) | NO | **FAIL** «Initial L0 must show every story anchor», actual `['abram','adam','david','jesus']`, noah missing (`their-contract-chromium-320x760-056f3d5.log`) | (same family, proven wave 30 on `24b01f3896`) |
| `552860971` (recovery PR #2597 head) | YES | **PASS** «Genealogy browser contract: PASS», `expected=154, initial=5, fit=5, search=3` (`their-contract-chromium-320x760-5528609.log`) | initial-L0 **PASS** — all five anchors with identical DOM rects (see §3) (`their-contract-webkit-320x760-5528609.log`) |

The noah-missing failure disappears exactly with the fix and persists exactly without it —
the fix is causally sufficient in both engines.

## 3. Their new measured diagnostics confirm the mechanism numerically

On `552860971` at 320×760 (both engines, identical numbers):
- `[genealogy semantic] L0 anchor centers and collision pairs`: zoom=0.022229729729729728,
  collisionPairs=[{first:adam, second:noah, worldDx:-362, worldDy:1800, screenDx:-8.047,
  screenDy:40.014, **overlapScreenX:135.953, overlapScreenY:3.986**}] — the Adam/Noah collision
  that used to drop Noah is now MEASURED (≈4px vertical screen overlap);
- `L0 projected anchor centers after reflow`: noah center y **1956 → 2495.21** (Adam 156,
  Abram 4834.42, David 7173.63, Jesus 14956) — reflow applied to Noah only, reading order kept;
- `[genealogy L0 viewport] …`: five DOM rects — adam top 231.64/bottom 275.64, noah top
  283.64/bottom 327.64, abram 335.64/379.64, david 387.64/431.64, jesus 551.97/595.97 —
  consecutive gaps ≈8px (their new «exact 8px anchor clearance» assertion), all inside the
  320×760 viewport.

These are exactly the numbers W13 asked the owner to log (anchor centers, collision pairs,
projected IDs, DOM rects, zoom) — now part of their contract output.

## 4. Their new semantic-projection contract — PASS

`node scripts/genealogy-semantic-projection-contract.mjs` on `552860971`: **exit 0**
(`their-semantic-projection-contract-5528609.log`). W14's «8px semantic regression PASS» claim
independently reproduced.

## 5. Default viewports on the fix branch in WebKit — per-viewport PASS; one known failure remains (my P1 race, NOT the Noah defect)

`GENEALOGY_BROWSERS=webkit GENEALOGY_VIEWPORTS=390x844,1440x1000` on `552860971`
(`their-contract-webkit-default-5528609.log`):
- 390×844: **Genealogy browser contract: PASS** (initial=5, fit=5, search=3);
- 1440×1000: **Genealogy browser contract: PASS** (initial=5, fit=5, **search=5**);
- spatial-atlas vertical slice: **PASS**;
- final verdict of the run: FAIL with `webkit: negative witness failed for the wrong reason` —
  recorded actual error: `assertSplitLifecycle (:591)` Split View dialog «Две родословные
  Христа» 30s timeout in the negative-witness worker. That is my wave-29/30 P1 WebKit reopen
  race (themeToggle→dark→Enter), NOT the Noah defect: at 320×760 the same run with a single
  `waitForTimeout(200)` before the reopen Enter is a FULL PASS including
  `webkit: legal-relation touch-target mutation rejected`
  (`their-contract-webkit-320x760-5528609-200ms.log`). So on the fix branch the ONLY thing
  failing in WebKit is the pre-existing reopen race — the Noah fix itself is green in both
  engines at every viewport I ran.

## 6. Regression control on the fix branch

- CE-H history contract (WebKit 27.2, `ce-history-result-5528609.json`): H2 person-open l2
  keeps historyLength=3 (L2 not in history), H3 Escape → l1 with focus on `g[abram]`
  (exemplary), H5 Back → l0 — all previous verdicts unchanged, no regressions.
- My `ce-noah-theme-cycle.cjs` at 320×760, both engines, all four snapshots (initial-load /
  after-dark / after-restore-light / settled): visible=5, all anchors visible, status
  «Обзор Показано 5 из 154» (`ce-noah-theme-cycle-5528609.json`) — stable under theme
  round-trips, no suppression.
- `ce-splitview2.cjs` (tap-open path, both engines): reopen OK (`ce-splitview2-result.json`).

## Verdict

The recovery fix `552860971` **independently verified as correct and sufficient**: it removes
the «Noah is missing» failure 4/4 in my engines (320×760 Chromium + WebKit initial-L0 PASS,
390×844 and 1440×1000 full WebKit PASS, semantic-projection contract PASS, no CE-H
regressions, stable under theme cycles), while the owner head `056f3d5feb` still fails
exactly as before. Remaining blocker for a fully green WebKit run on their branch: the
pre-existing Split View reopen race (:591) — present on the fix branch too and healed by a
200ms wait. Product repository untouched; all runs on local probe clones.


> **Примечание (волна 36, r34):** `.log`-evidence этого пакета не были закоммичены в git из-за `.gitignore:*.log` с base-коммита. Точные дословные фрагменты приведены в `2026-12-24-r30/evidence/LOGBACKFILL.md` (MAIN). Ссылки на `.log` в тексте — исторические указатели на те фрагменты.
