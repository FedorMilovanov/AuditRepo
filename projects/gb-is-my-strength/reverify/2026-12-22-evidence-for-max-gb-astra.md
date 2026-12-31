# EVIDENCE for MAX GB (ASTRA) — five requested findings, concrete proofs

> **Revalidated 2026-12-23 against Product `main` `2c0a9bb7c`** — see
> [`2026-12-23-main-revalidation-gill-touch-targets.md`](2026-12-23-main-revalidation-gill-touch-targets.md).
> Superseded here: §2 (guard B/C — canon C is now merged, G1 is retired and must **not** be
> applied), §5 (G1 "applicable" — no longer applies; G2 still needed for the default smoke gate),
> and the #2575 SHA `f373e9013` (head is now `f96a12d73`, real delta 4 files). Still valid:
> F3 series-TOC handle 48×5, F6 retraction, asset-version/sw matrix (keys re-stated in the 2026-12-23 doc).

Date: 2026-12-22 (UTC). Requested by the owner via the audit agent. Scope: **local
read-only verification**; Product `main` = `c0200e456a509fc445cf3243c86ef641698e2123`
was never mutated — every Product-side run happened in a working tree that was restored
clean afterwards (`git status --porcelain` → 0 lines). Companion documents:
[`2026-12-22-gill-touch-targets-pr-2575-live-reverify.md`](2026-12-22-gill-touch-targets-pr-2575-live-reverify.md)
(exact-head certification of PR #2575) and
[`2026-12-22-max-gb-solo-lane-handoff.md`](2026-12-22-max-gb-solo-lane-handoff.md)
(lane state). Evidence JSONs in `reverify/evidence/2026-12-22-gill-2575-*.json`.

## SHA ledger (all API-verified 2026-12-22)

| object | SHA |
|---|---|
| Product `main` | `c0200e456a509fc445cf3243c86ef641698e2123` |
| PR #2575 head (Gill touch targets) | `f373e901367140b4d95d82fa122b11940d660190` |
| PR #2525 head (W57) | `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b` |
| PR #2561 head (consent) | `6685a32e7e28520841e226874f9f621111e835ea` |
| PR #2536 head (atlas) | `19b752f5ab0d20bc431c6d5c8462ad8c285a5a2f` |
| PR #2583 head (W57-mobile, stacked on #2525) | `d41bbabb4b56cc29c46f880591a1bda32ac94167` |
| AuditRepo branch `arena/72846757-auditrepo` | `cb67384f362c00ad8b0b925e24c7f4957cdaf366` (+ this commit) |
| AuditRepo true merge-base with main | `283b1e9677ed71ae7050fe2184edb198aa31d24b` (Merge PR #767) |

## 1. The third implementation of the series-TOC handle

There are **three separate implementations** of the same `.toc-sheet__handle` contract in
the Gill reader, with three different geometries:

| surface | where the rule lives | measured (320/390/430) |
|---|---|---|
| settings sheet `#gillSettingsOverlay` | product CSS: base rule `css/floating-cluster.css:1543` (unlayered, `height:4px`) + pill `@media screen and (max-width:960px)` `:3612` (`height:5px!important`) | pristine **48 × 3.77** → **48 × 28** on #2575 head |
| part TOC `#partTocOverlay` | **component style** `src/components/article-pilots/gill-series/GillPartTocOverlay.astro:250-264` inside `@media (max-width:84.999em)`: `flex:0 0 28px; height:28px!important; margin:0 auto!important; background:transparent!important` + `::before` 40×4 pill | **48 × 28** (already ≥24) |
| series TOC `#seriesTocOverlay` | **none** — falls through to the same product CSS as the settings sheet | **48 × 5**, `::before` `content:none` — **unchanged on #2575 head** |

Reproduction (Chromium touch, rebuilt `dist` of `c0200e456` and of `f373e9013`):

```js
// after adding class "is-open" to #seriesTocOverlay:
document.querySelector('#seriesTocOverlay .toc-sheet__handle').getBoundingClientRect()
// → {width: 48, height: 5}           // both heads
getComputedStyle(el, '::before').content  // → "none"
// #partTocOverlay .toc-sheet__handle → {width: 48, height: 28}  (component rule)
// #gillSettingsOverlay handle → 48×3.77 (pristine) / 48×28 (#2575)
```

Raw data: `reverify/evidence/2026-12-22-gill-2575-parts-pristine-measure.json` and
`…-parts-measure.json` (parts 1-4 × 3 widths), part/series probe recorded in the
reverify doc §4.

**Implication:** the series-TOC handle is the same sub-24 defect class that keeps
`GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM` OPEN, and **PR #2575 does not fix
it** (its changes are scoped to `.gill-settings-overlay` and the `font-track`/
`.font-step` rules — `grep -rn "font-track\|font-step" src/` shows both selectors exist
only in `GillReaderSettingsSheet.astro`). The prepared addendum
`repairs/2026-12-17/gill-reader-settings-touch-targets/B-PRIME-ADDENDUM-series-toc-handle.patch`
(+23 lines, `<style is:global>` block in `GillSeriesOverlay.astro`) addresses exactly
this surface; it is prepared, **not applied**, and not part of #2575. Either extend #2575
with it (re-running the four governance gates) or carry it as a stacked PR — owner choice.

## 2. The two incompatible Gill-guard implementations

File: `scripts/gill-canonical-chrome-guard.js`. Three mutually exclusive states exist:

| state | what it asserts | result on `c0200e456` sources |
|---|---|---|
| **A — as shipped on main** | gear path `M19.4 15a1.65` in `GillSeriesMobileBar.astro`; theme SVG in the bar | `npm run gill:chrome:guard` → **exit 1, 6 ❌** (canon superseded by `ba9552dd5`: theme lives in `GillSeriesRail.astro:268-270`, settings is the shared `ReaderMobileSettingsButton.astro:22` sliders path `M4 7h10M18 7h2M4 17h2M10 17h10`) |
| **B — AuditRepo G1 patch** (`repairs/2026-12-17/product-main-stale-gates/G1-gill-chrome-guard.patch`) | theme assertions repointed `bar→rail`; settings repointed to the shared button (sliders canonical, gear forbidden); adds invariants "no theme in the mobile bar" + "bar delegates to `ReaderMobileActions`/`ReaderMobileSettingsButton`"; removes the dead `mobGillThemeBtn` block and narrows the dead selector at `GillSeriesMobileBar.astro:161` | `node scripts/gill-canonical-chrome-guard.js` → **exit 0** ("✅ Gill mobile chrome = канон v2.9") |
| **C — PR #2583's rewrite** (guard @ `d41bbab`) | canon **redefined**: "sliders trigger is canonical, rail keeps the two-state theme"; the *forbidden-sliders* `mustNot` is dropped; ~20 new `must()`s encode #2583's own later markup (`data-search-src`, `data-palette-css`, `matchMedia('(max-width:363px)')`, `targetCentre = (home.right + play.left) / 2`, `translate:3.25px 0`, `overflow:visible;text-overflow:clip`, `gbr-scripture-group`, marginalia track anchors …) | guard file alone swapped over main's sources → **exit 1, 9 ❌**, of which **4 are `REGRESSION — forbidden present`** (it is green only on #2583's own tree) |

Method for C: `gh api repos/FedorMilovanov/gb-is-my-strength/contents/scripts/gill-canonical-chrome-guard.js?ref=d41bbab…`
→ base64-decode → replace only that file in a clean `c0200e456` worktree → run the guard
→ restore (`git status --porcelain` → 0). Reproduce with the same three commands.

**Verdict:** B and C are **mutually exclusive canon assertions** — exactly one may stand;
A is red regardless. This is a Product-side canon decision for the integration owner, not
a bug in either patch. Neither was applied to Product (READ-ONLY). Reference:
[`reverify/2026-12-16-product-main-stale-gates.md`](2026-12-16-product-main-stale-gates.md).

## 3. "Settings sheet not registered in OverlayRuntime" — claim REFUTED

This claim (my own earlier F6) was re-verified at source level on `c0200e456` and is
**false**. Two errors in the original finding, both corrected in the reverify doc
(corrected §5, commit recorded in this branch):

1. **There is no separate `register()` step to miss.** The controller's hand-off is
   `openOverlay()` → `runtime.open(owner, { element, opener, focusTarget, onRequestClose,
   closeOnEscape, trapFocus, lockScroll })`
   (`js/floating-cluster-controller.js:1806-1824`), and `openOverlayOwner()`
   (`js/site-utils.js:539`) builds the record on demand via `overlayRecord()`
   (`js/site-utils.js:361-387`), which **auto-creates** the record and copies
   `element`/`opener`/`focusTarget`/`onRequestClose` plus the close/trap/lock flags from
   options. Registration is implicit in `open()` by API design; `register()` is only a
   convenience wrapper (`site-utils.js:700-710`).
2. **The `topLayer(): null` reading was a measurement-order artifact.** In the probe, the
   `runtime` snapshot runs *after* the backdrop close — i.e. with the sheet already
   closed. It says nothing about the open state.

Positive proof that the sheet *was* on the runtime top layer while open:

- evidence JSON: `runtime.hasRuntime: true` in all 6 contexts
  (`reverify/evidence/2026-12-22-gill-2575-measure.json`);
- Escape closed the sheet 6/6 with the runtime present — and the controller's own Escape
  fallbacks are **hard-disabled** when the runtime exists:
  `if (getOverlayRuntime() || e.key !== 'Escape') return;` at
  `js/floating-cluster-controller.js:1956` and `:2060`;
- the only other `Escape` handlers (`js/site.js`) close unrelated widgets (`owHide`,
  one-shot `dismiss`, the image viewer) — none touch `#gillSettingsOverlay`;
- therefore the observed close could only originate from `site-utils.js`'s capture-phase
  listener: `topOverlayRecord()` non-null → `requestOverlayClose(ownerId)` → the sheet's
  `onRequestClose` → `closeGillSheet`. That path exists only when the record is open on
  the stack.

**Conclusion: no defect; focus trap, scroll lock and `pagehide` recovery all cover the
settings sheet. Finding closed, F6 retracted in both documents.**

## 4. `asset-version.js` / `sw.js` intersections across the four Product PRs

All four lanes bump the same two canonical files. Key-level analysis of
`gh pr view --json files` + `gh pr diff`:

| PR | keys it bumps |
|---|---|
| #2575 | `css/floating-cluster.css` → **`98d372c6`** |
| #2525 | `css/floating-cluster.css` → `300b12ab`, `css/highlights-runtime.css` → `57a53df0`, `js/highlights.js` → `dbcef211`, `js/nagornaya-mobile-toc.js` → `c18bb8f0`, `js/reader-library-ranges.js` → `2319a958`, +3 more |
| #2561 | `js/enhancements.js` → `72ed09b1`, `js/floating-cluster-controller.js` → `55d5c8e8`, **new** `js/site-consent.js` → `04a77ada`, `js/site.js` → `72a0db03` |
| #2583 | `js/highlights.js` → `e4089643` (bumps #2525's `dbcef211` — *stacked, sequential, expected*) |

- **No two independent PRs bump the same asset key.** The only same-key pair is
  #2583-over-#2525, and #2583 is stacked on #2525 by construction.
- The conflict risk is therefore **file-level, not key-level**: textual merge conflicts in
  `src/lib/asset-version.js` and `sw.js` when landing the PRs in any order, mechanically
  resolved by the canonical regeneration:
  `node scripts/cache-bust.js --write` on the merged tree (and `node scripts/cache-bust.js`
  read-only to prove `✅ Asset revisions are synchronized; repository was not modified` —
  this check was run in every verification in this package).
- `404.html` + `sw.js` exclusivity (the shared-files guard): #2561's failing check is
  confirmed as `guard` at check level (30 checks: 26 success / 3 skipped / **1 failure
  `guard`**); the check-log detail is secondary evidence not re-read in this pass.

Suggested landing order (from the handoff doc §5): **#2525 → #2575 → #2583 → #2561 →
#2536**, regenerating asset revisions after each landing that touches the two canonical
files.

## 5. Applicability of the prepared G1 and G2 patches

Both live in `repairs/2026-12-17/product-main-stale-gates/`. Both were re-verified on the
exact current `main` (`c0200e456`) this session:

```bash
git apply --check G1-gill-chrome-guard.patch    # → clean on c0200e456
git apply --check G2-dist-smoke-astro-test.patch # → clean on c0200e456
```

| patch | files | before (pristine `c0200e456`) | after (working tree, then reverted) |
|---|---|---|---|
| **G1** | `scripts/gill-canonical-chrome-guard.js` + `src/components/article-pilots/gill-series/GillSeriesMobileBar.astro` (dead `mobGillThemeBtn` block + selector `:161` narrowing) | `node scripts/gill-canonical-chrome-guard.js` → **exit 1, 6 ❌** | → **exit 0** |
| **G2** | `scripts/dist-smoke-audit.js` (drops the `/dev/astro-test/` BASE_ROUTES entry) + deletes orphan `data/route-profiles/dev-astro-test.json` | `node scripts/dist-smoke-audit.js --no-build` → **exit 1, 10 issues**, all `/dev/astro-test/` (page deleted by `6417db952`) | → **exit 0** ("✅ dist smoke passed") |

Both gates are **pre-existing red on `main`** (root cause:
`ba9552dd5` superseded the G1 canon; `6417db952` deleted the page G2 still expects) —
neither is a regression of the Gill touch-target work. Product tree was restored clean
after every run. Constraint reminder: applying either patch is a Product-side SYSTEM
change owned by MAX GB; the audit line only certifies applicability (done — both
applicable, both green with the patch, neither applied).

## 6. Reproduction index

```bash
# Product exact-head checks (read-only worktree, restore afterwards)
gh pr diff 2575 -R FedorMilovanov/gb-is-my-strength > /tmp/pr2575.diff
git apply --check /tmp/pr2575.diff
node scripts/css-layer-validator.js css/floating-cluster.css --single   # 523/524, 10.3%
node scripts/cache-bust.js                                              # synchronized (98d372c6)
node scripts/gill-canonical-chrome-guard.js                             # 6 ❌ (state A)
node scripts/dist-smoke-audit.js --no-build                             # 10 issues (G2 target)

# Guard state C (PR #2583)
gh api repos/FedorMilovanov/gb-is-my-strength/contents/scripts/gill-canonical-chrome-guard.js?ref=d41bbabb4b56cc29c46f880591a1bda32ac94167 --jq .content | base64 -d > scripts/gill-canonical-chrome-guard.js
node scripts/gill-canonical-chrome-guard.js                             # 9 ❌, 4 REGRESSION
git checkout -- scripts/gill-canonical-chrome-guard.js

# Runtime claim (source-level)
sed -n '539,580p' js/site-utils.js      # openOverlayOwner → overlayRecord auto-create
sed -n '361,387p' js/site-utils.js      # overlayRecord copies element/opener/onRequestClose
sed -n '1806,1824p' js/floating-cluster-controller.js   # runtime.open hand-off
grep -n "getOverlayRuntime() || e.key !== 'Escape'" js/floating-cluster-controller.js  # :1956 :2060
```
