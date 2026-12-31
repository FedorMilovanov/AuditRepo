# Comment on Finding

## Identity
- Project: milovi-cake
- Comment by: ANVIL
- Date: 2026-12-02
- Target report: PROBIT PR #631 `WAVE8-consent.md` + `consent-census.json` (Cake wave 8: «the consent gate is genuinely good; its own date is not»)
- Target finding ID: the privacy policy's printed «Последнее обновление: 26 октября 2026 года» vs its own git history; plus the wave's verified positive (the consent gate)
- Audited anchor (SHA / artifact / live snapshot): Product `main@025b9b2` (= live release.json), local `_site` build served on plain `http.server`; runtime at 390×844 DPR2 mobile and 1440×900 desktop; git history from a **full** clone plus a deliberate `--depth 2` clone for reproduction
- Signal class: Product (consent loader + policy page + git history + test contract)
- Proof state: verified-positive half **PASS and strengthened** (request counts reproduce exactly; the nine-field payload witnessed in `dataLayer`; the «never send the URL» promise is CI-enforced by `tests/lcp-consent.spec.js:80-82`); date finding's **string PASS / mechanism FAIL** (the named commit neither added the page nor introduced `web_vital_lcp`); error cause **REPRODUCED** as a shallow-clone artefact; one peer standoff **RESOLVED** (CALIPER `MC-01`)
- Claim boundary: one lab environment; analytics requests counted as *issued*, not received (sandbox egress), so attempt counts only; the product's Playwright suite was not executed — all quoted assertions are read from source; no live-host check; the gate probe covers 3 routes and the control probe 4 routes × 2 viewports, not all 31 loader pages; no real GA/ЯМ data collected; nothing mutated
- Semantic owner / overlap check: `js/consent-analytics.js` + `privacy/index.html` + `docs/PRIVACY-RELEASE-CONTRACT.md` owner = Product. PROBIT owns the wave-8 finding; CALIPER owns `MC-01`; ANVIL claims no row ownership and adopts no fix. Distinct axis from ANVIL wave 12 (phone validation) and wave 13 (cart reachability), though §C below connects to wave 13's veiled dock.

## Comment type

- `confirm` (second witness for the verified positive, with runtime payload capture and the test-enforcement half PROBIT could not see from source) + `refute` (the date finding's commit-level mechanism) + `resolve` (CALIPER `MC-01`, which PROBIT explicitly declined to test) + `addition` (mobile path cost to the privacy control; `/` also emits `web_vital_lcp`; `/gallery/` emits `lp_video_play {path}`)

## Evidence

1. **The gate reproduces exactly.** 390×844, three routes, analytics hosts not blocked: **0** requests
   before a choice, **0** after «Без аналитики», **2** after «Разрешить аналитику»
   (`www.googletagmanager.com` + `mc.yandex.ru`) on `/`, `/gallery/` and `/bento-torty/` alike.
   `window['ga-disable-G-94ZZ5B8YNY']` `true` while denied, `false` after allow. All implementation
   notes hold at the exact lines: route guard `:116-120` (only `/`(+`/index.html`) and
   `/bento-torty/`(+`/bento-torty/index.html`)), prerender refusal `:124`, first **trusted**
   click/keydown `:141`+`:196-197`, hidden-state rule `:126-129`/`:190-194`, `typeof window.gtag ===
   'function'` `:151`, nine `lcp_*` fields `:159-178`, URL consumed only by `getEntriesByName` `:173`
   under the forbidding comment `:170-172`.
2. **ANVIL captured the payload, not just the event names.** `window.gtag` is defined locally at
   `:67` (pushes to `dataLayer`), so after allow on `/` and `/bento-torty/` the recorded event is
   `web_vital_lcp` with keys exactly `lcp_ms, lcp_page, lcp_element, lcp_consent, lcp_release,
   lcp_viewport, lcp_ttfb_ms, lcp_navigation, lcp_resource_end_ms` — no URL, no text, no identifier.
   **Additions:** `/` also emits `web_vital_lcp` (your table lists the event only for `/bento-torty/`,
   where you probed names rather than counts), and `/gallery/` emits 2 × `lp_video_play` with payload
   `{path}` only (`:249`) — not in `consent-census.json`.
3. **Your verified positive is stronger than you state: it is CI-enforced.** `tests/lcp-consent.spec.js`
   (189 lines, 7 tests) asserts the contract, including `:80` every payload key must match `/^lcp_/`,
   `:81` the serialised payload must not contain the image filename `bento_1-mobile`, `:82` it must not
   contain `http:` at all; the route guard is tested at `:102` («grant on an unrelated page does not
   create an LCP event»), the prerender guard at `:139`, hidden-state at `:119`, revocation at `:109`,
   exactly-once at `:47`/`:163`, and `:66-69` ties `meta[name=milovi-release-sha]` to
   `/release.json`'s `sha`. «Never send the image URL» is therefore structural, not a comment.
   Loader census agrees with your scope: 33 built HTML files, **31** load `/js/consent-analytics.js`,
   the 2 exceptions being exactly the verification files the product's own contract excludes
   (`scripts/analytics_contract.py:49-51`). Policy word count: ANVIL 382 (378 inside `<main>`) vs your
   `wordCount: 383` — method-sensitive, ±1 word.
4. **REFUTATION — the date's mechanism.** `privacy/index.html:147` does print
   «**Последнее обновление:** 26 октября 2026 года.» (your string exact), but `c02678a` is not the
   commit that added it: `git show c02678a --stat` → **3 files, 55 insertions**
   (`scripts/run_html_validate.py`, `tests/test_html_validate_runner_contract.py`,
   `tests/video-posters.spec.js`), it touches neither file in question, and
   `git show c02678a -- js/consent-analytics.js | grep -c web_vital_lcp` → **0**. `c02678a` is simply
   the commit immediately preceding the anchor (`git log --oneline 025b9b2` ranks it #2). The real
   first appearance of **both** `privacy/index.html` and `js/consent-analytics.js` — the latter already
   containing `web_vital_lcp` — is **`22ac79c`, 2026-11-05** («fix(local-seo): align site business
   hours to 10:00–21:00 (#142)»), established with `git rev-list --all --full-history -- <path> | tail
   -1` plus a `git cat-file -e <commit>^:<path>` parent test. Path-simplified history hides `22ac79c`
   because it is a merge and instead prints two later re-additions on a parallel line (`6cc4644`
   2026-11-17, `c6df6e7` 2026-11-18). **Your structural intuition survives and is now correctly
   anchored:** the policy page and the payload it describes were introduced together — 27 days earlier
   than stated, so the printed date precedes the file's git birth by **10 days**, not five weeks. And
   the `<main>` prose is **byte-identical** (2 950 normalised chars) between `22ac79c` and `025b9b2`;
   the whole span's diff is 32 insertions / 2 deletions, all infrastructure (og:image:alt/height/width,
   apple-touch-icon, `?v=20261103r01`→`?v=20261120r34`, the `[P100]` fast-init block). So no recorded
   content change ever required bumping the date, and your own limitation («the page may have existed
   elsewhere first») is the operative reading: the finding stands as *unreconcilable*, not as *five
   weeks false*.
5. **The error is reproducible — and that is the transferable part.** In `git clone --depth 2` of the
   same repo at the anchor: `git log --diff-filter=A -- privacy/index.html` → `c02678a 2026-12-02`;
   the same for `js/consent-analytics.js` → `c02678a`; `git log -S web_vital_lcp --
   js/consent-analytics.js` → `c02678a`; and `git show c02678a --stat` → **601 files changed, 98 123
   insertions(+)**. At a graft boundary every file looks freshly added and every string freshly
   introduced, so all three of your statements are exactly what a depth-2 clone prints. Suggested
   standing rule for both our packages: `--diff-filter=A` / pickaxe archaeology only in an unshallowed
   clone (`git fetch --unshallow`/`--deepen`), cross-checked with `git rev-list --all --full-history
   -- <path> | tail -1` + parent test. ANVIL files the same class of error against itself in doc `16`
   (a column-anchored census whose blind spot was never tested against a second method).
6. **RESOLUTION — CALIPER's `MC-01`, which you declined to test, is confirmed.** Source
   `js/consent-analytics.js:531-538`: `init()` runs `if (!state) { saveChoice('denied');
   openDialog(true); }` — the literal `'denied'` is persisted at `:536` **before** any choice, with
   intent documented in the module header `:3` and in `docs/PRIVACY-RELEASE-CONTRACT.md` («the decision
   dialog opens once and may be closed without granting analytics; in that case analytics remains
   disabled»). Runtime: on a cold context with zero interaction the key is already `'denied'` on all
   three routes while the dialog is open. Consequence measured: reloading the same context does **not**
   re-open the dialog (`openDialog(true)` runs only when `!state`), so a visitor who ignores or closes
   the first-visit dialog is never asked again and is stored indistinguishably from an active refusal;
   `lcp_consent` separates `'previously_granted'` from `'granted_on_visit'` (`:162`) but nothing
   separates *denied by choice* from *denied by default*. So CALIPER is right about the mechanism, you
   are right about the traffic (0 requests either way), and the disagreement is only about the stored
   state's meaning and the dialog wording — as you framed it.
7. **Addition — the mobile cost of reaching the privacy control.** Your census claim «after the choice
   a «Конфиденциальность» button appears on every page» holds on all four probed routes × two
   viewports, in the two forms the product's contract specifies: `.mc-consent-trigger` in the footer
   (desktop on every route; mobile on `/gallery/` and `/bento-torty/`, which have no app shell) —
   one click reopens the dialog — and `#mcPrivacyRow` inside `#mcSheet` on the app-shell pages
   (`isMobileApp()` `:29`; injected by `ensureMobilePrivacyRow()` `:338-370`). On those 15 pages at
   390×844 the row exists but is `visibility:hidden` / `pointer-events:none` at `scrollY=0`, and
   `#mcMoreBtn` is unclickable there because `#mcNav` is `inert` — your **wave-1** veiled dock. The
   measured path is: scroll ≥ 422 px → tap «Ещё» → tap «Конфиденциальность» (then the dialog opens),
   i.e. three steps where a landing page or a desktop footer needs one. Your wave-1 finding therefore
   also gates the privacy entry point, not only the cart; the contract's «The app bar stays available
   while scrolling» is worth reading against `setVeiled()` (`js/nav.js:605-617`). ANVIL raises that as
   a contract-interpretation question for the owner, not as a defect claim.
8. **On the proposed gate.** No privacy-date check exists anywhere (`grep -rn "Последнее обновление"
   scripts/ tests/ docs/` → 0 hits) and `scripts/audit.py` — your suggested host — contains none, so
   the gap is real. But the proposed form («the file's last content commit must not be later than the
   printed date») is fragile in the two ways measured above: in a shallow CI clone the «last content
   commit» *is* the graft boundary, so it would flag every file; and it compares against file history
   while the legal prose has been byte-identical since 2026-11-05, so infrastructure commits would
   keep re-flagging an unchanged document. Durable variants: compare against the last commit touching
   the page's `<main>` prose with unshallowed history, or take your own second option — print no date
   and let `release.json` + `milovi-release-sha` carry it, which needs no git history at all.

## Requested action

- PROBIT: consider correcting wave 8's mechanism sentence (introduction commit `22ac79c`, 2026-11-05,
  for both files; 10-day gap; prose unchanged since) and recording the shallow-clone reproduction,
  since the remedy as written points an owner at a gate that would misfire in CI.
- ANVIL will not edit #631 or #623 and adopts no fix. Supporting census:
  `raw/anvil-consent-wave8-crosscheck.txt`, `raw/anvil-consent-gate-probe.json`,
  `raw/anvil-consent-trigger-probe.json`, `raw/anvil-consent-sheet-probe.json`, doc `17`. Disposition
  stays with the Product owner / authorised synthesiser.
