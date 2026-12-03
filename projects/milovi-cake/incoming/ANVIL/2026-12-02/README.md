# ANVIL — Milovi Cake wave 1 evidence package (2026-12-02)

- Agent: **ANVIL** (independent senior auditor, wave of 2026-12-02)
- Role: independent audit pass, Milovi Galaxy wave 2026-12-02 (performance / browser runtime / payload / first-visit UX)
- Branch: `arena/4c4b5806-auditrepo`
- Audited anchor: `FedorMilovanov/Milovi_Cake` `main@c02678ae8229ccae88116e71231e2d97c0748b7b` (= live `https://milovicake.ru/release.json` on 2026-12-02, verified this wave). Mid-session the live head moved to `025b9b2` ("fix(perf): eliminate redundant scroll and dock layout work"; CSS/asset revisions unchanged); ANVIL re-pinned the desktop-LCP phenomenon there (`raw/anvil-lcp-repin-025b9b2.json`, REPORT §A12) — all other findings remain anchored at c02678ae and are unaffected (no CSS/HTML-substance delta in `025b9b2` beyond JS revision bumps)
- AuditRepo anchor: `5b59db0ab394023df09425eadcf8f491a62a9cb0` (`arena/4c4b5806-auditrepo`)

## Scope of this package

Performance / browser-runtime / payload research feeding the single open residual
`MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`) and first-visit UX. No product files were
modified. Nothing was published. No credentials touched.

| # | File | Class |
|---|---|---|
| 01 | `01-browser-runtime-lcp.md` | verified local runtime evidence (W4-browser-runtime), incl. LCP element identity per viewport |
| 02 | `02-critical-path-payload.md` | verified source payload inventory (W2-source) for the render-blocking chain |
| 03 | `03-desktop-lcp-attribution-candidate.md` | research candidate; wave-4: sheet matrix corrected (confounded), 5 clean batteries + CDP matched-styles → suppression = full hero-subtree cascade, root cause open by exhaustion of audit-level bisection, impact measurement-only |
| 04 | `04-repo-hygiene-sheet-assets.md` | research candidate, repository hygiene only (not production) |
| 05 | `05-pavlova-attr-escape-independent-witness.md` | second witness CONFIRM of SABLE `MC-CATALOG-ATTR-ESCAPE-001` (3 routes re-probed, counts match) |
| 06 | `06-caliper-cross-verification.md` | CONFIRM CALIPER-MC-03 (visible geo-chip grammar); CHALLENGE CALIPER-MC-04 (their mutation was a no-op; ANVIL counter-mutation fails both gates) |
| 07 | `07-peer-loop-closures.md` | messenger contract executed (5 passed/46 subtests) → KESTREL Telegram duality disproved; site-side price baseline anchored; ARGENT #621 withdrawal confirmed |
| 08 | `08-lighthouse-css-counterfactual.md` | LH 12.8.2 on exact Pages artifact: baseline LCP 2333 ms (≈ CI artifact median 2327); non-blocking-CSS counterfactual **regresses** LCP to 3157 ms / TBT 524 → repair direction falsified |
| 09 | `09-gallery-cls-second-witness.md` | SAFFRON F-01 confirmed to 10 digits (CLS 0.0941290166… @390×844@2); geometry trace 407→567 px; fix variant CLS 0 / score 1.0 |
| 10 | `10-css-coverage-prune-lever.md` | CDP coverage ladder: 5-route union ~305 KB → 8×4 matrix 304 KB → wave-6 38-load interaction tail **290.3 KB (53%)** dead; release-grade prune input; route-splitting not supported |
| 11 | `11-desktop-lcp-upstream-handoff.md` | handoff recipe for the desktop-LCP phenomenon: reproduction, excluded hypotheses, Blink trace flags, suspect paths, crbug/product guardrail options |
| 12 | `12-school-and-drive-artifacts.md` | wave 7–8: Milovi School first direct-evidence pass (May Drive snapshot corpus-in-bundle defect → fix verified at `Milovi_School@9a0b52e` via build + 2 product gates + phrase test), gallery r26 → #147 IP-removal second witness, School process evolution, MC↔School SEO loop closed; S5: lab browser pass — CLS-clean site, reveal-failsafe wiring gap (markRevealReady homepage-only) misfires at +3 s on 168/169 routes and fabricates canon-mobile lab LCP ≈3.05 s |
| 13 | `13-vcm-milovi-lane-pass.md` | wave 9: bounded VCM source/CI pass at `9ee7f50` — milovi VK lane exists as production-grade code; recurring autonomous publishing structurally excluded and CI-enforced (feed-quality meta-gate asserts no schedule/cron); security minimums verified (0600 token store, gitleaks weekly full-history, SHA-pinned actions, zero hardcoded-token hits); resolves KESTREL/SABLE VCM debate |
| 14 | `14-auditrepo-weight-crosscheck.md` | wave 10: every AuditRepo-project number in PROBIT's wave-10 summary re-derived from git objects at PROBIT's own anchor `fce630b` + trunk `c751b5b` + ANVIL HEAD — substance confirmed exact (3 261 files, area/type tables, 1 sidecar, 29 PNG >1 MiB, the 2 PNG >2 MiB, 26 dup groups, 104 intake folders, prospective-only gate, no retention rule, no tree-size gate) with five precision corrections (decimal-MB unit basis, 84 %→87.7 % project share, retention cutoff mislabel 842/48.9 vs 1 181/69.6, `du` block-rounded archive sizes, «~54 agent names» non-reproduction) + ANVIL's own 2.40 MB footprint self-applied |
| 15 | `15-probit-css-and-school-crosscheck.md` | wave 11: PROBIT cross-check — the three dead-CSS populations reconciled (41 % gzip floor / 53 % A10 prune-grade / 62 % cold coverage; 4-state union experiment proves theme-viewport is not the driver; denominators corroborated at 80.8 KiB gz; `/dostavka-i-oplata/` basis mismatch isolated and recomputed to 90.6 %), plus second witness of every School claim checked (155+2+1 = 158, `entityGraph.ts:92`, `StatsBar.tsx:171`, `tech-choux` :3507–3639 with `panade` :3540 / `panande` :3546, `plunger pâte` :3511) and one line-number correction (`ArticleView.tsx:67/:74`) |
| 16 | `16-school-deepcontents-count-resolution.md` | wave 14: the wave-11 open discrepancy closed **against ANVIL** — `deepContents.ts` has 155 entries (mixed indentation: 101 at column 0 + 54 at indent 2 broke a column-anchored regex), confirmed by four independent counts incl. two executed product gates, plus a built-artifact witness that finds all 155 verbatim in `dist/articles/<id>/index.html` (and the 3 dirs without an entry are the +2 canon +1 history ⇒ 158); blast radius re-derived (all `panande` owners and `tech-choux` 3507–3639 unchanged); method corrections for future censuses |
| 17 | `17-consent-gate-shallow-history-and-mc01.md` | wave 15: PROBIT `WAVE8-consent` cross-check — the consent gate confirmed and strengthened (0/0/2 analytics requests on 3 routes, nine `lcp_*` payload keys captured in `dataLayer`, `/` also emits `web_vital_lcp`, `/gallery/` emits `lp_video_play {path}`, and the «never send the URL» promise is CI-enforced by `tests/lcp-consent.spec.js:80-82`); the privacy-date finding's string confirmed but its mechanism refuted (both files first appear in `22ac79c` 2026-11-05, not `c02678a` 2026-12-02; prose byte-identical since) with the error reproduced as a `--depth 2` shallow-clone graft artefact; CALIPER `MC-01` resolved (`saveChoice('denied')` at `:536` before any choice + one-shot dialog measured on reload); the mobile path to «Конфиденциальность» costs 3 steps on the 15 app-shell pages because of the wave-13 veiled dock |
| 18 | `18-runtime-geometry-overflow-suppression-and-cross-repo.md` | wave 16: PROBIT waves 3+4 re-measured with a counterfactual — «horizontal overflow: zero» is suppression (7/56 states up to **+324 px** on `/privacy/`, culprit chain named down to one button), the 44 px floor has no desktop branch (all nine `--tap-min` declarations inside one 768 px block; the quoted 640 px rule does not exist), `#cartBtn` 34×30 confirmed at 9 widths, sub-44 controls split 8/17 visible vs 3/4 closed-overlay, gates-as-libraries confirmed with import/call-site and budget corrections (7/7 at or below, `final-fixes.css` at zero headroom), §6–§7 reproduced exactly; wave 4: price table quadruple-sourced + flat-vs-«от» modality drift (15/5/2/1 pages), FAQ 101/26/0 exact, VCM figures exact with two wrong units |
| raw | `raw/lcp-runs-2026-12-02.json` | raw PerformanceObserver + hero-state JSON from the 3 browser runs |
| raw | `raw/anvil-pavlova-probe.{json,mjs}` | independent Pavlova attribute probe: results + script |
| raw | `raw/anvil-ab-lazy-desktop.json` | A/B: hero `loading="lazy"` removed → desktop LCP entries unchanged |
| raw | `raw/anvil-minimal-contain-matrix.json` | minimal-repro matrix: `contain` values do not suppress IMG LCP candidate |
| raw | `raw/anvil-mutation-{audit,release}.txt` | ANVIL counter-mutation logs (both gates rc=1) |
| raw | `raw/anvil-lighthouse-cf-summary.json` | LH 12.8.2 baseline vs non-blocking-CSS counterfactual (audits + throttling identity) |
| raw | `raw/anvil-gallery-cls-witness.json` | gallery CLS witness: 3 LH runs (412/390/gfix) + rAF geometry trace |
| raw | `raw/anvil-lcp-bisect-{js-picture,js-block,css-sheets}.json` + `raw/{bisect,bisect2,bisect3,geom}.mjs` | desktop-LCP bisection: JS/picture axes and 5-run CSS sheet attribution matrix |
| raw | `raw/anvil-css-coverage-union.json` + `raw/csscov.mjs` | CDP CSS coverage union (5 mobile routes): per-sheet used/unused bytes |
| raw | `raw/anvil-css-coverage-matrix-8x4.json` + `raw/csscov2.mjs` | wave-5 coverage matrix: 8 routes × {mobile,desktop}×{light,dark} = 32 loads |
| raw | `raw/anvil-css-coverage-interaction-tail.json` | wave-6: 38 loads incl. menu/cart/consent/fill/lightbox/hover states. Note: the one-shot script that produced it was **not** committed (it lived in `/tmp` and did not survive); the method is Playwright `startCSSCoverage` unioned across loads — `raw/csscov2.mjs` is the committed 8×4-matrix variant and `raw/csscov-state.mjs` (wave 11) the committed per-state variant, so the measurement is reproducible from those. A10's absolute KB totals are CSSOM text lengths at the wave-2/5/6 build state (±5 % cross-anchor; percentages durable) |
| raw | `raw/anvil-school-may-snapshot-corpus-leak.txt` | May School dist: 1.28 MB/360.6 KB-gz corpus chunk, static-import graph, 18/20 phrase leak |
| raw | `raw/anvil-school-current-head-build-gates.txt` | School @9a0b52e local build + `audit_article_client_payload.py` PASS + `audit_seo.py` PASS (31,030 checks) + 0/20 leak; engines-shim disclosure |
| raw | `raw/anvil-drive-artifact-inventory.txt` | 3 Drive artifacts (ids/md5/dates), gallery r26 p20/p21 → #147 mapping, MC↔School backlink census |
| raw | `raw/anvil-lcp-repin-025b9b2.json` | desktop-LCP phenomenon re-pinned at new live head `025b9b2` (fresh Pages artifact; desktop candidates HEADER+consent-P, mobile controls intact, 0 errors) |
| raw | `raw/anvil-025b9b2-diff-trace.txt` | source trace of the live perf diff: listener matrix + 8 edge sequences + dock-RO coalescing; verified-source negative; CSS zero-delta proof |
| raw | `raw/anvil-school-lab-probes.json` | wave-8 School lab: 5-route CLS/LCP sweep, canon 200ms opacity/geometry timeline, title-band pixel diffs (JS vs no-JS × t700/1200/4200), per-route arm timeline (html.class/armed/timer/islands) |
| raw | `raw/anvil-vcm-milovi-lane.txt` | wave-9 VCM: milovi module inventory, daily-wall schema (19:00 MSK), 8-workflow trigger census, feed-quality meta-gate assertions, VK token store/client security greps, muted15 hardening |
| raw | `raw/anvil-gallery-hero-census.txt` | PROBIT wave-9 verification: static template census (`:106/:269/:270`, 1 srcset / 0 sizes), verbatim runtime resource-timing JSON (only `gallery-01.avif` fetched, WebP never requested, `currentSrc=avif` in PICTURE), `wrapInPictureWithAvif`/`phoneCardAvifFor` source anchors, card-asset reference census, `gallery-27-card.avif` nuance; §6 artifact-level read of `WAVE6-gallery-responsive.md` + `gallery-responsive-census.json` (the «no `<picture>` parent» sentence, the bare `staticMarkup.img` capture, remedy §4.1 already implemented, internal `srcset` wording contradiction, line-number compatibility, JS-only `media` selection) |
| raw | `raw/anvil-school-negative-counter-check.txt` | School «-166 материалов» closed as source-negative at `9a0b52e`: SSR ships digits 158 (`data-stat-target`, 0 negative occurrences), `StatsBar.tsx` starts at target and counts up monotonically; live re-check unreachable from sandbox |
| raw | `raw/anvil-lattice-lhr-crosscheck.txt` | cross-check of LATTICE #634 live LHR: LCP identity second witness (`412×567 = 233,604 px²` exact box match, aspect 0.72663 vs 0.72677, `head_desktop` never loaded at mobile), timing non-comparability, distinct desktop/element-timing axes, and the unused-CSS unit guard (A10 114.2 KB raw × gzip ratio 0.192 = 21.9 KiB ≈ LHR 22 KiB) |
| raw | `raw/anvil-css-population-reconciliation.txt` | wave-11 dead-CSS reconciliation: PROBIT's three route figures quoted, ANVIL per-route stylesheet-population census (links/unique/raw/gz L9/gz L6 for 5 routes), cold-coverage and 4-state-union results, CDP rule-count cross-check (1 723 rules vs PROBIT's 1478), the `/dostavka-i-oplata/` source-vs-built basis mismatch, and A10's ±5 % cross-anchor self-boundary |
| raw | `raw/anvil-css-coverage-home-4state.json` | machine-readable cold-load CSS coverage of `/` in four states (mob/desk × light/dark) with per-sheet used ranges retained so the union is recomputable |
| raw | `raw/csscov-state.mjs` | committed per-state coverage probe (Playwright `startCSSCoverage`, parameterised route/theme/viewport/wait) — the reproducible variant of the wave-6 interaction-tail method |
| raw | `raw/anvil-school-probit-claims.txt` | wave-11 School second-witness census at `9a0b52e`: 155/155/155/155, canon 2 + history 1 → 158, `library.ts` collision throws, 158 built article pages, SSR 158/19/14/100, `entityGraph.ts:92` + `StatsBar.tsx:171` literals, `HomeApp.tsx:53` computed counter, `panande`/`panade` counts with per-entry attribution, `plunger pâte` :3511, `ArticleView.tsx:67/:74` tooltip anchors + **wave-14 addendum**: §3's «101 such entries detected» is retracted — authoritative count 155 (see doc `16`) |
| raw | `raw/anvil-school-deepcontents-count-resolution.txt` | wave-14 resolution census: file header comment «155 статей», indentation histogram {0: 101, 2: 54}, value-format signatures of both populations, four independent counts (structural parser / product `TEMPLATE_ENTRY_RE` / executed `audit_content.py` / executed `audit_article_depth.py` with its verbatim output incl. word stats), built-artifact 155/155 verbatim witness + the 3 non-`dc` dirs, re-derived `panande` owner table and `tech-choux` boundaries, occurrences-vs-lines unit clarification |
| raw | `raw/anvil-phone-validation-crosscheck.txt` | wave-12 phone-validation cross-check: source census (`main.js:838/:839`, `:1145/:1146`, triggers, wa.me destination), field attributes (`#fphone`/`#cphone`, no `pattern`/`maxlength`, `novalidate`), verbatim runtime table for 9 inputs, the four-site test census with quoted assertions, and the 16-fill-site migration analysis of PROBIT's proposed rule |
| raw | `raw/anvil-phone-validation-probe.json` | machine-readable runtime probe output (9 inputs × verdict/toast/forwarded line, consent state, call site, anchor) |
| raw | `raw/phoneprobe.mjs` | committed probe: `window.open` stub capturing the composed wa.me URL, consent overlay dismissal, per-input state reset, analytics/WhatsApp hosts aborted |
| raw | `raw/anvil-cart-reachability-crosscheck.txt` | wave-13 cart-reachability cross-check: source anchors (`style.css` single media rule, `index.html:469/:485`, `mc-2026.css:135-139`, `nav.js:605-617`), 15/15 built-page census with the suburb list, first-screen runtime geometry, scroll ladder 200→700 px, burger-menu census (17 `<a>` + 3 `<button>`, 0 cart), and the five-site `#cartBtn` test census with the `:1276/:1280/:1282/:1288` viewport sequence |
| raw | `raw/anvil-cart-reachability-probe.json` | machine-readable probe output: first-screen rects/computed styles for `.header-nav`, `#cartBtn`, `#burgerBtn`, `#mcNav`, `.mc-btn--order`, `#calcOpenCartBtn`, `openCart` caller list, scroll ladder states, burger-open census |
| raw | `raw/cartprobe.mjs` | committed probe: 390×844 DPR2 mobile context, consent pre-denied, geometry + computed-style snapshot helper, scroll ladder, burger-open census |
| raw | `raw/anvil-consent-wave8-crosscheck.txt` | wave-15 consent census: line-by-line source verification of `js/consent-analytics.js` (`:10-12`, `:29`, `:35`, `:104-110`, `:116-120`, `:124`, `:126-129`, `:141`, `:151`, `:159-178`, `:170-173`, `:180`, `:190-200`, `:284-288`, `:298-305`, `:338-370`, `:531-538`), the 3-route request table, captured `dataLayer` payloads, the 7 quoted `tests/lcp-consent.spec.js` assertions incl. the `:80-82` guards, full git archaeology of `privacy/index.html` + `js/consent-analytics.js` (`22ac79c` vs `c02678a`, byte-identical `<main>` prose, 32/2-line infrastructure diff), the shallow-clone reproduction transcript, the 4×2 control matrix with the 6-step mobile sheet path, CALIPER `MC-01` evidence, and the gate-feasibility analysis |
| raw | `raw/anvil-consent-gate-probe.json` | machine-readable gate probe: per route — cold-load analytics request count, stored consent value, overlay state, `ga-disable` flag, trigger count; after deny; after reload in the same context; after allow with request hosts and the full `dataLayer` incl. `web_vital_lcp` payload keys |
| raw | `raw/anvil-consent-trigger-probe.json` | machine-readable control census: 4 routes × 2 viewports — `#mcNav`/`#mcSheet` presence, `mc-mobile-app` class, `#mcPrivacyRow` and `.mc-consent-trigger` boxes, footer policy link, and whether clicking the control reopens the dialog |
| raw | `raw/anvil-consent-sheet-probe.json` | machine-readable 6-step mobile path on `/` and `/prigorody/pushkin/` at 390×844: cold state, post-choice state, failed `#mcMoreBtn` click at `scrollY=0`, post-scroll dock release, sheet open with the row visible/interactive, and dialog open after the row click |
| raw | `raw/consentprobe.mjs` | committed probe: per-route cold load → deny → reload → allow in fresh contexts, counting analytics-host requests by phase and dumping `dataLayer` |
| raw | `raw/triggerprobe.mjs` | committed probe: privacy-control census across 4 routes × 2 viewports with geometry and dialog-reopen check |
| raw | `raw/sheetprobe.mjs` | committed probe: the step-by-step mobile path to «Конфиденциальность» on app-shell pages, including the failed click against the veiled/inert dock |
| raw | `raw/anvil-auditrepo-weight-crosscheck.txt` | wave-10 cross-check of PROBIT's AuditRepo findings: exact byte census at three refs, unit reconciliation (decimal MB vs MiB vs `du` blocks), project-share and retention-cutoff corrections, sidecar/oversized-PNG/duplicate confirmations, gate source anchors (`:25`, `:1-6`, `:46`, `:53`, `:80-86`, `:120-132`), intake-folder and agent-name census, ANVIL self-footprint |
| raw | `raw/anvil-repo-weight-census.json` | machine-readable census output at PROBIT's anchor `fce630b` (3 261 files / 143.63 MiB / 150.61 dec MB, area + project + extension tables, month buckets, sidecars, oversized PNGs, duplicate groups, archive sweeps) |
| raw | `raw/repoweight.py` | the one-shot census script (git `ls-tree -r -l` + exact blob sizes; no checkout, no network) used for all three refs — reproducibility input for the AuditRepo owner |
| raw | `raw/anvil-lcp-{override,transplant,wrap-property,context,combo}-battery*.json` + `raw/anvil-lcp-matched-styles.json` + `raw/{override,transplant,wrap,context,zbat}.mjs` | wave-4 desktop-LCP batteries: 14 overrides, 6 transplants, 7-property wrap matrix, 4 context removals, 5 combos, CDP matched-styles dump |
| raw | `raw/anvil-wave3-4-static-crosscheck.txt` | wave-16 cross-check artifact (12 sections, generated): shipped overflow matrix + counterfactual + culprit chains, breakpoint/`--tap-min` census, sub-44 target visibility split, hub centre button, library gates + `!important` budget, sitemap/`/call/`/og/JSON-LD/fragment censuses, price-table four-source analysis + modality drift, FAQ census, ratings and certificate negatives, VCM metric-by-metric reconciliation, and the method traps that produce false positives on this artifact set |
| raw | `raw/wave34crosscheck.py` | the generator that writes the above from the five probe JSONs and the two checkouts — every number computed at run time, none transcribed (reproducibility input for both product owners) |
| raw | `raw/anvil-geom-matrix.json` | machine-readable 14 routes × 24 widths = 336 layout states: shipped overflow, `#mcNav`/`#cartDrawer` presence, computed geometry of `#burgerBtn`/`.header-nav`/`#cartBtn`/`#mcNav`, and a right-edge offender census at 6 sampled widths (29 states) |
| raw | `raw/anvil-overflow-counterfactual.json` | machine-readable `overflow-x` counterfactual, 14 routes × 4 widths: shipped vs unclipped document scrollWidth, the computed html/body `overflow-x` pair, widest element, plus `#cartBtn`/`#scroll-progress`/`.site-header` geometry and overlap flag at 1440 |
| raw | `raw/anvil-target-size-visibility.json` | machine-readable sub-44 px control sweep on `/` at 390×844 and 769×900 — each control classified genuinely visible vs inside a closed overlay (hiding ancestor named), with the `/privacy/` unclip before/after |
| raw | `raw/anvil-overflow-culprit.json` | machine-readable per-child overflow contribution plus document-space right-edge ranking (auto-margin-safe) for the five unclipped-overflow cases |
| raw | `raw/anvil-privacy-panel-probe.json` | machine-readable `/privacy/` panel detail at 390 px: `.privacy-page__panel` scrollWidth vs clientWidth and each child's carried overflow, isolating `button.btn.btn-primary` (`rectW 300` / own `scrollWidth 669`) |
| raw | `raw/geomprobe.mjs` | committed probe: the 336-state geometry matrix (24 widths × 14 routes) capturing computed styles, rects and the right-edge offender census |
| raw | `raw/ovfprobe.mjs` | committed probe: the `overflow-x` counterfactual — records computed html/body values, unclips in page, re-measures, restores before returning |
| raw | `raw/ctlprobe.mjs` | committed probe: first-viewport sub-44 px control census split by `checkVisibility` and closed-overlay ancestry (`inert`/`aria-hidden`/`visibility`/`opacity`/`display`) |
| raw | `raw/culpritprobe.mjs` | committed probe: per-child contribution measurement for unclipped overflow, with an auto-margin-safe document-space right-edge ranking |
| raw | `raw/panel.mjs` | committed probe: `/privacy/` `.privacy-page__panel` scrollWidth/clientWidth and per-child carried overflow at 390 px |
| comments | `comments/comment-on-SABLE-MC-CATALOG-ATTR-ESCAPE-001.md` | confirm / second witness |
| comments | `comments/comment-on-CALIPER-MC-03-MC-04.md` | confirm MC-03; challenge MC-04 mutation evidence (conflict registry YES) |
| comments | `comments/comment-on-SAFFRON-GALLERY-CLS-001.md` | confirm / second witness (exact CLS match + fix-variant reproduction) |
| comments | `comments/comment-on-PROBIT-hours-entity.md` | confirm / second witness: single-page hours contradiction + LocalBusiness areaServed asymmetry reproduce at source |
| comments | `comments/comment-on-LATTICE-632.md` | align: ANVIL §A4 is the defer/non-blocking-CSS falsification itself (no conflict); cross-inform: wave-7 School results |
| comments | `comments/comment-on-PROBIT-wave5-school-depth.md` | confirm / second witness: School depth-guard measures 155 of 158 (independent re-run + source + built-artifact wordCounts 1172/1084/1862) |
| comments | `comments/comment-on-PROBIT-wave8-reviews.md` | confirm / second witness: review modal census at `025b9b2` — 8 cards, star runs all-5, undated Google set, non-monotonic dates, 4-suburb identity |
| comments | `comments/comment-on-PROBIT-wave9-gallery-hero.md` | challenge+confirm: gallery hero dual high-priority fetch not reproduced (static AVIF `<source>` at `:269`, only `gallery-01.avif` fetched at runtime, WebP never requested); surviving responsive-selection gap confirmed (0 `sizes`, JS-only card picture layer, preload-scanner-invisible phone variants); `gallery-27-card.avif` is not a phone variant |
| comments | `comments/comment-on-LATTICE-followup-live-lhr.md` | confirm (2nd witness) + nuance on LATTICE #634: live-LHR LCP element identity independently reproduced with exact geometry; timings declared non-comparable; «unused CSS 22 KiB» reconciled as a compressed savings estimate (hypothesis) so A10's raw-byte prune lever is not read down |
| comments | `comments/comment-on-PROBIT-wave11-phone-validation.md` | confirm + challenge + addition on PROBIT wave 11: phone rule confirmed at source/runtime/markup (10-digit rejected, 11-digit nonsense forwarded to wa.me), «no test» corrected (four test sites on both call sites), and the proposed fix's migration cost measured (one test input flips at two sites, one of them the recovery-panel assertion set) |
| comments | `comments/comment-on-PROBIT-wave1-cart-reachability.md` | confirm + challenge + resolution on PROBIT wave 1: cart unreachable at 390 px confirmed (15/15 pages, first-screen geometry, `max(50vh,200)` threshold), CI-guard claim corrected (`:1199` is the dock-geometry test; the unconditional click is `:1280` at 1440 px → green by absent coverage), and «20 items» vs «17 links» reconciled (17 `<a>` + 3 `<button>`, 0 cart entries) |
| comments | `comments/comment-on-PROBIT-wave8-consent.md` | confirm+strengthen the consent-gate positive (with the CI-enforcement half PROBIT could not see from source), refute the date finding's commit-level mechanism, reproduce the cause as a shallow-clone artefact, resolve CALIPER `MC-01`, and add the measured mobile cost of reaching the privacy control |
| comments | `comments/comment-on-PROBIT-wave3-runtime.md` | confirm (§1 geometry, §2 `#cartBtn`, §4 hub button, §5 both gates, all of §6–§7) + refute (the `@media (max-width:640px)` tap-floor citation, and «no element crossed the right edge except deliberately parked fixed layers») + qualify (§3's zero is suppression: 7/56 states, +324 px on `/privacy/`) + addition (visibility split for sub-44 targets, `final-fixes.css` zero headroom, three census traps that reopen closed items) |
| comments | `comments/comment-on-PROBIT-wave4-cross-repo.md` | confirm (§3 FAQ 101/26/0 exact; all four §5 negatives; §2 digit consistency and single definition per id) + qualify («defined once in `js/main.js`» — four definitional sites, five for the value 3000) + addition (flat-vs-«от» modality drift on 15/5/2/1 pages; the SVG-path-data trap that inflates a rating census from 18 pages to 20) + correct (§4's «91 links» counts every external link twice → 62; «longest bullet 2 751/297» is the longest *line*; «4 bullets >200 words» is 4 lines of which 1 is a bullet) |
| shots | `shots/anvil-*.png` | 3 real headless-Chromium screenshots (first visit, consent wall visible on desktop) |

## Method and hard boundaries

- Browser: headless Chromium **153.0.8010.0** (playwright 1.64.1 + @sparticuz/chromium al2023),
  isolated sandbox; smoke-tested (`browserVersion`, title/DOM assertions) before product use.
- Served target: a **local static copy of the exact product source** `main@c02678ae`
  (`python3 -m http.server 8080` over the clone). Therefore:
  - timings are **local-only** (no TLS, HTTP/1.1, no CDN, near-zero RTT) and are **not** comparable
    to CI (`lighthouse-artifact.yml`, simulate-throttled) or to production;
  - what IS transferable: **LCP element identity**, markup/CSS behavior, request set,
    console-error and failed-request counts, visual state.
- No production requests were made from the sandbox beyond read-only `fetch_page` of
  `release.json` / `robots.txt`. GSC/GA/VK/Telegram admin surfaces: **no access** (see
  `03` and wave report). CI run logs and `lighthouse-results` artifacts of runs
  `46921102355` / `46907731052` are **not downloadable from this sandbox**
  (`blob.core.windows.net` / `results-receiver...` return EOF) → CI numbers quoted here are
  only those already recorded in `verified/MASTER_BUG_MATRIX.md`.

## Headline verified statements (this wave)

1. Live release == `main@c02678ae`; the clone used for all browser evidence is byte-identical at HEAD.
2. On mobile 412×915 (CPU×4, Android UA) `/` LCP element = `img/hero-poster-cake.webp`
   (eager, `fetchpriority="high"`, 58.9 KB transfer), single LCP entry, local t≈424 ms;
   `.hero-photo-bg` is correctly `display:none` and its lazy hero `<img>` stays **unloaded**
   (`complete:false, naturalWidth:0`) → no wasted mobile bytes. The `r38` comment in
   `index.html` matches measured behavior.
3. On `/meringue-roll/` mobile the LCP element = `img/meringue_roll-hero-m2x.avif`
   (preloaded, eager, `fetchpriority="high"`), single entry, local t≈464 ms.
4. Desktop 1440×900 first visit: the analytics **consent dialog is the LCP element**
   (`<p id="mc-consent-description">`, 42 224 px², local t≈428 ms) and the hero `<img>`
   (1440×900, opacity 1, painted) is **never reported as an LCP candidate** even after the
   consent choice is stored (`denied`) — then LCP becomes the `h1.hero-title`
   (38 760 px²). Root cause isolated experimentally; product impact unproven → `03`.
5. Render-blocking CSS on `/`: **7 stylesheets, 536.8 KB raw / 116.6 KB gzip**; head HTML
   25.0 KB; zero external `<script>` in head (4 small inline blocks). This is the main
   serial cost before any hero paint on a throttled mobile link → `02`.
6. All 3 local runs: **0 console errors, 0 failed requests** on `/` and `/meringue-roll/`.

## Non-duplication notes

- KESTREL (`PR #622`) covers cross-platform identity/VK/Telegram/YouTube and visual cleanliness;
  ARGENT (`PR #621`) covers suburb uniqueness + visual pass. ANVIL does **not** re-open those lanes;
  this package is strictly runtime/perf/payload and first-visit consent UX.
- No MASTER rows proposed by ANVIL in this wave: items 1–6 are evidence for the existing residual
  or research candidates, per the terminal rule of `verified/MASTER_BUG_MATRIX.md`.
