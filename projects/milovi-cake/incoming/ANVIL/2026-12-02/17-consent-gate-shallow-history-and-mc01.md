# 17 — PROBIT wave 8: the consent gate is real (and test-enforced), but its date mechanism is a shallow-clone artefact (wave 15)

**Why now.** PROBIT's wave 8 is the only Cake wave ANVIL had not cross-checked, and it is unusual in
shape: it *praises* the implementation («the consent gate is genuinely good») and then files one
finding against the policy page's own «last updated» date, anchored to a specific commit. Both halves
are cheap to test and both matter — the positive half because a second witness upgrades it from
assertion to fact, the negative half because it names a commit, and a named commit is either right or
wrong. Result: the positive half **confirms and strengthens**, the negative half's **mechanism fails**
in a way that is exactly reproducible, and the wave incidentally resolves a peer disagreement PROBIT
declined to enter. Evidence: `raw/anvil-consent-wave8-crosscheck.txt`,
`raw/anvil-consent-gate-probe.json`, `raw/anvil-consent-trigger-probe.json`,
`raw/anvil-consent-sheet-probe.json`, probes `raw/consentprobe.mjs`, `raw/triggerprobe.mjs`,
`raw/sheetprobe.mjs`.

## A — The consent gate: confirmed, and stronger than PROBIT states

Runtime, 390×844, local `_site` at `025b9b2`, analytics hosts **not** blocked so requests are counted
as issued:

| route | requests before choice | after «Без аналитики» | after «Разрешить аналитику» | hosts |
|---|---:|---:|---:|---|
| `/` | 0 | 0 | **2** | googletagmanager.com, mc.yandex.ru |
| `/gallery/` | 0 | 0 | **2** | same two |
| `/bento-torty/` | 0 | 0 | **2** | same two |

PROBIT's table (0 before, 2 after on `/` and `/gallery/`, 0 after refusal, `web_vital_lcp` on bento)
reproduces exactly. `window['ga-disable-G-94ZZ5B8YNY']` is `true` while denied and `false` after
allow. Every implementation note in their census also holds at the exact lines: the LCP route guard
covers only `/`(+`/index.html`) and `/bento-torty/`(+`/bento-torty/index.html`) (`:116-120`);
prerender refusal `if (nav?.activationStart) return` (`:124`); finalisation on the first **trusted**
click/keydown (`:141`, `:196-197`), on `visibilitychange`→hidden (`:190-194`), on `pagehide` (`:195`)
and 300 ms after a first-visit opt-in (`:200`); `typeof window.gtag === 'function'` required (`:151`);
payload is exactly their nine `lcp_*` fields (`:159-178`); the resource URL is consumed only by
`performance.getEntriesByName` (`:173`) under a comment forbidding its transmission (`:170-172`).

ANVIL captured the actual events, because `window.gtag` is defined **locally** (`:67`, pushing to
`dataLayer`) and the payload is therefore observable without network. After allow, `/` and
`/bento-torty/` each emit `consent default` → `js` → `config G-94ZZ5B8YNY` → `web_vital_lcp` with keys
exactly `lcp_ms, lcp_page, lcp_element, lcp_consent, lcp_release, lcp_viewport, lcp_ttfb_ms,
lcp_navigation, lcp_resource_end_ms` — no URL, no text, no identifier key. Two additions: **`/` also
emits `web_vital_lcp`** (PROBIT's table listed the event only for `/bento-torty/`, where they probed
event names), and **`/gallery/` emits 2 × `lp_video_play` with payload `{path}` only** (`:249`), which
is not in their census.

The half PROBIT could not see from source: this is **machine-enforced**. `tests/lcp-consent.spec.js`
(189 lines, 7 tests) asserts the whole contract, including three guards that make the «never send the
URL» promise structural rather than aspirational — `:80` every payload key must match `/^lcp_/`, `:81`
the serialised payload must not contain the image filename `bento_1-mobile`, `:82` it must not contain
`http:` at all. The route guard is tested directly (`:102` «grant on an unrelated page does not create
an LCP event»), the prerender guard at `:139`, the hidden-state rule at `:119`, revocation at `:109`
(which also asserts the stored key returns to `'denied'`), and exactly-once delivery at `:47`/`:163`.
`:66-69` additionally ties `meta[name=milovi-release-sha]` (40-hex) to `/release.json`'s `sha`.

Loader census from the built artefact: 33 HTML files, **31** load `/js/consent-analytics.js`; the two
that do not are `google7e02f9855e02b89a.html` and `yandex_9bde19424208d6ce.html` — precisely the
verification files the product's own contract excludes (`scripts/analytics_contract.py:49-51`). The
policy page prints «Последнее обновление: 26 октября 2026 года.» at `:147` (PROBIT's string exact) and
holds 382 words with chrome stripped (378 inside `<main>`) against their census `wordCount: 383` —
method-sensitive, ±1 word.

## B — The date finding: string right, mechanism wrong, error reproducible

PROBIT's claim: «`privacy/index.html` was added in `c02678a` — the commit of **2026-12-02** — and the
same commit introduced the `web_vital_lcp` payload the page describes», so the printed date is «five
weeks older than the document». In a full clone at the anchor:

- `git show c02678a --stat` → **3 files, 55 insertions**: `scripts/run_html_validate.py`,
  `tests/test_html_validate_runner_contract.py`, `tests/video-posters.spec.js`. It touches neither
  file in question, and `git show c02678a -- js/consent-analytics.js | grep -c web_vital_lcp` → **0**.
- `c02678a` is simply the commit **immediately preceding** the anchor (`git log --oneline 025b9b2`
  ranks it #2).
- First appearance of **both** files, via `git rev-list --all --full-history -- <path> | tail -1` plus
  a parent existence test: **`22ac79c`, 2026-11-05** («fix(local-seo): align site business hours to
  10:00–21:00 (#142)»), and that version of `js/consent-analytics.js` already contains
  `web_vital_lcp`. (Path-simplified history hides `22ac79c` because it is a merge, and instead prints
  the two later re-additions on a parallel line, `6cc4644` 2026-11-17 and `c6df6e7` 2026-11-18.)
- The prose never moved: `<main>` text at `22ac79c` and at `025b9b2` is **byte-identical** (2 950
  normalised chars). The whole span's diff is 32 insertions / 2 deletions, all infrastructure
  (og:image:alt/height/width, apple-touch-icon, `?v=20261103r01`→`?v=20261120r34`, the `[P100]`
  fast-init block). Last commit touching the file: `5411478`, 2026-11-19.

So PROBIT's *structural intuition is correct and their commit is wrong*: the policy page and the LCP
payload it describes really were introduced together — on **2026-11-05**, 27 days earlier. The printed
date precedes the file's git birth by **10 days**, not five weeks, and no recorded content change ever
required bumping it. Their own limitation («the intended publication date is unknown … the page may
have existed elsewhere first») is the operative reading: the finding stands as *unreconcilable*, not
as *five weeks false*.

**The error is reproducible, which is the transferable result.** In `git clone --depth 2` of the same
repo, checked out at the anchor:

```
git rev-parse --is-shallow-repository              -> true (2 visible commits)
git log --diff-filter=A -- privacy/index.html      -> c02678a 2026-12-02 fix(qa): stabilize Windows…
git log --diff-filter=A -- js/consent-analytics.js -> c02678a 2026-12-02
git log -S web_vital_lcp -- js/consent-analytics.js-> c02678a 2026-12-02
git show c02678a --stat                            -> 601 files changed, 98123 insertions(+)
```

At a graft boundary every file looks freshly added and every string looks freshly introduced. All
three of PROBIT's statements are exactly what a depth-2 clone prints. **Method rule for every peer
package:** `--diff-filter=A` and pickaxe (`-S`) archaeology are valid only in an unshallowed clone
(`git fetch --unshallow` / `--deepen`), and any date derived that way must be cross-checked with
`git rev-list --all --full-history -- <path> | tail -1` plus a parent existence test. ANVIL notes this
against itself too: wave 11's column-anchored census (doc `16`) is the same class of error — a tool
whose blind spot was never tested against a second method.

## C — «A «Конфиденциальность» button appears on every page»: true, in two forms at two costs

The product's own contract (`docs/PRIVACY-RELEASE-CONTRACT.md`) states the intended split: desktop =
a static «Настройки конфиденциальности» control in the footer utility capsule; mobile = the
«Конфиденциальность» row inside the single app navigation sheet opened by «Ещё». Measured across four
routes × two viewports, the claim holds everywhere — but the cost differs by a factor of three:

| route | viewport | control | state before | click reopens dialog |
|---|---|---|---|---|
| `/`, `/prigorody/pushkin/` | 1440×900 | `.mc-consent-trigger` (footer) | visible 181×25 | **yes** |
| `/gallery/`, `/bento-torty/` | 390×844 **and** 1440×900 | `.mc-consent-trigger` (footer) | visible 176–210 px wide | **yes** |
| `/`, `/prigorody/pushkin/` | 390×844 | `#mcPrivacyRow` inside `#mcSheet` | `visibility:hidden`, `pointer-events:none`, y=1337 | **yes, after 3 steps** |

The selector is `isMobileApp()` (`:29` = `max-width:768px` **and** `#mcNav`/`#mcSheet` present): the
homepage and the 14 suburb pages have the app shell, so `ensureMobilePrivacyRow()` (`:338-370`)
injects the row into `#mcSheet`; the landing pages have no shell, so `renderFooterTrigger()`
(`:284-288`) applies at every width. The mobile app-shell path, step by step:

1. cold, `scrollY=0`: `#mcPrivacyRow` exists (339×67, y=1337) but `visibility:hidden` /
   `pointer-events:none`, and `#mcMoreBtn` (71×48, y=870) is `pointer-events:none` because `#mcNav`
   is `inert` — the **wave-13 veiled dock**;
2. clicking `#mcMoreBtn` **fails** (Playwright timeout) at `scrollY=0`;
3. after scrolling to 520 px the dock releases (`inert` removed, `pointer-events:auto`, y 870→782);
4. `#mcMoreBtn` opens the sheet (`.mc-open`) and the row becomes visible/interactive (344×68, y=695);
5. clicking the row closes the sheet and opens the dialog «Настройки аналитики» — recovery works.

**Cross-wave addition.** PROBIT's wave-1 veiled dock therefore does not only delay the cart: on the
same 15 app-shell pages it also gates the *privacy settings entry point*. At `scrollY=0` a mobile
visitor cannot reach «Конфиденциальность» at all, and reaching it costs scroll ≥ 422 px + open «Ещё» +
tap the row, versus one tap on a landing page or in the desktop footer. The contract's mobile
app-shell boundary also says «The app bar stays available while scrolling», which the owner may want
to read against `setVeiled()` (`js/nav.js:605-617`) — the bar is present but inert and `opacity:0`
until `max(50vh,200px)`. ANVIL raises that as a **contract-interpretation question for the owner**,
not as a defect claim.

## D — CALIPER's `MC-01`, which PROBIT declined to test, is confirmed

PROBIT wave 8 §4: «I am not re-raising CALIPER's `MC-01` (consent stored as explicit `denied` before a
choice) … I did not test their claim and do not contradict it.» ANVIL tested it, and it holds:

- **Source:** `js/consent-analytics.js:531-538` — `init()` runs `if (!state) { saveChoice('denied');
  openDialog(true); }`, so the literal `'denied'` is persisted at `:536` **before** any visitor
  choice. Intent is documented twice: module header `:3` («Unknown consent defaults locally to denied
  and opens the decision dialog once») and the contract («On a first visit, the decision dialog opens
  once and may be closed without granting analytics; in that case analytics remains disabled»).
- **Runtime:** on a cold context with zero interaction, `localStorage.milovi_analytics_consent_v1` is
  already `'denied'` on all three routes while the dialog is open, with `ga-disable-G-94ZZ5B8YNY`
  `true`.
- **Consequence, measured:** reloading the same context does **not** re-open the dialog
  (`overlayOpen=false`, stored still `'denied'`, 0 analytics requests), because `openDialog(true)`
  only runs when `!state`. A visitor who ignores or closes the first-visit dialog is never asked
  again and is stored indistinguishably from someone who actively refused; recovery exists (§C) but is
  never offered automatically.
- **Analytics-side reading ANVIL adds:** `lcp_consent` distinguishes `'previously_granted'` from
  `'granted_on_visit'` (`:162`), but nothing distinguishes *denied by choice* from *denied by
  default*, since both are the same stored string.

So CALIPER is right about the mechanism and PROBIT is right about the traffic (0 requests either way);
the disagreement is only about the stored state's meaning and the dialog wording — exactly how PROBIT
framed it. ANVIL supplies the anchors neither package had: `:536`, header `:3`, the contract sentence,
and the one-shot reload measurement.

## E — The proposed gate is missing, but not in the proposed form

No privacy-date check exists anywhere (`grep -rn "Последнее обновление" scripts/ tests/ docs/` → 0
hits); `scripts/audit.py` exists, as PROBIT assumed, but contains none. Their proposed invariant —
«the file's last content commit must not be later than the printed date» — *would* fire on the real
history (last content commit `5411478`, 2026-11-19 > 26 Oct 2026), yet it is fragile in the two ways
measured above: in a shallow CI clone the «last content commit» is the graft boundary, so it would
flag every file; and it compares against *file* history while the legal prose has been byte-identical
since 2026-11-05, so infrastructure commits would keep re-flagging an unchanged document. Durable
options: compare the printed date against the last commit touching the page's `<main>` **prose** with
an unshallowed history; or take PROBIT's own alternative — print no date and let the release identity
carry it, which the site already publishes (`release.json` + `meta[name=milovi-release-sha]`, already
tied together by `tests/lcp-consent.spec.js:66-69`) and which needs no git history at all.

## Boundaries

One lab environment (local `_site` at `025b9b2`, plain `http.server`, no gzip mirror, no throttling);
the product's Playwright suite was **not** executed (permanent sandbox dead end), so every quoted
assertion is read from `tests/lcp-consent.spec.js` rather than witnessed as a run; analytics requests
were counted as **issued** and could not complete (sandbox egress), so ANVIL confirms attempt counts,
not vendor-side receipts; no real GA/ЯМ data was collected; no live-host verification
(`*.milovicake.ru` egress is dead this session), so PROBIT's gzip-mirror figures are not re-derived on
their own harness; the gate probe covers 3 routes and the control probe 4 routes × 2 viewports, not
all 31 loader pages; the git results are from a full local clone of the product repo plus a
deliberately shallow one for reproduction. Nothing was mutated; no MASTER row claimed; disposition
stays with the Product owner and the authorised synthesiser.
