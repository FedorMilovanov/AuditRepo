# GB CONCORDIA W02 — Nagornaya: converge technical ownership, preserve editorial identity

Date: 2026-12-17. SYSTEM / research-only, MAX GB sole integrator. Mandate #609 comment 7818113742. Continuation of same evidence PR #771, no new branch/PR, no Product/MASTER writes. Product source and live release e86fac109c7d6888d60c0e4c47925e387daf42ca. Current AuditRepo MAIN observed 221c7d986dfdd98a5d69fa8e7171b373401908c9; evidence lane parent ffb9f921007a412f60ffad3bba14ba2fb02b2fa5 preserved. Direct owner question: does separate Nagornaya architecture justify its support cost or should it be unified?

## Decision

Recommend incremental convergence of the five chapter reader routes on the common Reader technical contract, with Nagornaya-specific theme, comparison/diagram/table/content slots, route IDs, anchors, historical sources, chapter order, hub and auxiliary landing/reference roles retained. Target common SeriesReaderChrome or explicit thin adapter composed of its canonical capabilities; do not make a third universal engine or impose Gill's visual identity. Start with concrete cross-reader state corruption; width and mobile capabilities next; extract/retire local chrome only after parity. No all-at-once rewrite. This is a research recommendation, not authority to change Product.

## 1. Source ownership and maintenance burden

Read-only exact Git objects in existing workstation repo; no worktree writes. Source census: 106 tracked Astro/TS/JS/CSS component files under src/components/nagornaya/, by dir _shared 6, chast-1 16, chast-2 16, chast-3 16, chast-4 19, chast-5 16, index 4, istochniki 4, nakhodki 4, seriya 5. These are not 106 defects; most include specialized content. Each of five chapter PageChrome files has 164 lines and repeats same control IDs themeToggle, nagFontDec, nagFontInc, menuBtn, mobileMenu, local sidebar control structure. Each chapter PageHead loads the same seven asset paths (fonts/fonts.css, nagornaya/tw.min.css, css/site.css, css/floating-cluster.css, css/nagornaya-mobile-toc.css, css/command-palette.css, css/mobile-hotfix.css) plus ReaderPreferencesHead. All five chapter footers delegate to the same three shared Nagornaya components. Three additional route-owned headers for index/sources/findings also carry menu markup; seriya hub instead imports SiteSectionsMenu. Different hub/reference roles need not mount an article Reader.

Existing shared ownership (do not duplicate):
- ReaderPreferencesHead + GBReaderPreferences, common summary disclosure, ReaderFloatingControlsRuntime, ReaderActionsRuntime, glossary/highlights/bookmark/sw, common OverlayRuntime registration in local TOC/menu.
- src/components/nagornaya/_shared/NagornayaPageFooterRuntime.astro:11-20 loads common modules plus two specialized scripts. NagornayaProjectNav and CompactBottomBar already centralize some route-family presentation.
- Local composition: src/components/nagornaya/chast-1/NagornayaChast1PageChrome.astro:21-31 desktop theme/font/Play/save, 99ff mobile hamburger, with siblings analogous; MainShell line 16 Tailwind max-w-4xl and custom editorial structures.
- js/nagornaya-mobile-toc.js (12 lines, minified implementation line 12): injects bottom bar and dialog via HTML, generates H2 IDs and TOC, handles section scroll/hash and progress, menu, legacy font scale, footnote popups. Uses OverlayRuntime when present, fallback otherwise. This is separate composition, not wholly separate TTS engine.
- js/nagornaya-bar-extras.js lines 1–47 clones desktop [data-fc-root] into generated bottomBar, removes theme/font controls and IDs. Source comment explicitly records order dependency (after local TOC script, before common floating controller) and font-size desktop-only by design due to bar capacity. This is a demonstrably more complex maintenance path than a canonical settings sheet. Avoid reintroducing a competing floating pill.
- css/nagornaya-mobile-toc.css plus local Tailwind CSS and CompactBottomBar global styles include route-specific summary/TOC and narrow-table/comparison rules. Preserve genuine content/table capability, not selector debt by default.
- Source architectural authority docs/READER-PLATFORM-ARCHITECTURE-2026-07-21.md (2026-11-09 consolidation), SERIES-ENGINE-GUIDE, docs/READER_AND_COVER_UNIFICATION_WAVES_2026-11-10.md: reuse shared semantic owners, preserve different publication structures and unique content, no competing engine.

## 2. Live baseline and exact evidence boundary

Chromium actual headless Chrome 158.0.8127.109, Playwright Python, fresh browser contexts, serviceWorkers blocked, reducedMotion reduce, fonts ready, no foreground desktop actions. Release pointer before/after probe: releaseSha e86fac109c7d6888d60c0e4c47925e387daf42ca, digest sha256:0cdc6cd5821cab55a3bc07981875aa6de8eb8dc4c81f8b5631ebe866abb6cb09; W01 original release workflow 50052178357 attempt 1 / artifact 17117472659 PASS phase complete remains applicable to same anchor. Each browser context and browser closed in finally; source inventory and two browser processes exited 0. No candidate HTML re-extraction, screenshots, full cross-browser or theme matrix, full Play audio/download run, physical Windows High Contrast Mode witness, print/no-JS certification claimed.

All five chapter routes HTTP200, width 390, height 880, light/normal. Shared summary owner=1 on all, closed summary card 320x54; viewport scrollWidth=390 all. Real tap #barSectionBtn opens #btocOverlay (aria-hidden=false); Escape closes (aria-hidden=true), focus returns to barSectionBtn 5/5. Dialog close 44x44 in all five. Bottom bar 390x73, TOC opener 84x44. Menu button 36x30. No #mobSettingsBtn, desktop #nagFontInc hidden, one visible Play [data-fc-action=play] 28x28 on every chapter. Speed selector not found while idle; do not infer playback-speed absent in active mode. These controls are not all failures: TOC behavior passes, and 28x28 meets 24px minimum but misses 44px shared mobile target convention. Subsequent part-1 test verified hit area at 21px from center in four cardinal directions does not hit Play or descendants; center hits. No audio download started.

| route | TOC links | response SHA256 |
|---|---:|---|
| /nagornaya/chast-1/ | 13 | c78444d829ebe2e7ba5c84322979fec19d5c9d6dd00d7496f1ddb726fd0451f1 |
| /nagornaya/chast-2/ | 14 | e26e3f3b5c1f4b76db61db9a37cb9253b5993453418fb45e3fcd3c920d75900e |
| /nagornaya/chast-3/ | 13 | 11eba1ea2fd12ffba4124fad24c7991581d9d73a2cf941584ff648e278191150 |
| /nagornaya/chast-4/ | 17 | 2fa8b6e0b111d775bd88e3144ed3c856baa80e860787c3024fae85ff8f714259 |
| /nagornaya/chast-5/ | 13 | b2819a9aca8bc4d1372491e5252a5d22c1c92bef97f2336854f71fa4dab79951 |

MASTER overlap: GBS-NAGORNAYA-MENU-ICON-MISSING-FORCED-COLORS is already FIXED-CANDIDATE pending physical Windows HCM witness, not missing CSS repair; one new emulated forced-colors part-1 probe reports bars RGB(0,0,0) vs button RGB(255,255,255), 38x32 button. Do not reopen or duplicate. GBS-CHROME-LABEL-IN-NAME-MISMATCH and GBS-TEXT-CONTRAST-RESIDUAL-BATCH historically include Nagornaya manifestations; current closure of these manifestations not assessed here. GBS-OUTLINE-ORDER-AND-LANDMARK-CONTAINMENT closed current. Past issues establish maintenance burden, not count of currently broken controls.

## 3. Confirmed root A — stale legacy font setting re-seeds canonical state after reset

CONFIRMED-CURRENT on same live SHA. Proposed root identity for MAX admission only: Nagornaya legacy font-state authority overwrite. Affects cross-route user state; proof on part 1 and Baptist chapter, source scope five chapter pages and other consumers of js/nagornaya-mobile-toc.js (actual effect requires canonical state and stale legacy key). Do not count as independently verified all routes.

Exact source:
- https://github.com/FedorMilovanov/gb-is-my-strength/blob/e86fac109c7d6888d60c0e4c47925e387daf42ca/js/nagornaya-mobile-toc.js#L12 — `e="nag-fontsize"`, `var us=uniScale()`; if us !== 1 uses canonical value, else reads legacy key, maps [14..20] to scale, and calls canonical set with source "nagornaya-fontsize-legacy-seed" when legacy !=16. apply() writes the legacy mirror. The branch conflates valid canonical default/reset 1 with missing migration state. Route startup therefore overwrites an explicitly stored canonical default.
- js/reader-preferences.js:18, 129-149, 183-187, 240-261: canonical storage gb:reader-preferences:v1, old gb:font-scale mirror, canonical get/set/reset. js/reader-preferences-head.js:7-57 first-paint bootstrap reads canonical store and existing legacy sources; migration must have one authority and occur before canonical state is persisted, not in every route.
- Actual UI reset repeat below supersedes API-only initial probe. All storage inspection performed inside disposable isolated test context.

| Step | canonical service fontScale | persisted canonical fontScale | nag-fontsize | root CSS --gb-reader-font-scale |
|---|---:|---:|---|---:|
| fresh Nagornaya chapter 1 desktop | 1 | 1 | 16 | 1 |
| actual click #nagFontInc | 1.05 | 1.05 | 17 | 1.05 |
| navigate Baptist noch-na-kure | 1.05 | 1.05 | 17 | 1.05 |
| resize to 390, actual click #mobSettingsBtn then #gillSettingsReset | 1 | 1 | 17 | 1 |
| navigate Nagornaya chapter 1 | 1.05 | 1.05 | 17 | 1.05 |
| navigate Baptist again | 1.05 | 1.05 | 17 | 1.05 |
| actual reset again | 1 | 1 | 17 | 1 |
| negative control: remove only nag-fontsize in disposable context | 1 | 1 | null | 1 |
| navigate Nagornaya again | 1 | 1 | 16 | 1 |

This proves real UI reset fails to persist due to local legacy reseeding and contaminates another family's canonical preference state. On desktop initial Nagornaya paragraph font 18px→18.9px after A+; on return after API-only reset it was again 18.9px. Canonical store and root CSS state, not inferred painted typography, are primary evidence. The first diagnostic API reset sequence and independent UI reset sequence agree. Release pointer after UI probe unchanged e86fac109. No persistent user-profile data modified.

Reproduce with Python Playwright, fresh context (not owner browser):
```python
# Headless Chrome; b is a launched browser.
ctx=b.new_context(viewport={"width":1440,"height":900},
                  service_workers="block",reduced_motion="reduce")
p=ctx.new_page()
base="https://gospod-bog.ru"
nag=base+"/nagornaya/chast-1/"
baptist=base+"/baptisty-rossii/noch-na-kure/"
def go(url):
    p.goto(url,wait_until="domcontentloaded")
    p.wait_for_function("window.GBReaderPreferences?.version===1")
    p.wait_for_timeout(250)
def state():
    return p.evaluate("""() => ({
      scale: GBReaderPreferences.get().fontScale,
      store: JSON.parse(localStorage.getItem('gb:reader-preferences:v1')||'null')?.fontScale,
      legacy: localStorage.getItem('nag-fontsize'),
      root: document.documentElement.style.getPropertyValue('--gb-reader-font-scale')
    })""")
def reset_ui():
    p.set_viewport_size({"width":390,"height":880})
    p.locator('#mobSettingsBtn').click()
    p.locator('#gillSettingsOverlay').wait_for(state="visible")
    p.locator('#gillSettingsReset').click()
    p.wait_for_timeout(250)
try:
    go(nag); print(state())
    p.locator('#nagFontInc').click(); print(state())
    go(baptist); print(state())
    reset_ui(); assert state()['store']==1
    go(nag); assert state()['store']==1.05 # baseline defect
    go(baptist); assert state()['store']==1.05
    reset_ui()
    p.evaluate("localStorage.removeItem('nag-fontsize')") # negative control only
    go(nag); assert state()['store']==1
finally:
    ctx.close()
```

Recommended bounded fix for MAX/ERGON: preserve genuinely unmigrated legacy users with a one-time migration at canonical preference owner BEFORE initial canonical state is created; valid canonical stored 1 must win just as 1.05 does. Retire/reconcile Nagornaya route-level legacy reseed and unnecessary mirror only after compatibility proof. Do not replace canonical storage, clear all reader user preferences, or require users to clear their own storage. A simple `us === 1` check cannot distinguish explicit default from missing authority. Regression gate in existing shared preference/browser contract: seeded legacy-only user migrates once if supported; canonical default+stale local key preserves 1; non-default canonical wins; actual UI reset and return to other family persists; no lost theme, measure, line-height, motion, notes or offline state; first paint/head bootstrap matches runtime, 320/390/480/1440, Chromium/WebKit, relevant cross-tab/back paths. Negative control restore old startup branch. MAX decides admission and writer, shared CSS lane #2525/#2575 must not be seized. Current #2525 file list intersects CSS floating-cluster only, not named Nagornaya/state files; #2575 CSS and generated asset revisions. Final collision check before repair.

## 4. Width and capability gap — measured, not blanket visual judgment

Same isolated desktop 1440x900 context, canonical service `set({measure:mode})` (diagnostic, not UI). For each route measure same selected paragraph (>120 text chars, outside summary) and outer prose/container. Font readiness then 200ms settle per state. Canonical data-reader-measure changed correctly for all three settings.

| route | narrow paragraph / outer | normal paragraph / outer | wide paragraph / outer |
|---|---|---|---|
| Baptist noch-na-kure | 574 / 574 px | 682.4 / 758.4 px | 682.4 / 758.4 px |
| Nagornaya chast-1 | 798 / 896 px | 798 / 896 px | 798 / 896 px |

Baptist positive response for narrow vs normal proves test changes actual consumer layout; normal/wide same selected paragraph in this particular trace, not a full three-mode acceptance or independently established new Baptist bug. Nagornaya paragraph and .max-w-4xl container unchanged even when common setting updates, source uses Tailwind max-w-4xl without shared reader-root/class selectors. css/reader-preferences.css:160-189 applies typography and measure to data-reader-root/article-body and Gill/series article surfaces. Nagornaya's authored comparisons/tables may need wider layout; do not force every child to prose width. Treat as compatibility gap for equal reading roles; confirm all chapter prose, preferences across navigation, desktop/mobile and owner width contract before formal repair/admission. W02 proves part-1 manifestation, not all nine pages. No independent new row for every differing measurement.

## 5. Migration plan and why not a rewrite

Stage A: fix state overwrite as small independent correctness repair, reverify current candidate and live.
Stage B: establish actual capabilities and role-specific owners: shared settings panel (mobile accessible), canonical measure/line-height/type/text/theme semantics, common Play/speed geometry and interaction; use existing shared primitives without losing Nagornaya comparison and navigation capabilities. Add positive/negative controls to existing reader mobile/cross-browser/series layout contracts rather than new parallel test infrastructure. Scope one candidate chapter first; no public mutation by CONCORDIA.
Stage C: if accepted and parity proven, migrate five chapter shells to canonical flat series composition/config (or thin explicit adapter only if required), retaining all five URLs, fragments, SEO, citations, article structure, comparison cards, tables, quiz/source nav, TTS projection, print, offline, preferences, bookmarks and owner-approved art direction. No need to impose book form or replace hub/sources/findings with article UI. Extract repeated menu/sidebar only where common owner fits, retire local clones/scripts only when no consumers remain. Check old scripts still serve auxiliary roles before removal. Preserve no-JS fallback, keyboard, screenreader, print PDF, reduced-motion, touch, theme, source registry, metadata and source provenance. Separate visual changes from architecture migration.
Stage D: exact-head production-like candidate byte/readiness proof, independent VERITAS verification, AUREA visual acceptance and owner signoff, MAX-only merge/deploy/live verify; rollback one bounded transaction. No estimates of performance or effort without measured build/diff.

Existing MASTER entries consulted at AuditRepo 221c7d986: forced-colors fixed-candidate pending physical witness, label-in-name/contrast current residuals not newly reclassified, outline closed. Existing ST-RUNTIME-OWNERSHIP / ST-SOURCE-GUARD-CLOSURE suitable parent themes. Do not create a duplicate if MAX identifies existing root covering this state overwrite. Current W01 PR #771 remains open, no response observed on PR comments. W02 evidence extends same lane. Remaining useful work: confirm TTS speed/play, TOC projection and state/width parity across all relevant readers; targeted no-JS/print and visual acceptance on authorized candidate, hosted WebKit. No Product writes, MASTER edits, merges, dispatch or background commitments.
