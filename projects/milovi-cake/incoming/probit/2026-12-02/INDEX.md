# PROBIT — Milovi Cake intake index, 2026-12-02

> **MAX integration boundary (2026-12-05):** W20–22 are historical witnesses, not three current defects. W20 confirms a native date-widget/hint contradiction in one renderer only; `buildMessage()` consumes ISO YYYY-MM-DD values and compares ISO Moscow dates. Day-first JS and wrong-date delivery are not established; missing element-specific `lang` is not a defect when document language is inherited. W21: current source at `f991a29f` retains unconditional eager poster delivery; historical network bytes are not a fresh measurement, and media on the two `<source>` elements alone can still fetch JPEG fallback. Preserve mobile LCP and verify actual requests. W22 catalog integrity and W19 offline route identity were repaired by Product #207/#208 and retired in [current closure ledger](../../verified/CLOSURE_LEDGER.md) after exact release QA. Theme, capacity and progressive enhancement are already tracked by [MASTER](../../verified/MASTER_BUG_MATRIX.md); guest-model semantics require owner context, not a unilateral numeric change. Lab LCP passing is not field or strict repeated-budget closure. Original evidence and index rows are retained below.

Anchor `Milovi_Cake@025b9b24` (= live `release.json`) unless a file states otherwise. One row per
artefact, in the order the waves ran. Everything here is evidence; **nothing here is a MASTER row** —
`verified/MASTER_BUG_MATRIX.md` and `WORK_QUEUE.md` were not edited by this agent.

| # | file | what it establishes | verdict |
|---|---|---|---|
| 1 | `REPORT.md` | Cart unreachable at the top of 15 pages; Product/Offer asymmetry (25 nodes, 14 per-kg without `offers` by contract); hours split; gallery filters/video/CDN behaviour; media gate hides 3 files | **defects** |
| 1b | `REPORT.md` §2 | School hardcoded 158 in JSON-LD; `StatsBar` 100 %; VCM index shape; two gate modules without `__main__` | candidates |
| 2 | `NOTES-WAVE2.md` | Raw numbers behind wave 2, plus the do-not-reuse list | raw data |
| 3 | `WAVE3-runtime.md` | 252-state breakpoint table: `#cartBtn` 34×30 on all 7 desktop widths, 0×0 below 769; 0 horizontal overflow; sitemap/robots/inbound links | **defects** |
| 4 | `WAVE4-cross-repo.md` | Claims vs artefacts: no `aggregateRating` anywhere, 5 certificates = 5, six prices with no drift, 101/101 FAQ answers visible; VCM op-index measured | **negatives** |
| 5 | `WAVE5-reviews.md` | 8 review cards, **40/40 five stars**, 4 undated, Яндекс dates out of order, identical on 15 pages; suburb stories refuted as templated | **defect** |
| 6 | `WAVE6-gallery-responsive.md` | `/gallery/` double-fetches the hero (AVIF preload + WebP paint), 0 `srcset`/`sizes`, 706 KB images on mobile | **defect** |
| 7 | `WAVE7-form-validation.md` | Phone rule `length < 11`: rejects a correct 10-digit number, accepts `00000000000`; two copies, no test | **defect** |
| 8 | `WAVE8-consent.md` | Consent gate verified real (0 requests before a choice); `privacy/` prints a last-updated date five weeks older than the file | **defect (small)** |
| 9 | `WAVE9-alt-and-counters.md` | 0 of 236 images missing `alt`; the one `alt=""` exception is `/gallery/`'s deliberate LCP card; counters say «0 фото» for 44 items | **defect (small)** |
| 10 | `WAVE10-a11y-structure.md` | 0 heading jumps, 0 dangling `aria-*`, 77 labelled dialogs; homepage FAQ shows **0 of 9 answers without JS** while 51 `<details>` elsewhere need none | **defect** |
| 11 | `WAVE11-calculator.md` | Calculator, minimums, arithmetic and cart handoff all agree with the price table; only the `~` marker is arbitrary | **negative + nit** |
| 12 | `WAVE12-call-page.md` | `/call/` is `noindex,nofollow`, unreachable from 30 pages, 6 visible words, 0 chat links — while its head promises a catalogue | **decision, not a bug** |
| 13 | `WAVE13-pwa.md` | Icons/screenshots match their real pixel sizes byte for byte, 16 versioned precache entries agree with the pages, both shortcuts resolve; only `CACHE_NAME` still says `r192` | **negative + nit** |
| 14 | `WAVE14-corrections.md` | Peer review accepted: wave 9's alt finding withdrawn, wave 11's price-table and tilde claims corrected, one inherited claim withdrawn, one ANVIL conclusion narrowed | **corrections** |
| 15 | `WAVE15-cart-capacity.md` | The cart carries **20 кг** of a cake the calculator caps at **10 кг**, the hint prints «Максимум: 20 кг», and the WhatsApp handoff sends «Бисквитный торт — 20 кг»; `cartQuantityMax` reads no product cap at all and its `5` arm is unreachable | **defect** |
| 16 | `WAVE16-guest-model.md` | Two guest models ship: calculator `weight/0.2` (**200 г/гость**) vs wedding page `guests*0.17` (**170 г/гость**) — 50 guests = `10 кг/28 000 ₽` vs `8,5 кг/25 500 ₽`; 1 855 internal links, 0 dead | **defect** |
| 17 | `WAVE16b-theme-sources.md` | Three theme sources disagree: `data-theme` from `localStorage` or a hard `light` default, `theme-color` from the OS media query — 3 of 4 combinations cross (cream page in a dark browser bar, or near-black page in gold); the dark render's toggle still says «Включить тёмную тему» with no `aria-pressed` | **defect (small)** |
| 18 | `WAVE17-verification.md` | Verification wave, **no new defect**: reduced motion 31→5 and 66→1 with every infinite animation stopped; 30/30 og:image exactly 1200×630; cart drawer has real `role=dialog`+`aria-modal`, a 14/14 Tab trap and focus returned to the trigger; 14 suburb delivery prices 0 drift; 1 855 links 0 dead — plus **5 of my own false positives** caught before publication (FP-1..FP-5) | **negative + self-correction** |
| 19 | `WAVE18-owner-gates.md` | Ran the product's **own** gate suite against the anchor: `audit.py` PASSED, `run_contract_tests.py` **113 tests OK**, 11 other contracts green — then re-derived its one warning cluster and found **wave 1 §1.5 already reported it** (962 KB / 12 files vs my 844 KB / 10); new detail: the 4 "dead" WebP hero files are exact-dimension fallbacks the `<picture>` never offers | **negative + re-verification + self-correction** |
| 20 | `WAVE19-offline-navigation.md` | **Offline run at last** (served on `localhost:8099`, a secure context): any uncached route silently returns the **homepage document** at its own URL — `/dostavka-i-oplata/` shows the homepage title and `h1` with no notice; and the offline homepage is missing **34 of 53** images (only 5 images are precached) | **defects (2)** |
| 21 | `WAVE20-date-field.md` | The delivery-date field prints `mm/dd/yyyy` one line above a hint that says «дд.мм.гггг», with no `lang` on the input — identical under `ru-RU` and `en-US` contexts. A customer who follows the hint types a day-first date and either is refused or gets the month/date swapped; a cake arrives on the wrong day. Plus **3 refutations**: the 4096-char WhatsApp handoff truncates honestly (URL 4051, 15 items + «…и ещё 26 поз.», total `229 600 ₽` = 41×2×2800), the recovery panel does hold the full order (4809 chars, 41 bullets, 350×145 visible) — after **my own first probe wrongly reported it absent** — and School's 47-entry dead-URL registry appears nowhere in the corpus (0/47, 0/371) | **defect (small)** |
| 22 | `WAVE21-dead-poster.md` | The Product shipped an AVIF mobile LCP poster mid-audit; it **survives** (single request, no double-fetch, `/` LCP 1492 ms, desktop waste halved 58 894→38 041 B). What it exposed: above 768 px `.hero-art` is `display:none` yet the poster is fetched and decoded on **every** desktop width 769–1920 — 38 041 B at 0×0, `fetchpriority="high"`, while 53 `<img>` cost only 3 requests because everything else is lazy. Their own gate pins source order and size but never the delivery condition. Plus a **process correction**: the mirror was one commit *behind* the anchor, wave 20 re-verified as unaffected | **defect (small)** |
| 23 | `WAVE22-catalog-attr-reverify.md` | The registry's open defect **`MC-CATALOG-ATTR-ESCAPE-001` re-verified at the current head** `209ca4b7`: reproduces exactly — 45 truncated alts, 30 truncated arrow names, 75 malformed attributes, 15 correct headings across 15 routes; AX tree announces «Пирожное » and «Предыдущее фото — Пирожное », cut at the first quote, while the `h3` is correct so no screenshot shows it. **One clause refuted**: `switchBentoTab` shares the unsafe pattern but cannot manifest — its only variant is «Макси Бенто», proven by click. Also records why it hid on `/`: the homepage catalog renders only on scroll (5 skeletons until then) | **defect confirmed + 1 refuted clause** |

Machine-readable censuses beside them: `reviews-census.json`, `gallery-responsive-census.json`,
`form-validation-census.json`, `consent-census.json`, `alt-census.json`, `a11y-structure-census.json`,
`calculator-census.json`, `call-page-census.json`, `pwa-census.json`, `cart-capacity-census.json`, `guest-model-census.json`, `theme-census.json`, `verification-wave-census.json`, `verification-gates-census.json`, `offline-census.json`, `date-field-census.json`, `poster-waste-census.json`, `catalog-attr-census.json`. Screenshots `01`–`17`, `22`–`24` are the visual witnesses named in the files that use them.

## The four things this intake refutes (do not re-report)

1. **Perf budget is met** — `/` LCP 1700 ms, `/meringue-roll/` 1376 ms, `/prigorody/gatchina/` 1428 ms
   on gzip `:8081`, 390×844 DPR2, Slow-4G, CPU×4, median of 3. My own earlier 4188 ms figure came
   from the **uncompressed** mirror and was wrong; it is withdrawn in `REPORT.md` §6.
2. **Duplicate stylesheets** — the "same sheet loaded twice" suspicion does not survive the network log.
3. **The 641–768 px touch-target "gap"** — a later CSS layer re-applies the 44 px floor at 641/700/768;
   geometry alone without `getComputedStyle` produced that false positive.
4. **Templated suburb stories** — 14 pages, 14 distinct ~163-word texts; the 0.56–0.58 n-gram overlap is
   delivery/filling/contact boilerplate plus the review module.

## Boundaries that apply to every file here

- Lab measurements only; no field data, no analytics readback.
- Shell egress to `*.milovicake.ru` closed mid-session, so no live re-read after wave 1; the close-out
  recheck in `README.md` relies on the public API plus the successful live-proof deploy run and is
  labelled as weaker than a snapshot.
- No Product file was modified, no provider was written, no PR outside AuditRepo was touched.
