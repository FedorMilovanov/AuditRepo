# Wave 29 — independent verification of #798 Atlas claims on PR #2536 head `ce89328e`

- **Evidence anchor:** `ce89328e53d2552bac290bc383e298a52255f7cf`
- **Evidence:** `evidence/ce-noah-result.json`, `evidence/ce-noah-l2-result.json`, `evidence/ce-noah-l2-chromium-result.json`, `evidence/ce-noah-zoom-result.json`, `evidence/ce-splitview2-result.json`, `evidence/ce-history-result-ce89328e.json`, `evidence/their-contract-*.log`, `evidence/wk-ce89328-200ms-try*.log`, `evidence/ci-facts-ce89328e.txt`, tools in `tools/`

Context: AuditRepo issue #798 «audit(gb): close evidence review of 106 genealogy relations»
(open, 0 comments) contains Atlas claims in my lane (Spatial Atlas / Genealogy / Browser
Engineering). This report verifies each one independently. Engines: original WebKit 2388
(27.2) and Chromium 153.0.8010.0. Builds: `strangler:production-like` dist of PR #2536 head
`ce89328e5` and of GB MAIN snapshot `782b3734` (their stated scope). Product repository
untouched.

## 1. Claim «Existing ReactFlow browser contract fails at initial L0 story-anchor assertion: Noah is missing» — NOT REPRODUCED IN ANY CONFIGURATION

a) L0 inventory (`tools/ce-noah.cjs`, WebKit 27.2, dist `ce89328e5`): Noah IS present in L0 of
BOTH renderers — ReactFlow `/rodosloviye/`: 154 nodes, «Ной» @711,2073 fs14, «Адам» @722,1996
fs14, transform `scale(0.042635)`; SVG `?atlas=svg`: «Ной» @675,2046 fs15. See
`evidence/ce-noah-result.json`.

b) Exact replay of their assertion (`tools/ce-noah-l2.cjs`, mirror of
`genealogy-browser-contract.mjs:1393–1396` + `measurePersonViewport:464`): click
`.react-flow__node[data-id="noah"]` → wait `data-genealogy-level=2` → `visibleIds.includes('noah')`.
WebKit 27.2 on `ce89328e5`: 1440×1000 — selector count=1, `[data-id="noah"]` exists (7×5px
@721,2086, display:block, visibility:visible, opacity:1), Adam/Noah centre distance 77px,
scale=0.042635, click → level=2, **noahVisible=true (12 visible)**; 390×844 — scale=0.030968,
click → level=2, **noahVisible=true (2 visible)**. See `evidence/ce-noah-l2-result.json`.

c) Cross-engine control (`tools/ce-noah-l2-chromium.cjs`, Chromium 153.0.8010.0):
1440×1000 — selector count=1, noah exists visible, scale=0.0426351, click → level=2,
**noahVisible=true (12 visible)**. See `evidence/ce-noah-l2-chromium-result.json`.

d) Same scenario on THEIR MAIN scope `782b3734`: Chromium 153 — noah exists visible, click →
level=2, **noahVisible=true (12)**; WebKit 27.2 — **noahVisible=true (12 / 2)**.
(Logs in §1d reproducible with the same tools; MAIN build `782b3734` built locally.)

e) Full matrix (`tools/ce-noah-zoom.cjs`): initial L0 on `/rodosloviye/` — ALL FIVE story
anchors `['adam','noah','abram','david','jesus']` visible, visibleCount=154, in 8/8
configurations (Chromium 153 and WebKit 27.2 × 1920×1080, 1280×800, 1440×1000, 390×844);
`anchorsMissing=[]` everywhere; noahBox 5×3…8×5px; fitView scale 0.0291–0.0480. See
`evidence/ce-noah-zoom-result.json`.

f) Their own full contract, unmodified (`scripts/genealogy-browser-contract.mjs`,
`GENEALOGY_BROWSERS=chromium`, injected executablePath only): «Genealogy browser contract: PASS»
on `ce89328e5` at 1440×1000 and 390×844, AND on MAIN `782b3734` at 1440×1000 — each log
contains `expected=154, initial=5, fit=5` (i.e. five story anchors visible on initial L0) and
«Initial L0 must show every story anchor» passes. See `evidence/their-contract-chromium-ce89328.log`,
`evidence/their-contract-chromium-ce89328-390.log`, `evidence/their-contract-chromium-main782b3734.log`.

Verdict: the reported «Noah is missing» failure is not reproducible on `ce89328e5` nor on
their MAIN snapshot `782b3734`, in either engine, in either their own contract or a faithful
replay of the exact assertion. It is not present in the current PR head.

## 2. Their «static calculation» does not match measurements; boxesOverlap is the D3 projection, not ReactFlow

They state: «Adam and Noah share x-center, centers 122px apart, L0 boxes at zoom 0.26 are
169.23px high; Adam processed first and boxesOverlap suppresses Noah». Actual measurements
(§1b/§1e): fitView scale is 0.0291–0.0480 (never 0.26), L0 boxes are 5–8×3–5px (never
169.23px), Adam/Noah centre distance on screen is 77px at 1440×1000 (they are vertically
separated, x-centre 740 vs 725), and all 154 nodes are visible in L0 — nothing is suppressed.
Also, `boxesOverlap` is used by the D3 projection `projectGenealogy`
(`src/components/genealogy/semanticGraph.ts:59`, imported by `GenealogyTree.tsx:10,610`),
NOT by the ReactFlow renderer of `/rodosloviye/` where the failing assertion lives. Their
static model appears to describe a different renderer state than the one actually shipped.

## 3. Claim «The L2 browser-history probe was run in Chromium only; WebKit … was not run» — GAP CLOSED (now run, current head)

Fresh `tools/ce-history.cjs` run in original WebKit 27.2 on `ce89328e5`
(`evidence/ce-history-result-ce89328e.json`): H0 initial l0 (camera 529,89,k0.656,
historyLength=2) → H1 cluster open l1 (url `…?atlas=svg&cluster=abraham-descendants`,
historyLength=3) → H2 person open l2, **historyLength still 3 and url unchanged — L2 is not
represented in browser history** → H3 Escape → l1, focus restored to `g[abram]` (exemplary)
→ H4 reopen l2 → H5 **browser Back → l0 (L1 skipped)** → H6 Back → `about:blank` → H7 Forward
→ l0 (camera 529,89,k0.656, original). So their Chromium finding «browser Back jumps to L0;
L2 is not represented in browser history» is now confirmed in WebKit on the current head
with exact numbers (previously confirmed by me on `16929cb` and `efd98e64d`, waves 26/28).
This also re-confirms my CE-H verdicts from wave 28 on the new head: Back skips L1 (LIVE),
camera on app-Back preserved, focus-to-BODY on history Back (LIVE), Esc exemplary.

## 4. Claim «WebKit passed the L0/L1/L2 and app-Back spatial contract» — CONFIRMED

In my runs of their unmodified `scripts/genealogy-browser-contract.mjs` in original WebKit
27.2, the spatial phase passes on both heads: log line
`webkit spatial-atlas vertical slice (1440x1000, 390x844 light/dark, 844x390): PASS`
(`evidence/their-contract-webkit-efd98-now.log`, `evidence/their-contract-webkit-ce89328-retry.log`).
Note: their separate `scripts/genealogy-spatial-contract.mjs` is a Node-only logic contract
(imports TS modules, no browser); the browser-level L0/L1/L2 + app-Back spatial contract is
this phase inside `genealogy-browser-contract.mjs`.

## 5. Claim «stale touch-target negative-witness fixture: injects 20px CSS into `.genealogy-app .genealogy-person-relation`, selector absent from current HEAD, mutation no-op, 44px guard never fires» — NOT CONFIRMED

The selector IS present in current HEAD: `src/components/genealogy/DetailPanel.tsx:304`
(`className="genealogy-person-relation"`) and `GenealogyTree.css:308`
(`.genealogy-app .genealogy-person-relation`). Their negative witness WORKS where the run
reaches it: Chromium 153 on `ce89328e5` and on MAIN `782b3734` — log line
`chromium: legal-relation touch-target mutation rejected` (the 44px guard fires and rejects the
mutation). In WebKit the witness fails «for the wrong reason», but NOT because the mutation is
a no-op: the recorded actual error is a preceding failure — `assertSplitLifecycle
(genealogy-browser-contract.mjs:589)` Split View dialog «Две родословные Христа» 30s timeout —
so the guard is never reached in WebKit. The real mechanism is §6.

## 6. NEW FINDING (P1): `ce89328e` introduces a WebKit-specific race — Split View reopen after dark-theme toggle

Their contract in original WebKit 27.2, 390×844 (isMobile), current head `ce89328e5`:
**fails 4/4 runs** — twice at `assertSplitLifecycle:589` (reopen dialog «Две родословные
Христа» after Escape → `#themeToggle` → dark → Enter on opener «Сравнить Мф/Лк» never appears)
and twice as `negative witness failed for the wrong reason` whose recorded actual error is
the same `:589` timeout (`evidence/their-contract-webkit-ce89328.log`,
`their-contract-webkit-ce89328-retry.log`). Baseline: the SAME unmodified contract on previous
head `efd98e64d` in the same engine/viewport: **PASS 2/2** (wave 28 log in r26 package +
`evidence/their-contract-webkit-efd98-now.log`). Cross-engine: Chromium 153 on `ce89328e5`:
**PASS 2/2 at both viewports** (no race).

Race proof: adding a single `await page.waitForTimeout(200)` before the reopen Enter in their
contract makes the whole WebKit run pass **2/2** on `ce89328e5`
(`evidence/wk-ce89328-200ms-try1.log`, `wk-ce89328-200ms-try2.log`: «Genealogy browser contract:
PASS», including `webkit: legal-relation touch-target mutation rejected`). Instrumented
`page.evaluate()` before the Enter also «heals» it once — classic timing/race signature.

Mechanism (static): `ce89328e` «wave-1 UI & responsive polish» adds a ResizeObserver-driven
`workspaceHeight` update in `SpatialAtlasView` (+12 lines) and 44px hero-action buttons in
`RodosloviyeBody.astro` (+43); on `themeToggle` → dark the re-render/observer cycle in WebKit
now overlaps the immediate Enter and the dialog open is lost. User-facing effect: a keyboard
user in WebKit who toggles the theme and immediately presses Enter on «Сравнить Мф/Лк» may not
get the dialog. Their own comment in `pressFocused` («ReactFlow is replacing the same controlled
node during WebKit renders») shows they already know this family of WebKit render races.

## 7. Their own CI on `ce89328e` is red — but not because of Noah

`evidence/ci-facts-ce89328e.txt` (gh api, 2026-12-23): `production-like-contract: completed
FAILURE`, `witness: FAILURE`, plus `capture`/`metadata-ssot-closure` FAILURE on head
`ce89328e5`. Annotations of the red `production-like-contract` job (158995600144, run
51452024872): «No files were found with the provided path: reports/source-authority»,
«reports/source-authority-publication.log. No artifacts will be uploaded.»,
«Process completed with exit code 2.» — i.e. the red check is a source-authority publication
failure (exit code 2), NOT a «Noah is missing» assertion. On previous head `efd98e64d` all
check-runs were success (verified wave 28, r26 §4). Their own «wave-1 UI & responsive polish»
commit turned their CI red.

## 8. Tools and reproducibility

All probes run against local strangler:production-like dists built from the exact SHAs; their
contract was executed unmodified except (a) injected executablePath via an ESM shim for
Playwright 1.65.2 (original WebKit 2388 / 27.2 launcher) and @sparticuz/chromium 153.0.8010.0
+ the pinned Debian 12 runtime bundle, and (b) in the §6 race-proof runs, one documented
200ms delay (restored afterwards; probe clone only). No file of the Product repository was
modified. Engines and versions are recorded inside each result JSON.

## Verdict summary for #798 Atlas claims

| #798 claim | Verdict |
|---|---|
| ReactFlow contract fails «Noah is missing» (L0 story anchor) | NOT reproduced (2 SHA × 2 engines × 4 viewports; their own contract PASS incl. `initial=5`) |
| Static calculation (zoom 0.26, 169.23px boxes, 122px centres, boxesOverlap suppresses) | Contradicted by measurements (scale 0.029–0.048, boxes 5–8×3–5px, Δcentres 77px); boxesOverlap is D3 `semanticGraph.ts:59`, not ReactFlow |
| L2 browser-history probe not run in WebKit | Gap closed: WebKit 27.2 on `ce89328e5` — Back→L0, L2 not in history (historyLength stays 3), Forward→L0 |
| WebKit passed the L0/L1/L2 and app-Back spatial contract | Confirmed (their contract, WebKit, both heads) |
| Negative witness «selector absent from HEAD, mutation no-op, guard never fires» | Not confirmed: selector present (DetailPanel.tsx:304, GenealogyTree.css:308); Chromium witness rejects mutation; WebKit failure is caused by the §6 race |
| (new, not claimed) | `ce89328e` WebKit race: Split View reopen lost after themeToggle→dark (4/4 vs 2/2 PASS on `efd98e64d`; healed by 200ms wait; Chromium unaffected); their CI red on `ce89328e5` (source-authority publication, exit code 2) |


> **Примечание (волна 36, r34):** `.log`-evidence этого пакета не были закоммичены в git из-за `.gitignore:*.log` с base-коммита. Точные дословные фрагменты приведены в `2026-12-24-r30/evidence/LOGBACKFILL.md` (MAIN). Ссылки на `.log` в тексте — исторические указатели на те фрагменты.
