# FORENSICS-W42 — matrix-order wave @ Product `1577c857` (HEB `arena-084415e4`, 2026-12-29)

Ordering pass over the ten lane Reader rows in `verified/MASTER_BUG_MATRIX.md`, made necessary by two rows whose operative cores still described pre-fix symptoms while their true (narrowed) boundaries lived only in bracket tails. **No row is closed or upgraded this wave**; two operative cores are clarified in place (dated CURRENT STATE leads, original admissions preserved below them for provenance), one row's scope is explicitly confirmed, and the umbrella row's state at the current anchor is bracketed. Arithmetic unchanged: **41 direct + 3 improvements + 1 residual + 20 systems = 65 active units**.

## 1. Orientation (live MAIN, both repos)

- AuditRepo `main` = `67db8b4f972e` (Merge PR #935 — wave-41). No newer MAIN commits at orientation; matrix at 65 active units (wave-15 `#934` legacy reset included).
- Product `main` = `1577c857191c0ca705576b20959d66cd4a7c59e0` — **identical to the wave-41 anchor** (re-verified via GitHub API this wave). The wave-41 production-like dist (`/tmp/gb-w41/dist`, clone HEAD re-verified `1577c857191c`) was re-served for wave-42 probes; no rebuild needed because the anchor did not move.
- Product PR #2622: still OPEN draft, head `9377cbd9` unchanged → W57 `canFold` merge-triggered re-witness stands.
- AuditRepo PR #897: still OPEN @`4bac1c822363` (kak-series point already answered by committed wave-39 time-series receipt); no action.

## 2. probe42 — closure-grade same-head measurements (both engines)

Script: sandbox `/tmp/w41/probe42.mjs` (env `ENGINE`/`OUT`), receipts `evidence/w42/probe42-chromium.json` + `probe42-webkit.json`, wrapper `evidence/w42/combined-wrapper.json`. Route: `/articles/dzhon-gill-chast-1-chelovek/?reader-pilot=1`; cells 1366×768 + 390×600 × light/dark; Chromium 158 (sparticuz) and WebKit 27.2 (Playwright WebKit 2388 via `/tmp/webkit-w41/launcher.sh`), real JS clicks on expand/summary, scroll-to-bottom, then rect-intersection audit of the open quiz body against article content candidates (host descendants/ancestors excluded).

### 2.1 Occlusion (row `GBS-READER-ANALYTICS-QUIZ-DRAWER-SCROLLPORT-OCCLUSION`)

| engine | viewport | theme | host | body rect | content candidates | overlaps |
|---|---|---|---|---|---|---|
| Chromium | 1366×768 | light/dark | `quizPlaceholder`, `position:static` | 641×371 | 182 | **0** |
| Chromium | 390×600 | light/dark | `quizPlaceholder`, `position:static` | 289×590 | 181 | **0** |
| WebKit | 1366×768 | light/dark | `quizPlaceholder`, `position:static` | 641×371 | 182 | **0** |
| WebKit | 390×600 | light/dark | `quizPlaceholder`, `position:static` | 289×590 | 181 | **0** |

The sticky/absolute overlay form of the original admission (`position:sticky;bottom:0` host, `position:absolute` upward body) is absent by construction (`position:static` in-flow in the default host) and by measurement (zero intersections at scroll-bottom, both engines). The row's re-scoped boundary is unchanged and is **not** self-closed: owner visual acceptance + the two sibling rows (`...QUIZ-UPWARD-DRAWER...`, `...MOBILE-BTOC-COVERS...`) remain open. Matrix action: CURRENT STATE lead prepended to the operative core + wave-42 bracket.

### 2.2 Dark residue (row `GBS-READER-SPEED-BADGE-DARK-GEOMETRY`)

probe42 dark cells, both engines, identical readings:

- Play button: `box-shadow: none` (no glow, no frames) — consistent with the wave-35 runtime breach (dark = animation `none`, filter `none`).
- Desktop pilot badge: 9px/700, `font-variant-numeric: lining-nums tabular-nums`, `color rgb(255,248,239)` on `rgb(137,60,70)`, `box-shadow: none` — the FIXED pilot-host badge.
- 390px series mobile bar badge: **legacy 8px/800, `font-variant-numeric: normal`** (`.gb-floater .gbs-rail-spdbadge`) — the same fallback rule tracked by `GBS-READER-SPEED-BADGE-PAPER-ROUTE-LEGACY-GEOMETRY` on standalone paper routes. This is now recorded in both rows (dark row cross-reference + paper row scope bracket), so the mobile-bar rendering is not covered by neither row.

Residual scope of the dark row after narrowing: owner look decision (bordeaux hue + frameless dark Play) and all-rates optical sign-off. Matrix action: CURRENT STATE lead + wave-42 bracket.

### 2.3 Paper row scope confirmation

`GBS-READER-SPEED-BADGE-PAPER-ROUTE-LEGACY-GEOMETRY` wave-42 bracket records the probe42 390px series-bar measurement (§2.2) explicitly inside this row's scope: the `.gb-floater` legacy fallback applies on the series mobile bar as well as on the standalone paper route. F4 paper legs themselves scoped-carry from wave-41 (6/6 both engines @`1577c857`); not re-run this ordering wave.

## 3. Matrix changes (this wave)

All in `verified/MASTER_BUG_MATRIX.md`:

1. Header note `2026-12-29 wave-42 matrix-order wave` (prepended before the wave-41 note; arithmetic unchanged 65).
2. OCCLUSION cell2: CURRENT STATE lead (overlay form fixed/absent; boundary = owner acceptance + 2 sibling rows). Original 2026-12-22 admission preserved below the lead.
3. OCCLUSION cell3: wave-42 bracket with probe42 numbers.
4. DARK-GEOMETRY cell2: CURRENT STATE lead (pilot badge fixed; dark glow/pulse absent; residual = owner look + cross-referenced paper/intercepted rows). Original admission preserved.
5. DARK-GEOMETRY cell3: wave-42 bracket with probe42 dark readings.
6. PAPER-ROUTE cell3: wave-42 bracket (scope includes 390px series mobile-bar legacy badge).
7. OWNER-VISUAL-BATCH cell3: wave-42 state bracket (all five surfaces re-verified on current main via waves 39–41 + wave-42; boundary = owner visual acceptance only).
8. Scoped wave-42 brackets on the remaining six lane rows (HEADER-LABEL, W57, INTERCEPTED, BTOC, UPWARD, KEYBOARD): anchor unchanged @`1577c857`; prior-wave results carry; nothing re-claimed without a same-wave leg.

No rows added, removed, closed, or re-counted. `CLOSURE_LEDGER.md` and `MATRIX_ID_ALIASES.json` untouched (no retirement this wave).

## 4. Not changed / not claimed

- No owner visual acceptance is declared by this lane (standing discipline); the umbrella row and HEADER-LABEL/OCCLUSION boundaries remain owner-gated.
- W57 `canFold` re-witness still triggers only if Product PR #2622 merges.
- F2/F3/F5 harness legs not re-run this wave (ordering wave; Product anchor identical to wave-41; carries recorded per row).
- Placement of the umbrella row (L315, inside CURRENT DEFECTS) left as-is: it is inside the correct section; moving a colleague's row would add churn without semantic gain. Its state is bracketed instead.

## 5. Gates

- `python3 scripts/check_matrix_coverage.py` — PASS (65 active units).
- `python3 scripts/validate_audit_repo.py` — PASS.
- `python3 scripts/check_artifact_admission.py --changed-paths <each>` — PASS (see PR).

Evidence: `evidence/w42/combined-wrapper.json`, `evidence/w42/probe42-chromium.json`, `evidence/w42/probe42-webkit.json`.
