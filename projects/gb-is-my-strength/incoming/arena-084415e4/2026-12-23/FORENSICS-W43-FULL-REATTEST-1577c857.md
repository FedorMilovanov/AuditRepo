# FORENSICS-W43 — full re-attestation @ Product `1577c857` + SVG-detach theme witness (HEB `arena-084415e4`, 2026-12-29)

Product `main` is unchanged since the wave-41 anchor (`1577c857191c`, re-verified this wave via GitHub API; wave-41 production-like dist re-served, clone HEAD re-verified `1577c857191c`). AuditRepo `main` moved during the interval (`62f8ebc`, PR #939): colleague waves 64–65 admitted and live-witnessed `GBS-READER-THEME-SVG-DETACHED-TARGET-RECONCILE` (matrix 65→66); the ten lane Reader rows were untouched by those deliveries. This wave therefore does two substantive things and no ritual re-runs of already-measured-at-head legs:

1. **First FULL harness at anchor `1577c857`** — F2/F3 legs were carried from `22641143` (wave-40) by blob identity since wave-41; they are now measured at the current head in both engines, converting those carries into same-head measurements.
2. **Real-browser reproduction witness for the colleague SVG-detach row** — until now that row's browser evidence was the owner's repro @`63c832e92` plus source-identity persistence @`1577c857` (waves 64–65). This wave taps the actual SVG `<path>` in both engines @`1577c857` with negative controls.

No lane row is closed or upgraded. Arithmetic unchanged by this wave: **42 direct + 3 improvements + 1 residual + 20 systems = 66 active units** (colleague admissions #937/#939 carried as-is).

## 1. Harness — full run both engines @`1577c857`

Consolidated harness `repro/reader-findings-repro.mjs` (wave-38 settle patch committed), `FINDINGS=F1,F2,F3,F4,F5`, Chromium 158 (sparticuz) and WebKit 27.2 (Playwright WebKit 2388) separately. Receipts `evidence/w43/harness-chromium.json` + `harness-webkit.json`; 5 frames byte-unique against the whole tracked artifact corpus kept in `screenshots/w43/` (45 further engine frames were exact duplicates of w27–w41 receipts and were not re-admitted, per artifact-admission policy).

| finding | Chromium | WebKit | note |
|---|---|---|---|
| F1 header-label geometry | 4/4 reproduced, 0 errored | 4/4, 0 | |
| F2 bottom-edge BTOC coverage | **4/4 @`1577c857` (first measurement at this anchor)** | **4/4** | converts wave-40 carry |
| F3 upward-drawer scoping | **3/4 @`1577c857`** (kak leg `studyHostPresent=false` premise) | **3/4** | converts wave-40 carry; wave-39 kak time-series stands |
| F4 badge geometry incl. paper | 6/10 reproduced (paper 6/6; control predicate false by design) | 6/10 (paper 6/6) | exit-1 shape expected, not a failure |
| F5 keyboard focus walk | 2/2 | 2/2 | |

HEADER-LABEL tap probe (`probe43-header-{chromium,webkit}.json`, probe41 semantics): **8/8 PASS both engines** — same-anchor re-run, mechanical boundary unchanged; owner visual acceptance remains the sole boundary.

## 2. Theme SVG-detach witness (probe43-theme, both engines)

Method: sandbox `/tmp/w43/probe43.mjs`; routes `/rodosloviye/` (owner repro route) and series Gill route; viewport 390×844, touch; real `mouse.click` at the SVG path centre after `elementFromPoint` verification; state read = `html.dark`, legacy `localStorage.theme`, canonical `gb:reader-preferences:v1.theme`; reload persistence check; edge-click and keyboard-Space negative controls after storage reset.

**Result — defect REPRODUCED @`1577c857` in both engines** (identical readings):

| step | Chromium | WebKit |
|---|---|---|
| path tap hit element | `<path>` inside `.gb-fc-theme` (16×16 at 342,36 in 44×44 button) | same |
| after path tap | `darkRoot=true`, legacy=`dark`, **canonical=`light` (not written)** | same |
| after reload | **canonical=`light` → page reverts to light** | same |
| edge-click control (button corner, outside path bbox) | canonical=`dark`, persists after reload | same |
| keyboard Space control | canonical=`dark`, persists after reload | same |

This is the exact mechanism of `GBS-READER-THEME-SVG-DETACHED-TARGET-RECONCILE` (detached `<path>` target → `closestLegacyThemeControl` miss → early return → canonical key never written), now browser-witnessed at the current anchor on the owner's repro route, with both negative controls isolating the defect to the detached-target path. On the series route at 390px `.gb-fc-theme` is absent from the initial DOM (recorded; toggle presumably lives in the closed mobile menu there) — the shared `js/reader-preferences.js` blob is route-independent.

Matrix action: dated witness bracket appended to that row (witness only — row ownership, status, and closure boundary unchanged; the composedPath fix + post-fix persistence proof remain the owning lane's boundary). Receipts `evidence/w43/probe43-theme-{chromium,webkit}.json`; frames `screenshots/w43/{chromium,webkit}-theme-rodosloviye-after-path-tap.png`.

## 3. Matrix changes (this wave)

All in `verified/MASTER_BUG_MATRIX.md`:

1. Header note `2026-12-29 wave-43 full re-attestation + SVG witness` (inserted after the wave-42 note; arithmetic 66 on colleague admissions, unchanged by this wave).
2. Dated wave-43 brackets on all ten lane rows recording the §1 same-head measurements (F2/F3 carry conversions called out per row).
3. Dated witness bracket on `GBS-READER-THEME-SVG-DETACHED-TARGET-RECONCILE` (§2; no status/scope change).

No rows added, removed, closed, or re-counted by this lane. `CLOSURE_LEDGER.md` / `MATRIX_ID_ALIASES.json` untouched.

## 4. Not changed / not claimed

- No owner visual acceptance declared (umbrella, HEADER-LABEL, OCCLUSION boundaries remain owner-gated).
- W57 `canFold` re-witness still triggers only if Product PR #2622 merges (still OPEN draft @`9377cbd9`, unchanged this wave).
- The SVG-detach fix itself is NOT implemented or verified here — only reproduced. Post-fix persistence proof belongs to the fix delivery at the resulting head.
- AuditRepo PR #897 still OPEN @`4bac1c822363`; kak point already answered by wave-39 committed time-series.

## 5. Gates

- `python3 scripts/check_matrix_coverage.py` — PASS (66 active units).
- `python3 scripts/validate_audit_repo.py` — PASS.
- `python3 scripts/check_artifact_admission.py --changed-paths <list>` — PASS (see PR).

Evidence: `evidence/w43/` (7 JSON: 2 harness + 2 header-probe + 2 theme-probe + combined-wrapper), `screenshots/w43/` (5 unique frames).
