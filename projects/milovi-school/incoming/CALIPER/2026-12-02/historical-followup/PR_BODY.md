# CALIPER — Milovi Cake wave 1 + Milovi School wave 2

Independent audit passes by **CALIPER** in the MILOVI GALAXY OMEGA wave. Both packages are anchored to the SHA their production release endpoint reported on 2026-12-02, so each claim is about the code that is actually live — not about an older or newer HEAD.

## What is in this PR

### Wave 1 — `FedorMilovanov/Milovi_Cake` @ `c02678ae` (= live `milovicake.ru/release.json`)

`projects/milovi-cake/incoming/CALIPER/2026-12-02/` — `README.md`, `REPORT.md`, `PR_BODY.md`, `data/asset-revision-consent-only.json`

| ID | Class | One line |
|---|---|---|
| CALIPER-MC-01 | BUG | First visit stores `denied` before any choice and the dialog reports «Аналитика отключена» — a decision the visitor never made. |
| CALIPER-MC-02 | NECESSARY IMPROVEMENT | The auto-opened consent sheet covers the hero on `/svadebnye-torty/` and locks scrolling, while nothing is loaded before consent. Loader pages: 32 (34 `.html` files minus 2 verification stubs; `sitemap.xml` lists 29) — earlier drafts said "30", which was never a measured number. |
| CALIPER-MC-03 | BUG + SYSTEM ROOT | `meta keywords` and 68 of 125 visible city chips are generated from the accusative city form → «Бенто торт в Гатчину» on all 14 suburb pages; one field in `_cities.csv`. **Reproduced to the unit** in a per-city reconciliation (68/125, all 14 cities match); the only figure in either package that did. Note for a re-verifier: «доставка в Гатчину» is *correct* Russian — the error is only where the head noun is the product.  **Fix built and re-counted:** 60 replacements across 10 rows of `_cities.csv`, no generator or template edit (`build.py:175-183` reads the chips, `:241` feeds `meta_keywords` from the same array); applied to a scratch copy, 0 true errors remain. And the count splits: **68** chips match the pattern, but only **40** change a character — `kolpino`, `kudrovo`, `murino`, `tosno` are indeclinable, so 28 are stylistic at most. True defect count is 40. |
| CALIPER-MC-04 | SYSTEM ROOT | The consent loader is unversioned on **31 of the 32** script-bearing pages (re-enumerated; the draft said 30/30 and claimed a double reference on `/`, which is refuted — `/` has exactly one, versioned). So the asset→revision invariant and both of its gates cannot fail — proven by mutation (`audit.py` and `release_contract.py` exit 0 on a fabricated revision). The conflict is three-way: `analytics_contract.py:20` defines the *unversioned* tag as canonical, `release_contract.py:118` tolerates it, `sw.js:29` precaches the *versioned* URL. A live fetch of the unversioned URL returns the current loader, so the runtime is benign today — as the row already said.  **Tested, and my own claim was wrong:** versioning all 31 references needs *no* gate edit — both contracts pass untouched. The obstacle is `analytics_contract.py --fix` (`migrate_html` `:181-187` + `LOADER_TAG` `:20`), which strips any query string and re-inserts the bare tag: on a scratch copy it removed the version from all 32 pages, and the gate then still exited 0. The fixer destroys the invariant and the check does not notice. |
| CALIPER-MC-05 | NECESSARY IMPROVEMENT | `/meringue-roll/` FAQ summary is 312×22 px, the smallest full-width control; spacing-exempt, so not a WCAG 2.5.8 violation. |
| CALIPER-MC-06 | BUG + SYSTEM ROOT | The consent modal's scroll lock does not work. `body.mc-consent-open{overflow:hidden}` (`v20-fixes.css:558`) never reaches the viewport because `css/style.css` sets `html{overflow-x:hidden}`, which suppresses propagation. Measured with the modal open at 390×844: real wheel **+500 px**, `PageDown` **+738 px**, `scrollBy` **+500 px**. Pre-existing (identical at both anchors), and no test asserts it — the suite checks the class, not the behaviour. **Fix, tested in a browser rather than assumed:** `body.mc-consent-open{position:fixed;inset:0;width:100%;overflow:hidden}` → wheel **0**, `PageDown` **0**, `scrollBy` **0**. My first proposal, `html.mc-consent-open{overflow:hidden}`, is **inert** — the class is attached to `body` (`js/consent-analytics.js:482`), never to `html`, so the selector matches nothing and the numbers do not move. Needs a scroll-position capture/restore, or closing the modal returns the visitor to the top. Promoted out of MC-02, where it was under-classified as a CRO hypothesis. |

### Wave 2 — `FedorMilovanov/Milovi_School` @ `9a0b52e` (= live `french.milovicake.ru/release.json`)

`projects/milovi-school/incoming/CALIPER/2026-12-02/` — `README.md`, `REPORT.md`, `data/browser-matrix.json`, `data/anchor-table.json`, `data/spot-witness.json` (W3+W2 second angle on MS-01), `data/dock-clearance-witness.json` (W2 on MS-02/03/05), `data/editorial-boundary-witness.json` (W2/W3 on MS-08), `data/lifecycle-witness.json` (W6 history for MS-01/02/03/08), `data/collapse-witness.json` (second-method re-measurement + executed lane assertions), `data/gate-differential-witness.json` (the CI gates run green on the same build), `data/name-spelling-witness.json` (MS-06 visible-text recount), `MS-07_viewport_lane_proposal.md` (proposal only), `shots/` (5 captures, each with a sha256 sidecar)

| ID | Class | One line |
|---|---|---|
| CALIPER-MS-01 | BUG + SYSTEM ROOT | `.cat-img-card-lux` uses `content-visibility: auto` with `contain-intrinsic-size: 1px 340px`; the real card is 170–238 px below 1024 px, so `/#categories` shrinks by 104–414 px the first time it renders. `#archive` then lands up to 211 px past its target, and the card eyebrow badges measure **0 % visible** at ≤ 390 px. |
| CALIPER-MS-02 | BUG | The fixed mobile dock covers the hero's only primary CTA **79 %** at 375×667 (iPhone SE class). A real touch at the CTA's lower fifth hits the dock's `/#categories` link instead. |
| CALIPER-MS-03 | BUG | The first-visit consent panel covers **100 %** of the mobile dock, has no Escape, no close control and no focus trap — Tab walks straight into the page behind it. The panel text promises that refusal «не ограничивает чтение, поиск и сохранение материалов», while five dock destinations are unreachable until a choice is made. |
| CALIPER-MS-04 | NECESSARY IMPROVEMENT | 0 local `.woff2`, 169/172 pages depend on `fonts.googleapis.com`. With fonts blocked the hero H1 grows 226 → 358 px of ink and is clipped by 54 px at 320 px. Not a privacy contradiction — `/privacy/` discloses the Google Fonts requests explicitly. |
| CALIPER-MS-05 | NECESSARY IMPROVEMENT | Consent settings pill is hidden below 1024 px, so withdrawing consent on a phone is a three-tap Menu → Privacy detour. |
| CALIPER-MS-06 | BUG (copy) | The home marquee spells one chef «Николя Пасьелло». Re-verified by visible-text count: the wrong form appears **only on `/`, twice**, and the correct «Пачелло» **87 times across 7 pages** (the earlier "265" was a raw grep that also counted hydration payloads). Extra: the marquee renders two loop tracks and puts `title` on both, so the misspelled name can also reach AT on the `aria-hidden` track. |
| CALIPER-MS-07 | SYSTEM VERIFICATION LANE | Two holes, not one. No browser audit uses a viewport height under 800 except a 320×400 empty-state dialog (568/667/740 appear in no script), and MS-02 is purely a height defect. Separately, the width sweep that does exist (`audit_ui_interactions.mjs:52` → 320–1280) runs on article and policy routes only — `/` is width-swept zero times. An `elementFromPoint`-at-centre assertion already exists in the repo (`:64`), pointed at the search button rather than the hero CTA. |
| CALIPER-MS-08 | SYSTEM ROOT (editorial boundary) | One of 158 article bodies ends with «🎂 Нужен торт… заказать подходящий вариант» — a transactional order CTA. 67 KB further down, the same page says the material is «а не коммерческое меню», and its JSON-LD ships the same disclaimer. The paragraph is verbatim from the article's own cited Telegraph original, where the link direction was correct; the paragraph above it also links the library to itself. |

### What the history adds (W6)

The clone was shallow at first; after `git fetch --unshallow` (586 commits) four introduction commits were identified, and one result reframes three findings:

- **MS-01** entered in `c30d560` (2026-05-20, a "performance" commit) as `contain-intrinsic-size: 1px 340px`. `git log -S '340px'` over the following 69 days is **empty** — never re-measured, while two later commits changed the card's `sizes` and left the number alone. Never correct by design; don't hand-tune it twice.
- **MS-02** came with the dock itself (`2b8aa17`, 2026-05-07), which is also the commit that introduced the lift expression `ScrollToTop`/`Toast` use. The convention is exactly as old as the bug.
- **MS-03 is a missed migration.** The panel arrived 83 days after the dock (`0f7b844`). Then `f540e8d` (2026-11-05, "fix(ui): ... consent overlap") invented `syncConsentClearance()` for the gallery preview, commented «Hiding the floating control prevents covering bottom navigation or page CTAs», and hid the mobile pill rather than lifting anything — with a dock lift that had existed since May sitting unused beside it. One commit, all three facts, none applied to the panel.
- **MS-08's transplant was authorised by a written rule** — `ebbb5aa`'s own docblock says «original archive source links remain in the article». Correct for citations; applied to a publisher cross-sell paragraph that was never a citation. A scope error in a sound rule, which is why fixing the sentence alone is not the fix.

### The lane was executed, not just proposed

The three MS-07 assertions were implemented and run against the live build in six phone cells. Outcomes, including the ones that went against this report:

- **Assertion A** (document height stable after scroll-through) fails at all six cells but is **not portable** — it returns five different numbers for one defect. Rewritten to assert on `#categories` height.
- **Assertion B** (centre-point collision) finds 2 of 3 obstructed cells and **misses 320×568**, where the dock covers only the lower 37 px of a 51 px button. Rewritten as a cover fraction: 95 % @360×640, 80 % @375×667, 25 % @390×844.
- **Assertion C** (anchor landing) **passes at every cell** (target lands 1 px above the header bottom). That is a finding about this report, not the lane: on a *cold* `/#archive` load the archive is below the fold, `#categories` is still a placeholder, navigation measures the short layout, and the section then shrinks and pulls the target **up**. MS-01's Consequence A was measuring the scrolled-then-jumped case. **The cold-load anchor claim is withdrawn.**

**A correction I made mid-pass and then had to withdraw.** I briefly reported the 320 and 360 figures as wrong (−690 / −443 instead of −345 / −295). That was **my** error: I had changed the viewport *heights* to 320×568 and 360×640 while comparing against cells published at 320×800 and 360×740. Because the shift is `n × (342 − realCardHeight)` and `n` depends on viewport height, a shorter viewport legitimately has more unrendered cards — at 320×568 all four are placeholders (n=4 → 690), at 320×800 only two are (n=2 → 345). Re-measured at the original heights in fresh contexts, **all six published figures match to the pixel** (`lane_verify4`). The formula is what makes the discrepancy self-explaining, and it is now verified across the placeholder pattern of all 10 cells in the wave-1 data — including two positive controls: 768×1024 has n=0 → 0 px, and 600×800, where the real card is larger than the reservation, sees the section **grow** +5 px.

### The gates were run, and they are green

The strongest check available without a second person: the repository's own **required** CI gates were executed on the same configured build, with the workflow's exact flags.

- `audit_ui_interactions.mjs` (CI `deep-polish-audit.yml:167`) → **38/38 passed**, exit 0.
- `audit_consent_browser.mjs` (CI `:296`) → **"Consent lifecycle audit passed"**, exit 0.

On that same `dist`, at 375×667 and 390×844: the dock is **100 % covered**, a tap at its centre hits a **consent button**, **Escape does not close** the panel, there is **no close control**, and **Tab leaves the panel on the second press** (`Разрешить` → `Перейти к содержимому` → logo → search). The panel rect `[14,526,362,300]` and dock rect `[16,761,358,64]` reproduce the original measurement exactly.

Both gates are green for sound reasons — one never loads `/`, the other never sets a phone viewport. MS-03 and MS-01 live in the intersection neither covers, which is MS-07's claim demonstrated rather than argued. It still does not substitute for a second reader: I wrote the probe and the report. It does remove the "the gate would have caught it" objection.

### One defect class, checked on both halves
The same suspicion — "is the consent panel really modal, and does it say so?" — was run against both sites instead of only the one where it was first noticed. The answer inverted:

| | Cake `025b9b2` | School `9a0b52e` |
|---|---|---|
| declares | `aria-modal="true"` | `aria-modal="false"` |
| surface | full-viewport overlay `inset:0` | bottom sheet `bottom:max(18px,…)` |
| attempts a scroll lock | **yes** (`body{overflow:hidden}`) | **no** |
| lock works | **no** — wheel +500, `PageDown` +738, `scrollBy` +500 | n/a, and correctly so — wheel +500, `PageDown` +665, `scrollBy` +500 on a 25 787 px page |
| verdict | **announces modal, delivers non-modal** (MC-06) | **announces non-modal, is effectively modal** — dock 100 % covered (MS-03) |

Both sides are now **measured live with the same probe**, not read from source on one — and the live run names the structural difference: School's `html` overflow is `visible`/`visible`, Cake's is `hidden`/`auto`. That single computed value is why Cake's lock silently fails and School's absence of a lock is harmless. Both sites are wrong, in opposite directions, and **neither fix can be copied from the other**. This also narrowed MS-03: `aria-modal="false"` is arguably the *correct* value for a non-blocking sheet, so the defect is that the sheet behaves modally while advertising otherwise — not that the attribute is wrong.

### Anchor drift (checked at the end of the pass)

Both packages name a SHA; both were re-checked against live `main` before closing.

- **Milovi_School — current.** `main` is still `9a0b52e6bcfd`, **0 commits** since the audited anchor. No School finding has drifted.
- **Milovi_Cake — stale by one commit, re-checked.** `main` moved to `025b9b241c0d` (today) with *«fix(perf): eliminate redundant scroll and dock layout work»*. Inspected file by file: it touches `js/main.js` (ResizeObserver path for the mobile dock), bumps `main.js` to `?v=20261202r03` across 16 pages, and bumps `sw.js` to r195 — 20 files, no CSS, no `_cities.csv`, no `js/consent-analytics.js`.
  - **MC-01, MC-03, MC-04, MC-05 survive unchanged**, and MC-04's three-way conflict was **re-confirmed at HEAD**: `index.html` still `?v=20261128r01`, `gallery/index.html` still unversioned, `sw.js:29` still precaches the versioned URL.
  - **MC-02 was the exception, and re-measuring it paid off.** The commit rewrites exactly the dock-height measurement MC-02 depends on, so I re-ran the probe at `025b9b2` rather than deferring it. The obstruction survives — dialog covers **51–65 %** of the phone viewport (390×844 → 51 %, 375×667 → 65 %), overlay full-viewport, `elementFromPoint` at 40 % height hits the consent overlay at every phone cell. But the re-run also **falsified one of MC-02's own sentences**: the sheet does **not** lock scrolling. Real wheel **+500 px**, `PageDown` **+738 px**, `scrollBy` **+500 px**.
  - **And my own proposed fix was wrong, which the browser caught.** `html.mc-consent-open{overflow:hidden}` matches nothing: the class goes on `body`. Applied and re-measured, it changed the scroll by **0 px** — byte-identical to baseline. The working rule pins the body instead: `body.mc-consent-open{position:fixed;inset:0;width:100%;overflow:hidden}` → wheel 0, `PageDown` 0, `scrollBy` 0. Recorded rather than quietly corrected, because an unexecuted fix and a working fix look identical until one is run.
- **Root cause, and it is a CSS propagation rule:** `css/style.css` sets `html{overflow-x:hidden}`, and a body's `overflow` propagates to the viewport **only while the root element's overflow is `visible`**. So `body.mc-consent-open{overflow:hidden}` (`v20-fixes.css:558`) clips the body box and leaves the document scrollable. Measured: `html` overflowX `hidden` / overflowY `auto`, `body` overflowY `hidden`, scrolling element `HTML`, doc height 14374 px. **Fix, tested in a browser rather than assumed:** `body.mc-consent-open{position:fixed;inset:0;width:100%;overflow:hidden}` → wheel **0**, `PageDown` **0**, `scrollBy` **0**. My first proposal, `html.mc-consent-open{overflow:hidden}`, is **inert** — the class is attached to `body` (`js/consent-analytics.js:482`), never to `html`, so the selector matches nothing and the numbers do not move. Needs a scroll-position capture/restore, or closing the modal returns the visitor to the top.
  - **This makes MC-02 worse, not better** — the visitor can scroll behind a fixed full-viewport overlay and reach nothing usable. And it is **pre-existing**: the identical probe at `c02678a` returns identical numbers, so the post-pass commit did not cause it.
  - **No test would have caught it** — all 24 spec files enumerated at `025b9b2`. The consent tests assert the *class*, the *visibility*, Escape dismissal and focus containment; none asserts that `window.scrollY` stays put. The lock class is the proxy, and it is present. Same shape as **MC-04**: one gate asserts "some version exists" rather than "this asset's version"; the other asserts "the lock class is applied" rather than "the page does not scroll". Both stop one step short of the property they exist to protect.

## What was confirmed healthy (do not "fix")

**Cake:** canonicals/OG/titles/descriptions/sitemap/robots, JSON-LD honesty (no invented ratings, offers or availability), address-phone-price consistency across 27 pages, all 14 suburb prices vs `_cities.csv`, cache-bust for every versioned asset, link depth, the zero-third-party surface except SRI-pinned Swiper on `/gallery/`, the consent gate itself (0 GA/YM requests before `granted`), horizontal layout at 390/1440 on 18 routes, WCAG 2.5.8 spacing (0 violations over 8 routes), `/svadebnye-torty/` AI-visualisation labelling.

**School:** 172 pages / 158 article routes build clean; `check`, `lint`, `audit:content`, `audit:site`, `audit:build`, `audit:privacy` green; SEO audit 31 030 checks over 168 indexable pages; 0 duplicate titles/descriptions, 0 missing canonical/H1/JSON-LD; sitemap `lastmod` only where a real `dateModified` exists; no `meta keywords`; 0 third-party runtime beyond Google Fonts; 0 analytics before `granted` and — unlike Cake — **no** consent pre-attribution (`readChoice()` returns `null`, nothing is persisted on open); service worker correctly ignores cross-origin font requests; 0 horizontal overflow, 0 WCAG 2.5.8 violations, CLS 0.0000–0.0006, LCP 124–172 ms local.

## Withdrawn from my own earlier notes

**Cake:** 1587 px "overflow" (carousel strip), 16 "broken" images (`data-src` slides), "sub-44 px tap targets".

**School:** hero H1 negative line gap "clipping" (it is a `margin-top: -0.04em` design overlap that does not collide — the ink difference is a webfont-fallback effect, reported as MS-04), "`#archive` needs `scroll-margin-top`" (the miss is a consequence of MS-01, and `html { scroll-padding-top }` is already present), consent pill vs. scroll-to-top collision (the pill is on top and the button keeps a tappable band), missing intrinsic image dimensions (the gateway carries `width`/`height`, cards use aspect boxes, measured CLS ≈ 0), "158 `/materials/` images without dimensions", the `canon-research-timeline` "next work's name" label bug (rows pair correctly — `src/data/canon-research.ts` and geometry agree), `/canon/` 360 px overflow (a legitimate horizontal scroll container), and a programmatic-focus artefact that looked like the article action row being permanently hidden by the reading bar (real Tab presses scroll it into view; folded into MS-07 as a coverage gap, not a defect).

## Validation

Run locally on the branch, unpiped:

```
python3 scripts/validate_audit_repo.py            → AUDITREPO VALIDATION: PASS (exit 0)
python3 scripts/check_auditrepo_structure.py      → PASS (exit 0)
python3 scripts/check_artifact_admission.py ...   → PASS (exit 0)
python3 scripts/check_matrix_coverage.py          → OK (exit 0)
```

School gates at the audited anchor (node 22.23.4, Python deps on `PYTHONPATH`):

```
npm run check / lint / audit:content / audit:site / audit:build / audit:privacy   → exit 0
npm run audit:seo   → 31030 checks across 168 indexable pages and 158 articles
npm run audit:source-links[:strict]                                              → NOT RUN (sandbox has no egress to the 158 citation hosts)
```

`audit:source-links` is therefore **not** claimed green in this PR, and §7 of the School report states that gap explicitly.

## Scope discipline

No MASTER row, no `WORK_QUEUE.md` entry and no Product file was changed. `verified/MASTER_BUG_MATRIX.md` for both projects is untouched; §6/§7 of each `REPORT.md` lists the exactly-shaped integration proposals, in priority order, for the authorised writer. Nothing in either package is a second witness for itself: every finding is marked single-witness and needs an independent angle before it can enter MASTER. Two source-level angles have been added — MS-01's artifact/source spot-witness in `data/spot-witness.json` (built CSS + built HTML + measured heights, produced without the browser harness that found it), and the dock-lift + editorial-boundary source walks (`data/dock-clearance-witness.json`, `data/editorial-boundary-witness.json`). **None of these is a second independent witness**: they are W2/W3 reads by the same agent, and every one of the eight findings still needs a witness who has not read this report before it can enter MASTER.
