# CINNABAR — Milovi Cake independent audit (2026-12-02)

## Meta

- Project: `milovi-cake` (primary), `milovi-school` (bounded applicable coverage)
- Source repo: `FedorMilovanov/Milovi_Cake`; School `FedorMilovanov/Milovi_School`
- Agent: **CINNABAR**, independent auditor, not Product owner and not MAX
- Date: 2026-12-02
- Audited branch/ref: Product `main`; AuditRepo `arena/023ac60f-auditrepo`
- Audited anchor (SHA / artifact / live snapshot): Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; School `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`; live `release.json` matched those SHAs when first read
- Current HEAD evidence: Product advanced during the pass to `025b9b241c0d51156157f54f7f65320918dc7179`; the three runtime candidates marked **current-head confirmed** were rerun there. Original-anchor evidence remains evidence about `c02678ae`, not an assertion about a later head.
- Environment: Debian 12, isolated Playwright `1.64.1` / Chromium `153.0.8010.0`, local source and Pages-artifact servers; host-side production reads only
- Build mode: source / build / production-like dist / live-read boundary
- Browser / device if used: Chromium mobile emulation `390×844`, `isMobile + hasTouch`; desktop checks `1440×844/900`; light/dark; JavaScript enabled/disabled as stated
- Scope: all public Cake route families sampled; all 14 suburbs with settled axe in both themes; source/build/runtime for consent, catalog handoff, no-JS, landmarks; School build/static/boundary checks
- Explicit exclusions: Product writes; provider writes; real order/message transmission; payment/login; Firefox/WebKit/physical devices; production browser DOM; CrUX/GSC/Yandex Metrica/analytics admin; legal conclusion; conversion-rate conclusion; full VK/Telegram/YouTube/Dzen state
- Signal class: Product (findings); control-plane only for peer/release reconciliation
- Proof state: `FAIL` for `CINNABAR-MC-DARK-STORY-001`, `CINNABAR-MC-LANDMARK-001`, `CINNABAR-MC-NOJS-CERTS-001`, `CINNABAR-MC-NOJS-GALLERY-001`, `CINNABAR-MC-HANDOFF-LONG-001`, and the bounded follow-up `CINNABAR-MC-LIGHT-CONTRAST-001`; School `PASS`; live runtime/field performance `UNPROVEN`
- Claim boundary: browser evidence is local exact-source/artifact evidence. Production association is exact SHA and host-read release/source identity, not direct production DOM. No field CWV, legal, revenue or provider claim is made.
- Preservation boundary: preserve no-analytics-before-consent, visible copy, prices, URLs, images, cart math, messenger destinations, existing no-JS content, reveal timing and all Product contracts. Do not mutate Product from this intake.
- Semantic owner: Product source/components named per finding; durable verification and MASTER admission belong to the authorized verifier/synthesis path.
- Overlapping active owner/PR/branch check: at final read Product `main=025b9b24`; open AuditRepo peers `#622 KESTREL`, `#623 CALIPER`, `#624 SABLE`, `#626 SAFFRON`, `#627 ANVIL`. Their heads were read as evidence only. Product `#200` is merged as `025b9b24` (GitHub merge commit); it changed scroll/dock/asset revisions, not the CINNABAR candidate source blocks. `#621 ARGENT` is closed and withdraws its artifacts. No peer file was edited, merged, or claimed as CINNABAR evidence.

---

## Executive result

| Candidate | Surface | Exact anchor state | CINNABAR result | Recommended lane |
|---|---|---|---|---|
| `CINNABAR-MC-DARK-STORY-001` | 14 suburb story blocks | `c02678a`; CSS unchanged and runtime reproduced at `025b9b24` | 3 contrast nodes per suburb in dark; 0 in light | Product a11y defect, one shared CSS owner |
| `CINNABAR-MC-LANDMARK-001` | `/certificates/`, `/meringue-roll/`, `/call/`, `/404.html`, `/svadebnye-torty/` | source unchanged at `025b9b24`; structural ruleset evidence at `c02678a` | missing `main` on four routes; wedding `aside` nested in `contentinfo` | Product semantic/a11y defect; do not merge with color contrast |
| `CINNABAR-MC-NOJS-CERTS-001` | `/certificates/` | unchanged at `025b9b24`; no-JS reproduced at both heads | all five cards remain `opacity:0`; no fallback | Product resilience defect |
| `CINNABAR-MC-NOJS-GALLERY-001` | `/gallery/` | unchanged at `025b9b24`; no-JS reproduced at both heads | one static card, `0 фото`/`0 видео`; 27 photos + 16 videos client-only | Product resilience/SEO-content mismatch, verify-first |
| `CINNABAR-MC-HANDOFF-LONG-001` | cart → WhatsApp/Telegram | runtime at `c02678a`; handoff code unchanged at `025b9b24` | long WA URL intentionally suppressed while full text recovery is shown, but no lead/step advance; TG opens and records | Product telemetry/flow consistency decision; **not** order loss |
| `CINNABAR-MC-LIGHT-CONTRAST-001` | light theme: `/meringue-roll/`, `/call/`, `/404.html`; dark `/404.html` control | reproduced at `025b9b24` with rule-only axe | 3 + 2 + 4 light contrast nodes; dark 404 `.btn-home` 2.2:1; light home/certificates/wedding controls zero | Product a11y defect, three independent local owners; added after bounded adjudication |
| School zero-state | School `9a0b52e6` | exact local build | all permanent gates passed; no new necessary work | preserve zero state |

The most valuable distinct findings are the dark-suburb contrast and no-JS certificate/gallery cases. They were outside KESTREL’s sampled light/JS states, SAFFRON’s gallery hydration-CLS mechanism, SABLE’s attribute sink, and ANVIL’s performance focus.

---

## 1. New observations

### `CINNABAR-MC-DARK-STORY-001` — Dark suburb story copy falls back to light-theme ink

- Title: `.city-story__lead` and two `.city-story__text` paragraphs are effectively unreadable in dark mode on all 14 suburb pages
- Kind: defect
- Suggested impact: high for affected dark-mode readers (WCAG AA text failure on unique local content); bounded to the story block, not the entire page
- Route(s) / owner(s): all `/prigorody/<city>/`; owner `css/mc-2026.css` city-story rules and the suburb template that emits the block
- Observed on anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Current HEAD evidence: `025b9b241c0d51156157f54f7f65320918dc7179`, all 14 suburbs rerun after the head moved; `css/mc-2026.css`, `_cities.csv` and story content unchanged
- Expected: dark theme supplies theme-aware foreground tokens to the story block; WCAG AA ≥4.5:1 for normal text
- Actual: `.city-story__lead` is `1.21:1` (`#2a1d14` on `#0e0905`); the second and third story paragraphs are `2.23:1` (`#5b4636` on `#0e0905`). Exactly three violating nodes occur in every dark suburb; light mode has zero axe violations in the same settled protocol.
- Reproduction or inspection steps:
  1. Serve exact source over HTTP.
  2. Set `localStorage.mc_theme='dark'` and `milovi_analytics_consent_v1='denied'` before navigation.
  3. Open each `/prigorody/<city>/` at `390×844`, wait for reveal/fallback completion (≥2.8 s in the probe), then run axe WCAG 2 A/AA/2.1 AA.
  4. Repeat with `mc_theme='light'`; compare `.city-story__lead` and `.city-story__text > p`.
- Evidence type: verified-source / verified-browser / verified-build / current-head recheck
- Evidence:
  - `data/settled-axe-suburbs.json` — original 28-route light/dark matrix; 14×3 dark nodes, zero light nodes.
  - `evidence/cinnabar-current.out` — current-head rerun at `025b9b24`; same 14×3 / 14×0 result.
  - Source mechanism at `c02678a` and unchanged at `025b9b24`: `css/mc-2026.css:2020-2023` uses `var(--mm-ink-soft,#5b4636)` and `var(--mm-ink,#2a1d14)`. Those custom properties are defined only inside `.mobile-menu` (`css/mc-2026.css:1617-1618,1652-1653`), not on the suburb story or a shared theme root. The fallback therefore wins outside the menu.
- Confidence: high for mechanism and reproducibility; medium for real-user frequency because theme analytics were not accessed
- Limitations of this method: Chromium emulation, local HTTP; no physical OLED/device or screen-reader transcript. Axe measures computed contrast, which is the relevant conformance mechanism here.
- Possible mechanism: component-scoped custom properties were reused by a later story component without a theme-aware fallback or inheritance root.
- Related existing findings: KESTREL’s clean visual sample does not cover settled dark suburb stories. SAFFRON/ANVIL performance and SABLE attribute work are different mechanisms. No existing MASTER row.
- Applicability: all 14 generated suburb pages share the template/CSS; all 14 were directly tested rather than inferred.
- What this evidence does **not** prove: site-wide dark-theme failure, low-vision user prevalence, production CrUX, or that every suburb text node fails. Only the three named story nodes per page are claimed.
- Suggested direction: give `.city-story` theme-aware tokens/fallbacks and add a dark-theme all-suburb contrast contract. Do not “fix” by changing the unique story copy or reverting light mode.

### `CINNABAR-MC-LANDMARK-001` — Four pages lack `main`; wedding school aside is inside `contentinfo`

- Title: structural landmarks do not expose the primary content on four routes, and the wedding educational aside is not top-level
- Kind: defect
- Suggested impact: medium for assistive-technology navigation and skip-link semantics
- Route(s) / owner(s): `/certificates/`, `/meringue-roll/`, `/call/`, `/404.html`, `/svadebnye-torty/`; respective HTML owners
- Observed on anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Current HEAD evidence: all five source files are byte-unchanged at `025b9b241c0d51156157f54f7f65320918dc7179`; direct source recheck at that head
- Expected: one main landmark on every content page; complementary landmarks top-level rather than nested in the footer `contentinfo`
- Actual:
  - `/certificates/`: no `<main>`; structural axe reports `landmark-one-main` + four `region` nodes.
  - `/meringue-roll/`: no `<main>`; `landmark-one-main` + 45 `region` nodes.
  - `/call/`: no `<main>`; `landmark-one-main` + three `region` nodes.
  - `/404.html`: no `<main>`; `landmark-one-main` + four `region` nodes.
  - `/svadebnye-torty/`: one `<main>` exists, but `aside.wed-school-project` is inside `footer.landing-footer`, producing `landmark-complementary-is-top-level`.
- Reproduction or inspection steps:
  1. Run axe with the explicit structural rule set `landmark-one-main`, `region`, `landmark-unique`, banner/contentinfo/complementary landmark rules (not a mixed color-contrast run).
  2. Inspect source for `<main>`/`</main>`; for wedding inspect the footer/aside nesting.
  3. Compare `/`, `/gallery/`, `/prigorody/gatchina/`, `/bento-torty/`, `/o-konditere/`, `/otzyvy/`, `/dostavka-i-oplata/`, `/privacy/`: all had zero structural violations in the same run.
- Evidence type: verified-source / verified-browser / verified-build / verified-artifact
- Evidence:
  - `data/landmark-axe.json` — 13 routes × light/dark structural-only results. Certificates 5 nodes, meringue 46, call 4, 404 5, wedding 1; all eight controls zero in both themes.
  - `evidence/landmark-axe.out` — raw rule counts.
  - `scripts/cinnabar/landmark-axe.mjs` — reproducible rule set.
  - Exact source: `certificates/index.html` has header/sections/footer but no main; `meringue-roll/index.html` has sections and `footer.site-footer` but no main; `call/index.html` and `404.html` have no main; `svadebnye-torty/index.html:1266-1295` places the aside inside `footer.landing-footer`.
- Confidence: high on DOM/source; medium on user impact magnitude
- Limitations of this method: axe structural rules are best-practice/semantic checks rather than proof that a screen-reader user cannot complete a task. No full screen-reader transcript is claimed.
- Possible mechanism: standalone landing pages were assembled from section/header/footer fragments without the shared main-shell contract; the School promo was added inside footer instead of after it.
- Related existing findings: none. This is distinct from no-JS visibility and from color contrast.
- Applicability: exact five named routes only. `/call/` is intentionally noindex/unlinked but still has a DOM when visited; inclusion does not challenge that indexing decision.
- What this evidence does **not** prove: a WCAG conformance lawsuit, keyboard trap, missing content, or broken skip link on every route. It proves the landmark structure and the absence/presence stated above.
- Suggested direction: wrap primary content in one `<main id="main-content">`, point existing skip links at it, and move the wedding aside outside `contentinfo` (or make it non-complementary if it is intended as footer content). Add structural axe to the existing route smoke matrix.

### `CINNABAR-MC-NOJS-CERTS-001` — all five certificate cards are invisible without JavaScript

- Title: `/certificates/` has no no-JS fallback for its reveal-gated cards
- Kind: defect
- Suggested impact: medium-high for the affected route: all certificate content is visually absent although it remains in the DOM accessibility/text extraction
- Route(s) / owner(s): `/certificates/`; `certificates/index.html` inline CSS and observer script
- Observed on anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Current HEAD evidence: `certificates/index.html` unchanged and no-JS behavior reproduced at `025b9b241c0d51156157f54f7f65320918dc7179`
- Expected: meaningful certificate cards remain visible when JS is disabled/fails, as the site’s other no-JS fallbacks do
- Actual: all five `.cert-card` elements have computed `opacity:0`; zero of five become visible after five seconds (three seconds on the current-head rerun). The DOM contains the headings, dates, descriptions and “open certificate” buttons, but the visual cards are absent.
- Reproduction or inspection steps:
  1. Create a Chromium context with `javaScriptEnabled:false`.
  2. Open `/certificates/` at `390×844`; wait 3–5 seconds.
  3. Count `.cert-card`, computed opacity, and `.cert-card.visible`; full-page screenshot.
  4. Compare normal-JS behavior; the existing Product test passes with JS and opens the lightbox.
- Evidence type: verified-source / verified-browser / verified-build / current-head recheck
- Evidence:
  - `data/nojs-final.json`, `data/nojs-summary.json`, `shots/nojs-certificates.png` — five hidden cards at `c02678a`.
  - `evidence/cinnabar-current.out` — current-head `certCards:5`, `certVisible:0`.
  - Source root: `certificates/index.html:661-667` sets `.cert-card{opacity:0}` and only `.cert-card.visible{opacity:1}`; the only reveal is an unguarded `new IntersectionObserver` at `:993-1005`. There is no `<noscript>`/no-JS rule for `.cert-card` (the only noscript on this page is not a card fallback).
  - Existing test `tests/landing-smoke.spec.js:1421-1434` runs with JS, checks dimensions and opens the lightbox; it does not cover disabled JS.
- Confidence: high for the rendering and source mechanism; medium for audience size
- Limitations of this method: no JS can mean user preference, blocked script, CSP/network failure, or an automation/reader mode; these are not separately quantified. `opacity:0` leaves text in DOM extraction, so this is not “content absent from HTML.”
- Possible mechanism: entrance animation is the default state rather than a progressive enhancement; unlike home/suburb `.reveal`, no fallback timer or `<noscript>` override exists.
- Related existing findings: the home/suburb `.reveal` fallback is **not** this defect; those elements become visible around 2.2 s and must not be reported as persistent no-JS concealment.
- Applicability: `/certificates/` only. Do not generalize to all pages.
- What this evidence does **not** prove: blank HTML, missing images on the network, a JS exception in normal mode, or an intentional no-JS support promise that was violated. It proves that the visual certificate list requires JS to add `.visible`.
- Suggested direction: make cards visible by default and let JS add a pre-reveal class before observation, or add a no-JS/noscript override and a timeout fallback. Add a `javaScriptEnabled:false` certificate visibility test while preserving the existing lightbox test.

### `CINNABAR-MC-NOJS-GALLERY-001` — no-JS gallery exposes one card and zero counters while copy promises 28 photos + 16 videos

- Title: the gallery’s inventory, filters and counters are client-rendered; no-JS visitors see only the static LCP card and contradictory zero counters
- Kind: defect / progressive-enhancement gap
- Suggested impact: medium for no-JS/reader/crawler rendering and for the visible truthfulness of the counters; not a blank page
- Route(s) / owner(s): `/gallery/`; `gallery/index.html`, `js/gallery/main.js`, `js/gallery/data.js`
- Observed on anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Current HEAD evidence: all three files unchanged and behavior reproduced at `025b9b241c0d51156157f54f7f65320918dc7179`
- Expected: a gallery that presents itself as 28 photos and 16 videos should either expose equivalent no-JS content/counts or provide an honest no-JS fallback
- Actual: with JS disabled, the page renders exactly one parser-visible `p01` card, `0 фото`, `0 видео`, no filter chips and no remaining media cards. The same page’s SEO copy says “28 HD-фотографий и 16 видеообзоров,” while `data.js` defines 28 photo records and 16 video records. The `44` total and the SEO copy remain visible, so the zero counters conflict with the page itself.
- Reproduction or inspection steps:
  1. Create a `javaScriptEnabled:false` context and open `/gallery/` at `390×844`; wait 3–5 s.
  2. Count `[data-static-lcp]`, `.gallery-grid .card`, `#gxFilters` children, `#photoCount`, `#videoCount`.
  3. Compare `GALLERY_ITEMS` in `js/gallery/data.js` and the normal-JS render path.
- Evidence type: verified-source / verified-browser / verified-build / current-head recheck
- Evidence:
  - `data/nojs-final.json`, `data/nojs-summary.json`, `shots/nojs-gallery.png`; `evidence/cinnabar-current.out` (`staticCards:1`, `photos:"0 фото"`, `videos:"0 видео"`).
  - `gallery/index.html:257-267` has an empty filter row, hard-coded zero counters, and exactly one `data-static-lcp="p01"` card.
  - `js/gallery/main.js:115-124` fills filters; `:141-145` sets counters from `visibleItems`; `:781-809` calls `renderFilters()`/`renderGrid()` from `boot()`; `:160-190` can only reuse `p01`.
  - `js/gallery/data.js:3,11,30-58` declares 16 videos and 28 photos.
- Confidence: high for no-JS DOM and source; medium for SEO/user impact
- Limitations of this method: no-JS is not the same as Googlebot’s renderer; no indexation or ranking conclusion is made. The static LCP/SEO design appears intentional for performance, so the defect is the incomplete/contradictory fallback, not the existence of a static first card.
- Possible mechanism: performance work added one parser-visible LCP card but did not add a matching no-JS inventory/counter contract; the rest of the gallery remains entirely runtime-owned.
- Related existing findings: SAFFRON’s `/gallery/` CLS is a different JS-enabled hydration-geometry defect. It must not absorb this no-JS content/counter case. The historical Product doc `BUG_AUDIT_2026-11-18.md` notes JS-rendered catalogs generally; it does not close this exact current gallery observation.
- Applicability: `/gallery/` only, JS-disabled/failed-JS state.
- What this evidence does **not** prove: a completely blank gallery, broken media URLs, zero photos in normal JS, deindexing, or that every crawler sees the same DOM as a no-JS browser.
- Suggested direction: either server-render the inventory/counters/filter links or add an explicit no-JS fallback with truthful counts and links. Preserve the static LCP card and do not remove it as part of a CLS fix.

### `CINNABAR-MC-HANDOFF-LONG-001` — long WhatsApp handoff suppresses the URL and lead event but shows full-text recovery and stays on step 2

- Title: over-budget WhatsApp orders use a copy/fallback path while Telegram opens and records a lead; flow/telemetry semantics diverge by channel
- Kind: risk / necessary consistency improvement; **not proven order loss**
- Suggested impact: medium for analytics/flow correctness on unusually long comments; low for ordinary orders
- Route(s) / owner(s): cart handoff on `/`, suburbs and other cart surfaces; `js/main.js` `buildMessage`, `fitCartWhatsAppUrl`, `buildWA`, `buildTG`, `openCartMessenger`, recovery helpers
- Observed on anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b`
- Current HEAD evidence: `025b9b241c0d51156157f54f7f65320918dc7179` changes scroll/dock code only in `js/main.js`; the handoff functions and their line-level logic are unchanged (current lines `827`, `992-1070`)
- Expected: the two channels should have consistent, truthful success/recovery semantics: if the full order is available and a messenger opens, lead state and visible step should reflect that; if a channel cannot open, the reason and next action should be explicit.
- Actual:
  - A synthetic 1,928-character order does not open a WhatsApp URL. The UI shows “Заказ не помещается в ссылку,” full 1,928-character recovery text, copy status, and a bare WhatsApp link; `generate_lead` is not emitted and the visible step remains `2 Данные`.
  - The same order opens `https://t.me/milovi_cake`, emits one Telegram `generate_lead`, and advances to step 3.
  - For a normal 383-character order, granted consent opens one intercepted WhatsApp URL (full URL length 1,917), emits one WhatsApp lead and advances to step 3. TG opens and emits one Telegram lead.
  - With popup blocked, no lead event fires and step stays 2, but full 383-character recovery is exposed with a bare retry link.
  - With denied analytics consent, the real intercepted handoff still occurs but no analytics lead is recorded (expected privacy behavior).
- Reproduction or inspection steps:
  1. Add regular cake qty 2 and one Bento to the cart (observed total `7 200 ₽`), go to step 2, fill `#cname`, `#cphone`, `#cdate`, `#ccomment`.
  2. Intercept `window.open` and inspect `dataLayer`, active step, recovery region and full text. Never transmit to a provider.
  3. Run normal, popup-blocked, denied-consent and long-comment scenarios on both source and built artifact.
  4. Use direct `window.buildWA`/`buildTG` only for runtime-function coverage; document the visible-button limitation below.
- Evidence type: verified-source / verified-browser / verified-build / verified-artifact
- Evidence:
  - `data/handoff-final.json`, `data/handoff-summary.json`, `evidence/handoff-final.out` — identical source/build outcomes for all four scenarios.
  - Source at `c02678a`: `fitCartWhatsAppUrl()` allows a 4,096-char direct/compact/trimmed URL and otherwise returns `null`; `buildWA()` then calls `showCartHandoffRecovery(msg, chat, 'whatsapp', …)` with the full message and copy helper but does not call `MiloviConsent.leadHandoff`; `buildTG()` opens the chat, copies the text and records the Telegram handoff. `openCartMessenger()` is the path that records a lead for a successfully opened URL.
- Confidence: high for the runtime branching and event behavior; low for customer harm
- Limitations of this method: direct runtime calls are not trusted user clicks. Attempts to click the visible `#btnWA`/`#btnTG` exposed a hidden `.cart-form-submit` (`tabindex=-1`, `aria-hidden=true`) as the hit target while `.cart-actions` intercepted pointer events. Therefore visible-button E2E remains **UNPROVEN**. The direct calls still exercise the exact production functions and source/build parity is strong.
- Possible mechanism: WhatsApp’s URL-length constraint was handled as a recovery branch, while the lead event is coupled to successful `window.open`; the visible wizard step is coupled to that same success path. Telegram uses a different copy+open path.
- Related existing findings: no peer covers this branch. Product tests for messenger contracts and normal lead handoff should be read before repair; this intake does not claim those tests are absent, only that this long-comment branch needs an explicit assertion.
- Applicability: long comments that exceed the 4,096-char URL budget, plus blocked-popup semantics. Ordinary orders behave differently and must not be described as broken.
- What this evidence does **not** prove: a lost order, a dead end, an unrecoverable message, or a WhatsApp outage. The full text is present and copy/fallback UI exists. It also does not prove a conversion loss or a legal/privacy failure; denied analytics correctly suppresses analytics.
- Suggested direction: decide whether a recovered WhatsApp handoff is a “lead” and whether step 3 should be reachable in the recovery state. If yes, record a truthful recovery event and advance only after the user has a usable handoff; if no, make step 2 explicitly mean “not yet opened.” Add a long-comment test that asserts full-text preservation and consistent channel semantics. Do not truncate the order silently.

---

## 2. Confirmations and extensions

### CALIPER `MC-01` / `MC-02` — mechanism corroborated; owner/CRO classification preserved

- Target report/finding: PR `#623`, `CALIPER-MC-01` pre-choice `denied`; `CALIPER-MC-02` blocking first-visit modal
- Evidence angle added: independent source walk plus fresh-profile Chromium at `390×844` and `1440×844`
- My evidence anchor: Product `c02678ae8229ccae88116e71231e2d97c0748b7b`; `data/caliper-corroboration.json`; `data/caliper-corroborate.mjs`
- Result: same mechanism, narrower claim
- What this changes: CINNABAR confirms `localStorage.milovi_analytics_consent_v1='denied'` before interaction, status text `Аналитика отключена`, fixed overlay, `body.mc-consent-open{overflow:hidden}`, and that an H1 click is blocked at both widths. Source `js/consent-analytics.js:530-538` calls `saveChoice('denied')` before `openDialog(true)`; the fallback CSS at `:60` locks scroll; `syncDialog()` renders the state. This does **not** prove a legal violation, an actual analytics request, or a conversion effect. The no-third-party-before-consent property remains correct.

### CALIPER `MC-03` — grammar mechanism corroborated; count narrowed to 56 product-form chips

- Target report/finding: PR `#623`, suburb `meta keywords` / `.geo-tag` grammar
- Evidence angle added: independent CSV → generator → template → generated HTML census for all 14 suburbs
- My evidence anchor: `c02678ae8229ccae88116e71231e2d97c0748b7b`; `data/geo-grammar-census.json`; `_cities.csv`, `build.py:176-183,241`, `_template.html`
- Result: same root mechanism, narrower scope; independent of ANVIL’s later Gatchina confirmation
- What this changes: all 14 pages have exactly four product-form chips using `ld_city` accusative (56 total), and the same strings enter `meta keywords` through `build.py:241`. Gatchina examples are `Детский торт в Гатчину`, `Меренговый рулет в Гатчину`, `Бенто торт в Гатчину`, `Павлова в Гатчину`. CALIPER’s `68/125` includes satellite forms such as `Торты в Коммунаре`, `Торты в Сиверской`, `Торты в Тосно`, which are grammatically valid and are excluded. Correct H1/H2/main copy is also excluded. The defect should be repaired at the data/generator boundary, not by hand-editing generated pages.

### KESTREL visual cleanliness and School boundary — scope bounded, no contradiction

- Target report/finding: PR `#622` visual evidence and `08-school-synergy.md`
- Evidence angle added: settled all-suburb dark/light axe, no-JS states, full local School build/gates
- My evidence anchor: Cake `c02678a` + `025b9b24`; School `9a0b52e6`; `data/peer-adjudication.json`, `data/school-gates.json`
- Result: narrower claim for “no new defect”; School no-defect corroborated
- What this changes: KESTREL’s sampled home/catalog/reviews/wedding/Gatchina light/JS evidence cannot cover the 14 dark suburb stories, no-JS certificate/gallery states, or structural landmarks. Its School conclusion of deliberate AI access and bounded educational/commercial links is consistent with the source and successful School gates. External platform claims remain peer claims only.

### SABLE / SAFFRON / ANVIL — adjacent findings kept independent

- Target report/finding: PR `#624` Pavlova attributes; `#626` gallery CLS; `#627` performance/LCP and CALIPER cross-checks
- Evidence angle added: dedup/overlap review against CINNABAR probes
- My evidence anchor: peer heads recorded in Meta; CINNABAR `data/peer-adjudication.json`
- Result: keep independent, no ownership transfer
- What this changes: SABLE owns the attribute-sink candidate; SAFFRON owns hydration CLS; ANVIL owns performance research. CINNABAR’s no-JS gallery counter/content state is not hydration CLS, and its dark story contrast is not SABLE’s alt/aria truncation. ANVIL’s counter-mutation independently confirms why CALIPER MC-04 must not enter as a dormant-gate bug.

---

## 3. Bounded light-theme contrast adjudication

`data/current-head-recheck.json` contained additional light-theme contrast observations that were deliberately not admitted with the first package. A separate rule-only `color-contrast` run at current head `025b9b24` (mobile Chromium, both themes, `data/light-contrast-adjudication.json` + `evidence/light-contrast-adjudication.out`) now settles them.

### `CINNABAR-MC-LIGHT-CONTRAST-001` — three distinct local light-theme owners

- State: reproduced at `025b9b24`; `themeAttr=light` confirmed. Rule-only axe results: `/meringue-roll/` 3 nodes, `/call/` 2, `/404.html` 4; dark controls: `/meringue-roll/` 0, `/call/` 0, `/404.html` 1 (`.btn-home`); light home, certificates and wedding controls zero.
- Exact mechanisms:
  - meringue: one inline `style="color:var(--gold)"` price label (`.ingredient-name`, `#c9934a` on `#fcf8ee`, 2.55:1) plus two footer contact paragraphs (`p:nth-child(6)` “Пн–Сб, 10:00–21:00” and `.footer-col:nth-child(4) > p:nth-child(7)` “Пулковская ул., 19, СПб”; `#837569` on `#f6efe3`, 3.89:1). The sibling ingredient cards are repaired by `html[data-theme="light"] .ingredient-name { color:#2c1a10 }`; the inline price label is not.
  - call: `.logo` and `.back a` both use `#c9934a` on `#fdf6ee` (2.52:1). The page has no theme tokens at all; only `html[data-theme="dark"]` background changes.
  - 404: `.btn-home` white on gold (2.70:1 light; 2.20:1 dark), `.btn-wa` green `#25d366` on cream (1.74:1), and `body > p` / `.brand` at 3.47:1. Dark mode is not a complete repair: the gold button remains below threshold.
- Boundary: this is not the dark suburb `.city-story` token leak (`CINNABAR-MC-DARK-STORY-001`), and not the structural landmark candidate. Keep the three owners local; do not merge into a site-wide color claim.
- Not admitted: earlier mixed/source-tree home-page observations (`about-compact` muted text, calculator labels/hints, weight output) did not reproduce at `025b9b24` under the rule-only light-theme run (`light/` 0 nodes; representative computed styles now `#6b4c38` on white and `--gold-ink:#865a24`). Treat them as stale/scope-bounded, not as a current defect.
- Suggested verification: rule-only axe light+dark on these three routes; light 3/2/4 → 0 and dark 404 `.btn-home` → 0; preserve the passing home/certificates/wedding controls.

---

## 4. Challenges and negative findings

### Challenge CALIPER `MC-04` — published mutation is a no-op; built artifact is coherent

- Target report/finding: PR `#623`, consent revision-gate gap
- Reason: the named Gatchina source tag is versionless, so replacing a versioned literal does nothing; green exits after a no-op do not test the gate
- Contradictory evidence angle: source census, independent no-op replay, built-artifact identity, and ANVIL’s real counter-mutation
- Evidence anchor: `data/caliper-corroboration.json`, `data/peer-adjudication.json`; Product `c02678a`; ANVIL `06-caliper-cross-verification.md`
- Recommended result: reject as a current defect; preserve only a design-level owner question if desired
- Detail: source has 30 versionless consent references plus the versioned home reference; the Pages build rewrites all 31 pages to a single `jsh=1584dd76c682` identity and its artifact checks pass. Replaying CALIPER’s sed on Gatchina produces no diff. ANVIL’s actual versionless→`?v=20269999r98` mutation fails both `audit.py` and `release_contract.py`. The remaining versionless/dual-cache identity is intentional design, not the advertised asleep gate. A dead/duplicate cache identity may be a cleanup question, but it is not a demonstrated user-facing defect.

### Negative finding — transient reveal states are not persistent no-JS concealment

- Target report/finding: CINNABAR working hypothesis from early no-JS scans
- Reason: home/Gatchina/Kolpino reveal content around 2.2 s; reduced motion is immediate
- Contradictory evidence angle: timed no-JS runs plus source fallback
- Evidence anchor: `data/nojs-final.json`, `data/nojs-summary.json`, `evidence/nojs-final.out`
- Recommended result: invalid; do not report
- Detail: the only persistent hidden nodes on those pages are closed calculator/cart UI. Certificates are the distinct exception because their reveal has no fallback. Do not cite early hidden-node counts as a site-wide no-JS outage.

### Negative finding — long WhatsApp recovery is not order loss

- Target report/finding: potential CINNABAR overstatement of `CINNABAR-MC-HANDOFF-LONG-001`
- Reason: the 1,928-character text is fully present in the recovery region with copy status and a bare WhatsApp link
- Contradictory evidence angle: runtime recovery text and source branch
- Evidence anchor: `data/handoff-summary.json`, `data/handoff-final.json`
- Recommended result: keep only the event/step consistency question; reject “order lost”
- Detail: the case remains useful because WhatsApp and Telegram differ in lead/step semantics, but the user has an explicit recovery path. No real message was sent.

### Negative finding — carousel/lazy-image/overflow/target-size hypotheses are not admitted

- Target report/finding: CINNABAR early route-scan anomalies and peer-withdrawn claims
- Reason: wide descendants are inside intentional carousels; zero-natural-width images are lazy `data-src`/inactive slides; generic sub-44 px targets are not automatically WCAG 2.5.8 failures
- Contradictory evidence angle: route-level `scrollWidth == clientWidth`, hydrated rechecks, peer spacing analysis
- Evidence anchor: `data/route-audit-summary.json`; KESTREL/CALIPER negative sections
- Recommended result: invalid / withdrawn; no new row
- Detail: no horizontal document overflow was established. Fetched live negative stat counters are extraction artifacts, not source values; source targets remain `5/6/14`.

### Negative finding — School development advisories and development release marker are not production defects

- Target report/finding: School local build/audit package
- Reason: production dependency audit has zero vulnerabilities; dev-only `cross-spawn`/`minimatch` advisories do not establish a shipped runtime path; local `dist/release.json` says `development` because release identity is generated in the release workflow
- Contradictory evidence angle: exact build/audit scripts and artifact
- Evidence anchor: School `9a0b52e6`; `../CINNABAR/2026-12-02/evidence/`; `data/school-gates.json`
- Recommended result: not a current Product defect; preserve environment/build-mode boundary
- Detail: `npm run build`, `check`, `lint`, `audit:content`, `audit:build`, `audit:site`, `audit:privacy` all passed. No-JS 16,317 checks passed; SEO 31,030 checks passed; raw build has 170 documents/172 HTML files/163 hydrated islands. This is not a production deployment or field-performance claim.

---

## 5. Root-cause clusters

### Cluster `theme-token-scope`

- Findings/symptoms included: `CINNABAR-MC-DARK-STORY-001`; the bounded `CINNABAR-MC-LIGHT-CONTRAST-001` is a separate three-owner light-palette cluster (inline gold price, tokenless call page, 404 palette), not another instance of the suburb token leak
- Shared mechanism: tokens declared on a component (`.mobile-menu`) are consumed by an unrelated component (`.city-story`) with hard-coded light fallbacks
- Surface evidence: 14×3 dark contrast nodes; zero light
- Mechanism evidence: exact CSS custom-property scope and fallbacks
- Lifecycle evidence: story block added later (`r47`) than the menu token system; current head unchanged
- Why local patches may be insufficient: changing only Gatchina or one paragraph would leave the shared token contract broken for the other 13 pages and the lead/body variants
- Suggested status: systemic-root candidate within one CSS owner; keep independent from landmark/no-JS clusters
- Representative cases that should be tested: all 14 suburbs, both themes, lead + both paragraphs, 390 and desktop widths
- Known exceptions: light mode passes; other page components using their own theme tokens are out of scope

### Cluster `progressive-enhancement-contract`

- Findings/symptoms included: `CINNABAR-MC-NOJS-CERTS-001`, `CINNABAR-MC-NOJS-GALLERY-001`
- Shared mechanism: meaningful content exists in HTML, but the visible/complete experience depends on JS adding state; fallback contracts differ by page
- Surface evidence: five invisible certificate cards; one gallery card and zero counters
- Mechanism evidence: `.cert-card{opacity:0}` + sole observer; gallery empty filter/counters + `boot()` renderer
- Lifecycle evidence: normal-JS certificate/gallery tests do not cover disabled JS; home/suburb reveal has a fallback, certificates do not
- Why local patches may be insufficient: an opacity-only patch for certificates would not address gallery counters/inventory; a gallery static-card patch must not destabilize SAFFRON’s CLS work
- Suggested status: keep as two independent defects with a shared test-policy recommendation, not one inflated system root
- Representative cases that should be tested: JS disabled and JS failed after parse; 390/1440; normal-JS regression; reduced motion
- Known exceptions: home/suburb reveal content is already fallback-visible; gallery SEO copy and one LCP card are present

### Cluster `handoff-success-semantics`

- Findings/symptoms included: `CINNABAR-MC-HANDOFF-LONG-001`
- Shared mechanism: lead event and wizard advancement are coupled to `window.open` success while recovery is a separate branch
- Surface evidence: long WA recovery with no event/step 2; TG opens with event/step 3
- Mechanism evidence: `openCartMessenger`, `buildWA`, `buildTG`, recovery helpers
- Lifecycle evidence: ordinary/blocked/denied paths have different but explainable event behavior; long path is the edge case
- Why local patches may be insufficient: forcing `window.open` or truncating text would violate the existing full-text recovery design
- Suggested status: keep-independent, owner decision on semantics
- Representative cases that should be tested: normal, long, popup blocked, denied consent, clipboard denied, visible buttons after hit-target correction
- Known exceptions: denied consent should continue to suppress analytics; ordinary WA handoff succeeds

---

## 6. Value and cost assessment

| Candidate | User/operator impact | Frequency / blast radius | Recurrence risk | Repair size | Regression risk | Recommendation |
|---|---|---|---|---|---|---|
| dark story | severe readability loss in dark story copy | 14 suburb pages, 3 nodes each | high until token contract fixed | small CSS + all-suburb test | low | fix-now after normal admission |
| landmarks | weaker AT navigation on 5 routes | 4 missing-main routes + 1 nested aside | medium; standalone pages drift from shell | small HTML per route | low | fix-now / batch as one semantic lane |
| no-JS certificates | all certificate cards visually absent | one route, all 5 cards | medium; no fallback test | small CSS/JS + no-JS test | low | fix-now |
| no-JS gallery | 43 of 44 media items and filters absent; false zero counters | one route, no-JS state | medium-high; static/client owners can drift | medium; static fallback or shared render | medium, especially CLS | verify-first, coordinate with SAFFRON |
| long handoff | recovery exists; analytics/step inconsistent | long comments / popup failures | medium | small logic + tests | medium around lead semantics | owner-decision / verify-first |
| School zero-state | none found | n/a | n/a | n/a | n/a | preserve |

Do not combine these into a single “quality” row. They have different owners, states and acceptance tests. The existing performance residual `MC-MOBILE-PERF-BUDGET-001` remains owned by Product `#100`; no performance closure is claimed.

---

## 7. Suggested verification wave

- Package of findings: dark story + landmarks as one a11y verification wave; no-JS certificates/gallery as one resilience wave; long handoff as a separate cart/analytics wave.
- Questions the wave should answer:
  1. Does every suburb story meet AA in both themes at mobile and desktop after a token-scoped repair?
  2. Does every public route expose exactly one main landmark and top-level complementary landmarks?
  3. Do certificate/gallery no-JS states expose truthful, usable content without harming normal-JS LCP/CLS?
  4. What should count as a lead/step transition when a handoff is recovered but no messenger URL opens?
- Evidence-critical owners: `css/mc-2026.css`; the five HTML route owners; `certificates/index.html`; `gallery/index.html` + `js/gallery/*`; `js/main.js` handoff functions; Product test harness.
- Recommended witness angles: W1 rendered surface; W2 exact source; W3 exact Pages artifact; W4 independent browser rerun; W6 test-history/false-green review.
- What does **not** need global revalidation: pricing/delivery tables, sitemap canonical set, Telegram role split, School corpus, VK/YouTube/Dzen, performance residual, Pavlova attributes, gallery hydration CLS.
- Possible outputs: Product repair PRs with focused regression tests; verifier comments on peer claims; a single later synthesis rather than duplicate CINNABAR MASTER edits.

---

## 8. Suggested repair boundaries

- Local lane: theme-aware story tokens; main/aside structure; progressive-enhancement fallbacks; explicit handoff state semantics.
- System lane: a shared route-shell/landmark contract and a no-JS contract matrix are reasonable **after** the local repairs. Do not start with a site-wide rewrite.
- Do not mix with: Product `#100` performance work, SAFFRON gallery CLS/DPR experiments, SABLE attribute escaping, CALIPER consent wording, or Product PR `#200` dock/scroll changes (merged into current head `025b9b24`).
- Minimum regression witness:
  - dark: 14×0 contrast nodes in both themes for story selectors;
  - light contrast: meringue/call/404 rule-only nodes 3/2/4 → 0 and dark 404 `.btn-home` 1 → 0; keep home/certificates/wedding controls at zero;
  - landmarks: structural axe zero on the five routes and existing controls;
  - no-JS: 5/5 certificate cards visible; gallery truthful inventory/counters or a documented equivalent fallback;
  - handoff: full text preserved, correct lead/step semantics in normal/long/blocked/denied cases, no provider transmission in tests.
- Is live evidence actually required? yes for a later production-repaired claim and any field/CLS conclusion; no for the initial exact-source repair.
- Required exact-head checks: Product `npm run qa`, relevant Playwright route/a11y/no-JS tests, Pages build + artifact audit, and exact-head protected workflows. Do not relax thresholds.
- Is merge admission machine-enforced? AuditRepo intake structure/validator/artifact gates: yes. Product merge admission: read exact repair-head workflows; not established by this report.

---

## 9. Owner decisions

- Decision needed: whether long-order WhatsApp recovery should count as a lead and advance the wizard, and whether a recovered handoff should use a distinct analytics event.
- Available options: (a) keep step 2/no lead and clarify copy; (b) advance to a “recovery/send manually” step and emit a non-lead recovery event; (c) treat opening the bare WA link as the conversion point.
- Trade-offs: analytics purity versus funnel continuity; changing lead semantics can distort existing reports; forcing URL opening can truncate or lose text.
- Default recommendation: preserve full text and consent, add an explicit recovery state/event, and do not mark `generate_lead` until the user has a real handoff opportunity.
- Other decisions: CALIPER’s consent wording and non-blocking-vs-modal question remain Product/privacy owner decisions; no legal conclusion is supplied. CALIPER MC-04’s versionless cache-identity cleanup is optional design hygiene, not a mandatory defect on current evidence.

---

## 10. Summary for verifier

- Strongest new evidence: all-suburb settled dark contrast (14×3) with exact token-scope root; no-JS 5/5 certificate invisibility with sole-observer source root; no-JS gallery one-card/zero-counter state with 28/16 source inventory; current-head reproduction at `025b9b24`. Bounded follow-up adjudicated the light-theme contrast candidates: meringue/call/404 are current at `025b9b24` (3/2/4 nodes, dark 404 button 2.2:1), while the earlier home observations are stale/scope-bounded and stay unadmitted.
- Findings likely current when selected: dark story, landmarks (source unchanged), no-JS certificates, no-JS gallery. Long handoff is a narrower consistency candidate, not order loss.
- Systemic clusters: theme-token scope; progressive-enhancement contract (two independent defects); handoff success semantics. None justifies a global rewrite.
- Likely stale/invalid items: CALIPER MC-04 as a dormant gate; CALIPER MC-03 at 68 chips (narrow to 56); transient reveal concealment; broken lazy images; carousel overflow; generic target-size claims; live negative counters; School dev-only advisories.
- Highest-value next work: admit/verify dark story and no-JS certificates first, then landmarks, light contrast and gallery fallback in coordination with SAFFRON; adjudicate handoff semantics separately. The dedicated light-theme sweep has now adjudicated the meringue/call/404 candidates into `CINNABAR-MC-LIGHT-CONTRAST-001`; the earlier home contrast observations are explicitly not admitted. Preserve `MC-MOBILE-PERF-BUDGET-001` and peer-owned findings without duplication.
- Peer corroboration ready for synthesis: CALIPER MC-01/02 mechanism with owner/CRO boundaries; MC-03 at 56 chips; MC-04 challenged. KESTREL visual scope bounded, School zero-state corroborated, external platform claims unverified.
- No MASTER row, durable classification, Product repair, provider write or real customer message is asserted by this intake.

---

## Files in this intake folder

1. `REPORT.md` — this report.
2. `README.md` — identity, scope, package map and verifier notes.
3. `IDENTITY.md` — CINNABAR actor/branch boundary.
4. `ENVIRONMENT.md` — toolchain, exact network limits and initial anchors.
5. `data/settled-axe-suburbs.json` — original 14×2 settled axe matrix.
6. `data/landmark-axe.json` + `evidence/landmark-axe.out` — structural-only route matrix.
7. `data/nojs-final.json`, `data/nojs-summary.json`, `evidence/nojs-final.out` — no-JS states.
8. `data/handoff-final.json`, `data/handoff-summary.json`, `evidence/handoff-final.out` — source/build handoff matrix.
9. `data/geo-grammar-census.json` — independent 14-city/56-chip census.
10. `data/caliper-corroboration.json`, `data/caliper-corroborate.mjs` — first-visit consent runtime.
11. `data/peer-adjudication.json` — explicit peer dispositions.
12. `data/route-audit-summary.json`, `data/route-summary.json` — route smoke and negative-boundary context.
13. `data/school-gates.json` — School exact-head gates; detailed logs in the School intake.
14. `shots/nojs-certificates.png`, `shots/nojs-gallery.png` — full-page no-JS visual evidence. The 3.4 MB `gatchina-desktop.png` context capture was removed during artifact admission (over 2 MiB); dark-story evidence is the axe JSON, not that screenshot.
15. `comments/` — peer-specific corroboration/challenge notes.
16. `data/current-head-recheck.json`, `evidence/cinnabar-current.out` — current-head rerun at `025b9b24` (dark-story and no-JS confirmation; mixed WCAG run is not used for structural claims).
17. `data/light-contrast-adjudication.json`, `evidence/light-contrast-adjudication.out` — bounded rule-only light/dark adjudication at `025b9b24`; `scripts/cinnabar/light-contrast-adjudication.mjs` is the reusable probe.
18. `scripts/cinnabar/*.mjs` — reusable probes for exact-source/artifact reruns.
18. `VALIDATION.md` — committed validator/matrix results; raw local `*.log` files are gitignored and not part of the package.

## Status boundary

This intake uses `candidate` and `reproduced-by-agent`. `FAIL` above means the named assertion failed at the stated anchor; it does not assign a durable AuditRepo classification. `verified-source`, `verified-browser`, `verified-build`, `verified-artifact` and `verified-live` labels describe evidence type only. Durable `verified-at-anchor`, systemic-root, invalid, closure and MASTER decisions belong to the authorized verifier/synthesis path. Product HEAD movement does not rewrite the recorded anchors; it triggers the explicit current-head rechecks documented above.
