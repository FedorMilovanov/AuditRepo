# Current-main mobile touch-target and speed-rail audit (2026-12-16)

## Disposition

**Admit one narrow current touch-target defect:** the Gill series reader settings sheet
(`#gillSettingsOverlay`) ships three active controls below the 24×24 CSS-pixel floor that the
repository already applies to the retired Hermenevtika speed badge
(`GBS-HERMENEUTIKA-MOBILE-SPEED-BADGE-UNDERSIZED`, closed 2026-10-28):

| Control | Selector | Measured target |
|---|---|---:|
| Font decrease | `#gillSettingsOverlay .font-step--sm` | **21×13** (20.98×13) |
| Font increase | `#gillSettingsOverlay .font-step--lg` | **33.9×21** |
| Sheet grabber / close | `#gillSettingsOverlay .toc-sheet__handle` | **48×3.77** |

ID: `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM`. Scope is the Gill mobile reader
settings sheet reachable from `#mobSettingsBtn`; the sheet body is a shared component, so the
same geometry reproduces on `/articles/dzhon-gill-chast-1-chelovek/` and
`/articles/dzhon-gill-chast-2-uchenyi/` and at 320/360/390/430 CSS-px widths.

Everything else measured in this pass is recorded below as a **bounded non-defect** with its
evidence, including three earlier session hypotheses that fresh measurement disproved.

## Identity and anchor

- Product `main` and `origin/main`: `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`
  (`fix(gill): align guide reading time with canonical metadata (#2453)`, 2026-12-16).
  Local clone `/home/user/gbs-work` HEAD == `origin/main` == that SHA; working tree clean.
- AuditRepo branch `arena/72846757-auditrepo` at `974102afe1357d0485cee00803be7e7544d9bad2`.
- Production-like `dist` built from that exact SHA with Node `v22.23.4`
  (`npm run strangler:build:production-like`, exit 0). No Product file was modified.
- Open Product PRs at the anchor: 25. None of them touches
  `GillReaderSettingsSheet.astro` or the `.font-step` / `.toc-sheet__handle` declarations;
  #2525 touches `scripts/reader-controls-a11y-browser-contract.mjs` but not this sheet.

## Browser evidence contract

- **SETUP.** Headless Chromium `153.0.8010.0` (`@sparticuz/chromium@153.0.0`) driven by
  `playwright@1.64.1`; `TMPDIR`/`LD_LIBRARY_PATH` from `/tmp/arena-browser.env`. The built
  `dist` is served by a hermetic `http.createServer` on `127.0.0.1` with a MIME table;
  `serviceWorkers: 'block'`.
- **VIEWPORTS.** 320×844, 360×844, 390×844, 430×844; `isMobile: true`, `hasTouch: true`,
  `deviceScaleFactor: 2`. Light and dark (`html.dark`) controls on the sheet.
- **INTERACTIONS.** `touchscreen.tap` at element centres, `mouse.click` control,
  `locator.tap`, keyboard `Tab` / `Shift+Tab` / `Escape`, CDP `Input.dispatchTouchEvent`
  swipes. Playback-dependent paths use a speech fixture
  (`SpeechSynthesisUtterance` + `speechSynthesis` stubs) in two variants: one that completes
  instantly (5 ms `onend`) and one that never fires `onend`, so `data-state` stays `playing`.
- **CONSOLE/NETWORK.** Per-run `pageerror` capture; every reported measurement below ran with
  `pageErrors: []`. The only console entries are the hermetic server's
  `ERR_CONNECTION_CLOSED` and Playwright's own `Service Worker registration blocked` warning.
- **NOT_TESTED.** Firefox/WebKit and physical touch devices; the live host (no network route
  from the sandbox); the `.gb-mobile-fallback-controls` variant and desktop widths for this
  sheet; haptic/vibration behaviour.
- **CLAIM BOUNDARY.** All numbers are DOM/computed-geometry witnesses of the exact-SHA local
  build, not live-site readings. This agent has no vision channel: no screenshot is offered as
  evidence of appearance, only of geometry. Chromium is not Firefox/WebKit or a physical
  device.

## Fresh evidence — admitted defect

`probe22.mjs` / `probe27.mjs` / `probe28.mjs` / `probe30.mjs`, receipt
`evidence/2026-12-16-mobile-touch-targets.jsonl`:

| Width | `.font-step--sm` | `.font-step--lg` | `.toc-sheet__handle` | `.gb-icon` close | page errors |
|---:|---:|---:|---:|---:|---:|
| 320 | 21×13 @ (31,577.9) | 33.9×21 @ (255.1,573.9) | 48×3.8 @ (136,295) | 40×40 | 0 |
| 360 | 21×13 @ (31,577.9) | 33.9×21 @ (295.1,573.9) | 48×3.8 @ (156,295) | 40×40 | 0 |
| 390 | 21×13 @ (31,577.9) | 33.9×21 @ (325.1,573.9) | 48×3.8 @ (171,295) | 40×40 | 0 |
| 430 | 21×13 @ (31,577.9) | 33.9×21 @ (325.1,573.9) | 48×3.8 @ (171,295) | 40×40 | 0 |

- **Hit-test.** `document.elementFromPoint(center)` returns the control itself for all three
  (`self: true`), so these are real, hittable targets — not decorative spans.
- **Function.** Tapping `.font-step--lg` moves `#gillFontScaleValue` 100% → 105%; tapping
  `.font-step--sm` moves it back 105% → 100%. The controls work; only their target is small.
- **Keyboard.** `Tab` from `.font-step--sm` lands on `.font-step--lg` — both are in Tab order.
- **Stability.** Identical geometry on `/articles/dzhon-gill-chast-2-uchenyi/` and in dark
  (`html.dark`, `body` `rgb(20,19,18)`).

### Mechanism (source witness)

`src/components/article-pilots/gill-series/GillReaderSettingsSheet.astro:49,51` renders two
native buttons whose only styling is font size:

```css
[data-gill-v16] .font-step--sm { font-size: 13px; color: var(--gb-text-muted); }
[data-gill-v16] .font-step--lg { font-size: 21px; }
```

There is no `width`, `height`, `min-width`, `min-height` or `padding` declaration anywhere for
`.font-step`, so the tap target is exactly the text box. This is the same class of defect as the
retired Hermenevtika badge (`.hm-spdbadge{min-width:18px;height:13px}`), which the repository
already treated as a defect worth fixing.

The grabber is declared as a 4–5 px pill —
`[data-gill-v16] .toc-sheet__handle{width:40px;height:4px;…}` with a
`@media screen and (max-width:960px)` override to `48px !important; height:5px !important` —
and the settings sheet has no `flex:0 0 28px; height:28px` rule of the kind the part-TOC overlay
has (`[data-gill-v16] #partTocOverlay .toc-sheet__handle`), so the sheet's flex column shrinks
it to a used height of 3.77 px. The part-TOC overlay's handle measures 48×28 and passes.

## Bounded non-defects (measured, not filed)

1. **Hermenevtika speed badge — closed, still closed.** `#hmSpdBadge` on
   `/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/` now measures
   **44×44** at (286,6), hit-tests to itself, and a centre tap flips `aria-expanded` false →
   true and opens `#hmSpeedrail` (`aria-hidden=false`, `display:flex`). The shared
   `ReaderMobileSpeedBadge.astro` carries the canonical
   `[data-reader-mobile-speed] .reader-mobile-speed-badge{flex:0 0 44px;width:44px;height:44px}`.
   Consistent with the 2026-10-28 closure; do not re-file.
2. **Gill speed rail does not overlap Play.** With the rail open the rail box is
   x=94 w=158 (right 252) and `.reader-mobile-play` is x=252 w=44: `rail.right == play.x`
   exactly. `scripts/reader-controls-a11y-browser-contract.mjs` check `-27` requires
   `rail.width ≈ slot.width + rateBadge.width` and `rail.right <= play.x + 0.5`, so the
   44 px extension beyond `.mobile-top-slot` is contract-encoded design, not drift. The open
   rail does paint over the speed badge (`elementFromPoint` at the badge centre returns
   `#mobileSpeedrail`), but closing still works by chip selection, `Escape`, or an outside
   tap; recorded as an observation, not a defect.
3. **Nagornaya Play and speed panel are healthy.** `.nag-sidebar-ember` in the bottom bar is
   28×28 (≥24) and responds to a real touch tap: with a persistent-playing speech fixture the
   ember reaches `data-state=playing`, `aria-expanded=true`, and its panel
   (`opacity:1; pointer-events:auto`) exposes six chips measuring
   53.6×30 / 27×30 / 53.6×30 / 43.1×30 / 53.6×30 / 27×30, all hit-testing to themselves; tapping
   the 1.5 chip persists `gb:audio:rate=1.5`. Earlier probe runs that appeared to show a dead
   Play button or an occluded panel were harness artifacts: they tapped a 0×0 duplicate ember
   and measured a panel whose `opacity` was 0 / `pointer-events` none. Bottom-bar controls
   `#barSectionBtn` 84×44, `#barUpBtn`/`#barThemeBtn`/share 44×44.
4. **Gill Play responds to touch.** 44×44; a centre tap with the speech fixture starts
   playback. The earlier `idle → idle` reading was the no-voice headless environment
   (`getVoices()` length 0), not a defect.
5. **Hermenevtika Play responds to touch.** `.hm-ember` 40×40 (≥24); a centre tap starts
   playback and opens the rail.
6. **Other sheet controls pass.** `.reader-setting-btn` 116.7×36 / 175.5×65 / 177×36;
   `.gill-settings-reset` / `.gill-settings-done` 190×44; `.gb-icon` close 40×40. All ≥24 in
   both dimensions.
7. **Nagornaya swipe-to-next is not wired (candidate improvement, not a defect).**
   `resolveSeriesLink` (`js/floating-cluster-controller.js:3264`) needs `a[rel=next|prev]` or a
   `.gbs2-next-card[href]`. At the anchor, Gill part 1/2 carry two `.gbs2-next-card` each,
   `/articles/krajne-li-isporcheno-serdce/` one, and `/baptisty-rossii/goneniya-i-sovest/` two
   («Назад · 4 из 9», «Дальше · 6 из 9»); `/nagornaya/chast-1/` and `/nagornaya/chast-5/` carry
   **none**, and `body.gbs-world` is absent, so the global swipe navigator does nothing on the
   five-part Nagornaya series. Readers still have the bottom-bar TOC (`#barSectionBtn`) listing
   all parts, so this is a convenience gap, recorded in `WORK_QUEUE.md` rather than MASTER.
   Hermenevtika is a single article with no next/prev, so its absence is correct.
8. **Gill settings sheet keyboard/dialog model is sound (closes the earlier open question).**
   `probe37`/`probe38`/`probe39` on Gill part 1 and part 2 at 390×844: the sheet is
   `.toc-sheet.gill-settings-sheet` with `role="dialog"`, `aria-modal="true"` and
   `aria-labelledby="gillSettingsTitle"` («Настройки чтения»); the overlay wrapper carries
   `aria-hidden` true/false and `data-overlay-open`. Opening from `#mobSettingsBtn` moves focus
   into the sheet (initial `activeElement` is the first theme button, not the grabber or the
   heading); 30 forward `Tab` presses cycle through all 22 tabbables and **never leave the
   sheet** (focus wraps `… → .gill-settings-done → .toc-sheet__handle → .gb-icon close → День`),
   `Shift+Tab` mirrors the cycle, and `Escape` closes the sheet and returns focus to
   `#mobSettingsBtn`. Focus-visible is a 2 px solid outline on every control in the cycle;
   `pageErrors` empty on both parts. No defect; the earlier `Shift+Tab`-only reading
   (`probe35`) was a partial probe, not a focus-trap failure.

## Closure boundary

Give all three controls a target of at least **24×24 CSS pixels** (44×44 preferred, to match the
sheet's other controls and the repository's 44 px coarse-pointer convention). Resulting-main
proof must cover 320/390/430 widths on at least two Gill parts and show:

- computed boxes ≥24×24 for `.font-step--sm`, `.font-step--lg` and the sheet grabber;
- a centre tap on A− and A+ still moves `#gillFontScaleValue` by exactly one step;
- the grabber either reaches ≥24×24 or is removed in favour of the existing 40×40 close button
  (`#gillSettingsOverlay .toc-sheet__head .gb-icon`);
- keyboard focus remains visible on both font buttons, and the sheet still closes on `Escape`
  and outside tap;
- Light and dark themes both keep the targets legible and hittable.

## Evidence

- Receipt: `evidence/2026-12-16-mobile-touch-targets.jsonl`.
- Harness: `/home/user/gbs-audit/probe21.mjs` … `probe39.mjs` (ad-hoc, outside Git) with
  results `probe21.json` … `probe39.json`; the reproducible recipe is the hermetic server plus
  Chromium fixture recorded above. `probe37`–`probe39` are the keyboard/dialog-model runs.
- Related: `2026-09-29-current-reader-mobile-speed-target.md` (the retired Hermenevtika badge
  row and its 24×24 boundary), `PremiumControls/spec/playember-speed-morph.md` (speed-panel
  contract).

## Repair diff — verified on Product `7d98a58`, not yet published (2026-12-16)

Repair-readiness for this finding. A bounded diff was prepared on Product branch
`agent/gill-reader-settings-touch-targets` (one commit over
`7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f`). **Current canonical head: `63d531bd2358c870877c498593b2cb0bd0dd1d30`,
tree `7486eaec2391f0055cc822d6e470992984216999`** (see the equivalence proof below; the earlier
`b3c6bb8` label refers to the same edit set committed in a sandbox instance that was later
discarded). Verified against a production-like `dist` built from that head. Publication is
**blocked by the sandbox GitHub credential**, not by the
change: the Arena token is an App installation token whose installation covers
`FedorMilovanov/AuditRepo` (write verified with a create/delete ref probe) but **not**
`FedorMilovanov/gb-is-my-strength` — `git push` returns 403 `Permission to
FedorMilovanov/gb-is-my-strength.git denied`, and `POST /repos/FedorMilovanov/gb-is-my-strength/git/refs`
returns 403 `Resource not accessible by integration`. The diff is recorded here so the
verified repair is not lost.

```diff
--- a/css/floating-cluster.css
+++ b/css/floating-cluster.css
@@ base handle rule (line ~1543)
 [data-gill-v16] .toc-sheet__handle{width:40px;height:4px;border-radius:99px;background:var(--gb-border-strong);margin:8px auto 4px;opacity:.5}
+/* Лист настроек — тот же flex-column sheet, что и у оглавления, поэтому
+   4-5px пилюля сжимается по высоте до ~3.8px (замер 2026-12-16). Держим
+   28px как у #partTocOverlay .toc-sheet__handle и рисуем видимую пилюлю
+   через ::before. !important нужен только для перекрытия !important из
+   @media screen and (max-width:960px) ниже (height/background/margin). */
+[data-gill-v16] .gill-settings-overlay .toc-sheet__handle{flex:0 0 28px;height:28px !important;margin:0 auto !important;background:transparent !important}
+[data-gill-v16] .gill-settings-overlay .toc-sheet__handle::before{content:'';display:block;width:40px;height:4px;margin:auto;border-radius:4px;background:var(--gill-mobile-bar-gold, #a78252)}
@@ both the base block and the .gill-settings-overlay block
-    gap: 8px; height: 40px; padding: 0 14px;
+    gap: 8px; height: 48px; padding: 0 14px;
@@ .font-step in both blocks, after `line-height: 1;`
+    /* 44x44 минимальная область нажатия: замер 2026-12-16 дал 21x13 и 33.9x21. */
+    min-width: 44px; min-height: 44px;
+    display: inline-flex; align-items: center; justify-content: center;

--- a/src/lib/asset-version.js
-  'css/floating-cluster.css': 'c6b46f62',
+  'css/floating-cluster.css': '6fa3f9c4',

--- a/sw.js  (canonical cache-bust flow: node scripts/cache-bust.js --write)
-  '/css/floating-cluster.css?v=c6b46f62',
+  '/css/floating-cluster.css?v=6fa3f9c4',
```

**Reproduction check and `b3c6bb8` → `63d531b` equivalence (2026-12-16, second sandbox pass).**
The diff above was re-applied from this record onto a fresh clone of `7d98a58` after the first
sandbox instance was discarded. Resulting Git object ids on the current head:

| path | blob at `63d531b` | blob at base `7d98a58` |
|---|---|---|
| `css/floating-cluster.css` | `f507f4998f9ac766edcc880d4d02c2eccccc93b3` | `12c3e40304ea9793f44dd99d1633f611638bacd5` |
| `src/lib/asset-version.js` | `634506947d9f2ad1f0dbf69908cc52e6e42ffe3e` | `32502bb65fe52f48e49da4d36e51dc904193aeb7` |
| `sw.js` | `8e674dabc66bbaba5d6fa116edb427519990df0c` | `b7ee6fb519c70be06b0ee7e28a81cbcf07eb71b7` |

`git diff --numstat main..HEAD` is exactly `15/2`, `1/1`, `1/1` on those three paths and nothing
else. `md5(css/floating-cluster.css)[:8]` again equals **`6fa3f9c4`** — the revision that the
first sandbox recorded in `src/lib/asset-version.js` and `sw.js`. Because the cache-bust literal
is a digest of the CSS bytes, equal literal ⇒ equal CSS blob; the other two files are the single
recorded one-line substitutions. Hence `tree(b3c6bb8) == tree(63d531b) == 7486eaec…`, and the two
commits differ only in metadata. `63d531b` is the SHA of record.

`!important` on the handle is cascade-justified (invariant 11): it overlays the existing
`!important` `height`/`background`/`margin` of the `@media screen and (max-width:960px)`
block at higher specificity, and mirrors the sibling `#partTocOverlay` rule.

**Resulting-head geometry** (`probe40`/`probe41`, Chromium `153.0.8010.0` + `playwright 1.64.1`,
production-like `dist`, 320/390/430 × 844, `isMobile`/`hasTouch`, dsf 2, light+dark, Gill part 1
and part 2 — 12 runs):

| control | before | after |
|---|---:|---:|
| `.font-step--sm` | 21×13 | **44×44** |
| `.font-step--lg` | 33.9×21 | **44×44** |
| `.toc-sheet__handle` | 48×3.77 | **48×28** (`::before` pill 40×4) |
| `.gb-icon` close | 40×40 | 40×40 |

All three hit-test to themselves in every run; `.font-track` is 48px; A+ tap moves
`#gillFontScaleValue` 100% → 105% and A− back to 100%; `Escape` closes the sheet and returns
focus to `#mobSettingsBtn`; `#partTocOverlay .toc-sheet__handle` is unchanged at 48×28;
`pageErrors` empty in all 12 runs; document horizontal overflow 0. The sheet body still
scrolls (`clientHeight` 492 < `scrollHeight` 679) and `.gill-settings-done` stays reachable.

**Checks on the repaired head — PASS:** `cache-bust` (read-only), `cache-bust.js --write`
(synchronized), `guard:shared-files`, `tokens:check`, `gill:mobile-play:smoke`,
`gill:mobile-layout:audit`, `overlay:runtime:test`, `overlay:browser:test`,
`audit:premium-controls:dist` (225/225), `dist:css-parity` (115/115), `sw:dist:audit`,
`page-ownership:dist:production-like`, `git diff --check`, `strangler:build:production-like`
(exit 0).

**Pre-existing failures, not caused by this diff** (both reproduce with the diff stashed):
`gill:chrome:guard` (6 problems, all in `GillSeriesMobileBar.astro` /
`SeriesReaderChrome.astro` — `.gb-theme-toggle`, `data-fc-action="theme"`, sun/moon SVG,
gear icon; untouched here) and `strangler:smoke` in non-production-like mode
(`/dev/astro-test/` 404 because `src/pages/dev/astro-test.astro` is absent while
`data/route-profiles/dev-astro-test.json` still declares it).

## Handoff to MAX GB (via PR #769)

> **UPDATE 2026-12-17 — the repair is not integrable as recorded on current `main`.**
> Product `main` advanced to `b17c05666` (`fix(css): enforce governed priority ceilings for every
> layer root`, #2574). On that head, applying the diff below makes
> `node scripts/css-layer-baselines-contract-test.js` **fail** (CI step
> `source-authority-contract.yml`): `css/floating-cluster.css` carries **523 `!important` against
> a hard ceiling of 524** (1 headroom), and the repair adds 5 literal occurrences (3 declarations
> + 2 inside the explanatory comment, which the validator counts), while also dropping layered
> coverage 10.1% → 10.0% below the ratchet floor. Options A/B/C, a **measured governance-clean
> candidate B′** (net-zero `!important` 523 → 523, layered 10.1% → 10.2%, validator and contract
> test both PASS) and the exact reproduction are in
> [`2026-12-17-gill-repair-css-layer-blocker.md`](2026-12-17-gill-repair-css-layer-blocker.md) §6 (governance) and §6.1 (browser geometry).
> The defect itself is unchanged and OPEN; only the repair's integrability is blocked.

**Owner directive (2026-12-16):** this repair is handed to MAX GB through this existing PR.
MAX GB holds Product write access and organises delivery through the appropriate writer after
its own intersection check. This agent did not expand or bypass Product write access, and will
not.

**Exact reproduction** (any writer with Product write access; ~2 min, no build needed for the
commit):

```bash
git clone --depth 50 https://github.com/FedorMilovanov/gb-is-my-strength.git && cd gb-is-my-strength
git checkout -b agent/gill-reader-settings-touch-targets 7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f
# 1) css/floating-cluster.css — three edits, byte-for-byte as in the diff block above
#    (handle rule + ::before after the base .toc-sheet__handle rule; .font-track height 40->48
#    and .font-step min-width/min-height/display in BOTH the base and .gill-settings-overlay blocks)
# 2) src/lib/asset-version.js — 'css/floating-cluster.css': 'c6b46f62' -> '6fa3f9c4'
# 3) sw.js — '/css/floating-cluster.css?v=c6b46f62' -> '?v=6fa3f9c4'
node scripts/cache-bust.js --write          # must re-derive 6fa3f9c4 and modify no other file
git diff --numstat                          # must be exactly 15/2, 1/1, 1/1 on the three paths
git rev-parse HEAD:css/floating-cluster.css # must be f507f4998f9ac766edcc880d4d02c2eccccc93b3
```

Expected resulting head: commit `63d531bd2358c870877c498593b2cb0bd0dd1d30`, tree
`7486eaec2391f0055cc822d6e470992984216999` (tree-equal to the earlier `b3c6bb8`).

**Verification recipe for the receiving writer** (already executed once on this exact tree;
re-run on the merged Product head): production-like build with Node `v22.23.4`
(`npm run strangler:build:production-like`, exit 0), then Chromium `153.0.8010.0` +
`playwright 1.64.1` at 320/390/430 × 844, `isMobile`/`hasTouch`, dsf 2, light+dark, Gill part 1
and part 2 — expect `.font-step--sm` 44×44, `.font-step--lg` 44×44, `.toc-sheet__handle` 48×28,
all hit-testing to themselves, A+/A− moving `#gillFontScaleValue` 100↔105%, `Escape` restoring
focus to `#mobSettingsBtn`, `#partTocOverlay` handle unchanged at 48×28, 0 page errors.

**Status boundary.** The AuditRepo row stays **OPEN** until the repair is integrated into
Product *and* re-verified on the actual Product HEAD. This record is repair-readiness evidence,
not closure.
