# Product main — two pre-existing red gates: stale canon in `gill:chrome:guard` and an orphaned `/dev/astro-test/` smoke fixture

**Date:** 2026-12-16
**Product anchor:** `7d98a58c11479c8e4a1f8c440b31a2ebb5bcc47f` (`main`, 2026-12-16 14:33:14 +0300, `fix(gill): align guide reading time with canonical metadata (#2453)`)
**Relation to the Gill touch-target repair:** none. Both items below reproduce on a clean
`main` with the repair diff stashed. They were first noticed as "pre-existing failures" in
[the touch-target audit](2026-12-16-mobile-touch-target-and-speed-rail-audit.md); this note
isolates their root cause, because both are **false-positive gates**, not product regressions.
**Classification:** SYSTEM (a shared guard / shared test fixture), per
`docs/WORK_MODES.md:55` — "creating or changing … a blocking contract … or a shared guard is
SYSTEM". Not a LANE fix.

---

## G1 — `gill:chrome:guard` enforces a canon that the product superseded

### Observation

```
$ node scripts/gill-canonical-chrome-guard.js          # on clean main 7d98a58
✅ канонический .gb-theme-toggle присутствует
❌ missing: кнопка темы на sitewide data-fc-action="theme"
❌ missing: SVG-солнце (.theme-icon-sun)
❌ missing: SVG-луна (.theme-icon-moon)
❌ missing: солнце — канонический circle r=4.5
❌ missing: луна — канонический полумесяц path
❌ missing: иконка «Настройки» — gear/шестерёнка (канон v2.9)
✅ no самодельный theme-cycle (text-glyph)
✅ no text-glyph ☀/◐/☾ в разметке
✅ no sliders-иконка настроек (до-канон)
✅ синхронизация сегмента «Тема» листа настроек
… (chrome checks all ✅)
❌ GILL CHROME GUARD FAILED — 6 проблем(ы). exit=1
```

### Root cause

`ba9552dd5` (`feat(reader): unify Reader Core and Argon «Коротко»`, 2026-11-13, PR #2292)
rebuilt the Gill mobile bar on the shared Reader Core: the bottom bar became
`ReaderMobileActions` (settings / PDF / share) and the settings trigger moved to the new shared
`ReaderMobileSettingsButton.astro`, mounted in the **top** bar. The same commit deleted the
canonical sun/moon theme toggle and the gear from `GillSeriesMobileBar.astro`.

That commit **did** touch `scripts/gill-canonical-chrome-guard.js`, but only to repoint one path:

```
-const chrome = read('src/components/article-pilots/gill-series/GillSeriesChrome.astro');
+const chrome = read('src/components/article-pilots/_shared/series/SeriesReaderChrome.astro');
```

The six `must(bar, …)` assertions (`scripts/gill-canonical-chrome-guard.js:44-52`) were left
aimed at the pre-unification file. Nothing has revisited them since (`git log -- scripts/gill-canonical-chrome-guard.js`
→ `ba9552dd5`, `6960db597`, `4b0aeed53`).

### Why each failure is a false positive

| guard assertion | verdict | reality |
|---|---|---|
| `must(bar,'gb-theme-toggle')` | **false pass** | passes only because line 161 contains the *selector string* `.mobile-bottom-bar .gb-theme-toggle` inside `initGillThemeSync()`. There is no such element in the markup. A grep over raw text is satisfied by a JS string. |
| `must(bar,'data-fc-action="theme"')`, `theme-icon-sun`, `theme-icon-moon`, `r="4.5"`, moon path | **false fail ×5** | the canonical toggle now lives in the desktop rail corner: `GillSeriesRail.astro:268` — `<button class="gb-icon gb-theme-toggle" data-fc-action="theme">` with the same sun (`circle r="4.5"` + rays) and moon (`M21 12.8A9 9 0 1 1 11.2 3`) SVG. The invariant is still true; the guard reads the wrong file. The corner is **desktop-only by design**: `css/floating-cluster.css:3715` sets `[data-gill-v16] .gbs-theme-corner{display:none}` and `:3719` restores it at `min-width:85em`; the accompanying comment states the mobile bar has its own search⇄speed and "отдельная тема" (theme lives in the settings sheet). |
| `must(bar,'M19.4 15a1.65')` (gear) | **false fail** | the gear canon is gone product-wide: `git grep -c 'M19.4 15a1.65' main -- src` → **0 files**. The settings glyph is now the sliders icon `M4 7h10M18 7h2`, used in 4 files (`ReaderMobileSettingsButton.astro`, `ReaderRail.astro`, `GillSeriesRail.astro`, `SingleArticleCluster.astro`). |
| `mustNot(bar,'M4 7h10M18 7h2')` | **false-negative pass** | the "forbidden pre-canon" sliders icon is now the product-wide standard; the guard cannot see it because it moved to a shared component. The guard gives false assurance in both directions. |

### Systemic contradiction

`scripts/reader-mobile-canonical-browser-contract.cjs:80` asserts the **opposite** invariant:

```js
if(await page.locator('.mobile-bottom-bar .gb-theme-toggle:visible,.hmbar .gb-theme-toggle:visible').count())
  throw Error('theme still occupies toolbar');
```

So one guard requires a theme toggle in the mobile toolbar and another guard fails the build if
one is visible there. The browser contract matches the current product (and is the newer,
behavioural, rendered-DOM check); `gill:chrome:guard` matches the retired v2.9 reference.

### Impact

`docs/SERIES-ENGINE-GUIDE.md:17` makes the full `npm run engine:guard` a **pre-submit**
requirement ("Всё зелёное = сдавай", line 57; "❌ Сдача без `engine:guard`", line 115).
`engine:guard` = `engine:contracts` + `gill:chrome:guard` + `engine:sweep`. Measured on clean
`main`: `engine:contracts` → exit 0. So the mandatory gate is red on an untouched checkout, and
the only red component is the stale guard. `engine:guard` is **not** wired into CI (`.github/workflows`
references `engine:contracts` and `engine:sweep` only), so the failure is invisible to the branch
protection and is carried as silent local debt — the same failure was already noted as
"состояние ветки, не регрессия патча" in Product `audit/READER-W57-MAIN-FIX-R4-2026-11-20.md:49`,
without the root cause.

Minor related dead code: `GillSeriesMobileBar.astro:161` still listens on
`.mobile-bottom-bar .gb-theme-toggle`, a branch that can never match; the live branch is
`.gbs-theme-corner .gb-theme-toggle`.

### Proposed patch (SYSTEM — owner/MAX decision, not applied here)

1. Repoint the guard's theme assertions to the file that now owns the canonical toggle
   (`GillSeriesRail.astro` `.gbs-theme-corner`), and make the check **markup-aware** so a JS
   selector string or a comment cannot satisfy it (e.g. assert the `<button class="… gb-theme-toggle"`
   tag, or parse the markup block).
2. Restate the settings-glyph canon: assert `ReaderMobileSettingsButton.astro` is the single
   trigger owner and drop/replace the gear-vs-sliders prohibition, which the product has
   deliberately settled on sliders.
3. Add the current architectural invariants the guard is missing: mobile bar delegates to
   `ReaderMobileActions` + `ReaderMobileSettingsButton`; no quick theme toggle in the mobile
   toolbar (mirror `reader-mobile-canonical-browser-contract.cjs:80`); keep the genuine
   legacy prohibitions (`data-gill-theme-cycle`, `class="theme-glyph"`, `enhancements.js`,
   `MutationObserver`, `gbLegacyReaderSettingsRetired`).
4. Narrow the dead `.mobile-bottom-bar .gb-theme-toggle` selector at `GillSeriesMobileBar.astro:161`.
5. Re-run `npm run engine:guard` on clean `main` and require exit 0; only then is the guide's
   pre-submit rule satisfiable again.
6. Remove the dead theme-cycle block in `syncGillThemeSegment` (`#mobGillThemeBtn` no longer
   exists anywhere; `grep -rn mobGillThemeBtn` → the single block that queries it). It is a
   leftover of the pre-`ba9552dd5` canon and it is why `mustNot(bar, 'class="theme-glyph"')`
   was a false green: the file still mentioned `.theme-glyph`, but in dead JS rather than in
   markup — a markup-aware guard is the fix, and the dead block should go.

---

## G2 — `strangler:smoke` (non-production-like) still expects a page deleted in July

### Observation

`npm run strangler:smoke` (= `node scripts/dist-smoke-audit.js`, no `--production-like`) fails on
`/dev/astro-test/`: the static server returns 404 and `scripts/dist-smoke-audit.js:227`
(`if (r.status !== 200) problems.push(...)`) turns it into `❌ dist smoke failed`.

### Root cause

`6417db952` (`Чистка: убрать dev-страницу astro-test из прод-сборки`, 2026-07-14) deleted
**only** the page source:

```
src/pages/dev/astro-test.astro | 33 ---------------------------------
1 file changed, 33 deletions(-)
```

but left two live references behind:

- `scripts/dist-smoke-audit.js:39` — `{ path: '/dev/astro-test/', kind: 'astro-dev', …, buildOnly: true }`
  is in `BASE_ROUTES` and is only filtered out when `PRODUCTION_LIKE` is set
  (`ROUTES = PRODUCTION_LIKE ? BASE_ROUTES.filter(route => !route.buildOnly) : BASE_ROUTES`).
- `data/route-profiles/dev-astro-test.json` — still declares
  `"source": "src/pages/dev/astro-test.astro"`, a file that no longer exists
  (`git ls-tree main src/pages/dev` → empty).

Not a defect: `scripts/cache-bust.js:362` also mentions the route, but inside a synthetic
self-test fixture for `productionAuthorityEntries` filtering — it never reads the profile.

### Proposed patch

Remove the `/dev/astro-test/` entry from `BASE_ROUTES` in `scripts/dist-smoke-audit.js` and
delete (or explicitly retire) the orphaned `data/route-profiles/dev-astro-test.json`. Then
`npm run strangler:smoke` is green again without `--production-like`. Low risk: the route is
build-only, absent from production-like dist by design, and already tolerated as absent by
`scripts/dist-publication-audit.js:344`.

---

## CI context (checked 2026-12-17)

The repository's **main-branch CI is green**: every non-diagnostics workflow run on `main` in the
last day finished `success`, including `Source Authority Contract` (12:24 UTC, i.e. on `e86fac109`)
and `Shared Files Guard`. So G1 (`gill:chrome:guard`) and G2 (`strangler:smoke`) are **manually
run** gates (`npm run engine:guard`, `npm run strangler:smoke`) that are not part of the passing
CI matrix — which explains why the red state persisted unnoticed. This lowers their urgency but
not their correctness value: `docs/WORK_MODES.md:55` lists the shared guard as a SYSTEM
pre-submit rule.

## Status boundary

Both items are **open** and are **not** fixed in this repository: they are Product-side SYSTEM
changes and this agent has no Product write access (`git push` → 403, `POST /git/refs` → 403
"Resource not accessible by integration"; re-confirmed 2026-12-16). No Product defect is declared
closed. Evidence stream:
`reverify/evidence/2026-12-16-product-main-stale-gates.jsonl`.

**Prepared patches (2026-12-17, now live-verified):**
[`repairs/2026-12-17/product-main-stale-gates/`](../repairs/2026-12-17/product-main-stale-gates/)
carries `G1-gill-chrome-guard.patch` and `G2-dist-smoke-astro-test.patch` plus `PLAN.md` /
`VERIFICATION.md`. Both apply cleanly to `e86fac109`.

- **G1:** guard **exit 1 before (6 ❌) → exit 0 after (23/23 ✅)**, and with `node_modules`
  installed the whole `npm run engine:guard` (contracts + guard + sweep) is **exit 0**
  (`Static relationship panel contract: 9/9 passed`). The patch also removes the dead
  `mobGillThemeBtn` / `.theme-glyph` block.
- **G2:** with a full plain build (Node 22.23.4, no `dist/dev/`),
  `node scripts/dist-smoke-audit.js --no-build` is **exit 1 before** (all failures on
  `/dev/astro-test/`) and **exit 0 after** ("dist smoke passed").

The Product tree was restored clean after the checks. Both gates remain open on `main` until the
Product writer applies the patches.
