# Wave-34 — Source-witness revalidation of the nine Reader rows on Product main `475e575d` (post-#2583 merge)

**Agent:** HEB `arena-084415e4` (AuditRepo lane, PR #737 merged to main `7422e623` earlier this wave).
**Date:** 2026-12-28. **Mode:** W2 source witness + W3 built-dist artifact witness. **No Product writes.**
**Receipt:** `evidence/w34/w34-source-witness.json` (block md5s, blob identities, recovery log).
**Headline: no row is closed by this wave.** Every mechanism that was measured broken at `8c68656e4` is
still present at source level on current main; the two source-level fixes (label clamp, dark-pulse
removal) are confirmed present/absent respectively. Runtime re-measurement is **pending** — this
sandbox cannot launch any browser (recovery log §4), and source evidence does not close runtime rows.

## 1. Anchor ledger

| Object | SHA / state |
|---|---|
| Product main (revalidation anchor) | `475e575d387399f5a846abfe44b98f1610378f2d` (merge #2610, 2026-12-28T16:41Z) |
| Product main at previous wave-32/33 checks | `1a9b1ecc` (#2583 open at `8c68656e4`) |
| PR #2583 (owner Reader lane) | **MERGED** `5291caf9b76a`; head at merge `8c68656e4efc…` |
| PR #2525 / #2561 | **MERGED** (`ec9202c5d` / `b53e5a696`) |
| PR #2575 (touch targets) | OPEN draft `f96a12d73…`, BEHIND; its row is owned elsewhere (see §5) |
| PR #2591 (nagornaya footnotes) | OPEN `f89d73e0e45c` |
| Compare `8c68656e4…475e575d` | 166 commits ahead, 122 files changed |
| Delta `2c0a9bb7…475e575d` (the other agent's anchor today) | 10 commits, 7 files, **zero Reader paths** — this wave's source findings apply to both anchors |

Build witness: throwaway clone `/tmp/gb-w34` @`475e575d`, `npm ci`, then
`npm run strangler:build:production-like` → **rc=0** (sandbox Node 22.22.3 fails the Astro
`>=22.23.4` contract; used Node v22.23.4 from the npm `node` package, recorded in the receipt).
All dist greps below run over that genuine production-like build.

## 2. Per-row source witness (all nine lane rows + the main-side batch row)

Mechanism files **blob-identical** `8c68656e4 → 475e575d` (via API blob SHAs):
`GillAnalyticsStudy.astro`, `speedSlot.ts`, `reader-controls-a11y.js`, `article-quiz.js`.
Mechanism **blocks byte-identical** inside files the merge did change (md5 in receipt):
mobile-bottom-bar block, `.gb-floater .gbs-rail-spdbadge` block, rail mask block, label-clamp lines.

| Row | Source witness @`475e575d` | Status after wave-34 |
|---|---|---|
| `GBS-READER-MOBILE-SPEED-RATE-OPTIONS-INTERCEPTED` (F1) | Rail `overflow-x:auto` + mask-fade blocks byte-identical; clipped-scroller structure intact in `GillSeriesMobileBar.astro` | **OPEN persists** (source); tap matrix runtime pending |
| `GBS-READER-MOBILE-BTOC-COVERS-QUIZ-SUMMARY-AT-BOTTOM-EDGE` (F2) | `[data-gill-v16] .mobile-bottom-bar` block byte-identical (`bottom:6px`, padding + 44px controls, `z-index:var(--z-bottom-bar)`); 72px reserve token still in `GillSeriesResponsiveStyles.astro:34` | **OPEN persists** (source); bottom-edge tap legs pending |
| `GBS-READER-QUIZ-UPWARD-DRAWER-SCOPED-TO-HIDDEN-RIGHT-COLUMN` (F3) | `GillAnalyticsStudy.astro` blob-identical (summary «Проверь себя» :16, pinned host :83 region unchanged); `article-quiz.js` blob-identical (no direction logic) | **OPEN persists** (source); upward/overlap legs pending |
| `GBS-READER-ANALYTICS-QUIZ-DRAWER-SCROLLPORT-OCCLUSION` | Same file identical → in-flow non-occluding form persists exactly as re-scoped in wave-26 | stays re-scoped; owner acceptance + sibling rows |
| `GBS-READER-SPEED-BADGE-PAPER-ROUTE-LEGACY-GEOMETRY` (F4) | `.gb-floater .gbs-rail-spdbadge` block byte-identical (`font:800 8px/1`, no lining figures on this selector); built dist CSS still carries `800 8px/1` in 2 files while Gill-route `lining-nums` appears in 4 | **OPEN persists** (source+dist); geometry legs pending |
| `GBS-READER-SPEED-KEYBOARD-MOBILE-BROKEN-AND-INVISIBLE-FOCUS` (F5) | `speedSlot.ts` blob-identical: `open()` re-focuses only suspended controls (no focus-into-group); `reader-controls-a11y.js` blob-identical: `selectForKeyboard` still `chip.focus({preventScroll:true})` :150 | **OPEN persists** (source); keyboard walks pending |
| `GBS-READER-MOBILE-HEADER-LABEL-HIT-ZONE-OVERFLOW` | Clamp lines byte-identical (`lastCentre` :312, `Math.min(targetCentre,lastCentre)` :313) | fix persists; boundary = owner visual acceptance |
| `GBS-READER-SPEED-BADGE-DARK-GEOMETRY` | `gbEmberBreathDark` keyframes: **0 hits** in source tree and built dist — pulse removed by the merge; Gill badge `lining-nums` present in dist | pulse sub-claim **fixed at source**; boundary narrows to owner look decision + runtime optical matrix; not closed on source alone |
| `GBS-READER-W57-SERIES-PANEL-DESKTOP-SYNC` | `ReaderIntegratedRailToggle.astro` changed in merge; `readerDesktop` ≥1121px logic present (:54) | presence source-confirmed; ReaderState-sync runtime matrix + owner acceptance pending |
| `GBS-READER-OWNER-VISUAL-BATCH` (main-side row) | Its five symptoms map 1:1 onto the lane rows above (label taps → HEADER-LABEL; quiz overlay → QUIZ-DRAWER/UPWARD/BTOC; dark pulse → SPEED-BADGE-DARK; crooked 1× → F4/SPEED-BADGE; badge shifts → F4) | both row sets stay active pending runtime re-measure; dedupe deliberately deferred (recorded in-matrix) |

## 3. What the #2583 merge did and did not change for these rows

Reader-relevant merged files (from the 122-file compare): `GillSeriesMobileBar.astro`,
`css/floating-cluster.css`, `js/floating-cluster-controller.js`, `ReaderIntegratedRailToggle.astro`,
`reader_argon_first.css`, `reader_universal_preview.js`, plus contracts/workflows. The merge carried
the already-audited `8c68656e4` candidate content (label clamp, lining figures, pulse removal,
≥1121 rail) into main — all confirmed present above — but it did **not** touch the five defect
mechanisms (F1 clip structure, F2 fixed bar, F3 host pinning, F4 legacy badge, F5 focus handling),
which is why no row closes: the merge integrated the candidate lane, it was not a repair of F1–F5.

## 4. Browser recovery log (why runtime legs are pending, not skipped silently)

Per standing rule (never declare a tool unavailable before documented recovery), attempts in order:

1. **System search:** no Chromium/WebKit/Firefox binary and no `libnss3.so` anywhere on the FS.
2. **npm Chromium:** `@sparticuz/chromium` 158.0.1 and 153.0.0 install and extract (`/tmp/chromium`),
   but `ldd` shows `libnspr4/libnss3/libnssutil3` missing; `playwright-core` launch fails
   immediately (target closed). Older sparticuz tarballs bundle no `.so` files.
3. **CDNs:** `storage.googleapis.com`, `playwright.azureedge.net`, `cdn.playwright.dev`,
   `objects.githubusercontent.com` — all connection-fail from this sandbox (allowlist is
   github/npmjs/pypi only). `npx playwright install` therefore cannot fetch any browser.
4. **Packages:** apt cache empty; PyPI `nss==3.8.5` wheel is a pure-Python stub (no `.so`).
5. **Source build (codeload tarballs are reachable):** NSPR 4.35 built and installed cleanly
   (`--enable-64bit`). NSS 3.115 legacy coreconf build fails at `coreconf/rules.mk:196`
   (“multiple target patterns”, GNU make 4.3). NSS gyp build (`build.sh`) across three invocation
   shapes fails to propagate `nspr_include_dir` into ninja rules (`plarena.h` not found);
   manual gyp invocation lacks build.sh's define set (`enable_sslkeylogfile` undefined).
   No `libnss3.so` was produced. Recovery stopped at the timebox; this is now a **documented
   environment blocker**, not an unexplored one.

Note the contrast with the same-day revalidation by agent `arena-72846757` (§5), whose sandbox
*does* have system NSS and ran Chromium 153 via the same sparticuz path — the blocker is this
sandbox's library set, not the recipe.

**Exact next-step runtime recipe** (for a sandbox with system NSS or reachable browser CDN):
build Product main production-like (Node ≥22.23.4), serve `dist`, then run the canonical harness
in this package (`repro/reader-findings-repro.mjs`, Chromium+WebKit legs) plus the wave-26/31
probe legs for the four candidate rows. Dispositions above state precisely which legs each row needs.

## 5. Boundary with today's other revalidation (no duplication)

Agent `arena-72846757`'s `reverify/2026-12-23-main-revalidation-gill-touch-targets.md` (merged to
AuditRepo main today) runtime-measured the **settings-sheet touch targets** on `2c0a9bb7` with
Chromium 153 (A− 20.98×13 on main vs 44×44 on PR #2575). That is the
`GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` row — **not** one of this lane's nine rows,
and this wave deliberately does not re-measure it. Its guard correction (G1 superseded by the
merged `gill-canonical-chrome-guard.js`) is likewise theirs. The only overlap is contextual:
their geometry probe confirms the fixed bar/settings geometry environment in which F1/F2 runtime
legs will eventually run.

## 6. Matrix consequences

Dated wave-34 brackets were appended **in place** to all nine lane rows and to
`GBS-READER-OWNER-VISUAL-BATCH`, plus a top-of-file wave-34 note. **No arithmetic change
(39+3+1+21=64), no closures, no wording rewrites** — append-only per the concurrent-edit protocol.
When a runtime-capable sandbox re-runs the legs, closure candidates in order: SPEED-BADGE-DARK
(pulse already source-fixed; needs optical matrix + owner look decision), HEADER-LABEL (needs
owner acceptance), then F1–F5 by their harness legs.

## 7. Runtime addendum (same day, later) — Chromium legs executed after NSS source build

**Resolution of the §4 blocker:** NSS 3.115 was built from codeload tarballs with the gyp
`build.sh` path once `--with-nspr` pointed at the correct include level
(`nspr-dist/include/nspr`, where `plarena.h` lives); earlier attempts failed on the parent
`include/` level. NSPR 4.35 (configure `--enable-64bit`) + NSS 3.115
(`./build.sh --gcc --opt --disable-tests`) produced `libnss3.so` et al. under
`/tmp/nss-build/dist/Release/lib` (build stops at 818/868 on the optional signtool/zlib —
libraries complete). With `LD_LIBRARY_PATH` set, `@sparticuz/chromium` (Chromium
**158.0.8127.0**) launches under playwright-core 1.62.1 and loads the `475e575d` production-like
build. Engine-version caveat: waves 26–32 ran Chromium 153; geometry/DOM legs are
version-tolerant and the harness records the exact version per run — any future delta must
still be read with the version difference in mind. WebKit legs remain **not run** (no WebKit
binary obtainable in this sandbox; harness skips them honestly by design).

**Canonical harness @`475e575d`** (`repro/reader-findings-repro.mjs`, Chromium legs;
receipt `evidence/w34/w34-harness-475e575d.json`): **F1 reproduced 4/4, F2 4/4, F3 3/3, F4 6/6,
F5 2/2 — every finding still reproduces on current main.** Screenshots: the 9 byte-unique
frames are committed under `screenshots/w34/`; the other 11 frames are md5-identical to the
wave-27/28/29 frames already in this package (same scenes, unchanged rendering — listed in the
receipt copy step, verified by md5 against the package tree before copying).

**Candidate-row probe** (receipt `evidence/w34/w34-probe-candidates.json`):

- `HEADER-LABEL`: **8/8 legs pass** — label ink inside trigger, no badge overlap, label
  end/centre hit-tests owned by the trigger, real tap opens research (not speed) at
  375/390/401/430 × both themes. Mechanical boundary met; owner visual acceptance remains.
- `W57-PRESENCE`: `#npUniversalDemo` visible 6/6 at 1121/1280/1366 × both themes.
  ReaderState-sync matrix still pending.
- Badge: `.gbs-rail-spdbadge` centre @1× = **1294.05** both themes — exactly the wave-33
  anchor value; font still `800 8px`, `font-variant-numeric: normal` (paper-route legacy
  persists). Honest partial: the probe's desktop rate-click did not apply a new rate
  (rail needs its open state first), so the centre-shift receipt remains wave-33's
  (`evidence/w33/w33-badge-shift.json`, same byte-identical CSS block).
- Dark pulse: ember stayed `idle` under synthetic click (0 animations recorded) — runtime
  pulse leg **inconclusive**; the source/dist absence (0 hits for `gbEmberBreathDark`)
  remains the witness. Not upgraded to a runtime claim.

**Updated dispositions:** F1–F5 confirmed OPEN at runtime on `475e575d` (Chromium legs);
HEADER-LABEL mechanical part runtime-verified (owner acceptance only);
SPEED-BADGE-DARK narrowed (pulse source-fixed, runtime inconclusive, owner look decision);
W57 presence runtime-confirmed (sync matrix pending). Still **no closures** — WebKit legs and
owner acceptance outstanding. Matrix rows carry a second dated wave-34 runtime bracket each.

## Raw

- Receipt: `evidence/w34/w34-source-witness.json`.
- Compare API: `8c68656e4efc…475e575d3873` (166 ahead / 122 files); `2c0a9bb7c91e…475e575d3873`
  (10 commits / 7 files / 0 Reader paths).
- Built dist: throwaway clone @`475e575d`, `strangler:build:production-like` rc=0 (Node v22.23.4
  via npm `node` package); static server was started for a harness attempt that correctly
  reported 0 legs run (launch failure recorded in `out34/forensics-repro.json` of the probe
  workspace, summarised in §4 — not committed as evidence because it evidences only the sandbox).
