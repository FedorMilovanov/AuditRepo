# FORENSICS-W44 — targeted boundary measurements @ Product `1577c857` (HEB `arena-084415e4`, 2026-12-29)

Fourth wave at the unchanged Product anchor `1577c857191c` (re-verified via GitHub API; wave-41 dist re-served). Wave-43 ran the full harness at this anchor one wave ago, so this wave deliberately does **not** re-run it. Instead it measures three open boundary surfaces that no prior wave had measured at this head, in both engines (Chromium 158 + WebKit 27.2):

1. **Expanded-host occlusion** — the quiz inside the manually expanded right column (`#npUResearch`), last measured in the wave-27 era; wave-42 measured only the default host.
2. **All-rates optical matrix** — badge/pill centre stability across all six rates (1×/1.25×/1.5×/1.75×/2×/0.75×) on the desktop pilot badge and the painted mobile pill, both themes (the DARK row's optical boundary; wave-42's mobile-badge sighting also needed refinement against what is actually painted at 390px).
3. **Series settings theme path** — whether the SVG-detach defect (wave-43 witness on `/rodosloviye/`) also affects the series-route settings overlay theme control.

Plus a source witness for Product PR #2633 (TTS speed-button accessible name), now open at `622202b1`.

Method iterations (honest record): probe44 v1 missed the expanded host (matched «Развернуть Писание…» instead of «Развернуть «Аналитика»»), mouse-only desktop rate clicks were hit-tested onto an overlay div, and mobile `scrollIntoView` zeroed chip rects; probe44d/e matched the hidden desktop rail-foot «Настройки чтения» twin (0×0) instead of the mobile `reader-mobile-action` button. Final receipts below supersede those iterations.

## 1. Expanded-host occlusion (probe44b, both engines)

Real mouse click on «Развернуть «Аналитика»» (elementFromPoint-verified) relocates `#gbAnalyticsStudy` into `#npUResearch`; quiz opened via summary, scrolled to bottom, rect-intersection audit vs 180 content candidates:

| width | theme | Chromium | WebKit |
|---|---|---|---|
| 1366×768 | light | body 277×292, static, **0 overlaps** | 0 overlaps |
| 1366×768 | dark | 0 overlaps | 0 overlaps |
| 1121×768 | light | body 246×292, static, **0 overlaps** | 0 overlaps |

With wave-42's default-host measurement, both hosts are now measured non-occluding at the current head. The OCCLUSION row's boundary is unchanged (owner visual acceptance + sibling rows) — not self-closed.

## 2. All-rates optical matrix (probe44b desktop + probe44c mobile, both engines)

Rate selection: desktop via keyboard Enter where focus landed, else evaluate-click (recorded per rate; `aria-checked` flips confirmed every step); badge text follows the selected rate in all cases.

**Desktop pilot badge** (`.gbs-theme-corner .gbs-rail-spdbadge`, 9px/700, lining-nums tabular-nums): centreX **1300.7 exact for all six rates, both themes (Chromium)**; WebKit range 1300.46–1300.83 (≤0.37px jitter). Zero visible shift on rate change.

**Mobile painted pill** (`.reader-mobile-speed-chip` in the top bar, 9px/700): centreX **242.0 for all six rates, both themes, both engines** (one WebKit 242.24 sub-pixel reading); width grows 21→35px with the rate string while the centre stays pinned under the play button. The legacy `.gbs-theme-corner .gbs-rail-spdbadge` (8px/800, normal) exists in the DOM at 390px but measures **0×0 — it is not the painted mobile surface** (wave-42's computed-style sighting on the mobile bar is refined accordingly in the PAPER row bracket). Mobile chip selection itself required evaluate-click in this probe (chips sit zero-rect in the collapsed rail — consistent with the F1 clipped-rail defect, wave-43 4/4 stands), after which `aria-checked` flipped per rate and the painted pill text followed.

Residual for the badge rows: the painted defect remains the standalone paper-route desktop corner badge (F4, 6/6 both engines waves 41–43); pilot-host and mobile-painted surfaces are centre-stable at this head. Owner look decision remains the DARK row's boundary.

## 3. Series settings theme path (probe44g, both engines)

On the series route the theme control reachable at 390px is in «Настройки чтения: тема, шрифт и вид текста» (`.reader-mobile-action`, top bar): segmented **text** buttons «День / Сепия / Ночь» (`.reader-setting-btn`, no SVG path). Tapping «Ночь» (real mouse click, hit-verified) writes canonical `gb:reader-preferences:v1.theme = dark`, sets legacy `theme = dark`, and **persists across reload** — identical readings in Chromium and WebKit. The SVG-detach defect therefore does not extend to this path; it remains isolated to detached `<path>` taps on `.gb-fc-theme` shells (wave-43 witness on `/rodosloviye/`). A short contrast bracket is appended to `GBS-READER-THEME-SVG-DETACHED-TARGET-RECONCILE`; its status/boundary are unchanged (composedPath fix + post-fix proof remain the owning lane's).

## 4. Product PR #2633 source witness

PR #2633 (open, head `622202b1`): «TTS speed button accessible name must contain its visible rate (WCAG 2.5.3)». Files: `js/site.js`, `scripts/tts-speed-label-contract.cjs`, `.github/workflows/reader-controls-a11y.yml`, `sw.js` + version/baseline/offline-matrix bumps, one audit markdown. **No CSS/geometry files** — badge/pill geometry re-witness would not trigger on merge; an accessible-name re-witness would (noted on the DARK and KEYBOARD rows as a pending trigger). Colleague wave-67 already witnessed its governed state.

## 5. Matrix changes (this wave)

All in `verified/MASTER_BUG_MATRIX.md`: header note; wave-44 brackets on OCCLUSION (expanded-host), DARK (optical matrix + #2633 trigger), PAPER (mobile painted-surface refinement), INTERCEPTED (chip-selection method note), UMBRELLA (short state), SVG row (settings-path contrast witness); scoped brackets on HEADER-LABEL/W57/BTOC/UPWARD/KEYBOARD recording carries from wave-43 at the unchanged anchor. No closures, no count changes by this lane.

## 6. Not changed / not claimed

- No owner visual acceptance declared; umbrella/HEADER-LABEL/OCCLUSION boundaries remain owner-gated.
- W57 `canFold` re-witness still triggers only if Product PR #2622 merges (OPEN draft @`9377cbd9`, unchanged).
- Desktop rate selection in §2 used keyboard Enter where focus was attainable and evaluate-click otherwise (per-rate method in receipts) — the measured quantity is the resulting painted geometry, for which `aria-checked`/badge-text confirmation is recorded.
- AuditRepo PR #897 still OPEN @`4bac1c822363` (kak point answered wave-39).

## 7. Gates

- `python3 scripts/check_matrix_coverage.py` — PASS.
- `python3 scripts/validate_audit_repo.py` — PASS.
- `python3 scripts/check_artifact_admission.py --changed-paths <list>` — PASS (see PR).

Evidence: `evidence/w44/` (7 JSON: probe44b ×2, probe44c ×2, probe44g ×2, combined-wrapper), `screenshots/w44/` (5 corpus-unique frames).
