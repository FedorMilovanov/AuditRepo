# Agent Audit Report — ANVIL / Milovi Cake (end-of-wave, 2026-12-02)

## Meta

- Project: `milovi-cake` (primary); Milovi School / VCM — boundary only (see §D)
- Source repo: `FedorMilovanov/Milovi_Cake`
- Agent: ANVIL (independent senior auditor, wave of 2026-12-02; codename checked unique against agents/PRs/branches/workspaces)
- Date: 2026-12-02
- Audited branch/ref: Product `main`
- Audited anchor (SHA / artifact / live snapshot): Product `main@c02678ae8229ccae88116e71231e2d97c0748b7b`; live `https://milovicake.ru/release.json` returned the same SHA on 2026-12-02 (platform fetch); ANVIL-built Pages artifact from the same SHA used for Lighthouse/CLS runs
- Source commits: Product `c02678ae…`; AuditRepo base `5b59db0ab394023df09425eadcf8f491a62a9cb0`, branch `arena/4c4b5806-auditrepo`; one cumulative PR per wave — `#627` (waves 1–16, merged `3286307`), `#636` (17–18, merged `3e74a09`), `#641` (19, merged `4c97751d`), `#643` (20, merged `3d87c4b4`), wave 21 opens its own from the same branch
- Artifact identity: raw JSON/logs/probe scripts under `raw/` (156 files, incl. the wave-16 generator `wave34crosscheck.py`, the wave-17 generator `wave17crosscheck.py`, the wave-18 generator `wave18crosscheck.py`, the wave-19 generator `wave19crosscheck.py` the wave-20 generator `wave20crosscheck.py` — the first generator that reads a *peer's* artifact, CINNABAR's `data/handoff-final.json`, at run time — and the wave-21 generator `wave21crosscheck.py`, which reads PROBIT's `pwa-census.json` at run time and re-audits ANVIL's own wave-18 claim, the wave-22 generator `wave22crosscheck.py`, which reads both Product checkouts, both built artifacts, the wave-22 witnesses **and ANVIL's own doc `20`** at run time, and the wave-23 generator `wave23crosscheck.py`, which reads the Cake checkout, the wave-23 witnesses, the wave-20 witness **and PROBIT's own WAVE16/16b/17 text** so the adjudication cannot drift from the sentences it answers); screenshots `shots/anvil-*.png` + `shots/w23-*.png` (4); docs `01`–`25`; comments 33
- Environment: isolated sandbox; headless Chromium 153.0.8010.0 (waves 1–18: playwright 1.64.1 + @sparticuz/chromium; waves 19–21: `playwright-core` 1.59.1 + `@sparticuz/chromium` 153.0.0, versions read from the harness's own `package.json`), Lighthouse 12.8.2, local static + Product `serve_pages_artifact_h2.mjs` HTTP/2 fixture; venv pytest for contract execution
- Build mode: source / local production-like static / built Pages artifact / counterfactual copies in /tmp (never in Product)
- Scope: browser runtime & LCP/CLS/perf payload research; independent cross-verification of peer findings; repo hygiene; peer-loop closures
- Explicit exclusions: Product edits, publications, provider writes, credentials, MASTER/matrix edits, social/VK/Telegram live state, GSC/GA/CrUX
- Signal class: Product (primary); harness/measurement where labelled; control-plane only as read evidence
- Proof states: per finding below (PASS/FAIL/UNPROVEN/N/A)
- Claim boundary: all absolute ms/CLS numbers are local-harness (labelled per file); element identities, request sets, DOM/attribute states, gate exit codes and source facts are harness-independent
- Preservation boundary: strong existing design/contracts preserved; no threshold/validator weakening; no new CSS/JS files proposed
- Semantic owner: Product owner lanes (`#100`, schema/editorial decisions); AuditRepo synthesis writer for MASTER; ANVIL = evidence + witnesses only
- Overlapping active owner/PR/branch check: KESTREL #622, CALIPER #623, SABLE #624, SAFFRON #626, CINNABAR #629, PROBIT #631 — all read; overlaps adjudicated in §C; no duplicate ANVIL rows/matrices anywhere

## A. Verified results (ANVIL-owned evidence)

1. **Anchor tie** — live `release.json` == `main@c02678ae` (PASS, platform fetch 2026-12-02).
2. **Mobile LCP element identities** (`01`, W4): `/` mobile = eager `img/hero-poster-cake.webp`
   (fetchpriority high, 58.9 KB gzip, dimensions declared); desktop hero variant provably
   **unloaded** on mobile (`complete:false, naturalWidth:0`) → zero wasted mobile bytes;
   `/meringue-roll/` mobile = preloaded `meringue_roll-hero-m2x.avif`. 0 console errors /
   0 failed requests on all runs. PASS.
3. **Critical-path payload** (`02`, W2): 7 render-blocking stylesheets on `/` = 536.8 KB raw /
   **116.6 KB gzip**, head 25.0 KB, no external scripts in head; mobile critical path ≈240 KB
   before LCP pixel (estimate, labelled). One shared head contract across the route family.
4. **Lighthouse calibration + falsified repair direction** (`08`, W3/W4): ANVIL LH 12.8.2 on the
   exact artifact: `/` LCP **2333 ms** ≈ CI artifact median 2327 ms (independent toolchain
   calibration of `MC-MOBILE-PERF-BUDGET-001`); counterfactual "defer the CSS chain"
   (`media=print onload`) **regresses** LCP to 3157 ms, TBT 524 ms, bytes over the product CI cap
   → direction FALSIFIED; blocking CSS defines the mobile LCP element geometry.
5. **Gallery CLS second witness** (`09`): SAFFRON F-01 reproduced to 10 digits
   (CLS 0.09412901661503445 @390×844@2); rAF geometry `#gxFilters` 0→160 px, grid y 407→567,
   single jump t=146 ms; fix variant (`min-height:160px`) CLS 0 / score 1.0; 412-profile 0.0697
   matches SAFFRON width matrix. FAIL (defect) confirmed with two witnesses.
6. **Pavlova attribute escape second witness** (`05`): SABLE `MC-CATALOG-ATTR-ESCAPE-001`
   reproduced on 3 routes (3 truncated `alt`, 2 truncated `aria-label`, 5 stray `Павлова""`
   attrs per route; visible `h3` control correct); source sinks read at `js/main.js:255,285-290,480`.
7. **CALIPER cross-verification** (`06`): MC-03 geo-chip grammar CONFIRMED (buyer-visible
   accusative chips + same strings in `meta keywords`; one CSV field, two sinks, 14 URLs);
   MC-04 mutation proof **INVALIDATED** (their sed literal absent from the named file = no-op);
   ANVIL counter-mutation (versionless→wrong rev) fails **both** gates (`audit.py` CHECK 3,
   `release_contract.py`), logs in raw; surviving narrower truth = intentional versionless
   exemption + dead sw.js PRECACHE entry → verification-design owner decision. Conflict registry YES.
8. **Peer-loop closures** (`07`): `tests/test_messenger_contract.py` executed by ANVIL
   (5 passed / 46 subtests) → KESTREL Telegram duality is intentional, regression-guarded design
   (docs observation only); site-side price baseline anchored (2 800 ₽/кг, бенто от 1 600, 3D от 5 000,
   рулет 2 500, Павлова от 350); ARGENT #621 withdrawal confirmed.
9. **PROBIT second witness** (comment): single-page hours contradiction
   (`dostavka-i-oplata` L198 «до 20:00» vs L91/211/231 «10:00–21:00») and LocalBusiness
   `areaServed` three-shape asymmetry (home/o-konditere/meringue-roll = 0; suburb/bento = 1)
   reproduce at source. Owner-decision candidates.
10. **CSS prune-lever estimate** (`10`): CDP coverage ladder — 5-route mobile union 305.4 KB unused;
    wave-5 8-route × 4-state matrix (32 loads) 304.1 KB (−1.3 KB, dark-sheet usage rises as expected
    → method sensitivity validated); wave-6 interaction tail (38 loads: menu, cart-with-item,
    consent, fill popup, lightbox, hovers) **290.3 KB of 545.9 KB (53%)** dead, gallery sheet jumps
    to 63.7% used with the lightbox. Route-splitting not supported by data; prune-at-source in one
    coordinated head-contract PR is the remaining structural lever for `#100` after item 4; deletion
    candidates require agreement of this matrix AND the product's `css_coverage.cjs` scenarios.
    Residual unobserved tail: 22 other routes, print, reduced-motion, focus-visible, vendor prefixes.
11. **Repo hygiene** (`04`): 24 root `sheet-*.png` (18.7 MB) tracked, excluded from Pages payload by
    `build_pages_artifact.py` → no production impact; cross-referenced with PROBIT §1.5
    (12 unreferenced `img/` files, 962 KB) as one owner housekeeping theme.
12. **Desktop-LCP phenomenon** (`03`): verified and reproducible (hero `<img>` painted but never an
    LCP candidate in Chromium 153, both consent states); wave-4 batteries (6 transplants,
    14 overrides, 7-property wrap matrix, 4 context removals, 5 combos, CDP matched-styles) show
    suppression is positional in the hero-subtree cascade and lifts under no audit-level intervention;
    wave-3 sheet matrix self-corrected as confounded. Root cause OPEN → upstream Blink paint-timing
    lane. Impact: measurement/telemetry only. **Re-pinned at the new live head `025b9b2`**
    (release.json moved mid-session; perf commit reworking scroll/dock JS): 3-case probe re-run on
    a fresh `build_pages_artifact.py` artifact — desktop-1440 candidates again HEADER (168 ms) +
    consent P (428 ms) with the hero `head_desktop.avif` complete/painted (naturalWidth 1440),
    mobile-412 + meringue controls keep their IMG identities, 0 console errors
    (`raw/anvil-lcp-repin-025b9b2.json`). CSS hashes unchanged at `025b9b2` → the A10 coverage
    matrix also stands without re-run.
13. **Milovi School corpus-in-bundle: May defect, fix verified at current head** (`12`): the May
    Drive snapshot's `dist` shipped the whole article corpus (1,284,015 B raw / 360,608 B gz chunk,
    18/20 sampled deepContents phrases verbatim) as a static import of both entry chunks — every
    one of 115 article pages + home. At `Milovi_School@9a0b52e` ANVIL independently rebuilt
    (169 pages) and verified the fix three ways: 0/20 phrase hits across all chunks; product gate
    `audit_article_client_payload.py` PASS (island props max 22,793 chars, index 137,316 B, no
    full-library hydration); product gate `audit_seo.py` PASS (31,030 checks / 168 pages).
    `deepContents.ts` grew 693 KB → 1.83 MB since May (unfixed impact would be ≈2.6×). Also
    verified: gallery 46→44 = intentional clean IP removal (#147, second witness via Drive r26
    snapshot, zero trademark-text residue); MC↔School SEO loop closed and contract-tested
    (footer href pinned by `landing-smoke.spec.js:827`, FAQPage JSON-LD, `llms.txt`, bidirectional
    commercial/educational delimitation).
    Closed item: the earlier live-sighted negative pre-animation counter («-166 материалов» on
    french.milovicake.ru) is **source-negative** at `9a0b52e` — SSR `dist/index.html` ships the
    final digits 158 as `luxury-letter` spans (`data-stat-target="158"`, 0 negative-number
    occurrences file-wide), and `StatsBar.tsx` starts `useState(target)` and counts only up
    (`Math.round((1-(1-p)³)·target)`, monotonic for target>0); live re-check impossible from the
    sandbox, so it is not recorded as a defect (`raw/anvil-school-negative-counter-check.txt`).

14. **Live-head perf diff `025b9b2` reviewed — verified-source negative** (wave 7c): the new
    scroll/dock pipeline (`js/main.js` +72/−17) was traced at source across eight edge sequences
    (top-resize RO gating, deferred `_scrollTotalDirty` measurement in the first nonzero frame,
    mid-page resize, bfcache `pageshow`, RO-vs-scroll-frame race, `_scrollAtTop` staleness bound,
    dock RO `borderBoxSize` coalescing incl. legacy shape and gBCR fallback, argumentless
    `syncDockHeight()` path; `raw/anvil-025b9b2-diff-trace.txt`). No defect found; the HTML delta is revision bumps only
    (`js/main.js?v=20261202r03`, SW `r192→r195`), so the claim «CSS unchanged → A10 matrix stands»
    is exact. Not executed: the commit's own new tests (back-to-top +136, cart-accessibility +81
    lines) — product playwright suite is out of ANVIL sandbox reach (§D); CI claims
    («eight paired TBT improvements») remain unread artifacts.

15. **School reveal-failsafe misfires on 168 of 169 routes; canon-mobile lab LCP ≈3.05 s is its
    artifact** (`12` S5, wave 8): `markRevealReady()` — the documented disarmer of the 3000 ms
    `html.js`-stripping failsafe (`BaseLayout.astro:197`) — is imported only by `MainCategories.tsx`
    (homepage-only). Browser-confirmed at `9a0b52e` (local gzip mirror, Chromium 153): `/` arms by
    500 ms; `/canon/`, `/articles/*` never arm (0 page errors, islands healthy) and lose `html.js`
    at ~3 s; `/materials/` has zero islands. On `/canon/` the failsafe repaint is exactly when the
    hero title's LCP entry appears (3048–3132 ms, constant across CPU×1/×4 and font mocks), while
    pixel diffs prove the title visibly painted by 700–1200 ms (identical to the no-JS render at
    1200 ms). Consequences: enter/reveal choreography silently dead outside the homepage + any
    future canon-mobile Lighthouse would misreport LCP >3 s. Rest of the lab sweep is clean:
    CLS 0 on all five routes (single 0.00055 desktop `cursorAim` shift), LCP 208–396 ms elsewhere.
    Armed-emulation control (probe 8): with the failsafe disarmed via init-script, the title's LCP
    entry never appears at all — the animated hero joins the Cake never-emitted family (`11`), so
    the post-fix canon LCP metric must use element-timing, not the raw observer.

16. **VCM milovi-lane bounded source pass** (`13`, wave 9, anchor `9ee7f50`): the milovi VK lane
    exists as production-grade code (cli + 4 telegram modules + VK platform family incl. daily
    postponed-wall schema at 19:00 Europe/Moscow, single-writer locks, wall-safety surface) —
    KESTREL's «no VK lane at all» is false at code level. Recurring autonomous publishing is
    **structurally excluded and CI-enforced**: `milovi-telegram-feed-quality.yml` asserts exactly
    one canonical mutation workflow, prepare→send→archive→apply ordering, SHA-pinned artifacts,
    `require-execution-authorized`, and `"schedule:"/"cron:" not in text`. Security minimums
    verified: read-only VK API 5.199 client, token store atomic-write + chmod 0600, credential
    flood control, log redaction, gitleaks weekly full-history scan, zero hardcoded-token hits in
    src/data/docs. SABLE's narrowing («recurring scheduler unproven») sharpened to «excluded by
    design with a CI tripwire». Muted15 editorial gate recently hardened to future IDs (#1183).

17. **AuditRepo weight/retention/gate: PROBIT cross-check — substance confirmed, five precision
    defects** (`14`, wave 10): PROBIT's AuditRepo-project findings are fully verifiable inside this
    sandbox, so ANVIL re-derived every number from git objects (`raw/repoweight.py`, `git ls-tree
    -r -l` exact blob bytes) at PROBIT's own anchor `fce630b`, at `origin/main c751b5b` and at ANVIL
    HEAD. **Confirmed exact:** 3 261 files; all six area rows and the .png/.md/.zip type rows;
    1 `.artifact.json` in the whole tree; 29 PNGs > 1 MiB totalling 47.5 dec MB with 0 sidecars; the
    same 2 PNGs over the 2 MiB `LARGE_BYTES` threshold with the exact paths quoted; 26 duplicate
    groups / 35 redundant files / 3.0 %; 104 intake folders split 96/5/1/1/1; the gate's prospective
    scope (`:25`, `:1-6`, `:120/:129/:132`), `retention` as free text with **no** retention rule
    anywhere, and no script computing tree weight (only `local_resource_guard.py:244` `disk_usage`).
    **Corrected:** (a) unit basis — 150 612 193 B = **150.61 decimal MB** = 143.63 MiB, so a MiB
    re-measure is not a 7 MB discrepancy; (b) single-project share is **87.7 %** (2 707 files /
    132.0 dec MB), not 84 % — PROBIT summed only its four listed gb areas; (c) the retention
    sentence mislabels its cutoff: 842 files / 48.9 MB is `< 2026-11` (through October), while
    «older than the current month» is **1 181 files / 69.6 MB** — the finding is understated by
    339 files / 20.7 MB; (d) archive-sweep sizes (9.8 MB / 953 KB / 841 KB) are `du` block-rounded
    output, reproduced exactly by `du -sh`/`du -s`, against content bytes 9.51 / 0.85 / 0.53 MB
    (+61 % inflation on the small-file directory); (e) «~54 distinct agent names» does not reproduce
    under ten normalisations (measured 83 agent folders / 87 pairs / 91 raw). **Title nuance:** the
    gate hashes *every* tracked artifact (`:80-86`) for duplicate detection, so «inspects only new
    blobs» is true of enforcement and false of inspection. Trunk re-measure shows the fail-open shape
    survives the merge (same 2 oversized PNGs, still 1 sidecar). Self-application: ANVIL's own
    package is 69 files / 2.40 dec MB (89.6 % three PNGs, none ≥1 MiB) ≈1.6 % of the tree — ANVIL
    adds to the accumulation it measures. Evidence: `raw/anvil-auditrepo-weight-crosscheck.txt`,
    `raw/anvil-repo-weight-census.json`.

18. **Dead-CSS numbers reconciled: PROBIT 41 % / ANVIL A10 53 % / cold coverage 62 % are three
    populations, not a conflict** (`15`, wave 11): PROBIT's `/` figure is gzip-based with
    `:hover`/`:focus`/JS-toggled selectors counted **live** (their own caveat: «floors of dead on
    this route»); A10 is a raw-byte 5-route union over 38 loads with interactions exercised; a cold
    coverage load of `/` (390×844, light, consent denied, no interaction) gives **62.5 % raw /
    66.4 % gzip-proxy** unused. ANVIL proved what the gap is *not* by experiment: four cold states
    (mob/desk × light/dark) unioned move `/` from 62.5 % to **62.2 %** (1 099 B of 262 486 B), so
    theme/viewport state explains ~nothing — the difference is the criterion. Rule-count
    cross-check: CDP enumerates **1 723** rules on `/`; PROBIT's «1478 never match» = 85.8 % of
    rules but 41 % of gzip bytes, i.e. internally consistent. Denominators corroborated against the
    built artifact: `/` = 9 stylesheet links / 8 unique files → **80.8 KiB** gzip −9 (PROBIT 80.7),
    `/prigorody/gatchina/` same set → 80.8 KiB (PROBIT 80.4). One basis mismatch isolated:
    `/dostavka-i-oplata/` PROBIT 40.4 KB vs built **38.2 KiB** — their «`style.css` 39.8 KB gz» is
    the **source** file (212 386 B), while the built/served file is 198 671 B → 36.3 KiB (served
    `csh=c1af046f4112`); recomputed on built bytes their own numerator gives **90.6 %**, worse than
    stated. Prune input stays A10; cold-load percentages must not be quoted as prunable mass.
    Self-recorded boundary: A10's absolute totals are CSSOM text lengths at the wave-2/5/6 build
    state (style.css 206.6 KB ≈ 211 558 B vs built 198 671 B), so its percentages are durable and
    its KB figures carry ±5 % cross-anchor uncertainty.

19. **PROBIT's Milovi School claims: second witness, all exact** (`15`, wave 11, anchor
    `9a0b52e`): `articles.ts` 155/155/155/155; `canonArticles.ts` 2 + `historyArticles.ts` 1 →
    `libraryClientMeta` **158 = 155+2+1**; collision throws at `library.ts:22/:28/:35/:40/:45/:156`;
    built `dist/articles/` = 158 pages; SSR `data-stat-target` 158/19/14/100. Hardcoded literals at
    the **exact lines cited**: `entityGraph.ts:92` («158 материалов» in EducationalOrganization
    JSON-LD; header comment `:5` repeats it) and `StatsBar.tsx:171` (`target={100}`) — with the
    drift mechanism added: the visible counter *is* computed (`HomeApp.tsx:53 articles.length` →
    `StatsBar.tsx:168`), so one number is computed in the UI and literal in the schema. Two
    orthographies inside one article confirmed with entry boundaries: `panande` 5 / `panade` 15
    file-wide; `tech-choux` = `deepContents.ts:3507–3639` holding `panade` at **:3540** and
    `panande` at **:3546**; the other four hits attributed (**:923** `couvreur-full-course`,
    **:3419**/**:3480** `tech-glossary-cap` — the glossary entry for the term itself, **:6865**
    `paris-brest-race-dessert`); tooltip keys on `panade` only (`ArticleView.tsx:67` TERMS, `:74`
    TERMS_PATTERN) — **line-number correction**: PROBIT cited `:66/71`. `plunger pâte` =
    `deepContents.ts:3511`, single occurrence file-wide, inside `tech-choux`. Live-page halves of
    PROBIT's School claims remain single-source (host unreachable from sandbox). **Wave-14 note:**
    the entry-count parenthetical in `raw/anvil-school-probit-claims.txt` §3 («101 such entries
    detected») is retracted — see §A22; none of the boundaries or attributions quoted above change.

20. **PROBIT wave-11 phone validation: confirmed at source + runtime, one sub-claim corrected, fix
    migration cost measured** (wave 12, anchor `025b9b2`): the rule is exactly
    `phone.replace(/\D/g,'').length < 11` at `js/main.js:1145-1146` (homepage `sendFormWA`, declared
    `:1138`, exported `:3369`, triggered by `index.html:1241` `novalidate` form) and `:838-839`
    (cart `buildMessage`), both raising «Введите корректный номер телефона» and both composing
    `https://wa.me/79119038886?text=…`. Markup confirms nothing reveals the rule: `#fphone`
    (`index.html:1243`) and `#cphone` (`:1531`) carry `required`/`autocomplete`/`inputmode` but **no
    `pattern`/`maxlength`/`minlength`**, and the form is `novalidate`. Runtime probe (390×844,
    consent dismissed, `window.open` stubbed, wa.me/analytics aborted) reproduces PROBIT's table row
    for row: `8911903888` and `9119038886` (10 digits) **REJECTED**; `00000000000`, `11111111111`,
    `12345678901` (11), `891190388861` (12) and `+1 415 555 0100` (11) **ACCEPTED and FORWARDED**
    with the digits in the message; controls `+7 911 555 44 33` and `8 (911) 903-88-86` accepted.
    **Correction:** «two identical copies with no test» is inaccurate — four test sites exercise the
    rule on both call sites (`cart-accessibility.spec.js:1356-1370` asserts the exact toast for
    `'123'`, `:1329-1354` the positive control, `lead-handoff.spec.js:51-70` the homepage path on
    `/` and `/prigorody/pushkin/`, `landing-smoke.spec.js:2653-2670` + `cart-pricing.spec.js:369`
    using `'+7 000 000 00 00'`); what is untested is the **10-digit boundary**, impossible-number
    acceptance as a problem, and non-Russian codes. **Addition:** applying PROBIT's proposed
    normalisation to all 16 fill sites in `tests/` (4 distinct inputs) changes behaviour for exactly
    one input — `'+7 000 000 00 00'` → reject(same-digit) at `cart-pricing.spec.js:369` and
    `landing-smoke.spec.js:2656`, the latter being the recovery-panel assertion set — so the fix must
    re-point those two sites or lose that coverage. Evidence:
    `raw/anvil-phone-validation-crosscheck.txt`, `raw/anvil-phone-validation-probe.json`,
    `raw/phoneprobe.mjs`; comment `comments/comment-on-PROBIT-wave11-phone-validation.md`.

21. **PROBIT wave-1 cart reachability at 390 px: confirmed exactly, CI-guard claim corrected**
    (wave 13, anchor `025b9b2`): `css/style.css` holds exactly one `.header-nav{display:none}`,
    inside `@media (max-width:768px)`; `index.html:469/:485` put `#cartBtn` inside that nav
    (PROBIT's `:485` anchor exact); `css/mc-2026.css:135-139` gives `.header-cart-btn`
    `var(--tap-min)` + `inline-flex`, which computes but yields a `0×0` box because the parent is
    `display:none`; `js/nav.js:605-617` `setVeiled()` sets `inert` + `aria-hidden` (WCAG 2.4.7
    comment in source), so the veiling itself is correct as PROBIT notes. **Page scope exact:** 15
    built pages contain `id="cartBtn"` and in **15 of 15** it is inside `nav.header-nav` — `/` plus
    all 14 `/prigorody/*/` (one shared header template, one edit fixes all). **Runtime at 390×844,
    scrollY 0:** `.header-nav` `display:none 0×0`; `#cartBtn` `0×0`; dock `#mcNav` `366×60` at
    **y=864** (viewport 844) with `opacity 0`, `pointer-events none`, `inert`, `aria-hidden=true`,
    `body.mc-nav-veiled`; `.mc-btn--order` y=870 `pointer-events none`; `#calcOpenCartBtn` y=948
    `visibility hidden`; `[onclick*=openCart]` = exactly 2 (`#cartBtn`, `#calcOpenCartBtn`);
    `#burgerBtn` reachable `44×44` → no first-screen cart entry. **Reveal threshold confirmed:**
    veiled+inert at 200/300/400 px, released at **500 px** (dock y 864→782, `pointer-events auto`),
    matching `max(50vh,200)` = 422 px. **Burger census reconciles PROBIT's two counts:**
    `#mobileMenu` = 17 `<a>` + 3 `<button>` = 20 interactive items, **0** cart-related tokens —
    «20 items» and «17 links» are both right under their own definitions. **Correction:** the
    CI-guard claim («line 1199 clicks `#cartBtn` unconditionally at 390 px … which is why the gap is
    invisible to CI») is wrong twice — `:1199` is the dock-geometry test with no `#cartBtn`, and the
    only unconditional click (`:1280`) runs **after `setViewportSize(1440×900)` at `:1276`**, i.e. at
    desktop width where the click is legitimate; the other four references (`:226/:303/:606/:1319`)
    are mobile-conditional via `openCartByUser()` (`:603-610`) which first calls
    `revealMobileAppBar()` (`:555-567`). The suite is therefore green by **absence of coverage**, not
    by masking, and the remedy must add a new assertion (first-screen reachability at 390×844, or an
    explicit pin of the owner's «no bottom bar on the first screen» decision) rather than edit a
    line. Evidence: `raw/anvil-cart-reachability-crosscheck.txt`,
    `raw/anvil-cart-reachability-probe.json`, `raw/cartprobe.mjs`; comment
    `comments/comment-on-PROBIT-wave1-cart-reachability.md`.

22. **School `deepContents.ts` entry count: ANVIL's own wave-11 «101» RETRACTED, PROBIT's «155»
    confirmed five ways** (`16`, wave 14, anchor `9a0b52e`): the file mixes indentation — **101**
    keys at column 0 and **54** keys at indent 2 — so ANVIL's column-anchored regex
    (`^'id': \``) silently dropped 34.8 % of the corpus; its own header comment (line 3) says «155
    статей» and is not stale. Four independent counts agree on **155**: ANVIL structural depth-1
    parser (155 keys, 155 unique, 0 duplicates); the product's own `TEMPLATE_ENTRY_RE`
    (`scripts/audit_article_depth.py:30`) → 155; **executed** `scripts/audit_content.py` → «OK: 155
    articles have unique deep content entries.» with 0 missing / 0 orphan; **executed**
    `scripts/audit_article_depth.py` → articles 155, expanded 155, added editorial words 35 291,
    words min 766 / median 1082 / mean 1104 / max 2341, severity `{'ok':155}`, 0 below target, 0
    missing metadata source, 0 read-time mismatches (`audit_canon_articles.py` also PASS: 15 Canon
    routes ≥1000 words / ≥5 sections). **Fifth witness from the build:** each of the 155 entries was
    matched verbatim (first substantive line, 70 chars, tags stripped + entities unescaped) into its
    own `dist/articles/<id>/index.html` → **155/155**, 0 entries without a page, and exactly 3 built
    dirs have no `dc` entry (`confectionery-profession-history`, `genin-tarte-au-citron-canon`,
    `herme-2000-feuilles-canon`) ⇒ **158 = 155+2+1** witnessed from the artifact side too. The
    contract is fail-closed, not thin: `src/pages/index.astro:6-7` («deepContents.ts is used only at
    build time and never shipped») + `src/data/articles.ts:6-10` («Fallback-шаблон запрещён…» →
    `body()` throws `[articles] Missing deepContents entry for …`). **Blast radius checked:** because
    the same faulty anchor produced wave 11's entry boundaries, all five `panande` owners were
    re-computed structurally and are identical (`:923` couvreur-full-course, `:3419`/`:3480`
    tech-glossary-cap, `:3546` tech-choux, `:6865` paris-brest-race-dessert) and `tech-choux` =
    **3507–3639** (next key `tech-mirror-glaze` at `:3640`) — §A19 stands unchanged. Unit
    clarification: «`panande` 5 / `panade` 15» counts **occurrences**; `panade` = 15 occurrences on
    **14 lines** (one line holds two), and `panad\w*` yields only `{panade}` so there is no third
    orthography. Method correction carried forward: census hand-formatted multi-MB data files
    structurally or with the product's own gate, and treat a count that contradicts both the file's
    header comment and the product gate as a tooling artefact before publishing it as a measurement.
    Evidence: `raw/anvil-school-deepcontents-count-resolution.txt` + additive addendum in
    `raw/anvil-school-probit-claims.txt`; doc `16`.

23. **PROBIT wave-8 consent: verified positive confirmed and strengthened; the date finding's
    mechanism REFUTED and its cause reproduced** (`17`, wave 15, anchor `025b9b2`): runtime at
    390×844 with analytics hosts *not* blocked gives **0** requests before a choice, **0** after
    «Без аналитики» and **2** after «Разрешить аналитику» (`googletagmanager` + `mc.yandex.ru`) on
    `/`, `/gallery/` and `/bento-torty/` — PROBIT's table reproduces exactly, and
    `window['ga-disable-G-94ZZ5B8YNY']` tracks the choice. Every implementation note holds at the
    exact lines (`js/consent-analytics.js:116-120` two-route LCP guard, `:124` prerender refusal,
    `:141`+`:196-197` first *trusted* input, `:151` `gtag` presence, `:159-178` the nine `lcp_*`
    fields, `:170-173` URL consumed only by `getEntriesByName`). Because `gtag` is defined locally
    (`:67`), ANVIL captured the payload itself: `web_vital_lcp` keys are exactly the nine documented,
    with no URL/text/identifier — and adds that **`/` also emits it** (their table listed the event
    only for `/bento-torty/`) and that **`/gallery/` emits 2 × `lp_video_play {path}`** (`:249`),
    absent from their census. **The positive half is CI-enforced**, which source reading could not
    show: `tests/lcp-consent.spec.js` (7 tests) asserts `:80` every payload key matches `/^lcp_/`,
    `:81` no image filename, `:82` no `http:` at all, plus the route guard (`:102`), prerender
    (`:139`), hidden-state (`:119`), revocation (`:109`), exactly-once (`:47`/`:163`) and
    release-sha↔`release.json` parity (`:66-69`). Loader census matches the product's own exclusion
    rule: 33 built pages, **31** load the consent script, the 2 exceptions being the verification
    files excluded by `scripts/analytics_contract.py:49-51`; policy word count 382 (378 in `<main>`)
    vs their 383. **REFUTATION:** `privacy/index.html:147` does print «Последнее обновление: 26
    октября 2026 года» but `c02678a` neither added the page nor introduced `web_vital_lcp` — it is 3
    files / 55 insertions of QA tooling and is merely the commit *preceding* the anchor; both files
    first appear in **`22ac79c`, 2026-11-05** (`git rev-list --all --full-history` + parent test),
    that version already containing `web_vital_lcp`, so the real gap is **10 days**, not five weeks,
    and the `<main>` prose is **byte-identical** (2 950 chars) from `22ac79c` to `025b9b2` (the span's
    32/2-line diff is all infrastructure). **Cause reproduced:** in `git clone --depth 2`,
    `--diff-filter=A` on both files and `-S web_vital_lcp` all print `c02678a 2026-12-02`, and
    `git show c02678a --stat` reports **601 files / 98 123 insertions** — at a graft boundary every
    file looks new, so all three of PROBIT's statements are exactly what a shallow clone prints
    (method rule: unshallow before `--diff-filter=A`/pickaxe; ANVIL files the same class of error
    against itself in §A22). **ADDITION:** the post-choice «Конфиденциальность» control exists on all
    4 probed routes × 2 viewports in the two contract-specified forms — footer `.mc-consent-trigger`
    (desktop everywhere; mobile on `/gallery/`, `/bento-torty/`) reopening the dialog in one click,
    and `#mcPrivacyRow` inside `#mcSheet` on the 15 app-shell pages, where at 390×844 it is
    `visibility:hidden` and `#mcMoreBtn` is unclickable at `scrollY=0` because `#mcNav` is `inert`
    (the §A21 veiled dock), so the measured path is scroll ≥422 px → «Ещё» → row (3 steps vs 1).
    Evidence: `raw/anvil-consent-wave8-crosscheck.txt`, `raw/anvil-consent-gate-probe.json`,
    `raw/anvil-consent-trigger-probe.json`, `raw/anvil-consent-sheet-probe.json`; comment
    `comments/comment-on-PROBIT-wave8-consent.md`.

24. **CALIPER `MC-01` resolved: consent is stored as `'denied'` before any choice, and the dialog is
    one-shot** (`17`, wave 15, anchor `025b9b2`) — the claim PROBIT explicitly declined to test
    («I did not test their claim and do not contradict it»). Source: `js/consent-analytics.js:531-538`
    `init()` → `if (!state) { saveChoice('denied'); openDialog(true); }`, the literal written at
    `:536` before any visitor action, with intent documented in the module header `:3` and in
    `docs/PRIVACY-RELEASE-CONTRACT.md` («the decision dialog opens once and may be closed without
    granting analytics; in that case analytics remains disabled»). Runtime: on a cold context with
    zero interaction the key is already `'denied'` on all three routes while the dialog is open;
    reloading the same context does **not** re-open the dialog (`openDialog(true)` runs only when
    `!state`), so a visitor who ignores or closes it is never asked again and is stored
    indistinguishably from an active refusal — recovery exists but is never offered automatically.
    Analytics-side reading ANVIL adds: `lcp_consent` separates `'previously_granted'` from
    `'granted_on_visit'` (`:162`) but nothing separates *denied by choice* from *denied by default*.
    Both peer halves therefore stand: CALIPER is right about the mechanism, PROBIT is right that no
    traffic differs (0 requests either way); the disagreement is confined to the stored state's
    meaning and the dialog wording. Evidence: `raw/anvil-consent-wave8-crosscheck.txt` §5,
    `raw/anvil-consent-gate-probe.json`; doc `17` §D.

25. **«Horizontal overflow: zero» is suppression, not absence — and the 44 px floor has no desktop branch**
    (`18`, wave 16, anchor `025b9b2`) — PROBIT wave 3's two negatives re-measured with a counterfactual.
    The shipped number holds in **335 of 336** layout states (14 routes × 24 widths; the exception is
    `/call/` at 320 px = **+1 px**), but the accompanying mechanism does not: right-edge crossings occur in
    **29 of 29** censused states and the position histogram is **static 41 / absolute 32 / relative 20 /
    fixed 9**, so «no element crossed the right edge except deliberately parked fixed layers» is false —
    `#mcVideoTrack.vstrip-track` is `position:static` and reaches 3502 px in document space. Unclipping
    `html`+`body` `overflow-x` (three regimes are in use: `clip`/`hidden`, `visible`/`hidden`,
    `hidden`/`hidden`) exposes real overflow in **7 of 56** states: `/privacy/` **+324 px** at 390 (docSW
    714), `/privacy/` +243 at 320, `/` +147…+155 at 1440, `/` +60 at 320, `/prigorody/` +50 at 320,
    `/privacy/` +20 at 768. Culprit chain by child-hiding: `main.privacy-page` → `div.privacy-page__panel`
    (scrollWidth 691 vs clientWidth 344, `overflow-x:visible`) → its only element child
    `button.btn.btn-primary` «Открыть настройки аналитики», `rectW 300` but its own `scrollWidth` **669**
    (content ~2.2× its box) carrying 238 px; the residual 86 px is not attributable to any element child.
    Same wave: the tap floor's source citation is wrong — `--tap-min:44px` (`css/mc-2026.css:35`) has nine
    consumer declarations, **all** inside the single `@media (max-width: 768px)` block at
    `css/mc-2026.css:119-166`, and no 640 px tap rule exists in any sheet, so PROBIT's «128-px blind band»
    and «duplicated guard» dissolve; `#cartBtn` is 34×30 with `min-*:auto` at all nine widths ≥769 because
    the floor is **scoped out**, not inverted, and the remedy needs a new rule rather than a breakpoint
    edit. Sub-44 px first-viewport controls on `/` split **8 visible / 3 closed-overlay** at 390 and
    **17 / 4** at 769 (PROBIT's 7/16 is a consent-suppressed lower bound; a raw sweep overcounts by
    including `#cartDrawer`, lightbox and reviews-modal controls). `#mcNav` at ≥769 is absent from the DOM
    on 10 routes and `display:none` on 4 — both give the measured 0×0. `IMPORTANT_BUDGET`
    (`scripts/audit.py:120-128`): **7 of 7** entries at or below baseline, with `final-fixes.css` at
    **308/308 = zero headroom**; `faq_contract` is imported at `audit.py:30` and called at `:762`.
    Evidence: `raw/anvil-wave3-4-static-crosscheck.txt` §1–§7 (generated by `raw/wave34crosscheck.py`),
    `raw/anvil-geom-matrix.json`, `raw/anvil-overflow-counterfactual.json`,
    `raw/anvil-target-size-visibility.json`, `raw/anvil-overflow-culprit.json`,
    `raw/anvil-privacy-panel-probe.json`; doc `18` §A–§E, §J.

26. **The price table is quadruple-sourced and drifts in modality, not in digits; PROBIT's VCM document
    metrics reproduce with two wrong units** (`18`, wave 16, anchors `025b9b2` + VCM `8b6f94b`) — PROBIT
    wave 4 re-measured. Every product id is defined once in `js/main.js` and `priceNum` equals the printed
    digits for all seven products (six numeric ids plus «Макси Бенто» «от 3 000 ₽/шт»), and all **74**
    unspaced price occurrences in built pages are machine-readable (60 `data-price`, 11 JSON-LD `price`,
    one `width="1600"`, one `setTimeout(…,5000)`, one JS literal) while visible text is exclusively spaced
    — so «no format drift» holds. But the same numbers are maintained by hand in **four** places:
    `js/main.js` (`products[]` + a calculator `fixedPrice: 3000`), `data-price` **hardcoded in 16 source
    HTML files** (0 occurrences in `main.js`), JSON-LD `Offer.price`, and `Math.round(weight * 3000)` at
    `svadebnye-torty/index.html:1482` — five definitional sites for 3000 alone. **New finding:** the same
    product is printed flat and with «от» on the same page — `2 800 ₽/кг` on **15** pages (home + all 14
    suburbs), `1 600 ₽` on **5**, `5 000 ₽/кг` on **2**, `350 ₽/шт` on **1** — e.g. the homepage card
    «3D Торт 5 000 ₽/кг» against same-page prose «3D-торты от 5 000 ₽/кг». No numeric conflict exists
    (zero pages carry two different amounts for one product), so the drift is a promise difference, not a
    price difference. FAQ census reproduces exactly: **101** `Question` nodes / **26** pages / **0**
    name-or-answer mismatches. All four wave-4 negatives confirmed: `aggregateRating` and `Review` occur
    **0** times (18 pages carry attributed visible ratings — a naive `4.8` substring scan reports 20
    because inline SVG path data contains it), «5 сертификатов» on 15 pages matches exactly **5**
    documented course headings on `/certificates/`. VCM `docs/operations/current-state.md` at `8b6f94b`
    (byte-identical at HEAD `df7c50f7`): 54 944 bytes, 180 lines, 6 362 words, 21 sections, 120
    non-heading lines, 11 lines >1000 chars, 21 day-month mentions, all ten lexical counts reproduce
    (case-sensitive except `historical`, which needs case-insensitive matching); but «91 links» = 57
    markdown + 34 `https?://` tokens (**62** de-duplicated — every external link counted twice), «longest
    bullet 2 751 chars / 297 words» is the longest **line** (112, a bold-lead paragraph; the longest true
    bullet is 2 595/258 at line 12), and «4 bullets exceed 200 words» is 4 **lines**, of which 1 is a
    bullet. The document-shape conclusion itself is anchored — all three supersession quotes are verbatim
    at offsets 124 / 749 / 8376. Evidence: `raw/anvil-wave3-4-static-crosscheck.txt` §8–§11; doc `18`
    §F–§I, §J.
27. **PROBIT wave 10 reproduces exactly on all seven structural figures; wave 9's census reproduces and
    its single finding does not survive the ancestor chain** (`19`, wave 17, anchor `025b9b24` + local
    `_site`, JS-off and JS-on Chromium) — 1 `<h1>` on **30/30** pages, **0** heading jumps, **0** dangling
    `aria-labelledby`/`-describedby`/`-controls`, **77** `role="dialog"` nodes of which **0** unlabelled,
    skip link on **17/30**, **51** `<details>` on **11** pages, homepage 9 `.cb-faq-item` / 9 `.cb-faq-q` /
    **0** `<details>` — all exact. Without JS the homepage shows 9 questions and **0 of 9** answers
    (`.cb-faq-a` computed `max-height:0px`, `overflow:hidden`) while `/bento-torty/` exposes 5 native
    `<details>` answers; with JS the shim at `js/v20-faq-fix.js:317-343` gives all 9 `.cb-faq-q`
    `role=button`+`tabindex=0`+`aria-expanded` and strips all three from all 9 wrappers, click and `Enter`
    both toggle a **single-open** accordion. PROBIT's self-refutation of «18 accordion items with `onclick`
    but no `role`/`tabindex`» is therefore correct; its withdrawn «454 click handlers» is bracketed by the
    real denominators (**1 308** `onclick=`, **1 396** inline `on*`, **66** `addEventListener('click')`,
    **253** `addEventListener(any)`). Wave 9: **236** `<img>` / **0** missing `alt` / **9** `alt=""` / 30
    pages, distribution identical — but **0 of the 9 are unnamed**: 8 hidden from AT (6 own
    `aria-hidden`, `/` via `<div class="hero-art" aria-hidden="true">`, `/svadebnye-torty/` via
    `<picture class="wed-hero-media" aria-hidden="true">`) and the `/gallery/` card named by its ancestor
    `<button aria-label="Шоколадный торт с фигурками животных. Открыть в 3D-галерее">`, which already
    carries the exact text PROBIT's fix would copy into `alt`. Catalogue **44** items = **16** video +
    **28** photo from `js/gallery/data.js` (built copy byte-identical), counters «0 фото»/«0 видео» with
    `aria-live="polite"` and **1** static card — confirmed with JS disabled and **strengthened**: the same
    page's SEO panel states «28 HD-фотографий и 16 видеообзоров». Evidence:
    `raw/anvil-wave9-11-static-crosscheck.txt` §1–§7; `raw/calcprobe.json`, `raw/faqshimprobe.json`; doc
    `19` §A–§E.
28. **The calculator recomputes correctly from a *second* price table, the tilde rule is decor-driven and
    not 3D-only, and the HTML's `data-price` is a fourth copy no code reads** (`19`, wave 17, real clicks at
    1440×900 + `localStorage` + reload) — PROBIT wave 11's arithmetic half reproduces exactly: biscuit
    floor 2 кг with minus disabled, 3D floor 3 кг reached in 24 exact 0.5 кг steps with minus disabled,
    ceilings **10 кг** «28 000 ₽» and **15 кг** «~ 75 000 ₽» with plus disabled (not tested by PROBIT),
    `2 800 × 2.5 = 7 000`, `#calcResult` and `#calcResultCollapsed` agreeing in **13/13** states, and the
    cart handoff character-identical (`3:regular:Молочная девочка:Базовый декор`, `qty:4`, drawer
    «5 000 ₽/кг» «20 000 ₽» «Итого:20 000 ₽»). Its structural half does not: five consumers read
    **`CAKE_CONFIGS`** (`js/main.js:347-352`, at `:437`, `:2382`, `:2434`, `:2530`, `:3305`) — a separate
    const with its own literals — while `products[]` enters only through a hardcoded `typeToProduct` map at
    `:3306`, so «not a second source of truth, a faithful consumer of `const products`» is refuted, and
    `js/main.js:428-435` documents a shipped drift of exactly that class (Макси Бенто «~3 000 ₽» in the
    calculator vs «4 000 ₽» in the cart). The tilde is `js/main.js:2549` — `decorPrice > 0 || cake3d ||
    bento || bentomaxi` — so biscuit with «Авторский декор» renders «**~** 8 000 ₽», bento 2 шт renders
    «**~** 3 200 ₽» (PROBIT's own table row records it bare), макси-бенто «~ 3 000 ₽»; it is dropped at the
    cart handoff (`hasTilde:false`, prose caveat instead). New: the type cards' `data-price`
    (2800/1600/3000/5000 × **16** source HTML files) is **inert** — mutating 2800→9999 through the real
    handler changes nothing while a decor `data-price` 1000→7000 moves «~ 6 600 ₽» to «~ 12 600 ₽» — making
    it the **sixth** definitional site for 3000; and `stepQty` (`:2421-2431`) returns before its `disabled`
    bookkeeping, so on a fresh load bento/макси-бенто show an **enabled minus button that silently does
    nothing**, with `weightMin/weightMax/weightStep` dead for both `hasQty` types (declared 3…5 vs runtime
    floor 1 шт, ceiling hardcoded 20). The `[r32]` surcharge rule now has an end-to-end witness: bento 2 шт
    with a 1 000 ₽ decor selected → calculator «~ 3 200 ₽», stored `decorAdd:0`, drawer «Итого
    (предварительно):3 200 ₽». Evidence: `raw/anvil-wave9-11-static-crosscheck.txt` §8–§11, §14;
    `raw/calcprobe.json`, `raw/cartcalc.json`, `raw/calcprobe2.json`; doc `19` §F–§J, §M.
29. **Three of PROBIT's four INDEX «do not re-report» refutations hold and one does not; two ANVIL censuses
    are self-corrected in the process** (`19`, wave 17, peer head `eb49bf4`) — refutation 3 («a later CSS
    layer re-applies the 44 px floor at 641/700/768; geometry alone without `getComputedStyle` produced that
    false positive») is **refuted on three independent legs**: the literal `641` occurs **0** times in all 9
    CSS files, the single `(max-width:700px)` block is `.wed-*` layout with **0** tap declarations, and the
    **7** literal 44 px floors inside `(max-width:768px)` are component-scoped (`#contacts .social-link`,
    `.btn-add`, `.mm-sublink`, `.mm-msg`, `.mm-call`, `.mm-theme-opt`, `.calc-opt`) — none matches
    `#cartBtn`/`.header-cart-btn`, and being `max-width` rules they cannot apply at the widths **≥769**
    where wave 16 measured 34×30 **with** computed `min-width`/`min-height:auto`. ANVIL wave 16 §B is
    **self-corrected** in the same breath: the floor is expressed **28** times (9 `var(--tap-min)` consumers
    + **19** literal `min-height`/`min-width:44px` sites over 5 files and 8 media contexts), not 9 — of 82
    literal `44px` occurrences site-wide (20 tap-floor class, 40 box, 22 shadow/padding). Refutation 2
    (duplicate stylesheets) is **confirmed**: 0 duplicate `<link>` hrefs and 0 duplicate CSSOM entries on 4
    probed routes, and the 18 markup-level pairs are `<noscript>` fallbacks (**164** live stylesheet links,
    not 182) — ANVIL's own static census produced that false positive first. Refutation 4 (templated suburb
    stories) is **confirmed and strengthened**: 14 pages, 14/14 distinct, story-block word-3-gram Jaccard
    median **0.010** (max 0.042) against **0.649** median for whole pages, which locates PROBIT's cited
    0.56–0.58 as a whole-page measure and verifies its own boilerplate explanation; one correction — story
    lengths are 133–162 words (mean 150.9), so «~163» is the maximum. Refutation 1's withdrawal of 4188 ms
    is **directionally confirmed** (536.8 KB raw vs 116.6 KB gzip chain, hero image incompressible at
    58 894/58 932 B) but its 1700 ms is **not comparable** to the CI budget gate, which asserts in simulated
    throttling: ANVIL brackets it at 424 ms (raw observer, loopback) and **2333 ms** (Lighthouse 12.8.2
    simulate ≈ CI artifact median **2327 ms**). Evidence: `raw/anvil-wave9-11-static-crosscheck.txt` §12,
    §15, §16; `raw/sheetdup.json`, `raw/ctlprobe.json`; doc `19` §K.1–§K.4.
30. **CALIPER MC-06 (consent scroll lock) confirmed on every published number, re-scoped from «all 32
    pages» to 26 of 30, and its attribution corrected twice** (`20`, wave 18, anchor `025b9b24`, one page
    load per route over all 30 built pages at 390×844 with the dialog auto-opened): wheel **+500**,
    `PageDown` **+738**, `scrollBy` **+500**, `html` `hidden/auto`, `body` `overflow-y:hidden`,
    `scrollingElement` `HTML`, document height **14 374** on `/svadebnye-torty/` — all exact, and `Space`
    **+738** adds a third modality CALIPER did not test. Every captured wheel event has
    `cancelable === false` and `js/consent-analytics.js` has no `wheel`/`touchmove` handler at all (its only
    `preventDefault` calls are Escape `:557` and the Tab trap `:415/:425/:428`), so no script could have
    blocked it — the failure is CSS-only, as claimed. The lock **holds on 4 pages** (`/call/`,
    `/certificates/`, `/gallery/`, `/meringue-roll/`) — the only built pages linking neither `css/style.css`
    nor `css/mc-2026.css`, where `html` computes `visible/visible` and the body's overflow propagates —
    and **fails on 26**. Two suppressors, not one: `css/style.css:1 html{overflow-x:hidden}` (26 pages) and
    `css/mc-2026.css:620 html,body{overflow-x:clip}` inside `@supports (overflow-x:clip)` (16 pages, later
    in link order, equal specificity, so `clip` wins), which is why removing the first would fix nothing on
    the second. A third declaration is the proximate wheel blocker on `/prigorody/`:
    `css/mc-2026.css:582 body{overscroll-behavior-y:none}` — setting it to `auto` moves the wheel 0 → +500
    and restoring it moves +500 → 0, while `PageDown` stays +612. **The counterfactual stands; the label
    «proximate wheel blocker» is WITHDRAWN (wave 22, `24` §5.4).** The declaration is neither necessary nor
    sufficient: `/prigorody/` (wheel 0) computes `overscroll-behavior-y: none/none` *identically* to `/` and
    `/prigorody/murino/` (wheel +600), and the blocked `/gallery/` computes `auto/auto`. A second,
    independent single-property mutation also releases the same block — forcing `body{overflow:visible}`
    inline gives +600 while `overscroll-behavior-y` stays `none` — so the block on that route is
    **over-determined** and naming either property as its proximate cause overstates what either
    counterfactual shows. What replaces it is a measured bound: on `/prigorody/` the body's
    `overflow:hidden` reaches the viewport under every root overflow tried, and on the other four routes of
    that matrix (`/`, `/otzyvy/`, `/gallery/`, `/prigorody/murino/`) it does not; root cause remains open
    (see §A48). And on the page CALIPER measured the rule
    does not come from the file cited: `body.mc-consent-open{overflow:hidden}` ships on two mutually
    exclusive paths — `css/v20-fixes.css:558` (19 built pages) and the injected
    `<style id="milovi-consent-fallback">` string at `js/consent-analytics.js:60` (11 pages;
    `ensureUiAssets():47` early-returns when the `<link>` exists) — and `/svadebnye-torty/` is one of the 11,
    so **patching `v20-fixes.css` alone leaves 11 pages, including the reproduction page, unfixed**. The
    class is not dead either: `css/v20-fixes.css:606-607` hides `#mcNav` with it (measured
    `matrix(1,0,0,1,0,69)` = 115 % of the 60 px bar, `pointer-events:none`, both restored on removal), a
    second independent reason the withdrawn «move the class to `<html>`» must stay withdrawn.
    Evidence: `raw/anvil-wave18-static-crosscheck.txt` §S3–§S5, §S9; `raw/anvil-mc06b-scope.json`,
    `raw/anvil-mc06d-absorb-nav.json`, `raw/anvil-mc06f-overscroll-cf.json`; doc `20` §2–§5.
31. **Four scroll-lock fix variants measured; the working one already exists in the repo but is loaded on
    only 16 of 30 pages, and ANVIL's variant needs no scroll restore** (`20`, wave 18): CALIPER's withdrawn
    `html.mc-consent-open{overflow:hidden}` is **inert exactly as reported** (wheel +500 with the class on
    `<html>` and the CSS untouched); its `body.mc-consent-open{position:fixed;top:0;left:0;right:0;width:100%;
    overflow:hidden}` variant **works and its caveat reproduces** — wheel/`PageDown`/`scrollBy` all 0,
    scrollY 600 → 0, document height 14 374 → 844, page left at 0 after removal, on all four routes;
    `js/main.js:1182-1204 lockBody()/unlockBody()` (refcounted, locks `documentElement` too, restores with
    `window.scrollTo(0,_lockScrollY)`) is **verified end-to-end** — 738 → 0 → **738** — but `window.lockBody`
    is `undefined` on **14/30** pages including `/svadebnye-torty/`, because `js/main.js` loads on 16/30, so
    a consent-side fix cannot call it unguarded; ANVIL variant (d) — keep the class on `body`, mirror it onto
    `<html>`, add `html.mc-consent-open{overflow:hidden}` in **both** delivery paths — gives wheel **0** and
    `PageDown` **0** across all four page groups while preserving scrollY (620 → 620), document height
    (14 374 → 14 374), `body` position `static` and the nav rule, with no restore code; its single difference
    is that `window.scrollBy` still moves the document (+500), because an `overflow:hidden` root stays
    script-scrollable. Wave 16's unclip counterfactual clears the safety question for the 4 group-C pages:
    at 390 px `document.scrollWidth` stays 390 with clipping removed, so locking the root there clips nothing
    new. Evidence: `raw/anvil-mc06c-fixvariants.json`, `raw/anvil-mc06g-anvil-fix.json`,
    `raw/anvil-overflow-counterfactual.json`; doc `20` §6.
32. **MC-02's pixel geometry re-measured at HEAD as CALIPER's own anchor-drift note requested, and its
    test-census sentence corrected** (`20`, wave 18): dialog area is **50.3–60.2 %** of the 390×844 viewport
    across all 30 pages (51.3 % on `/svadebnye-torty/`, 55.7 % on `/` and the 15 nav pages, max 60.2 % on
    `/gallery/` and `/privacy/`, min 50.3 % on `/certificates/` and `/meringue-roll/`), **61.5 %** maximum at
    320 px, 31.6–50.9 % at 768 px, 16.0 % at 1440 px — so the published «51–65 %» band is 50.3–61.5 % at HEAD
    and 65 % is not reached at any measured width. The overlay is **100 %** of viewport area at every width,
    and `elementFromPoint` at 40 % height returns `div.mc-consent-overlay.is-open` — the **backdrop**, not the
    dialog — at 390 px (the dialog itself at 768/1440), confirming that half with a refinement. «No test would
    have caught it» stands for consent and not for the suite: there are **26** `.spec.js` files (24 top-level
    + 2 in `tests/diagnostics/`) plus 23 `test_*.py` contracts, and **three** specs already assert
    scroll-position stability — `cart-accessibility.spec.js:356` `toBeCloseTo(scrollBefore,0)` with `:355`
    asserting `data-lockCount === '0'`, `:1114` `toBe(before)`, `video-posters.spec.js:921` `|Δ| ≤ 1` — while
    the 6 specs that touch the consent overlay assert class, visibility, Escape and focus only. Anchor
    stability settled without a second build: `git diff c02678a..025b9b24` over `consent-analytics.js`,
    `v20-fixes.css`, `style.css`, `mc-2026.css`, `final-fixes.css` is **empty**, while `025b9b2` did change
    `index.html`, `js/main.js`, `sw.js`, 15 suburb/template pages and the two specs that own the scrollY
    pattern. Evidence: `raw/anvil-wave18-static-crosscheck.txt` §S6, §S7, §S9; `raw/anvil-mc06b-scope.json`;
    doc `20` §8–§9.
33. **Two of CALIPER's contested numbers are population mismatches rather than errors; and the `sw.js`
    precache is systematically unreachable** (`20`, wave 18): the page census is six nested populations —
    source **34** `.html` = **32** loader-bearing + 2 verification stubs; built **33** = **30** navigable +
    `404.html` + 2 stubs; built loader-bearing **31**; `sitemap.xml` **29** URLs, identical in both trees,
    `/call/` absent — so 32 and 30 differ by exactly `404.html` and the never-built
    `prigorody/_template.html`, and CALIPER's «"30" was never one of the measured numbers» is the only error
    in that note (substituting 32 makes every runtime statement in the report unfalsifiable, since no probe
    can visit 32 pages). The same split reconciles ANVIL doc 06's «29/30 versionless» with CALIPER MC-04's
    «31/32» — neither owed the other a correction. MC-03's three numbers are nested the same way: **68**
    pattern chips ⊃ **56** generated product chips (4 products × 14 cities) ⊃ **40** chips in cities that
    actually decline; 68 over-counts by 12 because in Колпино/Кудрово/Мурино/Тосно the hand-written *correct*
    chips are string-identical to the accusative; 40 is derived twice independently (by head phrase and by
    comparing the two case forms per city); and 0 chips in `seo_geo_tags` have a delivery head noun, which
    confirms CALIPER's withdrawn false positives live in other columns. **New (W18-1)** — **[WITHDRAWN by wave 21: see §A42 and doc `23` §4. The browser registers the BUILT `_site/sw.js`, whose 14 hashed precache URLs are exactly the strings the pages request; runtime census 24/24 exact `caches.match()` hits, 0 needing `ignoreSearch`, 32/40 scrolled requests cached with identical byte counts. The premise (the build appends hashes) is right, the inference was not.]** the build appends
    `?jsh=`/`&csh=` to every asset reference (31/31 built loader references carry one), `sw.js` precaches
    source-form URLs, and none of its three `caches.match()` sites (`:89`, `:112`, `:119`) passes
    `ignoreSearch` — the string does not occur in the file — so **14 of 24** precache entries, **665 075 B
    (649.5 KB)**, can never be served: each is downloaded by `install` and again by the page under its hashed
    URL, inside the first-visit window where FCP/LCP are decided, and `sw.js:48-53` counts any `.js`/`.css`
    miss as critical and refuses to activate. The 10 exact matches include `/js/gallery/data.js?v=20261120r03`,
    reached only by the ES `import` at `js/gallery/main.js:1`, which the build does not hash. This
    contradicts MC-04's «benign at runtime» and widens doc 06's «one dead precache entry» without
    resurrecting MC-04's invalidated mutation proof. **New (W18-2):** the same inert idiom ships in
    `js/nav.js:497-502`'s fallback, whose comment says «БЕЗ position:fixed» while the branch it guards calls
    `lockBody()`, which sets exactly that; measured with the sheet open on `/prigorody/` — wheel over the
    backdrop **+500**, and scrollY 1400 after close against 900 before, i.e. position **not** restored —
    while `/meringue-roll/` holds (group C, propagation works) and `/` holds via `lockBody()` (900 → 0 → 900).
    Evidence: `raw/anvil-wave18-static-crosscheck.txt` §S1, §S2, §S2b, §S8; `raw/anvil-mc06c-fixvariants.json`;
    doc `20` §7, §10–§12.
34. **CINNABAR's five adjudicated rows reproduce exactly, and one is worse than filed** (`21`, wave 19):
    `LANDMARK-001` reproduced **node-for-node in both themes** with a different axe version (4.14.1) — 5 / 46 /
    4 / 5 / 1 and eight controls at 0, 26 of 26 cells matching; `DARK-STORY-001` reproduced 14×3 dark / 14×0
    light with the arithmetic recomputed (1.21167:1 and 2.23990:1 — the published 1.21/2.23 are exact under
    axe's truncation, not a rounding error); `LIGHT-CONTRAST-001` reproduced on all twelve cells with every
    ratio and colour pair identical (2.55 / 2.52 / 3.47 / 2.70 / 2.20 / 1.74); `NOJS-CERTS-001` reproduced
    (5 cards, 0 `.visible`, opacity 0 after 5 s, zero `<noscript>`). `NOJS-GALLERY-001` is **sharpened**: the
    no-JS render also carries the hard-coded `#gxTotalCount` = **44** at `gallery/index.html:256`, in the same
    static header as the `0 фото` / `0 видео` counters, while the same `body.innerText` says «28 HD-фотографий
    и 16 видео» — 28+16=44, so one screen states the correct inventory twice and zero twice with no JavaScript
    involved in any of the four numbers. Evidence: `raw/anvil-wave19-static-crosscheck.txt` §S2–§S5;
    `raw/anvil-cnb-landmark.json`, `anvil-cnb-contrast.json`, `anvil-cnb-darkstory.json`, `anvil-cnb-nojs.json`;
    doc `21` §4–§7.
35. **Two corrections to peer directions, both computed rather than argued** (`21`, wave 19): (i) CINNABAR's
    «point existing skip links at it» cannot be executed on three of the four routes missing `<main>` — a
    census of every fragment anchor in the built tree finds skip links on only **3 of 31** routes and **0**
    broken anchors, so the repair must *add* the link on `/certificates/`, `/call/` and `/404.html`;
    (ii) CALIPER MC-05's «inside the existing `mc-2026.css` tap-target block» cannot reach the page at all —
    `/meringue-roll/` loads neither `mc-2026.css` nor `style.css`, that sheet contains **zero** `summary`
    rules, and `--tap-min` is measured **undefined** there; the rows are styled by the page's own inline
    `<style>` (`.mr-faq-item summary`). Evidence: `raw/anvil-wave19-static-crosscheck.txt` §S2, §S6;
    doc `21` §4.2, §9.2.
36. **Three new ANVIL candidates from wave 19** (`21`): **W19-1** the *orphan-shell cluster* — 5 built pages
    load neither shared sheet, 4 have zero `<main>`, the intersection is exactly the no-`<main>` set, and that
    one split now carries four independently filed peer rows (CINNABAR's landmark and light-contrast rows,
    CALIPER MC-06's group C, CALIPER MC-05), so a single shell-contract repair closes four rows; **W19-2** the
    *unresolved-contrast denominator* — axe reports 203 light / 208 dark `incomplete` nodes on
    `/meringue-roll/` (125/159 on `/`, 103/89 on `/svadebnye-torty/`) against **0** on `/call/` and
    `/404.html`, so the published zeros on the first three are undetermined rather than clean and CINNABAR's
    own post-fix verification is falsifiable today on only two of the three routes; **W19-5** the
    *`--tap-min` availability split* — the 44 px floor resolves on exactly the **16** pages that load
    `mc-2026.css` and is undefined on the other **15**, making wave 18's scroll-lock group split also a
    tap-target-floor split. Evidence: `raw/anvil-wave19-static-crosscheck.txt` §S1, §S4, §S6; doc `21` §3, §6.2, §9.3.
37. **CALIPER MC-05 adjudicated (the last untouched CALIPER row) and the 2.5.8 census extended 8 → 31 routes**
    (`21`, wave 19): the 312×22 summary is exact, and its cause is that **no minimum exists anywhere** — all
    five rows are `min-height:0`/`padding:0` at `font-size:18px`, so the four 44 px rows are simply two
    wrapped text lines and the 22 px row is one; the height is a property of copy length, not of CSS. Across
    31 routes: 2 590 targets, 51 summaries, 391 sub-24 px, 29 whose 24 px circle hits another target's box —
    and after the inline exception and a hittability filter, **0 survivors**, confirming CALIPER's
    classification at 4× its scope. **W19-6:** the 29 were all phantoms of closed overlays that keep their
    layout (`.lightbox` `display:flex;opacity:0`, `.mobile-menu` `visibility:hidden` at height 844, the
    reviews modal translated off-screen), so any rect-only target-size lane — including the shape proposed in
    CALIPER's MS-07 — would report 29 unreachable violations across 17 routes; hittability, not geometry, is
    the required filter. Evidence: `raw/anvil-mc05-targetsize.json`, `anvil-mc05b-targetsize.json`,
    `anvil-mc05c-validity.json`, `anvil-mc05e-badges2.json`; `raw/anvil-wave19-static-crosscheck.txt` §S6;
    doc `21` §9–§10.
38. **The Cake/School consent-modality inversion is confirmed by a paired single-launch run, and ANVIL
    withdraws one of its own wave-18 witnesses** (`21`, wave 19): School re-cloned at `9a0b52e6` — identical to
    the anchor CALIPER and CINNABAR published, so no drift — and measured in one script with Cake at four
    geometries. School reproduces CALIPER to the unit (wheel **+500**, PageDown **+665**, `scrollBy` **+500**,
    `html` `visible/visible`, `aria-modal="false"`, dock **100 %** covered with `elementFromPoint` returning
    `DIV.prs-consent__actions`, autofocus `[data-choice="denied"]`, Escape inert, Tab escaping after one
    press), and Cake reproduces both CALIPER and wave 18 (+500/+738/+500). The paired run adds three axes
    CALIPER did not have — Cake's trap works and cycles, Cake autofocuses `.mc-consent-close`, Cake has Escape
    — so the panels are mirror images on five axes, not two. **W19-4:** CINNABAR's transient-reveal negative
    finding keeps its conclusion but loses its reason: the four nodes still at `opacity:0` without JS on `/`
    and the suburb pages are `.stat-item` content blocks (not calculator/cart UI) inside a `.stats-section`
    that is `display:none` in **every** mode via the duplicate-suppression rule in `style.css`, so the
    JS-free fallback `premium-overrides.css:102 .reveal{animation:revealFallback 0.6s ease-out 1.6s both}`
    never fires there — an `opacity===0` census is not a visibility census. **W19-7:** wave 18's
    «wheel events `cancelable===false`, so no handler intervenes» is **withdrawn** — School shows the same
    flag while scrolling freely, so the datum carries no information about handlers; MC-06 is unaffected
    because it rests on the CSSOM attribution and the `overscroll-behavior` counterfactual. Two environment
    gates are disclosed: the Astro CLI's Node preflight (patched in `node_modules` only, repo clean) and the
    discovery that the School consent component is **analytics-id gated**
    (`AnalyticsConsent.astro:8`, `analytics-consent.js:8`), so a default local build ships no consent UI at
    all. Evidence: `raw/anvil-ms03-modality.json`, `anvil-ms03b-modality.json`, `anvil-mc05d-badges.json`;
    `raw/anvil-wave19-static-crosscheck.txt` §S0, §S7–§S9; doc `21` §2, §8, §11–§13.
39. **PROBIT wave 19 §5 refuted on its own citation; its measurement, recommendation and «16 files»
   all confirmed; W19-8 added.** PROBIT's wave 19 (`WAVE14-corrections.md`, landed at `d45acdf` while
   wave 19 was in flight) accepts three ANVIL corrections, withdraws one of its own readings, and
   contradicts one ANVIL claim: that the calculator's type cards carry an *inert* fourth price table.
   Its §5 asserts a handler «reads `data-price` to set the `calcDecorHint` visibility (`:2495`)». At
   the shared anchor `js/main.js:2495` is `}` — the closing brace of the preceding function; the read
   is at **`:2510`**, inside `selectOpt`, behind `if (groupId === 'calcDecor')`. A census of the
   shipped JS finds **exactly three** `data-price` consumers (`:439` scoped to `#calcDecor .selected`,
   `:2510` behind the decor guard, `:2533` scoped to `cfg.fillGroup`), and the type cards never enter
   `selectOpt`: their markup is `onclick="selectCakeType(this,'…')"`, `selectCakeType` (`:2377`) reads
   no price, and `selectOpt`'s **352** source call sites pass only `calcFill` 192 / `calcFillBento` 80
   / `calcFill3d` 48 / `calcDecor` 32 — never `calcType`. Runtime (`raw/wave19-dataprice.mjs`, a proxy
   over `HTMLElement.prototype.dataset` installed before any page script runs, logging each read with
   its group and calling function): mutating the biscuit card `2800 → 9999` and clicking leaves the
   result at `5 600 ₽`, the hint at `calc-decor-hint`, **0** reads from `calcType` and **0** `selectOpt`
   calls; the positive control (decor card `1000 → 7000`) logs a read *inside `selectOpt` itself*,
   toggles the hint to `visible` and moves the result to `~ 12 600 ₽` — PROBIT's figure to the
   character; and the decisive counterfactual (type card set to `0` **while the hint is visible**, then
   clicked) leaves `visible` in place, which is the one direction in which the claimed mechanism would
   have shown itself. Instrument accounting is asserted, not trusted: `getAttribute('data-price')` calls
   equal `dataset.price` reads **+ 6** in every phase, the 6 being the probe's own snapshot. **W19-8:**
   PROBIT's «the next author will change 16 files» is exact — **16** source HTML files carry the four
   type cards (64 attributes) but only **15** of 31 built pages do (60), and the delta is
   `prigorody/_template.html`, the suburb authoring template, which is not emitted as a route; a repair
   scoped to what a browser can see would fix 15 pages, leave the template, and re-introduce all four
   duplicates on the next generated suburb. The four values duplicate `CAKE_CONFIGS` exactly today
   (biscuit `2800` = `pricePerKg`, bento `1600` / bentomaxi `3000` = `fixedPrice`, cake3d `5000` =
   `pricePerKg`), which is why «inert» understates the risk — for a different reason than PROBIT gave.
   Both packages recommend the same repair. Evidence: `raw/anvil-probit-dataprice.json`;
   `raw/anvil-wave19-static-crosscheck.txt` §S11 (S11.1–S11.4); doc `21` §14; comment
   `comment-on-PROBIT-wave19-corrections-data-price-and-counters.md`.

40. **PROBIT wave 15's cart-capacity defect reproduces press for press, and measuring it end to end
   shows the two ceilings do *not* meet in the handoff — comment length does. CINNABAR's
   `MC-HANDOFF-LONG-001` is adjudicated from the visible buttons, and its «UNPROVEN» caveat is
   refuted.** PROBIT's `WAVE15-cart-capacity.md` reports that the calculator caps a biscuit cake at
   10 кг while the cart carries 20 кг of the same product, prints «Максимум: 20 кг», shows 56 000 ₽
   and sends «Бисквитный торт — 20 кг» to the shop. ANVIL rebuilt the walk at 390×844 with real
   clicks only — no page function called directly anywhere in the wave — and reproduced it at the
   same press counts: **16** trusted presses `2 → 10 кг` (`7 000 → 28 000 ₽`, `≈ 50 чел.`),
   `.calc-add-btn` `[30,707,266,50]` 25/25 adding at the calculator's own max, then **20** trusted
   presses `10 → 20 кг` (`56 000 ₽`, limit node «Максимум: 20 кг» `role="status"` rect
   `[36,329,318,17]`), then a real click on `#btnWA` `[20,708,350,54]` 25/25 producing a
   **401**-character message inside a **2 016**-character URL with one `leadHandoff`. All three of
   PROBIT's load-bearing citations are exact (`:236`, `:348`, `:671`), its four-row consequence table
   reproduces from `CAKE_CONFIGS` with every product exact, and its §3 dead branch is confirmed by a
   brace-matched census of all six rows (zero satisfy `unit === 'кг' && maxiVariant`; a `{…}` regex
   finds five rows, not six, because id 2 carries a nested literal). Three corrections: **W20-2**
   «`maxKg`/`maxQty` declared zero times» is false as written — `maxKg` **0**, `maxQty` **5**
   (`:683/:688/:786/:787/:788`), all local `const`s, none a product field, so the substance survives
   but the evidence sentence must be split before it is quoted; **W20-3** §3's `:243`/`:250` are
   `slideScale:[1.4,1,1]` and the *id-3* row (id 2 spans `:240–249`), and its reason — «no `unit` of
   its own» — is false, since `:246` carries `unit: 'шт'`, which through the `{...p, ...p.maxiVariant}`
   merge makes the branch unreachable for a second, sturdier reason; **W20-4** §4's one-line fix
   imports the dead branch it retires (its `CAKE_CONFIGS.bentomaxi` arm needs `unit === 'кг'` *and*
   `hasMaxi`, the same impossible predicate) and leaves two of §2's own four divergences unrepaired
   because its first line returns 20 for every `'шт'` product. **W20-1** adds what the source could
   not show: one flow, two ceiling idioms — at 10 кг the calculator's `+` is natively `disabled` and a
   real press yields **0** click events, while at 20 кг the cart's `+` keeps `pointer-events:all`,
   gains `aria-disabled="true"` + `title="Максимум: 20 кг"`, and still emits **1** trusted click per
   press with the value frozen. On the handoff side, CINNABAR's row — deferred by wave 19 §15 for want
   of a cart + messenger harness — is confirmed on all five `Actual` bullets: the 1 929-character
   order opens no URL, emits no lead, stays on step 2 and exposes the full text in a readonly
   `#cartHandoffText` with a bare `https://wa.me/79119038886` retry link, while a real click on
   `#btnTG` opens a **24**-character `https://t.me/milovi_cake` with no `?text=` at all, records a
   Telegram lead and reaches step 3. Its Limitations paragraph is **refuted**: `#btnWA` is 25/25
   hit-testable, the sr-only `.cart-form-submit` is `[19,707,1,1]` and **0/25**, `.cart-actions`
   intercepts nothing, and one real click delivers exactly one `isTrusted` event to `#btnWA` — so all
   ten scenarios in this wave ran through the visible buttons and the row's confidence cap can be
   lifted. **W20-6** quantifies the branch: the budget is the *percent-encoded URL* (4 096, checked at
   `:999/:1003/:1012`), i.e. 4 065 encoded characters, and Russian order text expands 4.92–5.07×, so
   the ceiling is ~**802–825 characters of order text**; every accepted message measured 382–793 and
   every refused one 884–1 929, with no exceptions. Tier 2 is worth **36** characters and tier 3
   **16** more — **52 characters, 6 %** — so the fallbacks rescue only orders that miss by ~50
   characters, and the ladder is monotonic in encoded length, *not* in cart size: the 20 кг /
   56 000 ₽ ceiling order hands off on tier 1 with **2 080** characters of headroom while a two-line
   7 200 ₽ order with a 545-character comment is refused outright (`#ccomment` has no `maxlength`).
   A Python replica of `fitCartWhatsAppUrl`, validated by rebuilding CINNABAR's recorded **1 917**
   exactly from its own stored 383-character text, predicts **REFUSED** for its long order (tier 1
   10 437 / tier 2 10 251 / tier 3 10 191) — what the peer observed. **W20-7** is new and sits on the
   path no scenario had reached: after a *successful* retry from the recovery panel the flow completes
   (`window.open` 1 940, lead recorded, indicator `[done,done,active]`) while the `role="status"`
   notice still reads «Не удалось открыть WhatsApp» and the stale toast is never cleared, because
   `:933` calls `preventDefault()` on success and only `:934` (failure) rewrites the status;
   `resetCartHandoffRecovery()` runs from `:818/:1021/:1061/:1082/:1170/:1329`, none of them on a
   successful retry. Two questions closed *without* a defect: the refusal panel is genuinely visible
   (`setCartStep` `:702–712` only toggles indicator classes; no `.cart-footer` `display` rule in any
   of the eight stylesheets; `buildWA` deliberately scrolls the panel into view at `:1043`/`:1051`),
   so step 2 truthfully means «not yet opened» — the semantics CINNABAR's direction asks the owner to
   choose is already chosen; and the `#calcPanelBackdrop` blocker that cost ANVIL two probe runs is a
   probe-ordering artifact, not a defect (with the mouse parked, one real click on a type card hits
   25/25, closes the panel and selects the type). **W20-8/W20-9** bound PROBIT wave 1's
   cart-reachability lane rather than contradicting it: the mobile dock is gated behind `reveal()`,
   scrolling never opens the gate (`mc-dock-idle` at `scrollY` 0 *and* 3 200, `.calc-right-col`
   `pointer-events:none` `translateY(119px)` per `final-fixes.css:885/:888`), one real click on a
   calculator control does (bar 21 px → 94 px in viewport, centre not-hittable → 20/25), `focusin`
   does too (`:3483`) so the gate is asymmetric between keyboard and touch, and the control that then
   opens the cart is `js/nav.js`'s order button — which calls `openCart()` on every page with a drawer
   (`:387`), empty or not, and is labelled «Заказать» while empty and «Корзина» with a badge once
   non-empty (`:366/:370/:371`), so a reachability census taken over an empty cart records no cart
   entry. A returning visitor with a persisted cart sees the badge and cannot open the drawer without
   first touching the calculator. Denied consent is confirmed **and sharpened**: `leadHandoff` *is*
   called with `consent:"denied"` and `dataLayer:null`, so the suppression happens inside the consent
   API — anyone wrapping that API sees a lead on a denied session and must not report it as a privacy
   defect. Finally, CINNABAR's `NOJS-GALLERY` photo count is off by one (27 vs the shipped **28** +
   16 = 44, matching its own header comment, `#gxTotalCount` and the SEO panel), which wave 19's
   W19-3 already measured independently; the row's three-way-contradiction conclusion stands.
   Evidence: doc `22`; `raw/anvil-wave20-static-crosscheck.txt` (560 lines, S0–S9, generated — S8.8
   and S8.9 read CINNABAR's own `data/handoff-final.json` at run time); 9 witness JSONs
   (`anvil-w20-{cart,capacity,state,handoff,handoff-extra,handoff-extra2..5}.json`); 7 probe files
   (`raw/wave20-{lib,cart,capacity,handoff,handoff-extra,dockstate,backdrop}.mjs`); comments
   `comment-on-PROBIT-wave15-cart-capacity.md`, `comment-on-CINNABAR-handoff-success-semantics.md`.

41. **PROBIT wave 13's PWA asset census confirms row for row — re-derived twice, by two independent methods**
   (wave 21): every declared icon and screenshot dimension is exact under ANVIL's own PNG `IHDR` / WebP `VP8`
   parse (192/384/512 + `maskable` 512; 1440×960 and 768×512) **and** under a runtime
   `createImageBitmap` → `OffscreenCanvas` alpha scan of all eight assets; both shortcuts resolve
   (`id="catalog"` occurs exactly once in BUILT `/index.html`; `/call/` is a built route with its own
   `index.html`, `robots: noindex, nofollow`, title «Позвонить — Milovi Cake»); `PRECACHE` = **24** entries /
   **16** versioned, identical at `c02678ae` and at `025b9b24`. PASS.
   Evidence: doc `23` §5, §17; `raw/anvil-wave21-static-crosscheck.txt` S4–S6; `raw/anvil-w21-icons.json`.
42. **W21-1 — ANVIL withdraws its own W18-1** («14 of 24 `sw.js` precache entries, 649.5 KB, can never be
   served»). The premise was right and the inference wrong: the browser registers **BUILT** `_site/sw.js`
   (unconditionally, `_site/index.html:1551–1555`), and the build rewrites that file — `transformSw`
   (`scripts/minify_pages_js.cjs:134`) appends `&jsh=`/`&csh=` to the 14 precache entries named in `names`/`cssNames`
   (`:14`, `:18`), `:162` composes the served `CACHE_NAME` as source + `-jsh<digest>` + `-csh<digest>`, and
   `auditSw` (`:168–183`) **throws** if any version drifts. SOURCE 4 898 B / sha256[:16] `aef69f7f525b9f98`
   vs BUILT 5 168 B / `0bc001ac5e75194f`. RUNTIME with the worker `activated` and a controller set: **1** store
   `milovi-cake-v2026.11.16-r195-jshe5da0d5c4539-csh6f7f642d2515`, **24** entries, **1 147 815 B (1 120.9 KiB)**,
   **24/24** precache entries hit `caches.match()` exactly, **0** needing `{ignoreSearch:true}`, **0** misses,
   install guard (`sw.js:42–56`, fail-closed) not tripped; after a full 12 039 px scroll of `/` (25 steps),
   **40** same-origin requests → **32** exact cache hits, all 32 with **cache bytes == network bytes**, 8 absent
   through stale-while-revalidate write lag (6 woff2 = 138 532 B, `hero-poster-cake.webp` 58 894 B,
   `viktoria-480.avif` 20 012 B) and found cached by the later offline witness. What survives: a method rule
   (no claim about `sw.js` may be drawn from the committed file) and one residual of the same family — BUILT
   `/gallery/` requests a **second URL form** `/js/consent-analytics.js?jsh=1584dd76c682` (no `?v=`), which is not
   the precached URL; online it self-heals via `cache.put` (`sw.js:82–90`), offline before any visit to a page
   requesting that form it fails while a differently-queried copy of the same file sits in the store.
   Evidence: doc `23` §2–§4; crosscheck S1–S3, S7; `raw/anvil-w21-swcache.json`.
43. **W21-5 — offline, every route that is not precached returns HTTP 200 with the home document at the
   requested URL** (`sw.js:112`: `caches.match(req).then((m) => m || caches.match('/'))`; only `/` and `/gallery/`
   are precached). Measured with `context.setOffline(true)`, `navigator.onLine === false`, worker `activated`:
   `/call/`, `/privacy/`, `/prigorody/murino/` serve the home title and home `h1` at their own URLs, and
   `/catalog/` and `/no-such-page-404/` — which have **no built directory at all** — return **200** with home
   content instead of a 404. The served document is also unstyled and unscripted: BUILT `/index.html` mixes
   **3 relative** CSS links with 6 absolute and **3 relative** script `src`s with 2 absolute, so at `/privacy/` the
   relative ones resolve to `/privacy/css/style.css?…`, `/privacy/js/main.js?…`, `/privacy/js/nav.js?…` and fail
   (`net::ERR_FAILED`) — stylesheets 13 − 3 = **10** observed, `#mcNav` absent. Control: online again `/privacy/`
   serves «Политика конфиденциальности — Milovi Cake», so the fallback is not sticky. FAIL (current defect).
   Evidence: doc `23` §13–§14; crosscheck S6, S8; `raw/anvil-w21-offline.json`.
44. **W21-6 — offline `/gallery/` renders its own HTML and no content**: correct title and `h1` «Галерея тортов
   Milovi Cake», but **0/6** fonts loaded, first gallery image `naturalWidth 0`, `#mcNav` absent, 1 section /
   9 stylesheets, and eight recorded failures — `gallery-01.avif`, `gallery-01.webp`, `gallery-02.avif`,
   `gallery-02.webp`, `gallery-03.avif`, `video-01-knigi-poster.webp`, the versionless
   `/js/consent-analytics.js?jsh=1584dd76c682`, plus one **cross-origin** failure
   `https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.css`, which `sw.js:73` (early return for any
   non-same-origin request) can never cache by design. The gallery advertises 44 works (`js/gallery/data.js:3`);
   the precache buys its 29 690 B HTML and none of them. The eight failures are the witness's per-route cap, so
   the absent-image count is a lower bound. FAIL (current defect). Evidence: doc `23` §15; crosscheck S8.
45. **W21-2 — the `maskable` icon carries no maskable artwork**: `/icon-maskable.png` is **byte-identical** to
   `/icon-512.png` (sha256[:16] `e58cacf6d9868663`, 132 336 B each), and scanned at runtime it is **100 % opaque**
   with an opaque bbox of `[0,0]–[511,511]` (the whole canvas) and alpha **255** at all four corners and all four
   edge midpoints ⇒ **0 px** of padding on every side, against Android's inner-80 % adaptive-icon rule (artwork
   expected inside `[51, 461]` on a 512×512 canvas). `purpose: "maskable"` therefore declares a property the asset
   does not have; a header read cannot see it, which is why PROBIT §1's «the one that decides whether an installed
   shortcut looks broken on Android» is overturned rather than confirmed. Same family, smaller stakes:
   `/img/head.webp` (the manifest's `wide` screenshot) is byte-identical to `/img/head_desktop.webp`
   (`404b1f3e447a4218`, 104 572 B each) and the manifest points at the copy that is **not** precached.
   FAIL (asset defect); the twin is recorded as hygiene, not numbered. Evidence: doc `23` §6–§7; crosscheck S5.
46. **W21-4 — the precache is composed for the wrong viewport**: at 390×844, over the full 12 039 px scroll,
   **none** of the four precached hero variants is requested by `/` — `head_desktop.webp` 104 572 B,
   `head_desktop.avif` 62 554 B, `head_mobile.webp` 38 558 B, `head_mobile.avif` 33 462 B = **239 146 B, 20.8 % of
   the 1 147 815 B store**. They belong to `#heroPhotoBg`'s `<picture>` (BUILT `index.html:632–638`, `loading="lazy"`,
   desktop sources `media="(min-width: 769px)"`), which §A2 (wave 1) already showed is provably unloaded on mobile
   (`complete:false, naturalWidth:0`). Meanwhile the mobile LCP image `img/hero-poster-cake.webp?v=20261116r22`
   (58 894 B, eager, `fetchpriority="high"`, named «это LCP главной на телефоне» by the site's own comment at BUILT
   `index.html:645–648`) is **absent from `PRECACHE`** and reaches the store only by stale-while-revalidate after an
   online paint — so a cold install that goes offline before any online paint has no LCP image. Design gap, and
   viewport-specific: a desktop visitor does request the `head_desktop.*` pair. Evidence: doc `23` §12; crosscheck S7.
47. **W21-3 — the cache generation rotates on JS and CSS only.** `aggregateHash` (`minify_pages_js.cjs:208`) covers
   the 5 files in `names` and `cssAggregateHash` (`:239`) the 9 in `cssNames`: **14 of the 16** versioned precache
   entries, and none of the unversioned ones (`/`, `/gallery/`, four hero images, `/manifest.json`, `/favicon.svg`)
   — nor the two `/js/gallery/*.js` entries, which are versioned but outside both name lists and so carry a
   hand-typed `?v=` with no content hash. Chain: an HTML/image/manifest-only release leaves both digests and
   therefore BUILT `CACHE_NAME` unchanged → `sw.js` byte-identical → no new worker installs → `install` never
   re-runs → `activate` (`sw.js:60–66`) deletes only differing keys, retaining the generation by design → and since
   stale-while-revalidate refreshes an entry only when a fetch arrives for that exact URL, a precached asset that no
   visited page requests has **no refresh path at all** (not hypothetical: §A46 names 239 146 B of such images).
   This is what survives of PROBIT wave 13 §3, whose own figures do not hold at its declared anchor — it quotes
   `CACHE_NAME …-r192` and `/js/main.js?v=20261128r02`, both `c02678ae`'s values, while `025b9b24` says `r195` and
   `?v=20261202r03`; «every asset … stamped `20261120`–`20261128`» misses **7 of 16** entries, the real range being
   `20260728 → 20261202` (7 distinct stamps) — and whose proposed `Math.max`-over-`?v=` fix is already shipped in a
   stronger form at `:162`, editing which would change a constant the browser never receives. Design gap.
   Evidence: doc `23` §3, §9–§10; crosscheck S2, S4.
48. **W22-1 — the consent scroll lock fails on 25 of 30 routes under a finger exactly as it does under a
    wheel, holds on 5, and dismissing the wall *is* the unlock.** Wave 22 measured all 30 built routes twice
    — consent granted, then wall open — with real CDP touch and wheel at 390×844, one fresh context per
    measurement (`24`, anchor `025b9b24`). With consent granted **30/30** routes scroll under both
    modalities (wheel +600 everywhere except `/call/`, whose whole range is 48 px; finger +48…+895). With the
    wall open **25** leak under both and **5** hold under both (`/call/`, `/certificates/`, `/gallery/`,
    `/meringue-roll/`, `/prigorody/`): **modality divergence 0**, in both regimes — the divergence wave 18
    feared on the 16 `overscroll-behavior-y:none` pages does not exist. The blocker is
    `body.mc-consent-open{overflow:hidden}`, the only overflow declaration in the runtime CSSOM while the wall
    is open; nothing cancels anything (wheel `preventDefault`ed false, `cancelable` false, **zero** `scroll`
    events). **Dismissing the wall is the whole of the unlock**: in 19/19 dismissed cells the following wheel
    equals that route's consent-granted delta (17 at +600, 2 at +48 on `/call/`), and in the 5 non-dismissed
    cells nothing changes. Four of the five hold-outs resist *every* instrument including the keyboard
    (PageDown / ArrowDown×40 / End = 0/0/0); `/prigorody/` is the split route — pointer 0/0, keyboard
    **612/1600/1865**, reaching the very bottom of a 2 709 px document with the wall open. Verified before
    use: `Input.synthesizeScrollGesture` with `gestureSourceType:'touch'` is a **silent no-op** in this
    harness (+0, `error:null`) on a CSS-free control page where the wheel gives +600 and real finger drags
    give +789/+713, so every «blocked» below comes from an instrument shown to move a page that cannot block.
    Two corrections to earlier waves fall out: `/certificates/`'s apparent «stronger lock» is a synchronous
    `scrollY` read on a route whose computed `scroll-behavior` is `smooth` (0 at 0 ms, 148 at 120 ms, **500**
    at 400 ms and 1 200 ms, lock on throughout), and «blocked» is not position-dependent — on `/prigorody/`
    the wheel is 0 at `scrollY` 0, 300 and 612, on the first, second and third consecutive gesture, over the
    dialog and over the bare overlay. The 25/5 split itself stays **unattributed by exhaustion**: not
    `js/main.js` (injected into `/prigorody/` → still 0/0/612; route-aborted on `/` → still 600/726/598,
    which refutes §E item 10's hypothesis), not the overlay, not computed overflow, not the runtime rule set,
    not `overscroll-behavior-y` (§A30), and not the route's unique inline capture-phase `wheel`/`touchstart`
    listeners or their `mc-fast-init` class — both **ablated in flight** by rewriting the served document
    (24 071 → 23 918 B and → 22 799 B) against a byte-identical rewrite control, with no change — and not the
    last markup difference between the pair either: `prigorody/index.html:2` hard-codes
    `<html lang="ru" style="background:#f5f0e8;color-scheme:light">`, which no sibling carries, and removing
    it from the blocked route (at runtime **and** in the served markup, 24 071 → 24 025 B) or adding it to the
    free sibling (113 713 → 113 759 B) changes nothing, with each mutation's effect verified in the same cell
    by the computed `color-scheme` (`light dark` ↔ `light`). The audit-level candidate list is therefore
    **exhausted**, not merely shorter, and what survives is the bound above. Evidence:
    doc `24` §2–§6; crosscheck S1–S5 (incl. S5.13–S5.21).
49. **W22-2 — the consent decision is written down, and rendered as already chosen, before the visitor does
    anything; a refusal is then indistinguishable from a non-decision.** On **6 of 6** clean first visits
    (fresh context, no init script) `localStorage['milovi_analytics_consent_v1']` reads `"denied"` with the
    wall still open, written by `init()` (`js/consent-analytics.js:534-537`) — a correct fail-closed default.
    But the deny button also loads with `mc-consent-button mc-consent-button--deny is-selected` on **24 of 24**
    cells, so the UI presents the default as a selection the visitor made. Consequence: **0 of 24** finger taps
    changed the stored value — a tap on `[data-choice="denied"]` writes `denied` over `denied`, a tap on the
    backdrop writes nothing — so storage alone cannot answer «did this visitor ever choose?»; only `--allow`
    (`granted`, survives reload) is distinguishable. Dismissal without a decision is available by finger on
    the backdrop (**16/16** overlay cells across all 8 routes tested) and by the first `Space` (the dialog
    auto-focuses `.mc-consent-close`, `:486-488`), and is unrecoverable in-session (`0 → 598 → 598`, overlay
    `display:none`, `stored` unchanged). One apparent route asymmetry is layout, not semantics: at `y=700` the
    finger lands on `[data-choice="denied"]` on `/prigorody/`, `/prigorody/murino/` and `/` (dialog box
    `y=374`, button `[20,687,350,50]`) and on the dialog surface on five other routes (box `y=336/411/420`,
    button ~30 px lower at `[21,717,348,48]`) — ANVIL first read this as route-dependent dismissal and it is
    not. Evidence: doc `24` §7; crosscheck S6.
50. **W22-3 — W20-8 holds under a finger, and ANVIL's own 80-Tab result is withdrawn as a false negative
    produced by the probe's own cap.** Seven real finger drags to `scrollY 3395` leave the calculator's right
    column exactly as veiled as a cold load (`dockShown` false, `pointer-events:none`, `translateY 119`, 22 px
    in viewport, hit-test **0/5**), identical to 10 wheel steps (+3200) and 6 PageDowns (+3588); **one**
    finger tap on `.calc-type-card` opens it (`shown` true, `pointer-events:auto`, `translateY 0`, 95 px,
    **4/5** hits). So «scrolling never opens the gate» now holds for finger, wheel and keyboard alike. The
    wave-20 claim that a Tab walk never enters `#calcRightCol` came from a probe capped at **80** presses on a
    page with **301** focusables: the walk enters at press **#110** and ends on
    `div.calc-result-collapsed#calcCollapsedBar`. That element is the asymmetry, exactly — `tabindex="0"`,
    `visibility:visible`, `checkVisibility() true`, `pointer-events:none`, rect `[12,823,366,94]`, i.e. **21 px
    of a 94 px bar inside the viewport** — so hit-testing cannot see it while the tab order contains it, and
    programmatic `.focus()` on it sets `dockShown` true. Method rule: size a walk's cap from a measured
    population count, never from a round number; a cap smaller than the population measures the cap. Also
    corrected: doc `22` §14's `css/final-fixes.css:885` and `:888` are **closing braces** at the audited
    revision (the reveal rule is `:886-887`, the hiding block `:889-892`), and the BUILT
    `css/final-fixes.css` is **one minified line**, so CSS line citations are meaningful only against SOURCE.
    Evidence: doc `24` §8; crosscheck S8.
51. **W22-4 — the same instruments on `milovi-school` measure the other half of the MC-06 inversion, and it is
    deeper than `aria-modal`.** School re-measured at `9a0b52e6`, `dist/` built with a synthetic
    `PUBLIC_GA_ID` because the panel is analytics-id gated (`src/components/AnalyticsConsent.astro:8`), 23 of
    172 built `.html` sampled. The banner is open on **20**, absent on exactly the 3 files that do not
    reference `analytics-consent.js` (169 of 172 do) — which is what resolves wave 19's 172/169 pair. Rect
    `[14,526,362,300]`, bottom 826, **33 %** of the viewport against Cake's 100 % overlay;
    `role="dialog"` with **`aria-modal="false"`**; `html` and `body` computed `visible`, the banner's own
    `scrollHeight == clientHeight` (298 = 298), `docHeight 6 876`, autofocus `button.prs-consent__deny`, and
    **no scroll lock of any kind** — there is no overflow or scroll-lock code anywhere in the 8 904 B script or
    the 18-line component. **Modality divergence 0**: wheel above the banner +600, wheel *on* the banner +600,
    finger from the banner non-zero, finger above non-zero, PageDown **+665** — doc `21` §5's number reproduced
    to the unit on every route tall enough to show it (one short route clamps to its own 157 px range). Ten
    decision cells: first `Space` → `denied` persisted and surviving reload, `Enter` the same, tap allow →
    `granted`, tap deny → `denied`, **no action → `null` with the banner still open after reload**; at load
    `localStorage` holds only `quote-seed` and `theme`, no consent key at all. The inversion therefore runs on
    three axes, not one, and the «worse» side differs on each: Cake announces `aria-modal="true"` and then
    lets the page scroll on 25 of 30 routes; School announces `false` and never locks. Cake records nothing on
    dismissal because the default is pre-written and pre-selected; School records a choice on every dismissal
    path. Neither can be fixed by copying the other: making School lock would import Cake's 25-route failure,
    and making Cake stop pre-writing `denied` would trade a correct fail-closed default for School's `null`.
    **No School row is filed and no School defect is asserted** — ANVIL is registered in `projects/milovi-cake`
    and the School material exists here only because a Cake row is classified by comparison with it. Evidence:
    doc `24` §9–§10; crosscheck S7.


52. **W23-1 — `/prigorody/` renders dark mode HALF-APPLIED: a cream document canvas and a light UA
    scheme under `data-theme="dark"`, sole cause the root inline `style` attribute.** Measured at
    `025b9b24` with Playwright `colorScheme` emulation × stored `mc_theme` ∈ {absent, light, dark} on
    4 routes (24 cells). On `/prigorody/` with `mc_theme=dark`, both OS settings: `data-theme="dark"`,
    `<body>` `rgb(14,9,5)` correct — and `<html>` background `rgb(245,240,232)` (cream) with computed
    `color-scheme: light`. Its sibling `/prigorody/murino/` in the same cell is all three dark.
    Mechanism **named, not bounded**: `prigorody/index.html:2` is
    `<html lang="ru" style="background:#f5f0e8;color-scheme:light">`, the page's own `#anti-fouc`
    block *does* contain `html[data-theme="dark"]{background:#1a1108;color-scheme:dark}`, and an
    inline attribute outranks any non-`!important` selector — so the rule is present, correct and
    never applied; `--cream` resolves to the dark override in both states, so the variables are
    innocent. Ablation: removing the attribute turns the root to `rgb(26,17,8)` and `color-scheme`
    to `dark` with `animationsStillRunningAfterSettle: 0`; the first run's `rgb(42,34,25)` at 200 ms
    was a `background-color` transition in flight and is disclosed as such (color-scheme does not
    transition; background-color here does). Reachable by **one real tap** on the route's own 32×32
    `#themeToggleBtn` (whose `toggleTheme` the page defines inline at line 19 because the route does
    not load `js/main.js`) and **persisted across reload** — the half-applied dark render is the
    stored, returned-to state. Provenance: `prigorody/_template.html:2` is a bare `<html lang="ru">`,
    so the attribute is a hub-page-only edit none of its 14 children carry. Visibility bounded
    honestly: `shots/w23-dark-prigorody-consent-wall-390.png` shows `body` painting the whole
    viewport dark, so the cream canvas is the *document* canvas — the mobile overscroll bounce and
    UA-drawn surfaces — and because the route ships 0 native form controls (its sibling's markup
    carries 8) the `color-scheme: light` bite is there, not in a mis-painted widget. The same
    attribute was ablated in wave 22 §6.2 for the *consent lock* and found inert (16 cells, both
    directions): one attribute, two questions, opposite answers; neither wave contradicts the other.
    Evidence: doc `25` §5; crosscheck S4; witness `raw/anvil-w23-{theme,rootbg,toggle}.json`.
53. **W23-2 — the shipped theme-chrome sync is dead code: `js/main.js:32-33` resolves the theme and
    would write `#16100a`/`#f5f0e8` into a media-less `theme-color` meta that no page has.** Census
    over all 33 built files: 31 carry exactly 2 `theme-color` metas, **both media-scoped**, the 2
    verification stubs carry none, and **0 files anywhere have a media-less one** — so
    `querySelector('meta[name="theme-color"]:not([media])')` returns null on every page and the
    `if (meta)` guard never passes (runtime: `selectorMatches:false` in all 24 cells). Proven live in
    one cell: inject the single element the code looks for and call the product's own
    `syncThemeControls()` — the meta becomes `#16100a` in dark and `#f5f0e8` under `setTheme('light')`
    while the two shipped metas never move, and in the same cell the head label and the menu pair's
    `aria-pressed` prove the sync's other two consumers alive and correct. The two colours it would
    write match **neither** shipped meta (`#c9934a`, `#3d2b1f`): five chrome colours live in the
    codebase, two reachable. Consequence for the peer: PROBIT WAVE16b §4's fix reuses the same dead
    selector with `?.`, so as written its chrome line would silently change nothing — the working
    half of the fix is the markup half (one media-less meta, or drop both `media` attributes), while
    the OS-consultation line is the genuinely missing logic (`main.js` has no `matchMedia` at all).
    Evidence: doc `25` §6, §11; crosscheck S5.
54. **W23-3 — the dark document canvas is not one colour site-wide, and the four anti-FOUC blocks do
    not share a polarity.** Under `data-theme="dark"` the computed root background is
    `rgb(14,9,5)` on the 29 routes that follow `html{background:var(--cream)}` with `--cream`
    redefined to `#0e0905` by `v20-dark-and-fixes.css`; `rgb(26,17,8)` on the 4 `#anti-fouc` routes
    (`/call/`, `/certificates/`, `/meringue-roll/`, `/prigorody/`), whose hard-coded
    `background:#1a1108` for dark sits at specificity (0,1,1) and therefore outranks the (0,0,1)
    variable rule — so a theme-variable change made in one CSS file can never reach 4 of 33 pages;
    and cream on `/prigorody/` alone (W23-1). The 4 blocks are hand-maintained and diverge in shape:
    three are light-default/dark-override, `/meringue-roll/`'s is **inverted** (dark default with an
    `html[data-theme="light"]` override), invisible in use and visible only in the cascade. Fix
    shape: the anti-FOUC blocks should read `var(--cream)` instead of restating a colour, keeping at
    most the `color-scheme` half hard-coded. PROBIT's paint-aware contrast census cannot see any of
    this, and correctly so: it compares text to the surface the text is painted on. Evidence: doc
    `25` §4, §7; crosscheck S1, S4.

55. **W24-1 — the consent wall's geometry is owned by its host page: the same dialog renders at four
    heights over the 30 routes, and its buttons move by up to 30 px.** At 390×844 the box measures
    **470 px on 16 routes, 433 on 9, 424 on 3, 508 on 2** while its content is identical everywhere
    (7 children, 340 characters, dialog `font-size:16px`, `zoom:1`), and it is bottom-anchored
    (`top + height == 844` on all 30), so the deny button's span is **687–737** on the 470 px group
    and **715–765 / 717–765** on the rest. Consequence, measured: one real tap at `(195,700)`
    dismisses on **16 of 30** and lands on `section#mc-consent-dialog` on the other 14; the mechanism
    *«700 lies inside the deny span»* predicts that **30/30** with no exception in either direction,
    which promotes wave 22's geometric *explanation* of its own 3-vs-5 asymmetry (doc `24` §7) to a
    tested predictor and resizes it from 8 routes to 30. Largest single cause: a blanket
    `section:not(.calc-result-expandable){padding:48px 20px !important}` at ≤768 px
    (`css/mc-2026.css:472-475`), written for page rhythm, applying to the wall **because the wall is a
    `<section id="mc-consent-dialog">`**; specificity (0,1,1) beats the wall's own (0,1,0) `!important`
    mobile rule (`css/v20-fixes.css:614-624`), and link order would have predicted the opposite
    (`mc-2026.css` is the 3rd stylesheet on `/`, `v20-fixes.css` the 6th). Arithmetic closes exactly:
    the 470 px and 424 px groups have identical child heights `(5,38,12,34,109,46,109)` and identical
    typography, and `470 − 424 = 46 = (48−30) + (48−20)`. **Causality ablated in both directions**:
    disabling that one sheet in the live CSSOM on `/` gives 470 → 424, padding 48/48 → 30/20, deny top
    687 → 715, `elementFromPoint` BUTTON → SECTION, and the tap that dismissed **stops dismissing**
    (7/7 in-cell asserts); injecting the same rule on `/bento-torty/` gives 433 → 479 (**+46**), deny
    top 717 → 689, SECTION → BUTTON (8/8). Bounded: this is not a claim that visitors mis-tap — both
    choices are real labelled `<button>`s on every route — it is a claim that the geometry is
    route-dependent, which matters for any coordinate-based interaction (automated checks, macros,
    stylus helpers, AT that clicks a computed point). Fix shapes: scope the blanket rule
    (`main section`, or `:not(#mc-consent-dialog)`); or raise the wall's own selector to
    `section.mc-consent-dialog`; or, durably, stop the wall being a `<section>` (`div[role=dialog]`),
    which removes it from every future blanket rule. Acceptance: `wave24-buttons.mjs` must report one
    height and one deny span across all 30 routes; today it reports four and four. Evidence: doc `26`
    §1, §3, §4; probes 1/3/4/5; crosscheck S2, S3.
56. **W24-2 — the wall's CSS exists in two full copies that have already drifted, and which one styles
    a route is decided by a `<link>`-tag test.** `js/consent-analytics.js` injects a complete fallback
    as `<style id="milovi-consent-fallback">`, gated by `ensureUiAssets()` on the **absence** of a
    `v20-fixes.css` link (`js/consent-analytics.js:293-296`). The measured partition is exact with no
    third case: **19 routes** styled by `css/v20-fixes.css:490-…` + its mobile block, **11** by the
    injected string, and the 11 are exactly the 11 without the stylesheet. The stylesheet copy carries
    a mobile typography refinement the injected copy never received —
    `.mc-consent-title{font-size:clamp(28px,8vw,34px)!important}` and
    `.mc-consent-text{font-size:13.5px!important;line-height:1.62!important}`
    (`css/v20-fixes.css:636-637`) — so a compliance-critical dialog computes to title **31.2 px** /
    text **13.5 px/21.87** on 19 routes and title **26 px** / text **14 px/23.52** on the other 11
    (`4vw = 15.6px` clamped up to 26; the injected string contains no `13.5px` at all). This is also
    the mechanism behind two of the four box heights in §A55. Fix shape: one authoritative copy —
    generate the fallback string from the stylesheet at build time, or drop it and let the 11 routes
    link the file, or inject only what the stylesheet does not cover. Acceptance: title and text
    computed sizes identical on all 30. Secondary, untested: the gate tests for a link **tag**, not a
    loaded sheet, so a route that links the file but fails to fetch it would get neither copy.
    Evidence: doc `26` §5; probe 4; crosscheck S4.
57. **W24-3 — on phones the consent reopen control is deliberately relocated into the navigation
    sheet; the relocation is complete on 17 routes and missing on 2, which are dead ends.** SOURCE
    shows the design: `css/v20-fixes.css:592-593` hides the footer trigger with `!important`,
    `:594-601` gives the replacement row `min-height:62px !important`,
    `js/consent-analytics.js:355` creates
    `<button class="mc-row mc-row-privacy" id="mcPrivacyRow" aria-haspopup="dialog"
    aria-controls="mc-consent-dialog">`, `:277-282` `renderFooterTrigger()` removes the footer button
    when `isMobileApp()` (`:28-30` = mobile MQ **and** `#mcNav ∥ #mcSheet`, verified equal to that
    conjunction on all 30), and `:259-264` additionally hides the footer's «Политика
    конфиденциальности» link (`hidden` + `aria-hidden` + `tabindex=-1` + `display:none !important`,
    class `mc-footer-policy-link` added) — all four measured exactly as written. **17/17** shell routes
    have `#mcSheet` and `#mcPrivacyRow`, the row measures **67 px** (≥ the 62 px floor), carries both
    ARIA attributes and states the current choice («Конфиденциальность Разрешена»), and the footer
    trigger is absent on all 17. The journey was **demonstrated, not inferred**, on `/`,
    `/prigorody/murino/`, `/meringue-roll/` (9/9 in-cell asserts each): at `scrollY=0` the dock is out
    (`body.mc-dock-out`, `#mcMoreBtn` top 870 > 844, not visible) → one 1200 px wheel brings it to 782
    → click «Ещё» flips `body.dataset.mcSheetOpen` to `"1"` and `aria-expanded` to `true`
    (`#mcSheet` `display:block; opacity:1` at `[10,233,370,545]`) → the row goes invisible → visible at
    `[23,695,344,68]` → clicking it re-opens the wall. **The two dead ends** are the two routes that
    load `v20-fixes.css` without having the shell (19 = 17 + 2): `/certificates/` creates the trigger
    in `.site-footer` and the stylesheet then hides it (`display:none`, rect 0×0, text «Настройки
    конфиденциальности»), and `/call/` has **no footer host at all** (0 `footer`/`.site-footer`/
    `.footer-bottom` elements) so no trigger is ever created — its entire document has **6** interactive
    elements, enumerated in the witness, and none reopens the dialog. `/privacy/`, which also has no
    footer, is fine via its own page button «Открыть настройки аналитики» (measured, 3/3). Qualifiers:
    on the 17 shell routes the control is three gestures deep and invisible at first paint
    (discoverability cost, not absence), and the `/privacy/` **page** stays reachable through other
    in-body links (30 visible across those routes), so only the dialog-reopen path is affected. Fix
    shape: make the hiding conditional on the replacement existing (the same `#mcSheet` test
    `isMobileApp()` already implements), or give both routes a footer host, or add a page-level control
    as `/privacy/` does. Acceptance: cell F of `wave24-reopenpath.mjs` must find a visible
    `aria-controls="mc-consent-dialog"` element on every route that loads `v20-fixes.css`. Evidence:
    doc `26` §7; probes 6/7; crosscheck S4.
58. **W24-4 — where the footer consent trigger survives, its touch target is 23 px on 8 routes, and
    exactly one route of 30 reaches 44 px.** Population census (probe 3, all 30 routes): the trigger
    exists on **11**, is `display:none` on one of those (`/certificates/`, §A57), and among the 10
    visible it measures **23 px on 8** (`/bento-torty/`, `/detskie-torty/`, `/dostavka-i-oplata/`,
    `/o-konditere/`, `/otzyvy/`, `/tort-na-den-rozhdeniya/`, `/tort-s-dostavkoy/`,
    `/zakazat-tort-spb/` — the wall's own `padding:3px 0` at `font:400 12px/1.35`, `min-height:0`),
    **24 px on `/gallery/`** (`final-fixes.css:576` `min-height:24px`) and **44 px only on
    `/svadebnye-torty/`**, and only because that page adds the floor itself
    (`.wed-wrap .mc-consent-trigger{min-height:44px}`, `svadebnye-torty/index.html:659-662`). None of
    the 10 has a sheet row to fall back on. The product's own standard for this same control is 62 px
    (measured 67 px in the sheet), so the gap is against the product's own bar, not only against a
    generic guideline — the same shape as §A34's `#cartBtn`, a consent control this time. Fix shape:
    put `min-height:44px` in the wall's own CSS, in **both** copies (see §A56), not in one page.
    Recorded as a positive in the same census: `/svadebnye-torty/` also defers its own sticky messenger
    bar while the wall is open (`:1534`, `!consent` inside the visibility conjunction). Evidence: doc
    `26` §8; probe 3; crosscheck S4.
59. **W24-5 — two censuses extended from sample to population, both confirming the sampled original.**
    (i) *Dismissal*, 8 routes × 3 heights → **30 × 3 = 90 cells**, 0 errors: 30/30 dismiss at `y=100`,
    30/30 at `y=200`, 16/30 at `y=700` (76 total, wave 22: 19/24); **0 of 90** cells change
    `milovi_analytics_consent_v1` and the key reads `"denied"` before *and* after every tap, so the
    `consent-analytics.js:534-537` pre-write is population-wide; in all **76** dismissed cells one
    wheel afterwards equals that same route's *granted* wheel from `anvil-w22-scroll.json` (600 px on
    29 routes, 48 px on `/call/`) — «dismissal is the entire unlock» at 76/76, was 19/19; the 14
    non-dismissing cells split 10 leak / 4 blocked, matching wave 22's blocked five minus
    `/prigorody/`, the one blocked route whose wall a `y=700` tap does dismiss; and wave 22's 24 cells
    are reproduced **24/24** with no disagreement. (ii) *Stylesheets*, 4 routes → **30**, live CSSOM:
    **0** duplicate hrefs in `document.styleSheets` and **0** among live `<link rel=stylesheet>` tags;
    per route the live count equals plain stylesheet links plus preload-swap tags with `<noscript>`
    spans excluded (30/30), the preload-swap mechanism being used on exactly one route
    (`/bento-torty/`); **18** `<noscript><link rel=stylesheet>` fallbacks — the same 18 wave 17 counted
    on 4 routes when it withdrew its own duplicate-link false positive, now confirmed population-wide;
    `fonts-italic.css` is mentioned twice in built markup on 16 routes (a `media="print"` onload swap
    plus a `<noscript>` fallback) and live at most once per route; per-route sheet counts equal wave
    22's recorded counts 30/30; exactly **one** inaccessible sheet in the population (cross-origin
    Swiper CSS on `/gallery/`, `SecurityError` on `cssRules`, so that route's rule count is a lower
    bound); rules per route **470–2624**, sheets **4–13**; and **29 of 30** routes link `fonts.css`,
    `/privacy/` being the single omission in SOURCE and built alike, with zero Jost `@font-face`
    objects at runtime — which is also why its wall renders 508 px tall (§A55). Evidence: doc `26` §2,
    §6, §9; probes 1/2/3/4; crosscheck S2, S4, S5.

## B. Candidates and proposals (not verified defects; no MASTER rows from ANVIL)

- `03` desktop-LCP attribution → WORK_QUEUE research item with bisection recipe + upstream trace hint.
- `10` CSS prune lever → owner-lane input for `#100` (one coordinated head-contract PR if pursued).
- Owner housekeeping theme: unreferenced source/deploy assets (`sheet-*.png` + `img/` family).
- School observation (not a defect; `12` S3): SW `activate` drops all previous caches, so each
  deploy re-downloads unchanged content-hashed assets once for returning readers; bounded by the
  user-confirmed SKIP_WAITING flow — owner may weigh version-scoped runtime cache retention.
- School owner-lane candidate (`12` S5, A15): wire `markRevealReady()` into every island owning
  reveal/enter observers (CanonPageShell/CanonExperience, ArticlePageShell, StaticPageShell) or
  disarm centrally at first island hydration; one line per shell. Removes the 3 s `html.js`
  misfire on all non-home routes and the canon-mobile lab-LCP artifact.
- Owner decisions carried from peers (ANVIL concurs where witnessed): CALIPER MC-01 consent
  wording (three-state model), CALIPER MC-02 first-visit modal CRO (measure before claiming),
  PROBIT hours sentence + entity shapes, KESTREL VK price/assortment reconciliation and legacy
  domain disposition, SAFFRON gallery responsive reserve patch shape, PROBIT wave-5 School
  depth-guard reporting-contract fix ("155 of 158" in the printed green line; ANVIL second
  witness with built-artifact wordCounts 1172/1084/1862 — not a content gap).
- Second-witness statuses filed: SABLE Pavlova (supported), SAFFRON gallery CLS (supported),
  PROBIT hours/entity (supported), CALIPER MC-03 (supported), CALIPER MC-04 (conflicted, narrowed).
- `18` §A latent horizontal overflow on `/privacy/` (**+324 px** at 390 px, **+243** at 320, **+20** at 768,
  all currently masked by `overflow-x`) → product-owned fix candidate, two lines: constrain
  `.privacy-page__panel .btn` (its content is ~2.2× its 300 px box) or give the panel `overflow-x:auto`.
  Secondary candidate: the clipping regime itself is decided per page (`clip`/`hidden` ×12,
  `visible`/`hidden` ×16, `hidden`/`hidden` ×28 across 56 states) and should be one policy. ANVIL measured
  it; disposition stays with the owner.
- `18` §F price contract → product-owned candidate: four definitional sites for the same numbers
  (`products[]`, `data-price` hardcoded in 16 source HTML files, JSON-LD `Offer.price`, the wedding inline
  literal) that agree only by hand, plus a buyer-visible flat-vs-«от» modality drift on 15/5/2/1 pages.
  Either generate the derived sites from `products[]` or add a gate that compares them; no current gate
  reads prose, which is why the drift is invisible to CI.
- `18` §B desktop target size → the 44 px floor has no desktop branch at all (nine `--tap-min`
  declarations, one `max-width: 768px` block), so a WCAG 2.5.5-grade remedy for `#cartBtn` 34×30 requires
  a new rule, not a breakpoint edit; if a CI target-size assertion is added, its population must be stated
  (visible first-viewport controls: 8 at 390 / 17 at 769 on `/` with the consent dialog present, excluding
  closed overlays).
- `19` §J/§F price contract, extending the `18` §F candidate → product-owned: the calculator reads a
  **second** table (`CAKE_CONFIGS`, `js/main.js:347-352`) while 16 source HTML files carry a **third,
  inert** copy in `data-price` that no code reads and no test validates (mutation 2800→9999 changes
  nothing). Three hand-maintained copies plus JSON-LD and prose make five sites for 2800 and **six** for
  3000. A gate that compares the derived sites against `products[]` would catch all of them; today the
  cheapest place to introduce a real price discrepancy is the copy nobody reads.
- `19` §I calculator quantity floor → product-owned, small: `stepQty` (`js/main.js:2421-2431`) returns
  before setting `disabled`, so bento/макси-бенто render an **enabled minus button that silently no-ops** at
  1 шт on a fresh load (the disabled state is reachable only after going up and back down); and
  `CAKE_CONFIGS.bentomaxi.weightMin/weightMax/weightStep` (3/5/0.5) are dead for both `hasQty` types,
  contradicting the runtime floor (1 шт), the hardcoded 1…20 ceiling, and the cart validator's
  `maxiVariant.minQty = 1`. Two-line fix: set the disabled state on type switch, and delete or honour the
  dead bounds.
- `19` §B gallery counters → product-owned, small: the `aria-live="polite"` row renders «0 фото / 0 видео»
  with 1 static card while the same page's SEO panel already states «28 HD-фотографий и 16 видеообзоров»,
  i.e. the correct counts exist server-side in a node no assistive technology reads as a count. Render the
  real numbers into `#photoCount`/`#videoCount` (or hide the row until hydration) and add the counter half
  of PROBIT's proposed contract test — not its alt half, which would fail correct markup.
- `19` §L the numeral 3 000 → product-owned question, not a defect claim: «Макси Бенто 3 000 ₽/**шт**»
  (16 files, backed by two data tables) and «свадебный торт от 3 000 ₽/**кг**» (5 files, incl. the
  `/svadebnye-torty/` `<title>` and meta description) are the same digits with different units, and no
  wedding entry exists in `products[]` or `CAKE_CONFIGS`, so the per-kg figure is prose nothing computes.
  ANVIL cannot decide which is wrong from artifacts; the owner can confirm the wedding price in one line.
- `20` scroll-lock fix lane (wave 18) → owner decision between two measured-working variants: CALIPER's
  `body.mc-consent-open{position:fixed;…}` (also blocks script scroll, needs the scrollY restore it warns
  about) and ANVIL's root-level `html.mc-consent-open{overflow:hidden}` with the class mirrored at
  `js/consent-analytics.js:482/:504` (no restore, nav rule untouched, `scrollBy` still works). Either way the
  selector must be added in **both** delivery paths — `css/v20-fixes.css:558` and the injected string at
  `js/consent-analytics.js:60` — or 11 of 30 pages stay unfixed, and `js/nav.js:497-502`'s fallback should
  stop reusing the same inert idiom (its comment also contradicts the `lockBody()` branch it guards). One PR,
  two components, no new files, `npm run qa` as acceptance.
- `20` service-worker precache lane (wave 18) → owner decision between `{ignoreSearch:true}` at `sw.js:119`
  (makes the existing 14 dead entries serveable, changes cache semantics for every asset) and emitting the
  precache list from the build so its URLs carry the same `?jsh=`/`&csh=` hashes the pages do (no semantic
  change, build work). Both remove a 649.5 KB first-visit double download and both keep `sw.js:48-53`'s
  fail-closed activation intact; neither is an auditor's call.
- `21` shell-contract lane (wave 19) → owner decision between repairing four rows separately or the cause once.
  Five built pages load neither `style.css` nor `mc-2026.css` (`/404.html`, `/call/`, `/certificates/`,
  `/gallery/`, `/meringue-roll/`); four of the five have zero `<main>`; all three of CINNABAR's light-theme
  contrast owners are in the set; the set is exactly wave 18's group C where the consent lock *holds*; and
  `--tap-min` is undefined on 15 of 31 built pages because it is declared in a sheet only 16 load. One
  decision — bring those pages onto the shared shell, or extract the shell invariants (`main`, theme tokens,
  tap-target floor, lock delivery) into something every page loads — closes CINNABAR `LANDMARK-001`,
  CINNABAR `LIGHT-CONTRAST-001`, CALIPER `MC-05` and part of `MC-06`, and prevents the next row of the same
  shape. ANVIL cannot choose between "one shell PR" and "four row PRs"; that is a sequencing call. Acceptance
  would be a per-page assertion that the invariants resolve, not a page-by-page visual check.
- `21` consent-panel semantics lane (wave 19, cross-project) → owner decision on **which** modality contract
  each site wants, now that both are measured in one paired run. Cake announces `aria-modal="true"` over a
  full-viewport overlay and fails to lock; School announces `aria-modal="false"` on a bottom sheet, never
  attempts a lock, and covers 100 % of its navigation dock while its own copy says declining «не ограничивает
  чтение, поиск и сохранение материалов». ANVIL's contribution is negative and load-bearing: routing the
  School sheet through the `useModalFocus.ts` the product already owns would **not** add the missing Escape
  (the hook's own `:9` comment places Escape outside its contract) while **adding** a non-optional scroll lock
  (`:15–:21`) and background `inert` (`:25–:38`) to the one panel that must not have them. The narrower fix is
  the lift CALIPER already specified in MS-05. This lane is recorded in the Cake package because a Cake row's
  classification depends on the comparison; the School decision itself belongs to the School lane.
- `21` calculator duplicate-datum lane (wave 19) → owner decision, uncontested by any package: delete
  `data-price` from the four calculator type cards and take the hint's price from `CAKE_CONFIGS`. ANVIL
  and PROBIT reach it from opposite verdicts about whether anything reads the attribute, so the repair
  is not blocked by that disagreement. What ANVIL adds is the **scope**: 16 source files including
  `prigorody/_template.html`, not the 15 built pages a browser can see, because the template silently
  re-introduces all four duplicates on the next generated suburb (W19-8). Acceptance would be a source
  census asserting zero `data-price` attributes inside `#calcType` across all 16 files, plus the
  calculator still producing `5 600 ₽` for biscuit and `~ 12 600 ₽` for biscuit + авторский декор.

## C. Peer adjudication table (ANVIL stance)

| peer claim | ANVIL stance | basis |
|---|---|---|
| SABLE `MC-CATALOG-ATTR-ESCAPE-001` | confirm (2nd witness) | `05` + comment |
| SAFFRON F-01 gallery CLS | confirm (2nd witness, exact value) | `09` + comment |
| CALIPER MC-03 geo grammar | confirm (2nd witness) | `06` + comment |
| CALIPER MC-04 dormant gate | challenge: mutation no-op; narrower design gap survives | `06` + comment, conflict YES |
| CALIPER `MC-01` consent stored as explicit `denied` before a choice | **confirm — first witness of the mechanism**, on the claim PROBIT explicitly declined to test (`js/consent-analytics.js:531-538` writes the literal at `:536` inside `init()` before any visitor action; intent documented in the module header `:3` and in `docs/PRIVACY-RELEASE-CONTRACT.md`); runtime: key is already `'denied'` on a cold zero-interaction load on all 3 probed routes, and a reload does **not** re-open the dialog (`openDialog(true)` only when `!state`) so an undecided visitor is never asked again and is stored indistinguishably from an active refusal; ANVIL adds the analytics-side asymmetry (`lcp_consent` splits `previously_granted`/`granted_on_visit` at `:162`, nothing splits denied-by-choice from denied-by-default) and confirms PROBIT's traffic half (0 requests either way) — so the dispute is confined to the stored state's meaning and the dialog wording | `17` §D + `raw/anvil-consent-wave8-crosscheck.txt` §5 |
| KESTREL Telegram duality = defect | disproved as defect (guarded design); docs note survives | `07` (contract executed); KESTREL retired by owner decision (#622, 2026-12-02 19:17) — rows historical |
| KESTREL VK price contradiction | site half anchored; VK half single-source (access-limited) | `07` |
| PROBIT wave-5 School depth-guard scope (155 of 158) | confirm (2nd witness: independent gate re-run + source read + built-artifact wordCounts) | comment-on-PROBIT-wave5-school-depth |
| PROBIT wave-8 review modal (40/40 5★, undated Google cards, non-monotonic dates, 15 pages) | confirm (2nd witness: independent source census at `025b9b2`, star runs + date sequence + 4-suburb identity) | comment-on-PROBIT-wave8-reviews |
| PROBIT wave-9 gallery responsive selection (dual high-priority hero fetch; JS-only picture/srcset layer) | challenge+confirm: dual hero fetch NOT reproduced — `gallery/index.html:269` has a static AVIF `<source srcset>` (1 srcset / 0 sizes in template; preload and picture source are the same file; runtime census fetched only `gallery-01.avif` 22.6 KB initiator `link`, `gallery-01.webp` never requested, painted `currentSrc=avif`). Surviving gap confirmed: no `sizes`; 44 cards get AVIF source only post-JS (`wrapInPictureWithAvif` main.js:41); phone variants via matchMedia + `PHONE_CARD_IDS` resolved by runtime string derivation (`phoneCardAvifFor` :28-31, zero static refs → preload-scanner-invisible). Asset nuance: `gallery-27-card.avif` is not a phone variant (static consumer `bento-torty/index.html:385`; p27 de-duplicated from p12, `data.js:56`). Artifact-level read (`WAVE6-gallery-responsive.md` + `gallery-responsive-census.json` @ `a835fa4`) locates the error: §2 asserts the quoted `<img>` «has no `<picture>` parent in the static document», but that element (`:270`, the only `class="card-media"` / `width="667"` hit) sits inside `<picture>` `:268`–`:271`; the census captured `staticMarkup.img` bare (`imgTagsInHtml = 1`, no `picture`/`source` field), and its `gap` field inherits the omission. Remedy §4.1's second branch («convert the static hero to `<picture>` with `<source type="image/avif">`») is already implemented at the cited anchor. PROBIT's own §2 quote `source.srcset = avifSrc` (`main.js:57`) and census wording («serves ONE format per browser via content negotiation») contradict the «never sets `srcset`» bullet — the defensible claim is single-candidate `srcset` + no `sizes` = format negotiation, which ANVIL confirms. Line numbers compatible (their `:52–76` body span vs ANVIL `:41` declaration; `:11` `PHONE_CARD_MEDIA`, `:47–53` phone `<source media>`, `:227–228`/`:232`/`:419` wiring). Net: finding survives for the 44 JS-rendered cards and for `sizes`/multi-candidate selection, not for the static hero | comment-on-PROBIT-wave9-gallery-hero + `raw/anvil-gallery-hero-census.txt` §6 |
| CINNABAR six candidates (#629) | read-only: all six now carry LATTICE's independent reproductions (5 at `025b9b2` + handoff-long via runtime calls); disposition stays with verifier synthesis | #632 comments |
| KESTREL VCM "no VK lane at all" | resolved at source level (`13`): lane exists as production-grade code; recurring autonomous publishing excluded by design and CI-enforced (feed-quality meta-gate asserts no schedule/cron) — SABLE's narrowing confirmed and sharpened | `13` + raw census |
| PROBIT Cake «41 % dead CSS» (`NOTES-WAVE2`) vs ANVIL A10 «53 %» | no conflict — three populations: PROBIT = single route `/`, **gzip**, matcher counting `:hover`/`:focus`/JS-toggled as live (their own «floors» caveat); A10 = 5-route union, raw bytes, interactions exercised; ANVIL cold coverage `/` = 62.5 % raw / 66.4 % gzip-proxy. State-union experiment (4 cold states) moves `/` 62.5 % → **62.2 %**, so theme/viewport is not the driver — the criterion is. Denominators corroborate the built artifact (`/` and gatchina 80.8 KiB gz −9 vs PROBIT 80.7/80.4; 9 stylesheet links / 8 unique). One basis mismatch isolated: `/dostavka-i-oplata/` 40.4 KB is **source**-based (`style.css` 212 386 B → 39.8 KiB) while the built/served file is 198 671 B → 36.3 KiB; on built bytes their own numerator gives 90.6 %, worse than stated. Prune input stays A10 | `15` + `raw/anvil-css-population-reconciliation.txt`, `raw/anvil-css-coverage-home-4state.json`, `raw/csscov-state.mjs` |
| PROBIT wave-1 cart entry unreachable at 390 px (15 pages) | confirm (2nd witness: single `.header-nav{display:none}` in `@media (max-width:768px)`, `#cartBtn` inside it at `index.html:485`, `mc-2026.css:135-139` tap-rule computing to a `0×0` box, 15/15 built pages with identical header, runtime first screen at 390×844 with dock `inert`/`opacity 0` at y=864 and only 2 `openCart` callers, reveal threshold `max(50vh,200)`=422 px confirmed between 400 and 500) + challenge of the CI-guard sub-claim (`:1199` is the dock-geometry test; the only unconditional `#cartBtn` click is `:1280` **after** `setViewportSize(1440×900)`, so the suite is green by absent coverage, not by masking — the remedy needs a new assertion) + resolution of PROBIT's «20 items» vs «17 links» (17 `<a>` + 3 `<button>` = 20, zero cart entries) | comment-on-PROBIT-wave1-cart-reachability + `raw/anvil-cart-reachability-crosscheck.txt` |
| PROBIT wave-11 phone validation (`main.js:1146`/`:839`, «rejects the right number, accepts the impossible one», «two identical copies with no test») | confirm (2nd witness at source + runtime + markup: exact lines, exact toast, 10-digit `8911903888`/`9119038886` rejected while `00000000000`/`11111111111`/`12345678901`/12-digit/`+1 415 555 0100` accepted and forwarded; no `pattern`/`maxlength`, form `novalidate`) + challenge of one sub-claim (four test sites exercise the rule on both call sites; only the 10-digit boundary and impossible-number acceptance are untested) + addition (proposed normalisation flips exactly one existing test input, `'+7 000 000 00 00'`, at `cart-pricing.spec.js:369` and `landing-smoke.spec.js:2656` — the recovery-panel assertion set) | comment-on-PROBIT-wave11-phone-validation + `raw/anvil-phone-validation-crosscheck.txt` |
| PROBIT Milovi School claims (`entityGraph.ts:92` hardcoded 158, `StatsBar.tsx:171` `target={100}`, two orthographies in one article, 155+2+1 = 158) | confirm (2nd witness, all exact at `9a0b52e`) + additions: drift mechanism (visible counter computed at `HomeApp.tsx:53 articles.length`, schema literal), `tech-choux` entry boundaries `deepContents.ts:3507–3639` with `panade` :3540 / `panande` :3546, the other four `panande` hits attributed (**:3419/:3480 are inside `tech-glossary-cap` — the glossary entry for the term itself**), `plunger pâte` = :3511 single occurrence; **line-number correction**: tooltip anchors are `ArticleView.tsx:67`/`:74`, not `:66/71`. PROBIT's live-page halves stay single-source (host unreachable) | `15` + `raw/anvil-school-probit-claims.txt` |
| PROBIT School `deepContents.ts` entry count («155 entries») | **confirm against ANVIL's own wave-11 number, which is retracted**: authoritative count is 155, verified five ways — ANVIL structural depth-1 parser (155 unique, 0 dup), the product's `TEMPLATE_ENTRY_RE` (`audit_article_depth.py:30`), executed `audit_content.py` («OK: 155 articles have unique deep content entries.», 0 missing / 0 orphan), executed `audit_article_depth.py` (155/155 expanded, severity `{'ok':155}`, words min 766 / median 1082 / max 2341), and a built-artifact witness matching all 155 entries verbatim into `dist/articles/<id>/index.html` (155/155; the 3 dirs without an entry are exactly the +2 canon +1 history ⇒ 158). Cause of ANVIL's 101: column-0-anchored regex over a file with mixed indentation (101 keys at indent 0, 54 at indent 2 = 34.8 % of the corpus lost). Blast radius re-derived: all five `panande` owners and `tech-choux` = 3507–3639 unchanged, so §A19 stands; unit note — «`panande` 5 / `panade` 15» is occurrences, `panade` spans 14 lines | `16` + `raw/anvil-school-deepcontents-count-resolution.txt` |
| PROBIT wave-8 consent (`WAVE8-consent.md` + `consent-census.json`): «the consent gate is genuinely good; its own date is not» | **positive half confirm + strengthen** (0/0/2 analytics requests on 3 routes reproduces exactly; nine `lcp_*` payload keys captured in `dataLayer`; `/` also emits `web_vital_lcp` and `/gallery/` emits `lp_video_play {path}` — both additions; and the «never send the URL» promise is CI-enforced by `tests/lcp-consent.spec.js:80-82` key-prefix / no-filename / no-`http:` guards, plus route-guard `:102`, prerender `:139`, revocation `:109`, exactly-once `:47`/`:163`) · **date finding: string confirm, mechanism REFUTE** (`c02678a` is 3 files / 55 insertions of QA tooling and merely precedes the anchor; both `privacy/index.html` and `js/consent-analytics.js` — already carrying `web_vital_lcp` — first appear in `22ac79c` 2026-11-05, so the gap is 10 days not five weeks, and the `<main>` prose is byte-identical across the span) · **cause REPRODUCED** (in `git clone --depth 2`, `--diff-filter=A` on both files and `-S web_vital_lcp` all print `c02678a`, and `git show c02678a --stat` reports 601 files / 98 123 insertions — a graft-boundary artefact; method rule: unshallow before pickaxe/`--diff-filter=A`) · **addition**: the «Конфиденциальность» control exists on all 4 routes × 2 viewports, but on the 15 app-shell pages at 390 px it is `#mcPrivacyRow` inside `#mcSheet`, hidden at `scrollY=0` with `#mcMoreBtn` unclickable because `#mcNav` is `inert` (the wave-1 dock), so the path costs scroll ≥422 px + «Ещё» + row = 3 steps vs 1 · gate gap real but their proposed form would misfire in a shallow CI clone and on infrastructure-only commits | `17` + `raw/anvil-consent-wave8-crosscheck.txt` + 3 probe JSONs + comment-on-PROBIT-wave8-consent |
| PROBIT hours/entity | confirm (2nd witness) | comment |
| PROBIT gallery refutations | consistent with SAFFRON (different axis); no conflict | read-only |
| CINNABAR on ANVIL | keep-independent + confirm of MC-04 counter-mutation | no action needed |
| LATTICE "Negative: SAFFRON/ANVIL gallery CLS; ANVIL non-blocking-CSS counterfactual regressed LCP → do not adopt" | no conflict: ANVIL §A4 is itself that falsification (LCP ≈3157 ms regression was ANVIL's measurement against the lever); gallery-CLS witness stands as support, not as a patch proposal | comment on #632 |
| LATTICE reproduction of 5/6 CINNABAR candidates | strengthens CINNABAR verify-first disposition; ANVIL stance unchanged (peer-owned, no MASTER rows) | read-only |
| ARGENT #621 as peer verification | stale (withdrawn); historical only | `07` |
| PROBIT AuditRepo-project findings (#631 wave 10: «150.6 MB evidence store, 842 stale intake files with no retention rule, a gate that inspects only new blobs») | confirm (2nd witness, fully re-derived from git objects at PROBIT's own anchor `fce630b`) + five precision corrections: unit basis (150 612 193 B = 150.61 **decimal** MB = 143.63 MiB); project share understated 84 % → **87.7 %**; retention cutoff mislabelled — 842/48.9 is `<2026-11`, the stated «older than the current month» is **1 181 files / 69.6 MB**; archive sizes are `du` block-rounded (9.8M/953K/841K reproduced by `du -sh`/`du -s`, content 9.51/0.85/0.53 MB); «~54 agent names» does not reproduce (83/87/91). Title nuance: the gate hashes every tracked artifact for duplicate detection, so enforcement — not inspection — is transaction-scoped. Exact matches: 3 261 files, all area/type rows, 1 sidecar, 29 PNG >1 MiB / 47.5 MB / 0 sidecars, the 2 PNG >2 MiB paths, 26 dup groups / 35 files / 3.0 %, 104 intake folders 96/5/1/1/1, prospective scope + no retention rule + no tree-size gate. Trunk `c751b5b` re-measure: fail-open shape survives the merge | `14` + comment-free (peer-owned project); `raw/anvil-auditrepo-weight-crosscheck.txt`, `raw/anvil-repo-weight-census.json`, `raw/repoweight.py` |
| LATTICE follow-up #634 readable live LHR (LCP element = `.hero-art` `hero-poster-cake.webp` 790×1087, LCP 2509 ms simulated; «unused CSS est. 22 KiB (style.css)») | confirm (2nd witness on element identity) + nuance (unit of the savings estimate). ANVIL mobile-412 repin at `025b9b2`: `finalLcp` IMG `hero-poster-cake.webp` size **233,604 px² = exactly the painted `.hero-art` 412×567**, aspect 0.72663 vs LHR intrinsic 0.72677, `naturalWidth` 790, while preloaded `head_desktop.webp` stays `complete=false/nw=0` → CALIPER mechanism note holds. Timings NOT comparable (Lantern live TTFB 780 ms vs localhost `responseEnd` 9 ms); ANVIL's 268 ms is identity-only, budget disposition unchanged. ANVIL desktop-1440 consent-P LCP and doc-11 element-timing non-emission are distinct axes — instrumentation, **not** a claim that Lighthouse cannot record the hero IMG. Unit guard: A10 raw census for the same sheet is 206.6 KB total / **114.2 KB unused**; local gzip ratio 0.192 → `114.2 × 0.192 = 21.9 KiB ≈ 22 KiB`, i.e. consistent with a compressed savings estimate (numeric hypothesis — LHR unreachable from sandbox, internals not inspected); «22 KiB» must not be read as a small prune lever | comment-on-LATTICE-followup-live-lhr + `raw/anvil-lattice-lhr-crosscheck.txt` |
| PROBIT wave-3 runtime (`WAVE3-runtime.md` §1–§7): the breakpoint table, `#cartBtn` 34×30 on desktop, «Horizontal overflow: zero», the hub's WhatsApp bar, two library gates, sitemap/schema/fragment censuses | **confirm the geometry and every §6–§7 figure exactly** — 335/336 layout states at `scrollWidth - innerWidth = 0`; sitemap 29 URLs / all canonical host / all slash-terminated / 29 `lastmod`, `/call/` the only omission with 0 navigational inbound (its sole site-wide match is its own canonical at `call/index.html:135`); 59 `og:image`/`twitter:image`/JSON-LD image+logo refs resolve, 0 missing; 92 JSON-LD blocks, 0 parse failures, 0 dangling `@id`; **334** fragment links, **0** missing; `#cartBtn` 34×30 with `min-*:auto` at all nine widths ≥769 and 0×0 with `min-width:44px` at ≤768; both gates 0 `__main__`, exit 0, 0 bytes output · **refute two mechanisms** — the quoted `@media (max-width:640px)` tap rule does not exist in any sheet (all nine `--tap-min` declarations sit inside one `@media (max-width: 768px)` block at `mc-2026.css:119-166`, which dissolves both the «128-px blind band» and the «duplicated guard»), and «no element crossed the right edge except deliberately parked fixed layers» fails in 29/29 censused states (static 41 / absolute 32 / relative 20 / fixed 9; `#mcVideoTrack.vstrip-track` is static at 3502 px) · **qualify the closed negative** — unclipping `html`+`body` exposes real overflow in 7/56 states, worst `/privacy/` **+324 px** at 390 (docSW 714), chain `main.privacy-page` → `div.privacy-page__panel` (scrollWidth 691 / clientWidth 344, `overflow-x:visible`) → its only element child `button.btn.btn-primary` «Открыть настройки аналитики» (`rectW 300`, own `scrollWidth` **669**) · **corrections** — `/call/` @320 = +1 px; `#mcNav` at ≥769 is absent on 10 routes but `display:none` on 4 (both give 0×0); `faq_contract` is imported at `audit.py:30` while `:762` is the call site; `IMPORTANT_BUDGET` is 7/7 at or below baseline with `final-fixes.css` at **zero** headroom (308/308), not «six of seven»; 571 is `premium-overrides.css`'s `!important` count, not its 1111 declarations / 435 blocks / 73 475 B; «a basket on 15 pages» vs `#cartDrawer` in the DOM on 2 probed routes and 3 source files; sub-44 px first-viewport controls are 8/17 visible with the consent dialog present (not 7/16), and 11/21 raw including closed overlays; `#scroll-progress` does not overlap `#cartBtn` (`overlapWithProgress=false`, y 0–3 vs 21–51) | `18` §A–§E + `raw/anvil-wave3-4-static-crosscheck.txt` §1–§7 + 5 probe JSONs + comment-on-PROBIT-wave3-runtime |
| PROBIT wave-4 cross-repo (`WAVE4-cross-repo.md` §2–§5): the single-source price table, 101 FAQ `Question` nodes, the VCM operational index measured, four negatives | **confirm §3 exactly** — 101 `Question` nodes / 26 pages / 0 mismatches, checking every `name` and every >24-char `acceptedAnswer.text` sentence against normalised visible text · **confirm all four §5 negatives** — `aggregateRating` 0 and `Review` 0 across 30 pages; «5 сертификатов» claimed on 15 pages matches exactly 5 documented course headings on `/certificates/`; no numeric price conflict; no FAQ-only answers · **confirm §2's digit half** — all 74 unspaced occurrences are machine-readable (60 `data-price`, 11 JSON-LD `price`, one `width="1600"`, one `setTimeout(…,5000)`, one JS literal) while visible text is exclusively spaced; delivery tariffs enumerate to 600/800/900/1000/1200/1500 · **qualify «defined once in `js/main.js`»** — four definitional sites whose agreement is manual: `products[]` + a calculator `fixedPrice: 3000`, `data-price` hardcoded in **16 source HTML files** (the string occurs 0 times in `main.js`), JSON-LD `Offer.price`, and `Math.round(weight * 3000)` at `svadebnye-torty/index.html:1482` — five sites for the value 3000; also «six products» counts numeric ids while a seventh object («Макси Бенто» «от 3 000 ₽/шт») sits outside the array · **addition: modality drift** — the same product printed flat and with «от» on one page: `2 800 ₽/кг` on **15** pages, `1 600 ₽` on **5**, `5 000 ₽/кг` on **2**, `350 ₽/шт` on **1** (homepage card «3D Торт 5 000 ₽/кг» vs same-page prose «3D-торты от 5 000 ₽/кг»); no numeric disagreement anywhere, so this is a promise drift, not a price conflict · **§4 figures reproduce, two units do not** — 54 944 B, 180 lines, 6 362 words, 21 sections, 120 non-heading lines, 11 lines >1000 chars, 21 day-month mentions (English `D Month`), and all ten lexical counts (case-sensitive except `historical`, which needs case-insensitive matching); but «91 links» = 57 markdown + 34 `https?://` tokens, i.e. every external link counted twice (**62** de-duplicated), «longest bullet 2 751 chars / 297 words» is the longest **line** (112, a bold-lead paragraph; the longest true bullet is 2 595/258 at line 12), and «4 bullets exceed 200 words» is 4 **lines** of which 1 is a bullet; all three supersession quotes verbatim at offsets 124 / 749 / 8376, file byte-identical at origin HEAD `df7c50f7` | `18` §F–§I + `raw/anvil-wave3-4-static-crosscheck.txt` §8–§11 + comment-on-PROBIT-wave4-cross-repo |
| PROBIT wave-9 alt and counters (`WAVE9-alt-and-counters.md` §1–§4): 0 of 236 images missing `alt`; one `alt=""` that is «neither decorative nor hidden»; counters «0 фото / 0 видео» for a 44-item catalogue | **confirm the census exactly** — 236 `<img>` / 0 missing `alt` / 9 `alt=""` / 30 pages, distribution identical (6 `/meringue-roll/`, 1 `/`, 1 `/svadebnye-torty/`, 1 `/gallery/`), and the §3 negative stands · **confirm the counters** with JS disabled (1 static card, `aria-live="polite"`, «0 фото»/«0 видео») and the catalogue exactly (44 = 16 video + 28 photo, `js/gallery/data.js`, built copy byte-identical) · **refute §1's classification** — walking the ancestor chain, **0 of the 9 `alt=""` images are unnamed**: 8 are hidden from AT (6 own `aria-hidden`; `/` via `<div class="hero-art" aria-hidden="true">`; `/svadebnye-torty/` via `<picture class="wed-hero-media" aria-hidden="true">`) and the `/gallery/` card sits inside `<button aria-label="Шоколадный торт с фигурками животных. Открыть в 3D-галерее">`, whose accessible name already is the text §4.1 would copy into `alt` — so that fix would double the announcement, and §4.3's proposed contract test would fail correct markup · **strengthen §2** — the same static page's SEO panel states «28 HD-фотографий и 16 видеообзоров» 40 lines below the zero counters, so the correct numbers are already server-rendered where no AT reads them as counts · **ANVIL self-correction** — an earlier ANVIL count reported «three not-hidden `alt=""` images» from a tag-only `aria-hidden` check; withdrawn | `19` §A–§B + `raw/anvil-wave9-11-static-crosscheck.txt` §1–§4 + `raw/calcprobe.json` + comment-on-PROBIT-wave9-alt-and-counters |
| PROBIT wave-10 a11y structure (`WAVE10-a11y-structure.md` §1–§2): heading/aria/dialog/skip-link/`<details>` census, the no-JS homepage FAQ, and two claims PROBIT withdrew itself | **confirm all seven static figures exactly** — `<h1>` distribution {1: 30}, 0 heading jumps, 0 dangling `aria-labelledby`/`-describedby`/`-controls`, 77 `role="dialog"` with 0 unlabelled (±500 chars), skip link 17/30, 51 `<details>` on 11 pages (7/5/5/5/5/5/4/4/4/4/3), homepage 9 `.cb-faq-item` + 9 `.cb-faq-q` + 0 `<details>` · **confirm the no-JS gap at runtime** — 9 questions visible, **0 of 9** answers (`.cb-faq-a` computed `max-height:0px`, `overflow:hidden`, rect 0) vs `/bento-torty/` native `<details>` reachable by a real click (`open` 0→1) · **confirm PROBIT's §2.1 self-refutation** — the shim at `js/v20-faq-fix.js:317-343` gives 9/9 `.cb-faq-q` `role=button`+`tabindex=0`+`aria-expanded`, strips all three from 9/9 wrappers, click and `Enter` both work, `document.activeElement` ends as `DIV.cb-faq-q role=button tabindex=0 aria-expanded=true`, and the accordion is **single-open** (Enter on Q2 closes Q1) · **confirm the §2.2 withdrawal** and record the denominators so 454 is not re-derived — 1 308 `onclick=`, 1 396 inline `on*`, 51 faq/accordion `onclick` on 15 pages, 66 `addEventListener('click')`, 253 `addEventListener(any)` · **two caveats added** — a rect-only visibility test reports closed `<details>` content as visible in this Chromium (the claim rests on `open` 0→1), and an unstripped-`<style>` class census yields `.cb-faq-a` = 18 where the DOM has 9 | `19` §C–§E + `raw/anvil-wave9-11-static-crosscheck.txt` §5–§7 + `raw/faqshimprobe.json`, `raw/calcprobe.json` + comment-on-PROBIT-wave10-a11y-structure |
| PROBIT wave-11 calculator (`WAVE11-calculator.md` §1–§3): minima, 0.5 step, arithmetic, result/collapsed agreement, cart handoff, stored key; «not a second source of truth — a faithful consumer of `const products`»; «the tilde appears only on 3D results» and is «a display decision inside the 3D branch» carrying «no information» | **confirm the adversarial table** — biscuit floor 2 кг (minus disabled, 30 presses inert), 3D floor 3 кг reached in 24 exact 0.5 кг steps with minus disabled, `2 800 × 2.5 = 7 000`, cart handoff «~ 20 000 ₽» → drawer «20 000 ₽» / «Итого:20 000 ₽» / stored `3:regular:Молочная девочка:Базовый декор` `qty:4` **character-identical** · **add the ceilings PROBIT did not test** — biscuit stops at 10 кг «28 000 ₽», 3D at 15 кг «~ 75 000 ₽», both `plusDisabled:true` = `weightMax`; `#calcResult` and `#calcResultCollapsed` agree in **13/13** states (PROBIT tested 1); the `[r32]` surcharge exclusion now has an end-to-end witness (bento 2 шт + 1 000 ₽ decor → «~ 3 200 ₽», stored `decorAdd:0`, drawer «Итого (предварительно):3 200 ₽») · **refute «not a second source of truth»** — five consumers read `CAKE_CONFIGS` (`js/main.js:347-352`; at `:437`, `:2382`, `:2434`, `:2530`, `:3305`), a separate const with its own literals, while `products[]` enters only via a hardcoded `typeToProduct` map at `:3306`; `js/main.js:428-435` documents a shipped drift of exactly this class (Макси Бенто «~3 000 ₽» calculator vs «4 000 ₽» cart) · **refute the tilde mechanism and scope** — `:2549` is `decorPrice > 0 \|\| cake3d \|\| bento \|\| bentomaxi`, written to both nodes at `:2550-2554`; biscuit + «Авторский декор» renders «~ 8 000 ₽», bento 2 шт renders «~ 3 200 ₽» (**PROBIT's own table row records it bare**), макси-бенто «~ 3 000 ₽»; the marker decodes as «a separately-billed decor surcharge or a negotiated fixed-price family», and it is **dropped at the cart handoff** (`hasTilde:false`, prose caveat substituted) — so §2's fix branch «apply it to every pre-discussion figure» would erase a real distinction · **qualify «minus disabled at the floor»** — false for the two `hasQty` types on a fresh load: `stepQty` (`:2421-2431`) returns before its `disabled` bookkeeping, so 8 minus presses leave «1 шт» with `qtyMinusDisabled:false`; `weightMin/weightMax/weightStep` are dead for both (declared 3…5 vs runtime floor 1 шт, hardcoded 1…20 ceiling, cart validator uses `maxiVariant.minQty = 1`) · **new** — the type cards' `data-price` (2800/1600/3000/5000 × 16 source HTML files) is **inert**: only 3 read sites exist (`:439`, `:2510`, `:2533`, all decor/fill); 2800→9999 through the real handler changes nothing while decor 1000→7000 moves «~ 6 600 ₽» to «~ 12 600 ₽» → sixth definitional site for 3000 · **method trap recorded** — `window.updateCalc`/`calcDecorSurcharge`/`CAKE_CONFIGS`/`products` are not exported, so a `typeof fn === 'function'` guard silently no-ops and fakes an inert attribute; ANVIL's first run reported the decor `data-price` unread and was reversed by re-entering through `window.selectOpt` | `19` §F–§J, §M + `raw/anvil-wave9-11-static-crosscheck.txt` §8–§11, §14 + `raw/calcprobe.json`, `raw/cartcalc.json`, `raw/calcprobe2.json` + comment-on-PROBIT-wave11-calculator |
| PROBIT `INDEX.md` (added at peer head `eb49bf4`) «The four things this intake refutes (do not re-report)»: perf budget met at `/` LCP 1700 ms with 4188 ms withdrawn; duplicate stylesheets; the 641–768 px touch-target gap; templated suburb stories | **refute #3 on three independent legs** — the literal `641` occurs **0** times in all 9 CSS files; the single `(max-width:700px)` block is `.wed-*` layout with **0** tap declarations; the **7** literal 44 px floors inside `(max-width:768px)` are component-scoped (`#contacts .social-link`, `.btn-add`, `.mm-sublink`, `.mm-msg`, `.mm-call`, `.mm-theme-opt`, `.calc-opt`), none matches `#cartBtn`/`.header-cart-btn`, and as `max-width` rules they cannot apply at the widths **≥769** where wave 16 measured 34×30 **with** computed `min-width`/`min-height:auto` (at 390 the button is not in the first viewport at all) — so «geometry alone without `getComputedStyle` produced that false positive» misdescribes the measurement · **ANVIL self-correction on wave 16 §B** — the floor is expressed **28** times (9 `var(--tap-min)` consumers + **19** literal `min-height`/`min-width:44px` sites over 5 files, 8 media contexts: 480/500/560/768/860/`min-width:769`/top level), of 82 literal `44px` occurrences site-wide (20 tap-floor, 40 box, 22 shadow/padding); «defined once» is true of the variable and false of the floor · **confirm #2** — 0 duplicate `<link>` hrefs and 0 duplicate CSSOM entries on `/`, `/gallery/`, `/bento-torty/`, `/prigorody/gatchina/`; the 18 markup-level pairs are `<noscript>` defer-CSS fallbacks (**164** live links, not 182) — ANVIL's static census produced that false positive first, and wave 24 re-ran the same census over **all 30 routes** from the live CSSOM with the same result (0 duplicate hrefs, 0 duplicate live links, the same 18 `<noscript>` pairs, and one cross-origin sheet on `/gallery/` whose rules cannot be read at all — §A59, doc `26` §9), so the withdrawal holds population-wide and this row needs no re-opening; additions: `/bento-torty/` is the only route whose network log repeats a URL (preload + promotion, one CSSOM entry), and the deferred `fonts-italic.css` (1 687 B, end of `<body>`) is ANVIL §A4's falsified technique applied to one non-critical sheet, consistent not contradictory · **confirm and strengthen #4** — 14 pages, 14/14 distinct, story-block word-3-gram Jaccard median **0.010** (max 0.042, containment max 0.083) vs whole-page median **0.649** (0.602–0.671), which locates the cited 0.56–0.58 as a whole-page measure and verifies PROBIT's own boilerplate explanation; correction — story lengths 133–162 words, mean **150.9**, so «~163» is the maximum · **#1: withdrawal of 4188 ms confirmed directionally** (536.8 KB raw vs 116.6 KB gzip chain = 4.6×, hero image incompressible at 58 894 B disk / 58 932 B gzip) **but 1700 ms declared non-comparable** to `MC-MOBILE-PERF-BUDGET-001`, which CI asserts under `throttlingMethod: simulate` — ANVIL brackets it at 424 ms (raw observer, loopback) and **2333 ms** (Lighthouse 12.8.2 simulate ≈ CI artifact median **2327 ms**); ANVIL re-ran no throttled Lighthouse this wave and makes no claim that 1700 ms is wrong for PROBIT's own configuration | `19` §K.1–§K.4 + `raw/anvil-wave9-11-static-crosscheck.txt` §12, §15, §16 + `raw/sheetdup.json`, `raw/ctlprobe.json` + comment-on-PROBIT-INDEX-refutations |

| CALIPER MC-06 consent scroll lock: wheel +500 / `PageDown` +738 / `scrollBy` +500 at 390×844 on `/svadebnye-torty/`, CSS-propagation root cause, first fix proposal inert, `position:fixed` variant works and needs a scroll restore, «do not remove `html{overflow-x:hidden}`», «affected routes: every page that loads the loader» | **confirm every measured number and the propagation rule; correct the scope and the attribution** — fails on **26/30** built pages and holds on 4; **two** suppressors (`css/style.css:1` `hidden` on 26 pages, `css/mc-2026.css:620` `clip` inside `@supports` on 16), plus `mc-2026.css:582` `overscroll-behavior-y:none` as the proximate wheel blocker on `/prigorody/` (counterfactually verified both ways); on the measured page the rule arrives from `js/consent-analytics.js:60`, not `css/v20-fixes.css:558`, so a single-file patch leaves 11/30 pages unfixed; both fix variants reproduce, and a third needs no restore | `20` §2–§6 + comment; conflict NO (scope/attribution only) |
| CALIPER MC-02 modal coverage «51–65 %» on phones + `elementFromPoint` intercepted at 40 % height, with geometry flagged for re-measurement at `025b9b2` | **confirm the mechanism, correct the band** — 50.3–60.2 % at 390×844 over all 30 pages, 61.5 % maximum at 320 px, 31.6–50.9 % at 768 px, 16.0 % at 1440 px; overlay 100 % of viewport area at every width; the element at 40 % height is the **backdrop** `div.mc-consent-overlay.is-open`, not the dialog | `20` §9 |
| CALIPER MC-02/MC-06 test census «all 24 spec files enumerated … never that `window.scrollY` stays put» | **confirm for consent, correct for the suite** — **26** `.spec.js` (24 top-level + 2 diagnostics) plus 23 `test_*.py`; three specs already assert scroll stability for other components (`cart-accessibility.spec.js:356`/`:1114`, `video-posters.spec.js:921`) including the `data-lockCount` invariant, so the pattern is written down one component over | `20` §8 |
| CALIPER page-census note «"30" was never one of the measured numbers and is replaced throughout by "32"» | **refute the sentence, confirm both numbers** — 34 ⊃ 33 ⊃ 32 ⊃ 31 ⊃ 30 ⊃ 29 are six populations differing by exactly `404.html` and the never-built `prigorody/_template.html`; 30 is what a runtime census can visit, and substituting 32 makes every runtime claim unfalsifiable | `20` §10 |
| CALIPER MC-03 counts (68 pattern chips, 40 character-changing) and the synthesis' 56 | **confirm all three as nested populations** — 68 ⊃ 56 (4 generated products × 14 cities) ⊃ 40 (cities that decline); the 12-chip over-count is the four indeclinable cities' hand-written *correct* chips; 40 derived twice independently; 0 delivery-head-noun chips in `seo_geo_tags`, so the withdrawn false positives were never inside the 68 | `20` §11 |
| CALIPER MC-04 «the runtime consequence today is benign» | **contradict** — 14 of 24 precache entries (**649.5 KB**) can never be matched because the build's `?jsh=`/`&csh=` suffix never appears in `sw.js`'s list and no `caches.match()` ignores the query string; each such file is downloaded twice on the first visit; doc 06's invalidation of the published mutation proof is unchanged and is not reopened | `20` §12 |
| LATTICE wave synthesis (`verification/2026-12-03-lattice-wave-synthesis/REPORT.md`) §3 «ANVIL MC-04 counter-mutation = canonical challenge» and §4 «CALIPER MC-03 count 68 → narrower-scope, census: 56 product-form chips» | **confirm both dispositions and supply the missing link** — 56 and CALIPER's own 40 are not competing counts but nested ones (68 ⊃ 56 ⊃ 40), which makes the «narrower-scope» reason exact instead of a discrepancy; the MC-04 disposition stands, with its «benign at runtime» premise replaced by §12 | `20` §11–§12 + comment |
| PROBIT `WAVE12-call-page.md`: `/call/` is a built page absent from the sitemap, 892 px of content in an 844 px viewport, 0 inbound links | **confirm both measured figures at a later anchor** — `sitemap.xml` holds **29** URLs, identical in source and `_site`, with `/call/` absent; document height measures **892 px** at 390×844; and `/call/` is one of the 4 pages where the consent lock holds, because it links neither `style.css` nor `mc-2026.css` | `20` §2, §10 |

| CINNABAR `MC-LANDMARK-001` (4 routes without `main`, wedding aside inside `contentinfo`) | **confirm node-for-node in both themes** — 5 / 46 / 4 / 5 / 1, eight controls 0, 26 of 26 cells, on axe 4.14.1 rather than CINNABAR's version; **correct the direction** — skip links exist on only 3 of 31 routes and 0 anchors are broken, so three affected routes have nothing to point | `21` §4 + comment |
| CINNABAR `MC-DARK-STORY-001` (`.city-story` falls back to light ink in dark) | **confirm at three levels** — arithmetic recomputed (1.21167:1, 2.23990:1; the published 1.21/2.23 are exact under axe's truncation), all four `--mm-ink*` definitions brace-matched inside `.mobile-menu` scopes, and both properties measured unresolved on the story element while `.mobile-menu` on the same page resolves `#f0e4d0`; 14×3 dark / 14×0 light reproduced | `21` §5 + comment |
| CINNABAR `MC-LIGHT-CONTRAST-001` (light 3/2/4, dark 0/0/1) | **confirm all twelve cells and every ratio/colour pair, add the denominator** — 203 light / 208 dark `incomplete` nodes on `/meringue-roll/`, 125/159 on `/`, 103/89 on `/svadebnye-torty/`, **0** on `/call/` and `/404.html`, so its zeros are undetermined rather than clean and the published post-fix verification is falsifiable on two routes only | `21` §6 + comment |
| CINNABAR `MC-NOJS-CERTS-001` (five cards invisible without JS) | **confirm** — 5 `.cert-card`, 0 `.visible`, opacity 0 after 5 s, zero `<noscript>`, unguarded `IntersectionObserver` at `certificates/index.html:993` | `21` §7.1 + comment |
| CINNABAR `MC-NOJS-GALLERY-001` (one card, zero counters vs copy promising 28+16) | **confirm and sharpen** — the same no-JS header also carries hard-coded `#gxTotalCount` = **44** at `gallery/index.html:256`, and 28+16=44, so one static screen states the correct inventory twice and zero twice; the page's single `<noscript>` is a Swiper CDN stylesheet link, not a fallback | `21` §7.2 + comment |
| CINNABAR negative finding «the only persistent hidden nodes are closed calculator/cart UI» | **refute the reason, preserve the conclusion** — they are four `.stat-item` content blocks (`insideCalc=false`, `insideCart=false`) inside a `.stats-section` that is `display:none` in every mode by the duplicate-suppression rule in `style.css`, so the JS-free `revealFallback` (1.6 s + 0.6 s = the ~2.2 s CINNABAR saw) never fires there; no no-JS outage exists, and no row is owed | `21` §8 + comment |
| CINNABAR `MC-HANDOFF-LONG-001` (long WhatsApp handoff) | **not adjudicated** — needs a cart + messenger harness with `window.open` interception; its source anchors were not re-read, so nothing here supports or contradicts it, including CINNABAR's own "not order loss" negative | `21` §14 |
| CINNABAR §4 challenge to CALIPER `MC-04` («the Pages build rewrites all 31 pages to a single `jsh=` identity») | **confirm, and note the consequence CINNABAR did not draw** — the same build behaviour produces wave 18's W18-1 (14 of 24 precache entries, 665 075 B, never serveable — **the mechanism confirmed, the «never serveable» inference withdrawn by wave 21, see §A42**: the build rewrites `sw.js` too, so the served precache URLs are the request URLs); the two packages agree on the mechanism and differ only in how far it was followed | `20` §12, `21` §14 |
| CALIPER `MC-05` (312×22 px `<summary>` on `/meringue-roll/`, «not a 2.5.8 violation») | **confirm the measurement and the classification at 4× the scope, supply the cause, refute the fix direction** — all five rows are `min-height:0`/`padding:0`, so 44 px is two wrapped text lines and 22 px is one; 31 routes / 2 590 targets / 391 sub-24 px / 29 rect-only circle hits reduce to **0 survivors** after the inline exception and a hittability filter; but `mc-2026.css` is not loaded by that page, contains zero `summary` rules, and `--tap-min` is undefined there | `21` §9–§10 + comment |
| ANVIL wave-18 witness «wheel events `cancelable===false`, so no handler intervenes» | **withdrawn by ANVIL** — School reports the same flag while scrolling freely (+500, `html` `visible/visible`, no handler), so the datum carries no information about handlers; MC-06 is unaffected, resting on the CSSOM attribution and the `overscroll-behavior` counterfactual | `21` §13 + comment |
| CALIPER `MS-03` correction: the Cake/School `aria-modal` inversion, each site wrong in the opposite direction | **confirm by a paired single-launch run** — School reproduces to the unit (wheel +500, PageDown **+665**, `scrollBy` +500, `html` `visible/visible`, `aria-modal="false"`, dock **100 %** covered, autofocus `denied`, Escape inert, Tab escaping after one press) and Cake reproduces (+500/+738/+500); ANVIL adds three axes CALIPER lacked (Cake's trap cycles, Cake autofocuses `.mc-consent-close`, Cake has Escape), so the panels mirror each other on five axes | `21` §11 + comment |
| CALIPER `MS-03` direction: reuse the `useModalFocus.ts` the product already owns | **confirm the fact, correct the inference** — the hook does implement lock/inert/trap and consent is the only overlay outside it, but the lock is not optional, `inert` follows, and `:9` places Escape outside its contract, so adopting it would miss the actual gap and import Cake's MC-06 semantics into the one site that must keep scrolling | `21` §12.1 + comment |
| CALIPER `MS-02` cover fractions (95 % at 360×640, ~73 % at 320×568) and the 25 787 px School document | **direction confirmed, percentages not reproducible in this environment** — ANVIL measures 22.2 % (390×844, CALIPER 22 %), 83.2 % (375×667, CALIPER 79/80 %), 29.7 % and 0 %; the local School build loads **zero** webfonts and MS-04 itself documents a 226 vs 358 px hero swing from that state; `docHeight` is 6 876 px locally while every scroll delta still agrees to the pixel | `21` §12.2 + comment |

| PROBIT wave 19 §5: the type cards' `data-price` *is* read at `js/main.js:2495` to set `calcDecorHint` visibility, so ANVIL's «inert» understates it | **refuted on its own citation; the measurement and the recommendation both stand** — `:2495` is `}`, the read is `:2510` behind a decor-only guard, none of the three shipped consumers can reach a type card, `selectOpt` is never called with `calcType` at any of 352 call sites, and a logging proxy records 0 reads / 0 `selectOpt` calls on a type click while the decisive counterfactual (type card `0` with the hint visible) leaves the hint visible. ANVIL's «inert» holds for the type cards; PROBIT's wording is correct for the decor card | `21` §14 + comment |
| PROBIT wave 19 §5: «the next author … will change 16 files and move nothing» | **confirm exactly, and sharpen into W19-8** — 16 source HTML files / 64 attributes against 15 of 31 built pages / 60; the delta is `prigorody/_template.html`, not emitted as a route, so a repair scoped to built pages re-regresses on the next suburb | `21` §14.3 + comment |
| PROBIT wave 19 §1: its acceptance of ANVIL's gallery-counter strengthening («28 HD-фотографий и 16 видеообзоров» beside «0 фото / 0 видео») | **confirm, and note the convergence runs one step further than either package knew** — `#gxTotalCount` is hard-coded to **44** in the same static header (`gallery/index.html:256`) and wave 17's independent census of `js/gallery/data.js` counted 28 + 16 = 44, so one JS-disabled screen states the correct inventory twice and zero twice; PROBIT's own census (236 / 0 / 9 / 30) is unaffected | `21` §7.2 + comment §7 |
| KESTREL `06-anchor-reverification.md` and `11-performance-throttled.md`, landed mid-flight in the same window as PROBIT wave 19 | **scanned for overlap; no ANVIL claim contested, nothing adjudicated** — KESTREL's anchor story (MASTER `8c67865d` stale, product HEAD at `c02678ae`) agrees with this package's README, which records the same move and then measures the later `025b9b24`; KESTREL's §11 records `largest-contentful-paint` and `longtask` returning empty arrays in Chromium 153, a limitation ANVIL shares and has never worked around (ANVIL measured payload, precache and runtime behaviour, not LCP). Recorded so the verifier lane does not look for a missing ANVIL response | `21` §15 |
| PROBIT wave 19 §1–§4: its `alt` withdrawal, the `selectCakeType`/`CAKE_CONFIGS` correction, the `:2534` tilde rule re-measured on four rows, and its withdrawal of the `js/main.js:428–435` reading | **accepted without re-adjudication** — none of the four is a claim about ANVIL; two are corrections in ANVIL's favour and two are PROBIT correcting itself against a re-measurement ANVIL never disputed | `21` §15 item 6 + comment §7 |
| PROBIT wave 15 §1: the calculator stops at 10 кг after sixteen presses, the cart carries 20 кг after twenty, prints «Максимум: 20 кг», shows 56 000 ₽ and hands off «Бисквитный торт — 20 кг» | **confirm press for press** — real clicks only, 16 trusted presses `2 → 10 кг`, `.calc-add-btn` 25/25, 20 trusted presses `10 → 20 кг`, then a real click on `#btnWA` 25/25 → a 401-character message in a 2 016-character URL with one `leadHandoff`; the press counts are the same arithmetic (`2+16×0.5`, `10+20×0.5`) | `22` §3 |
| PROBIT wave 15 §2: `:348`, `:671`, `:236`, the four-row consequence table and its arithmetic | **confirm all three citations exactly** and all four ceilings from `CAKE_CONFIGS` (`biscuit 2…10`, `cake3d 3…15`, `bento 1…1`, `bentomaxi 3…5`), every price exact (56 000 / 100 000 / 32 000 / 60 000) | `22` §5.1, §5.3 |
| PROBIT wave 15 §2: «`products[]` has no `maxKg` and no `maxQty` field on any of its six rows, and the strings `maxKg`/`maxQty` are declared **zero** times» | **substance confirmed, evidence sentence refuted (W20-2)** — `maxKg` 0 in every shipped JS file, `maxQty` **5** (`:683/:688/:786/:787/:788`), all reads of a local `const`, none a product field; the sentence is refutable by one grep and must be split before it is quoted | `22` §5.2 + comment, conflict YES |
| PROBIT wave 15 §3: id 2's `unit` at `:243`, its `maxiVariant` at `:250`, «an object literal with no `unit` of its own» | **refuted, and the correction strengthens the finding (W20-3)** — `:243` is `slideScale:[1.4,1,1]`, `:250` is the id-3 row, id 2 spans `:240–249`, and `:246` carries `unit: 'шт'`, which through the `{...p, ...p.maxiVariant}` merge makes `product.maxiVariant ? 5 : 20` unreachable for a second independent reason. The dead-branch conclusion itself is confirmed by a brace-matched census of all six rows | `22` §6 + comment, conflict YES |
| PROBIT wave 15 §4: the one-line `cartQuantityMax` fix «retires the x-max reachable-by-nothing branch» | **refuted as written (W20-4)** — the patch's `CAKE_CONFIGS.bentomaxi` arm needs `unit === 'кг'` *and* `hasMaxi`, the same impossible predicate, so one dead branch replaces another; and its «pieces: unchanged» first line leaves two of §2's own four divergences (Бенто 1 vs 20, Макси Бенто 5 vs 20) unrepaired. ANVIL supports PROBIT's *alternative* (the number lives in `CAKE_CONFIGS`), extended to the pieces family | `22` §7 + comment, conflict YES |
| PROBIT wave 15 §5–§6: the four non-findings and the boundary that `openCartMessenger` never rewrites its argument | **accepted without re-adjudication**; two citations checked because they were cheap and both are exact — the `changeQty` clamp at `:687` with the 0.1 rounding above it, and `openPrivateMessenger` `:982–988` passing the URL to `window.open` unmodified, which is what licenses intercepted URLs as the URLs a customer's browser receives | `22` §8 |
| CINNABAR `MC-HANDOFF-LONG-001` `Actual`: a ~1 928-character order opens no WhatsApp URL, shows full-text recovery and a bare link, emits no lead, stays on step 2; the same order opens Telegram, emits a Telegram lead, reaches step 3 | **confirm all five bullets from the visible buttons** — 1 929 characters here (the delta is the cart, not a miscount), no `window.open`, no lead, indicator `[done,active,""]`, panel `[20,263,350,295]` 25/25, readonly text `[20,331,350,145]` 25/25, bare retry link with no query, clipboard holding all 1 929; then `#btnTG` → a **24**-character `https://t.me/milovi_cake` with no `?text=` at all, one Telegram lead, step 3. Telegram carries *nothing*, which is sharper than «opens» | `22` §10 + comment |
| CINNABAR `MC-HANDOFF-LONG-001` Limitations: «a hidden `.cart-form-submit` … as the hit target while `.cart-actions` intercepted pointer events. Therefore visible-button E2E remains **UNPROVEN**» | **refuted (W20-5)** — `#btnWA` `[20,708,350,54]` **25/25**, `#btnTG` `[20,770,350,54]` **25/25**, the sr-only submit `[19,707,1,1]` **0/25**, `.cart-actions` 15/20 (its own children), and one real click delivering exactly one `isTrusted` event to `#btnWA`. All ten scenarios ran through the visible buttons, so the row's confidence cap can be lifted | `22` §9 + comment, conflict YES |
| CINNABAR `MC-HANDOFF-LONG-001`: «with denied analytics consent, the real intercepted handoff still occurs but no analytics lead is recorded» | **confirm and sharpen** — `leadHandoff` *is* called, with `{channel:"whatsapp",source:"cart",consent:"denied",dataLayer:null}`; the suppression happens inside the consent API (`js/consent-analytics.js:551`), so an auditor wrapping that API sees a lead on a denied session and must not report it as a privacy defect | `22` §10.3 + comment |
| CINNABAR `MC-HANDOFF-LONG-001`: «long comments that exceed the 4,096-char URL budget», and its direction to decide whether a recovered handoff is a lead and whether step 3 should be reachable | **confirm, and bound it (W20-6)** — the budget is the *percent-encoded* URL (4 065 encoded characters available), Russian order text expands 4.92–5.07×, so the real ceiling is ~**802–825 characters of order text**; tier 2 is worth 36 characters and tier 3 16 more (**52 total, 6 %**), the ladder is monotonic in encoded length and *not* in cart size (the 20 кг / 56 000 ₽ ceiling order hands off on tier 1 with 2 080 to spare; two lines + a 545-character comment is refused), and `#ccomment` has no `maxlength`. A Python replica validated by rebuilding the peer's recorded 1 917 exactly predicts REFUSED for its long order (10 437 / 10 251 / 10 191). On the direction: the site has **already chosen** «step 2 means not yet opened» — `setCartStep(3)` runs only on a successful open (`:991`) and `buildWA` scrolls the panel into view (`:1043/:1051`) | `22` §11, §13 + comment |
| CINNABAR `MC-NOJS-GALLERY-001`'s «27 photos + 16 videos» | **count corrected, conclusion stands** — `js/gallery/data.js` declares **28** photo + 16 video = 44, its header comment says «44 works: 28 photos + 16 videos», static `#gxTotalCount` says `44`, and the SEO panel beside it says «28 HD-фотографий и 16 видеообзоров»; wave 19's W19-3 measured 28 + 16 independently | `22` §16, `21` §7.2 |
| LATTICE wave synthesis **addendum** (PR `#642`, landed in `origin/main` while wave 20 was in flight): PROBIT wave 20's `cart-capacity` candidate — calculator ceilings (`CAKE_CONFIGS` biscuit 10 kg, 3D 15 kg) against the cart's 20 kg via `cartQuantityMax()`, whose `maxiVariant ? 5` arm is unreachable — recommended **admit as current defect** (single-source the cap in `CAKE_CONFIGS`) on two witnesses, PROBIT at runtime and LATTICE at source | **third witness and the second runtime one; the disposition is supported and its scope corrected** — wave 20 reproduces the walk press for press at the same anchor `025b9b2` with real clicks only (16 trusted presses `2 → 10 кг`, 20 trusted presses `10 → 20 кг` / `56 000 ₽`, then the real `#btnWA` handoff), and its brace-matched census confirms the unreachable arm for a *second* reason the candidate does not record (`:246` carries `unit:'шт'`, applied by the `{...p,...p.maxiVariant}` merge, so the arm is unreachable even if id 2 became `'кг'`). «Single-source the cap in `CAKE_CONFIGS`» is exactly right and is PROBIT's own alternative — but PROBIT's published one-line patch is *not* it (W20-4: its `bentomaxi` arm needs the same impossible predicate, and its «pieces: unchanged» first line leaves Бенто 1-vs-20 and Макси Бенто 5-vs-20 shipping), so a disposition implemented as that patch would close the candidate while two of its own four tabulated divergences survive. The candidate is also **independent of the handoff ladder**: the 20 кг / 56 000 ₽ ceiling order hands off on tier 1 with 2 080 characters of headroom, so admitting `cart-capacity` neither closes nor is closed by CINNABAR's `handoff-success-semantics` cluster — and W20-6/W20-7 are new material for that cluster | `22` §3, §5.1, §7, §11 |
| ANVIL doc `21` §15: `CINNABAR-MC-HANDOFF-LONG-001` «**NOT ADJUDICATED** — needs a cart + messenger runtime harness; out of this wave's scope» | **self-correction: the deferral is discharged** — wave 20 built that harness (`window.open` interception, a `leadHandoff` *wrapper* rather than a replacement so a suppressed push is distinguishable from no call, `dataLayer` counts, clipboard reads, and the 4 096 budget replayed off the peer's own stored texts). The last open CINNABAR row is now adjudicated | `22` §9–§13, conflict YES (with ANVIL's own `21`) |

| PROBIT wave 13 §1: every icon and screenshot in `manifest.json` matches its real pixel size (192/384/512 + a `maskable` 512; 1440×960 and 768×512), read from PNG `IHDR` and WebP `VP8`/`VP8L` headers | **confirm row for row, by two independent methods** — ANVIL's own `IHDR`/`VP8` parse of the same twelve assets, then a runtime `createImageBitmap` → `OffscreenCanvas` scan: every declared dimension exact, all eight canvas-decoded assets 100 % opaque | `23` §5, crosscheck S5 |
| PROBIT wave 13 §1: «A `maskable` icon exists at all — the most commonly forgotten icon variant, and the one that decides whether an installed shortcut looks broken on Android» | **refuted in substance (W21-2)** — `/icon-maskable.png` is byte-identical to `/icon-512.png` (sha256[:16] `e58cacf6d9868663`, 132 336 B each), opaque bbox `[0,0]–[511,511]`, alpha 255 at four corners and four edge midpoints ⇒ **0 px** padding against Android's inner-80 % rule (artwork expected inside `[51,461]`); the variant exists as a filename, not as artwork, and a header read cannot see it | `23` §6, crosscheck S5 |
| PROBIT wave 13 §1: both shortcuts resolve, `/#catalog` «presupposing an anchor with that id on `/`» and `/call/` | **confirm** — `id="catalog"` occurs exactly once in BUILT `/index.html`; `/call/` is a built route with its own `index.html`, `robots: noindex, nofollow`, title «Позвонить — Milovi Cake» | `23` §17, crosscheck S6 |
| PROBIT wave 13 §2: `PRECACHE` 24 entries / 16 versioned, **0** version mismatches against what the pages request; and its pre-empted non-defect that `/js/main.js?v=…` / `/js/gallery/data.js?v=…` appear although no HTML requests those exact strings | **confirm the counts and the invariant, supersede the premise** — the invariant is enforced fail-closed by `auditSw` (`minify_pages_js.cjs:168–183`), and at runtime 24/24 entries hit exactly, 32/40 scrolled requests are exact hits with cache bytes == network bytes, 0 needing `ignoreSearch`; but in BUILT `sw.js` the `main.js` entry *is* the string `index.html:1583` requests (`?v=20261202r03&jsh=82a70b5732c6`), so there was no discrepancy to excuse — the peer defended a gap the build had closed, in a file that never runs (`data.js` remains the genuine half) | `23` §8, crosscheck S1, S4 |
| PROBIT wave 13 §3: `CACHE_NAME = 'milovi-cake-v2026.11.16-r192'` at declared anchor `025b9b24 (= live)` | **refuted at that anchor** — `025b9b24` says **r195** and `/js/main.js?v=20261202r03`; `r192` and `?v=20261128r02` are `c02678ae`'s values, so the census was taken at the earlier revision or from a lagging deployment; ANVIL cannot settle which (no egress to `*.milovicake.ru`), and it matters because this string is the peer's only defect | `23` §9, crosscheck S4 |
| PROBIT wave 13 §3: «Every asset it precaches is stamped `20261120`–`20261128`, i.e. twelve to fifteen builds later» | **refuted** — the 16 versioned entries carry 7 distinct stamps running **20260728 → 20261202**; **7 of 16** fall outside the quoted range, at both ends (`v20-faq-fix.js` `20260728`, `fonts*.css` `20261102`, `premium-overrides.css`/`nav.js`/`mc-2026.js` `20261116` below; `main.js` `20261202` above), so the «twelve to fifteen builds» arithmetic loses its basis | `23` §9, crosscheck S3–S4 |
| PROBIT wave 13 §3 fix: «derive the cache name from the newest `?v=` in `PRECACHE` (one `Math.max`) … then it cannot go stale», with «the name is only a key, so nothing breaks» | **already shipped, in a stronger form — the patch would edit a constant the browser never receives** — BUILT `CACHE_NAME` is `…-r195-jshe5da0d5c4539-csh6f7f642d2515` (`minify_pages_js.cjs:162`), content-derived over 5 JS + 9 CSS digests and asserted fail-closed; **what survives is narrower and different (W21-3)**: the rotation covers 14 of 16 versioned entries and none of the unversioned ones, so an HTML/image/manifest-only release leaves `sw.js` byte-identical, installs no new worker, and leaves a precached asset that no visited page requests with no refresh path at all | `23` §3, §9–§10, crosscheck S2 |
| PROBIT wave 13 `notCovered`: «no offline run and no install-audit (Lighthouse PWA) in this wave» | **boundary honoured, and the offline half is now discharged** — wave 21 ran the offline session (worker `activated`, `setOffline(true)`, 6 routes + a recovery control) and found two current defects: **W21-5** every non-precached route returns 200 with the home document at the requested URL, including two routes that do not exist, unstyled because the home HTML's relative asset URLs resolve under the route prefix; **W21-6** offline `/gallery/` is a frame with no content, its Swiper CSS cross-origin and structurally uncacheable (`sw.js:73`). No install/Lighthouse PWA audit was run by ANVIL either | `23` §13–§16, crosscheck S8 |
| PROBIT wave 13 §4: the «Позвонить» shortcut targets `/call/`, which its wave 17 showed is `noindex,nofollow` and unreachable — «not a new defect … one more reason the `/call/` decision should be taken rather than deferred» | **accepted without re-adjudication, facts confirmed independently, and one fact added** — `/call/` is also a route that offline serves the **home page** instead of its own content, so an installed PWA cannot show the shortcut's destination without a network; that strengthens the peer's conclusion rather than competing with it | `23` §17 |
| ANVIL doc `20` §12 and §A33: **W18-1** «14 of 24 `sw.js` precache entries (**649.5 KB**) can never be served, because the build appends `?jsh=`/`&csh=` and no `caches.match()` ignores the query string», each «downloaded by `install` and again by the page … inside the first-visit window where FCP/LCP are decided» | **self-correction: WITHDRAWN (W21-1)** — the premise holds and the inference does not: the build rewrites `sw.js` too (`transformSw` `:134`, name composition `:162`, fail-closed `auditSw` `:168–183`), and the browser registers the served file, so the precache URLs *are* the request URLs. Runtime: 1 store, 24 entries, 1 147 815 B, 24/24 exact hits, 0 needing `ignoreSearch`, 32/40 scrolled requests cached with identical bytes ⇒ no second download, no dead weight of that kind. Survivors: the method rule (never reason about `sw.js` from SOURCE) and one residual — the versionless `/js/consent-analytics.js?jsh=1584dd76c682` form. §A33 and the §C MC-04 row are annotated in place; doc `20` §12 carries a pointer to doc `23` §4 | `23` §4, crosscheck S7 |

| LATTICE wave synthesis **addendum 2** (PR `#644`, landed in `origin/main` while wave 21 was in flight): ANVIL wave 20 registered on four points — cart-capacity now three witnesses / two runtime with ANVIL's two refinements and the `maxQty` wording correction, the `MC-HANDOFF-LONG-001` confidence cap lifted, **W20-7** admitted as a new bounded candidate («second witness not yet sought»), **W20-8/9** as a reachability bound that bounds rather than contradicts PROBIT's cart lane | **scanned for overlap; no ANVIL claim contested, nothing to correct, nothing re-opened** — wave 21 touches the PWA layer only (`sw.js`, `manifest.json`, icons, offline navigation), not the cart, the handoff ladder or the dock, so all four items stand as written. One consequence is procedural and cuts in wave 21's favour: addendum 2 demonstrates that the synthesis *does* classify ANVIL results arriving in later PRs (it picked up `#643`), while W18-1 arrived in `#636` and was never classified — so the W18-1 withdrawal is filed with LATTICE explicitly now, rather than left to be inferred from the annotation on doc `20` §12 | `23` §19 |
| CALIPER MC-06 consent scroll lock — wave-22 extension: does the failure depend on the input modality, and what exactly unlocks the page? | **confirm the mechanism, reconcile the scope count, add the missing modality** — all 30 routes measured under a real finger *and* a real wheel in both consent regimes: **25 leak / 5 hold, modality divergence 0** (doc `20`'s «26 fail / 4 hold» classified by mechanism group and counted `/prigorody/` as failing while recording its wheel as 0 in the same table; the route-by-route measurements agree, the criterion differs on that one route, and wave 22's five are exactly doc `20`'s group C plus `/prigorody/`). The blocker is `body.mc-consent-open{overflow:hidden}` — the only overflow declaration in the runtime CSSOM while the wall is open, with no handler cancelling anything and zero `scroll` events — and **dismissing the wall is the entire unlock**: in 19/19 dismissed cells the next wheel equals that route's consent-granted delta, in 5/5 non-dismissed cells nothing changes. Four hold-outs resist the keyboard too (0/0/0); `/prigorody/` does not (612/1600/1865 to the bottom of a 2 709 px document). Instrument validated first: `Input.synthesizeScrollGesture` with `gestureSourceType:'touch'` is a silent no-op in this harness, so no «blocked» rests on it | `24` §2–§5 + crosscheck S1–S5; conflict NO (criterion only) |
| ANVIL doc `20` §2 / §A30: `css/mc-2026.css:582` `body{overscroll-behavior-y:none}` is «the proximate wheel blocker on `/prigorody/` (counterfactually verified both ways)» | **self-correction: the label is WITHDRAWN, the counterfactual is not disputed** — the declaration is neither necessary (blocked `/gallery/` computes `auto/auto`) nor sufficient (free `/` and `/prigorody/murino/` compute `none/none`, identically to blocked `/prigorody/`, and split 0 versus +600 on the wheel), and a *second* independent single-property mutation releases the same block while it stays `none` (forcing `body{overflow:visible}` inline → +600). Two one-property changes each releasing one block means the block is **over-determined**, so naming either property as its proximate cause overstates what either counterfactual shows; §A30 is annotated in place | `24` §5.3–§5.4 + crosscheck S5.18–S5.19 |
| ANVIL doc `22` §14 (W20-8): scrolling never opens the dock-reveal gate; a Tab walk never enters `#calcRightCol`; mechanism at `css/final-fixes.css:885` and `:888` | **the gate finding is CONFIRMED under a finger; the Tab claim is WITHDRAWN; the two CSS anchors are corrected** — 7 real finger drags to `scrollY 3395` leave the column veiled with **0/5** hit-test points, identical to 10 wheel steps (+3200) and 6 PageDowns (+3588), and **one** tap on `.calc-type-card` opens it (`shown` true, `pointer-events:auto`, 4/5). The walk *does* enter the column, at press **#110 of 301** focusables — the 80-press cap produced a false negative, and the method rule is to size a cap from a measured population. It lands on `div.calc-result-collapsed#calcCollapsedBar`: `tabindex="0"`, `visibility:visible`, `checkVisibility() true`, `pointer-events:none`, rect `[12,823,366,94]` = 21 of 94 px in the viewport, which is the asymmetry exactly. `:885`/`:888` are **closing braces** at the audited revision (the rules are `:886-887` and `:889-892`) and the BUILT file is one minified line, so CSS line citations are meaningful only against SOURCE | `24` §8 + crosscheck S8, S5.12 |
| CALIPER `MS-03` / `MS-06` consent-modality inversion, and ANVIL's own closing statement «touch modality was never measured on either site» | **confirmed, deepened on a third axis, and the boundary closed on both sides** — one instrument set, two repositories: Cake `aria-modal="true"` + a full-viewport lock that holds on 5 of 30 routes + dismissal that records nothing (the fail-closed `denied` is pre-written by `init()` *and* pre-rendered as `.mc-consent-button--deny.is-selected`, so 0 of 24 taps changed storage); School `aria-modal="false"` + a banner covering 33 % of the viewport + no lock code anywhere in its 8 904 B script or 18-line component + every dismissal path recording a choice and inaction persisting `null`. Divergence 0 on both sites; School PageDown **+665** reproduced to the unit. Neither side can be fixed by copying the other. **No School row filed and no School defect asserted** | `24` §9–§10 + crosscheck S7 |
| PROBIT waves 16–19 (`WAVE16-guest-model.md`, `WAVE16b-theme-sources.md`, `WAVE17-verification.md`, `WAVE18-owner-gates.md`, `WAVE19-offline-navigation.md`), which landed in `origin/main` as PR `#647` while wave 22 was in flight | **scanned for overlap; WAVE19 adjudicated in three parts, WAVE16/16b/17/18 uncontested** — (i) its §1 is an **independent second witness for ANVIL's W21-5** (offline: any uncached route returns 200 with the home document under the requested URL), naming the same `caches.match('/')` fallback and the same `OFFLINE_URL` fix shape, so a defect LATTICE addendum 3 registered as «pending the matrix writer» now has the two-witness shape LATTICE itself used to admit `guest-model` — ANVIL recommends admission; (ii) its §0 runtime cache name `…-r192` is the **stale anchor's** value: at `025b9b24` the runtime name is `…-r195-jshe5da0d5c4539-csh6f7f642d2515` (24 entries, 1 147 815 B), the same slip ANVIL corrected in PROBIT wave 13 §3, and the entry count agrees so neither of its defects moves; (iii) its §2 «24 entries and only 5 images» is **confirmed** against ANVIL's independent runtime census (the same five, no others) and its fix #2 (precache `hero-poster-cake.webp`) is the fix ANVIL's W21-4 reached from a different measurement — two lanes, one fix. WAVE16b's theme-source candidate acquires an incidental second-lane witness (ANVIL's ablation records computed `color-scheme: light` on `/prigorody/` versus `light dark` on its sibling, and the root's inline `background`) without being adjudicated; WAVE18 corroborates ANVIL's wave-1 gate runs at a shared anchor (`audit.py` PASSED 0/12/45, `run_contract_tests.py` 113 OK) and ANVIL re-ran nothing; WAVE16's guest-rate divergence is a different constant family from W20-1/W20-2 and WAVE17 is negative evidence | `24` §12 + crosscheck S0; conflict NO |
| LATTICE wave synthesis **addendum 4** (PROBIT waves 21–23, `#640` merged): a new admit-ready `guest-model` candidate with two witnesses, a single-witness `theme-sources` candidate, and verification wave 23 registered as negative evidence whose FP-1 is offered to all lanes as the instructive false positive | **scanned; no ANVIL claim contested, nothing re-opened, and one point adopted into ANVIL's own method** — wave 22 touches neither the guest-rate constants nor the theme toggle's label/`aria-pressed`, so both candidates stand as written; ANVIL's §6.2 does bound one thing about `theme-sources`, that the root inline style it describes is **not** the consent-lock discriminator. Addendum 4's FP-1 rule («a setup that cannot hold the state it measures yields clean, repeatable, wrong evidence — probe-validity checks belong before behaviour claims») is the rule wave 22 needed three times over and now applies mechanically: a Tab walk capped below the population (§A50), a force-cell guard that never fired so three cells labelled «force» forced nothing, and a probe whose own tap dismissed the wall it was measuring — all three disclosed in `24` §6.3/§8.1 rather than deleted, and every mutating cell in this wave now asserts its own effect inside the same cell | `24` §12.7, §6.3, §8.1 |

| PROBIT **WAVE16-guest-model** (landed `#647`): two guest-count models 30 % apart — calculator 200 g/guest (`Math.round(weight / 0.2)`) vs wedding 170 g/guest (`Math.round(guests * 17 / 10) / 10`, prose «170 г на гостя»); 10 кг / 28 000 ₽ vs 8,5 кг / 25 500 ₽ at 50 guests | **CONFIRMED, with two line cites corrected and a second witness supplied** — both formulas are quoted verbatim and correctly, but the calculator's live at `js/main.js:2543` and `:2577`, not the §1 table's `:2528`/`:2562` (those lines are a `calcType` click handler and an SVG chip definition; the formula sits 15 lines below each cite). The 28 000 ₽ carries an independent ANVIL witness: the wave-20 capacity census at the same anchor recorded it together with the calculator's own published label **«от 2 800 ₽/кг»** (10 кг × 2 800 exactly), while the wedding page publishes 3 000 ₽/кг and contains **no** «2 800» string — so a per-kg-rate divergence sits one tier below the guest-rate divergence, which **qualifies** WAVE16 §4's «3 000 ₽/кг consistent, not drift»: true of the pages that publish a rate, silent about the surface that publishes a different one. The four arithmetic identities hold (`round(10/0.2)=50`, `round(50*17/10)/10=8.5`, `8.5*3000=25500`, `10*2800=28000`). ANVIL files no pricing row of its own; the divergence is PROBIT's, correctly measured | `25` §9 + crosscheck S2, S7 |
| PROBIT **WAVE16b-theme-sources** (landed `#647`): three theme sources that never talk — stored `mc_theme`, the OS media query, the toggle's label; 3 of 4 OS × stored combinations put page and chrome on opposite sides; §3 «on the dark render the button still reads «Включить тёмную тему» and carries no aria-pressed; the label is static markup»; §4 a four-line fix | **§1–§2 CONFIRMED and extended; §3 REFUTED as written but its complaint relocated; §4 half-shipped and half-dead** — ANVIL's independent 24-cell matrix (4 routes × 2 OS × 3 stored) reproduces all four rows exactly, including both rgb values, and the metas never move under any page state; but there are **five** signals, not three (`js/main.js:15-18` re-applies the stored theme with the same hard `light` default, `:20-34` `syncThemeControls` maintains label + `aria-pressed` + a chrome sync, and `prigorody/index.html:2`'s root inline `style` outranks them all). §3 fails on the route measured: a real dark render of `/` shows «Включить **светлую** тему» (`main.js:31`, 6 matrix cells + the corrected journey), correct `aria-pressed` on the mobile-menu pair, and persistence across reload; the quoted string exists in SOURCE only at `main.js:31`'s not-dark branch and `tests/mobile-menu.spec.js:319`. The complaint survives on `/prigorody/` — the only route whose sole visible control is a static «Переключить тему» with no `aria-pressed` anywhere and no sync function (it lives in the `main.js` that route does not load). §4's chrome line reuses the **same dead selector** that ships at `main.js:32-33` (`meta[name="theme-color"]:not([media])`, matching 0 of 33 files), so as written it would silently no-op; proven live by injection (W23-2). ANVIL files **W23-1/2/3** from this same surface (§A52–54) | `25` §1, §3–§8, §11 + crosscheck S1, S3–S6, S8 |
| PROBIT **WAVE17-verification** (landed `#647`): five clean surfaces (reduced motion, 30/30 social cards, cart drawer semantics, 14-suburb delivery prices, 1 855 internal links / 0 dead) and five self-caught false positives FP-1..FP-5 | **NO CONTEST; one corroboration and one adopted rule** — nothing in the five surfaces touches an ANVIL row and ANVIL re-measured none of them. FP-1's mechanism (a `display:none`/0×0 opener cannot hold focus, so a focus-return test through it measures the setup) is corroborated by ANVIL's own ≤768 px measurement lineage in which `#cartBtn` is 0×0 under `min-width:44px`. FP-1's rule — «a setup that cannot hold the state it measures yields clean, repeatable, wrong evidence» — is now load-bearing in ANVIL's method: wave 23 discloses three defects of exactly that class (a tap aimed at a 0×0 button's centre; an `addInitScript` that re-erased the stored theme on every reload, producing three false «does not persist» readings; a background read 200 ms into a CSS transition), each retained in its witness with the data that exposes it and superseded by a corrected probe | `25` §2, §10 + crosscheck S6, S9 |
| LATTICE synthesis **addendum 5** (landed `#650` while wave 23 was being measured): item 1 MC-06 bounded on touch with ANVIL's two self-withdrawals; item 2 W21-5 upgraded to admit-ready on PROBIT WAVE19 §1 as second witness; item 3 `theme-sources` upgraded to «admit-ready as a bounded candidate» citing «PROBIT wave 22 measured the crossing combinations at runtime» and endorsing PROBIT §4 as the canonical fix shape; item 4 W20-8 holds under touch | **items 1, 2, 4: NO CONTEST** (the W21-5 admission recommendation stands; nothing in them touches W23-1..3). **Item 3 corrected on three points before admission** — (i) the cited second witness does not exist as cited: PROBIT has no wave 22, the crossing combinations are WAVE16b §2 measured once by one lane, and ANVIL wave 22 never measured them either because its shared lib seeded `mc_theme="light"` into every context (doc `25` §0); at addendum-5 time the candidate had ONE witness, and the genuine second-lane runtime witness arrives with this wave's 24-cell matrix (§A52 evidence, crosscheck S3); (ii) the endorsed «canonical fix shape already written in PROBIT §4» is half-dead as written — §4's chrome line reuses `meta[name="theme-color"]:not([media])`, matching 0 of 33 built files and already shipping dead at `js/main.js:32-33`, so admitting it would put a silently no-op line into the canonical record; the canonical shape is resolve-once plus **giving the shipped sync a target** (one media-less meta or drop both `media` attributes) plus carrying the honesty half to the routes without `main.js`; (iii) the «bounded» label needs its bound stated: §1–§2 stand, §3 is **refuted** on every route that loads `main.js` (state-aware label, correct `aria-pressed`, persistence) and survives only on `/prigorody/`, whose dark render is separately W23-1 | `25` §14 + crosscheck S3, S5, S6, S8 |
| LATTICE synthesis **addendum 6** (landed `d531e330` / PR `#653`, merged between ANVIL's measurement and commit): all three of ANVIL's corrections to addendum 5 accepted — item 1 evidence attribution (the cited «PROBIT wave 22» witness does not exist; wave 23's 24-cell matrix is the genuine second lane, and ANVIL's own hard-seeded harness is why wave 22 could not be), item 2 fix shape (PROBIT §4's chrome selector matches 0 of 33 and ships dead at `js/main.js:32-33`), item 3 the bound (WAVE16b §3 refuted on every `main.js` route, survives only on `/prigorody/` = W23-1) — plus item 4 recording ANVIL's `guest-model` confirmation and the per-kg qualification | **items 1, 3, 4: NO CONTEST; item 2 QUALIFIED as an incomplete specification** — it carries one of the three pieces doc `25` §14(ii) named. Missing: **(a)** the OS consultation, `matchMedia` occurring **0 times** in `js/main.js` (0 times in the synthesis too), so «resolve once: stored → OS → default» needs a new read and not only a new selector target; **(b)** the honesty half for the **15 routes that do not load `main.js`** (`/prigorody/` + 14 children keep a static «Переключить тему» with no `aria-pressed` and no sync function — W23-1's surface). Implemented literally, item 2 fixes the chrome colour and leaves the toggle's accessible name wrong on that family. Item 4's parenthetical **independently verified**: addendum 5 item 1 at `:145` already cited `js/main.js:2543`/`:2577`, so ANVIL's doc `25` §11 correction was aimed at PROBIT's WAVE16 text and the synthesis was never wrong — recorded against ANVIL's own emphasis rather than edited into the shipped doc `25`. Nothing in addendum 6 touches §A55–59 | `26` §12 + comment-on-LATTICE-synthesis-addendum6-fix-shape |
## D. Access limitations

- `vk.com`, Telegram, Instagram, YouTube live state: unreachable from sandbox network → KESTREL's
  VK-side numbers remain single-source; ANVIL made no social claims.
- GSC/GA/CrUX: no access → no traffic/ranking/field-CLS claims by ANVIL; `#100` field p75 stays UNPROVEN.
- CI run logs & `lighthouse-results` artifacts (runs 46921102355/46907731052/46932555667): blob
  storage returns EOF from sandbox → CI numbers quoted only from MASTER/peer records; ANVIL's own
  LH runs are independent local calibration.
- Production rendered DOM not browsed from sandbox (only `release.json`/`robots.txt` via platform
  fetch); production association for DOM findings rests on deployment + served-source identity chains.
- `storage.googleapis.com` (LHCI temporary public storage) is outside the sandbox allowlist → ANVIL
  never opened any Lighthouse HTML report, including the one LATTICE read for #634. All LHR figures
  in ANVIL's peer comments are quoted from the peer artefact and marked unchecked; ANVIL's own
  contributions there are local-mirror measurements plus a gzip-ratio unit hypothesis.
- Milovi School / VCM: direct-evidence wave executed in wave 7 (`12`) via owner-enabled
  `google_drive` connector + public `FedorMilovanov/Milovi_School` clone @ `9a0b52e` + live
  fetches of `french.milovicake.ru`. Disclosures: local build ran on Node v22.22.3 with astro's
  engines floor relaxed **in node_modules only** (measurement-only, product sources untouched);
  `bs4` pip-installed in sandbox; `fetch_page` strips script tags, so live-bundle identity with
  the local build is inferred (SW-hash scheme + route set + source imports), not byte-proven.
  VCM: Drive masters stage witnessed (76.6 MB 4K artifact, md5 recorded) + bounded milovi-lane
  source/CI pass at `video-channel-manager@9ee7f50` (wave 9, `13`; shallow clone, read-only,
  nothing executed; media pipeline internals and provider live state out of scope).
  Wave-8 School lab pass ran on the LOCAL build via sandbox Chromium with Google Fonts mocked
  (fonts.googleapis.com unreachable); the font mock was proven immaterial to the canon finding
  (identical timings mocked/unmocked-failure), but absolute lab LCP numbers for text pages carry
  the usual font-swap caveat.
- Milovi School, wave 19 (`21`): re-cloned at `9a0b52e6` (identical to the published anchor, no drift) and
  the consent panel measured, which closes the deferral wave 18 recorded in §E item 10. Two environment gates
  are disclosed there and in §S0 of the cross-check: the Astro CLI's Node preflight was patched **in
  `node_modules` only** (repo `git status` clean, lockfile restored to pristine, `npm ci` used), and
  `AnalyticsConsent.astro:8` + `analytics-consent.js:8` make the panel **analytics-id gated**, so a default
  local build ships no consent UI at all — one rebuild with a synthetic `PUBLIC_GA_ID` was required, and no
  analytics request was ever observed (0 on all cells). Remaining School limits: `fonts.googleapis.com` is
  unreachable, so `document.fonts.size` is 0 and every School measurement is a font-fallback measurement
  (this bounds MS-02's percentages, not its direction); the School service worker is skipped in local
  development builds by the project's own configuration; and **no School row is filed from this package** —
  the School material exists here only to settle the comparative half of a Cake row and belongs to the School
  lane for admission.
- Product's own `scripts/css_coverage.cjs` cannot complete in this sandbox (deterministic CDP
  crash under the symlinked-browser registry shim, css_coverage.cjs:299) → the two-instrument
  prune agreement is deferred to an owner/CI environment (`10`, wave-6 note).

## E. Intentions (next wave, if continued)

1. ~~Release-grade CSS coverage matrix~~ — done (wave 5–6, `10`): 38-load matrix with interaction
   tail; remaining optional extension: the other 22 routes + print/reduced-motion.
2. ~~Upstream paint-timing recipe~~ — delivered as handoff note `11` (trace flags, suspect Blink
   paths, crbug/product-guardrail options); execution needs headed/canary tooling outside sandbox.
3. Pair the prune matrix with the product's `scripts/css_coverage.cjs` interaction scenarios to
   produce the agreed deletion-candidate list for the owner lane (both instruments must agree).
4. VK-side price re-read the moment provider access exists (owner-granted path only; Drive search
   found no VK exports — still blocked).
5. Monitor PR #627 comments and new peer waves; file witnesses/challenges only where material
   (wave 7: alignment comment on LATTICE #632 + second-witness comment on PROBIT wave-5 School
   depth guard filed; KESTREL #622 retired by owner — no further KESTREL work).
6. Never edit MASTER/WORK_QUEUE directly; synthesis stays with the authorised writer.
7. ~~School browser matrix~~ — first lab pass done (wave 8, `12` S5): 5-route CLS/LCP sweep +
   canon anomaly fully dissected + reveal-failsafe wiring gap named. Optional remainder (only with
   new grounds): a11y tree/visual pass, live-domain browser check when a JS-capable fetch path
   exists, and post-fix re-measurement of canon LCP.
8. ~~PROBIT waves 3–4 cross-check~~ — done (wave 16, `18`): both *negative* waves re-measured with a
   counterfactual instead of a re-run, which is what turned «zero overflow» into a latent-overflow
   budget and «no format drift» into a modality drift. Optional remainder (only with new grounds):
   re-measure `/privacy/` after the owner constrains `.privacy-page__panel .btn`; extend the sub-44 px
   sweep past the `/` first viewport to all 14 routes and to the drawer-open and sheet-open states;
   re-run the VCM document metrics if that file is regenerated as a thin index over append-only
   history; and re-read the VK-side price lane if item 4 ever unblocks, since §F shows the price
   contract is maintained by hand across four definitional sites.
9. ~~PROBIT waves 9–11 + the four INDEX refutations~~ — done (wave 17, `19`): the three positive waves
   re-derived number by number and re-run with real clicks, and all four blanket refutations measured
   rather than accepted. What made the difference was instrument discipline — ancestor-chain walking for
   `alt=""`, `<noscript>` exclusion for the stylesheet census, exported-entry-point counterfactuals for
   `data-price`, and `grep -o` instead of `grep -c` on built single-line bundles; two of those four
   corrected ANVIL rather than the peer. Optional remainders (only with new grounds): run a throttled
   Lighthouse under PROBIT's exact INDEX configuration to replace the comparability argument in §K.4 with
   a measurement; ~~extend the CSSOM/duplicate-sheet census from 4 routes to all 30~~ (done, wave 24,
   `26` §9 + §A59: 0 duplicate CSSOM hrefs on all 30, the same 18 `<noscript>` pairs, one cross-origin
   sheet on `/gallery/` that makes its rule count a lower bound); exercise the calculator
   through the mobile dock and the collapsed-bar interaction (both waves bounded to the desktop branch);
   ask a screen reader rather than the name computation whether the `/gallery/` card announces once or
   twice; and re-measure the suburb stories semantically rather than lexically if the templating question
   is ever reopened.
10. ~~CALIPER MC-02/MC-03/MC-06 + the page-census note + PROBIT WAVE12 + the LATTICE synthesis dispositions~~
   — done (wave 18, `20`): MC-06 re-measured over all 30 built pages instead of one, its two attribution
   errors located in files rather than argued, four fix variants measured including one already shipped in
   the repo, MC-02's geometry re-measured at HEAD exactly as its own anchor-drift note asked, and both
   contested counts (pages, chips) resolved as nested populations rather than as one side being wrong. What
   made the difference was reading the *computed* root overflow per page instead of trusting a single file's
   declaration, and attributing the rule through the runtime CSSOM instead of through the source tree — the
   page CALIPER measured does not even load the stylesheet it cites. Optional remainders (only with new
   grounds): ~~measure the touch path on the 16 `overscroll-behavior-y:none` pages, where finger and wheel may
   diverge~~ — **done (wave 22, `24` §3–§4): all 30 routes measured under both modalities in both consent
   regimes, divergence 0; the feared finger/wheel split does not exist, and `overscroll-behavior-y:none`
   turns out not to discriminate at all (§A30)**; ~~isolate why `/prigorody/` blocks the wheel while `/` and
   the 14 suburb pages do not (the only structural difference is the absence of `js/main.js`)~~ — **the
   hypothesis is REFUTED and the isolation ends in a bound, not a cause (wave 22, `24` §5–§6): injecting
   `main.js` into `/prigorody/` leaves it 0/0/612, route-aborting it on `/` leaves 600/726/598, and the last
   remaining structural candidate — the route's unique inline capture-phase `wheel`/`touchstart` listeners
   and their `mc-fast-init` block — was ablated in flight against a byte-identical rewrite control with no
   change. Excluded: `main.js`, the overlay, computed overflow, the runtime rule set,
   `overscroll-behavior-y`, the inline listeners, the fast-init class**; ~~re-measure Cache Storage across two builds to turn
   the W18-1 mechanism into an accumulation measurement~~ — **void (wave 21, `23` §4): W18-1 is withdrawn, so
   there is no mechanism to accumulate; Cache Storage was instead censused at runtime (1 store, 24 entries,
   1 147 815 B, 24/24 exact hits)**; take the School side of the `aria-modal` inversion
   if a School clone becomes available; adjudicate MC-05 (the 312×22 px `<summary>`), the one CALIPER row
   ANVIL has not touched; and re-run the coverage sweep at 360 px and 412 px if the owner wants the band
   quoted across the real device population rather than at 320/390.
11. ~~Take the School side of the `aria-modal` inversion; adjudicate CALIPER MC-05~~ — both done (wave 19, `21`),
   discharging two of item 10's remainders, together with the first full adjudication of the CINNABAR intake.
   What made the difference was instrument discipline of a specific kind: installing axe-core from the registry
   so a peer's node counts could be reproduced independently rather than re-argued; filtering targets by
   hittability instead of by rectangle, which removed 29 phantom 2.5.8 violations; and walking ancestor chains
   instead of reading computed opacity, which turned a "no-JS concealment" suspicion into a `display:none`
   duplicate-suppression rule that has nothing to do with JavaScript. Two of the wave's results corrected ANVIL
   or a peer's *method* rather than a number (the `incomplete` denominator, the withdrawn `cancelable`
   witness). A peer wave landed mid-flight and was
   adjudicated in the same commit: PROBIT wave 19 (`d45acdf`), whose §5 contradiction of an ANVIL
   wave-17 claim was tested rather than accepted and did not survive its own line citation, while its
   measurement, its recommendation and its «16 files» all reproduced (W19-8). KESTREL's Cake and School
   packages landed in the same window and were scanned for overlap: no ANVIL claim is contested there, so
   nothing was adjudicated and a §C row records that fact rather than leaving it implicit. Its one
   optional remainder that had new grounds waiting — the CINNABAR handoff row — was taken up in wave 20
   (item 12). Optional
   remainders (only
   with new grounds): extend the 2.5.8 census past the
   circle-versus-box test to the full wording (circle-versus-circle between undersized targets) and evaluate the
   essential/equivalent exceptions systematically; resolve or bound the `incomplete` contrast set on
   `/meringue-roll/`, `/` and `/svadebnye-torty/` so CINNABAR's light-contrast row becomes closable; measure
   ~~touch modality on both sites, still never done in nineteen waves~~ — **done (wave 22, `24` §4, §9:
   divergence 0 on Cake's 30 routes and on School's 20 banner routes)**; and re-run the School geometry with
   webfonts available, if a font-faithful path ever exists in this sandbox.

12. ~~Adjudicate `CINNABAR-MC-HANDOFF-LONG-001` with a cart + messenger harness~~ — done (wave 20, `22`),
   together with PROBIT wave 15's cart-capacity defect, because the two turn out to be one flow: the
   capacity walk produces the longest *ordinary* order the site can send, so measuring it and the
   handoff ladder in one harness answers both. The harness was the point — `window.open` intercepted
   before navigation, `leadHandoff` **wrapped rather than replaced** so a suppressed `dataLayer` push is
   distinguishable from a call that never happened, clipboard reads, and `fitCartWhatsAppUrl` replayed
   in Python off the peer's own stored texts after the replica proved itself by rebuilding CINNABAR's
   recorded 1 917 exactly. Three things only a real-input harness could have shown: the visible-button
   caveat that capped the peer's confidence does not reproduce with a real mouse (W20-5); the budget is
   the *encoded* URL, so the ceiling is ~800 characters of order text and the two fallback tiers are
   worth 52 of them (W20-6); and the *success* path — which no direct-call scenario reaches — leaves a
   `role="status"` region asserting a failure that has just been resolved (W20-7). The wave also
   corrected a peer's fix rather than only its numbers (W20-4: the proposed patch imports the dead
   branch it retires and repairs half the divergences it tabulates), and closed two suspicions as
   non-defects after measuring them (the refusal panel is genuinely visible; ANVIL's own
   `#calcPanelBackdrop` blocker was probe ordering). Optional remainders (only with new grounds):
   ~~measure the touch modality that nineteen waves have never touched, on both sites~~ — **done (wave 22,
   `24`)**; decide with the
   owner whether W20-1's two ceiling idioms should converge before anyone writes a target-size or
   disabled-state gate that would have to pick one; extend the handoff ladder to the Telegram side,
   which this wave measured only as an escape (24 characters, no `?text=`) and never as a carrier;
   ~~and re-measure the dock-reveal gate (W20-8) with a finger rather than a mouse, since its asymmetry
   between touch and keyboard is exactly the kind of claim a `hasTouch` emulation cannot settle~~ — **done
   (wave 22, `24` §8): W20-8 holds under a finger (7 drags to `scrollY 3395`, still 0/5 hit-test points,
   identical to wheel and PageDown; one tap on `.calc-type-card` opens it), and the asymmetry is resolved
   exactly — `#calcCollapsedBar` is `tabindex="0"`, `visibility:visible`, `checkVisibility() true`,
   `pointer-events:none` with 21 of its 94 px inside the viewport, so hit-testing cannot see it while the tab
   order contains it at press #110 of 301. ANVIL's own 80-press result is withdrawn as a false negative
   produced by the probe's cap (§A50)**.

13. ~~Adjudicate PROBIT wave 13 (PWA) and re-audit ANVIL's own W18-1~~ — done (wave 21, `23`), which discharged
   the last un-audited PROBIT Cake file whose subject ANVIL had already touched, and turned the exercise into a
   self-correction: the peer's asset table confirms row for row under two independent methods, its §2 invariant is
   real but enforced by a build gate the peer did not cite, and its only defect fails three ways at its own declared
   anchor (wrong revision's `CACHE_NAME`, wrong stamp range, a fix already shipped in a stronger form). The
   decisive move was separating SOURCE from BUILT for `sw.js`: the same separation withdrew ANVIL's W18-1
   (649.5 KB «never serveable» → 24/24 exact cache hits at runtime) and produced the two current defects the wave
   offers the synthesis (W21-5 offline 200-with-home-document on every non-precached route, including two routes
   that do not exist; W21-6 offline `/gallery/` a frame with no content and an uncacheable cross-origin
   stylesheet), plus two design gaps (W21-4 239 146 B / 20.8 % of the store is hero art a mobile viewport never
   requests while the mobile LCP image is absent from `PRECACHE`; W21-3 the generation rotates on 14 of 16
   versioned entries) and one asset defect a header read cannot see (W21-2 the `maskable` icon is byte-identical to
   the `any` 512 icon with 0 px of safe-zone padding). Optional remainders (only with new grounds): measure the
   desktop viewport, since W21-4 inverts there and no desktop number exists in twenty-one waves; run an actual
   install/Lighthouse PWA audit, which neither package has done; measure a cold install → offline path with no
   prior online paint, the one scenario where W21-4's missing LCP image bites and which wave 21 could only infer;
   enumerate the gallery's 44 works offline rather than capping at eight failures per route; and test the offline
   fallback with a real router-level disconnect rather than `setOffline(true)`.
14. ~~Measure the touch modality on both sites, and settle MC-06's mechanism~~ — done (wave 22, `24`), which
   closed the boundary three separate documents had left open (doc `22` §17 and the closing sections of both
   CALIPER comments) and turned into two self-corrections plus one withdrawal: ANVIL's 80-Tab dock result is a
   false negative from a probe cap smaller than the page's 301 focusables (§A50); doc `22` §14's two
   `css/final-fixes.css` anchors are closing braces at the audited revision; and the «proximate wheel
   blocker» label on `overscroll-behavior-y:none` is withdrawn while the counterfactual behind it stands
   (§A30). The wave also filed the consent-semantics finding that the fail-closed default is pre-written *and*
   pre-rendered as selected, so a refusal cannot be told from a non-decision in storage (§A49), and measured
   the School half of the inversion with the same instruments (§A51). Optional remainders (only with new
   grounds): attribute the 25/5 split by a product-side markup bisect of the five hold-outs, the one
   instrument ANVIL cannot run without editing product files; measure the same five routes on a real device,
   since inertial scrolling, rubber-banding and `touch-action` handling differ from headless Chromium and a
   real finger may diverge where this harness found 0 divergence; explain the two cells that run the other
   way (hiding the overlay on `/` turned a leak into a block; the third consecutive wheel on
   `/prigorody/murino/` did not scroll); ~~extend the dismissal census from 8 routes to all 30~~ (done,
   wave 24, `26` §2 + §A59: 90 cells, 76 dismissals, 0/90 storage writes, post-dismissal wheel equals
   the granted wheel 76/76, wave 22's 24 cells reproduced 24/24 — and the extension exposed §A55–58);
   and re-run the
   School decision cells across more of its 169 consenting routes rather than the 2 measured.

16. **The consent wall's geometry, its two drifted CSS copies, and the mobile reopen path dissected
    over all 30 routes** (wave 24, `26`): four box heights with identical content, the blanket
    `section` rule that owns 16 of them (ablated 46 px in both directions), the 19/11 split between
    `css/v20-fixes.css` and the `#milovi-consent-fallback` string with measured typographic drift, the
    relocation of the reopen control into `#mcSheet` (demonstrated end-to-end on 3 of the 17 shell
    routes, censused on all 17), the two dead ends (`/certificates/`, `/call/`), and a 23 px consent
    touch target on 8 routes. Both §E remainders that asked for population-size censuses are
    discharged (§A59). Optional remainders (only with new grounds): re-run the four acceptance tests in
    §A55–58 after any product-side fix, since each is one committed probe away; measure the wall above
    768 px, where the blanket `section` rule does not apply and the box is expected — not measured — to
    be uniform; ask a keyboard and a screen reader whether `#mcPrivacyRow` is reachable and announced
    as a dialog opener on the 17 shell routes (this wave measured its presence, labels, ARIA attributes
    and geometry, not its focus order); test whether `/call/`'s dead end persists at desktop width,
    where no footer host exists at any width; force the `ensureUiAssets()` gate's failure mode (link
    present, sheet not fetched) to see whether a route can end up with neither copy of the wall's CSS;
    and ablate the residual 424↔433 child-height difference (H2 34 vs 28, P 109 vs 118) individually
    rather than attributing it to the two CSS copies as a pair.

## F. Boundaries honoured

Product repos read-only; no publications/deletions/provider writes; no credentials or secrets in
AuditRepo; counterfactuals lived in /tmp copies; retention respected (no full LHRs committed,
summaries only); one cumulative PR per wave (#627 waves 1–16, #636 waves 17–18, #641 wave 19, #643 wave 20,
#645 wave 21 — all merged; wave 22 opens its own); validator `scripts/validate_audit_repo.py` PASS
(exit 0) at every commit.
