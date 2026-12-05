# MASTER BUG MATRIX — Milovi Cake

> SSOT for current verified necessary work only.

## Current state

| Field | Value |
|---|---:|
| Active work units | **7** |
| Direct current defects | **4** |
| Verified necessary improvements | **0** |
| Narrowed residuals | **1** |
| System verification lanes | **2** |
| Owner decisions | **0** |
| Closed/stale/duplicate/absorbed rows in MASTER | **0** |

## CURRENT DEFECTS — 4

| ID | Current problem | Boundary | Evidence |
|---|---|---|---|
| `MC-CATALOG-ATTR-ESCAPE-001` | Product `Пирожное "Павлова"` is interpolated unescaped into catalog `alt` and prev/next `aria-label` attributes: on `/` and all 14 suburb routes, three image alts and two arrow names truncate, and five stray `Павлова""` attributes appear per route. Visible `h3` stays correct. | Keep the repair in Product `js/main.js` attribute construction (`renderCatalog()` is the currently manifest sink; `switchBentoTab()` is a latent sibling sink with the current quote-free `Макси Бенто` variant): escape attribute values or build DOM safely, preserve visible copy/cart/Telegram/images, and add an attribute-integrity regression guard. Static first-party data means accessibility/DOM integrity, not demonstrated XSS. Product PR `#200` is merged as current `main@025b9b2` and did not repair the sink; exact current-head DOM and CDP AX probes reproduce the defect. | [`verification 2026-12-02`](../verification/2026-12-02-sable-current-head/REPORT.md), [`intake`](../incoming/SABLE/2026-12-02/REPORT.md) |
| `MC-CART-CAPACITY-AUTHORITY-001` | Calculator `CAKE_CONFIGS` caps biscuit at 10 kg and 3D at 15 kg, while `cartQuantityMax()` allows 20 kg for weight-based products; the `maxiVariant` 5 kg arm does not apply to the sole piece-based maxi product. PROBIT and ANVIL independently exercised the cart through 20 kg and handoff; LATTICE and MAX SOLO corroborated the source. | Reconcile the business cap across calculator, catalogue, persisted cart, quantity controls and handoff under one product/configuration authority; do not silently select a new business limit or discard existing orders. Cover kg and piece families. Verify actual user flow, boundary values and existing over-cap entries. | [Merged synthesis, addenda 1–2](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md); [current Product source at 209ca4b7](https://github.com/FedorMilovanov/Milovi_Cake/blob/209ca4b7f2663ad3bed0322a53629d1471f06380/js/main.js#L349), [cart cap](https://github.com/FedorMilovanov/Milovi_Cake/blob/209ca4b7f2663ad3bed0322a53629d1471f06380/js/main.js#L671) |
| `MC-OFFLINE-NAVIGATION-IDENTITY-001` | On a network failure for an uncached HTML navigation, service worker `sw.js:104–112` returns the cached homepage regardless of requested URL. ANVIL W21-5 and PROBIT W19 independently reproduced this on built artifacts; MAX source check at `209ca4b7` confirms the same fallback, with no SW/build-script changes since `025b9b2`. | Preserve cached route identity; return an explicit offline/unavailable response for uncached routes instead of a different document under the requested URL. Verify known cached, uncached valid and nonexistent URLs in a real controlled offline browser; preserve online error handling and reconnection. | [Merged synthesis addenda 3 and 5](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md); [Product fallback](https://github.com/FedorMilovanov/Milovi_Cake/blob/209ca4b7f2663ad3bed0322a53629d1471f06380/sw.js#L104) |
| `MC-SUBURB-STORY-CONTRAST-001` | All 14 dark suburb stories inherit neither of the mobile-menu-scoped ink variables; fallback colors `#2a1d14` and `#5b4636` on `#0e0905` produced 1.21:1 and 2.23:1, three failing text nodes per route (42 total). CINNABAR/LATTICE/ANVIL evidence is corroborated by current source at `bc72c68d`. | Give story text theme-aware semantic ink ownership, preserve both themes and unique copy. Verify settled computed contrast in both themes across all 14 routes; keep separate from theme switching because the token-scope failure is distinct. | [CINNABAR report](../incoming/cinnabar/2026-12-02/REPORT.md), [merged synthesis](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md), [current CSS](https://github.com/FedorMilovanov/Milovi_Cake/blob/bc72c68d2b922c4f601f0b73936beea9d9200b1b/css/mc-2026.css#L2020) |

## VERIFIED NECESSARY IMPROVEMENTS — 0

| ID | Needed implementation | Why |
|---|---|---|

## NARROWED RESIDUALS — 1

| ID | Current residual | Next boundary | Evidence |
|---|---|---|---|
| `MC-MOBILE-PERF-BUDGET-001` | Owner issue `Milovi_Cake#100` remains open: CI `Lighthouse` and `Lighthouse artifact` pass on `main@8c67865d`, but non-blocking warnings remain for `largest-contentful-paint > 2500 ms` on `/` (`3157.17 ms`) and `/meringue-roll/` (`2868.61 ms`), `/` artifact `n=3` hits `LCP 2327/2520 ms` and max `TBT 1574 ms` (median `72 ms`), and field CrUX p75 is unproven. | Trace and reduce cold mobile main-thread Layout/hero paint delay on `/` and `/meringue-roll/` until `LCP <= 2500 ms` and `TBT <= 300 ms` pass across runs without threshold relaxation, `content-visibility:auto`, or protected UI/SEO regressions. | [`reverify 8c67865`](../reverify/CURRENT_HEAD_REVERIFY_2026-11-21_8c67865.md) |

## SYSTEM VERIFICATION LANES — 2

| ID | Verified work package | Next boundary |
|---|---|---|
| `SYS-MC-THEME-STATE-AUTHORITY` | Rendered theme, OS-selected `theme-color` metadata and route-specific root styles disagree. Shared `syncThemeControls()` targets nonexistent media-less meta on current pages; `/prigorody/` inline light root overrides its dark CSS. PROBIT W16b and ANVIL W23 independently measured the state seam; ANVIL's settled ablation and current source establish the root-style manifestation. The shared main.js toggle-label claim was refuted and is excluded. | Resolve theme once under existing owner-selected default policy; project resolved state to root canvas, color-scheme, browser chrome and applicable controls across route families; keep stored choice, no-flash and reload behavior. Do not prescribe OS-first unless owner changes default. Verify OS × stored choice × real toggles/reload and built HTML; no dead meta selector or isolated route override. [ANVIL W23](../incoming/ANVIL/2026-12-02/25-wave23-five-theme-signals-and-the-adjudication-of-probit-waves-16-16b-17.md), [synthesis addendum 6](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md), [current shared JS](https://github.com/FedorMilovanov/Milovi_Cake/blob/209ca4b7f2663ad3bed0322a53629d1471f06380/js/main.js#L13), [hub source](https://github.com/FedorMilovanov/Milovi_Cake/blob/209ca4b7f2663ad3bed0322a53629d1471f06380/prigorody/index.html#L2). |
| `SYS-MC-PROGRESSIVE-ENHANCEMENT-CONTENT` | Two distinct implementations lack a truthful baseline: `/certificates/` defaults all five cards to opacity zero until JS adds `.visible`; `/gallery/` supplies one static card and zero photo/video counters despite 28 photo and 16 video records. CINNABAR no-JS runtime and LATTICE corroboration; current source at `bc72c68d` confirms both mechanisms. | Keep meaningful certificate content visible by default; enhancement may animate and open lightboxes. Supply truthful gallery counts and usable baseline inventory or explicit limited-mode fallback from existing data authority; preserve LCP card and normal JS behavior. Independently verify disabled/failed JS and normal interaction on both routes. No claim of search ranking, complete gallery blankness, or offline cache failure; offline route identity remains separate. [CINNABAR](../incoming/cinnabar/2026-12-02/REPORT.md), [synthesis](../verification/2026-12-03-lattice-wave-synthesis/REPORT.md), [certificate CSS](https://github.com/FedorMilovanov/Milovi_Cake/blob/bc72c68d2b922c4f601f0b73936beea9d9200b1b/certificates/index.html#L661), [gallery markup](https://github.com/FedorMilovanov/Milovi_Cake/blob/bc72c68d2b922c4f601f0b73936beea9d9200b1b/gallery/index.html#L257). |

## OWNER DECISIONS — 0

| ID | Missing decision |
|---|---|

## Current disposition

2026-12-04 W15: Product `bc72c68d2b922c4f601f0b73936beea9d9200b1b` advances from `209ca4b7` only by merged meringue performance work; no changed certificate/gallery/story CSS owners. Current source was fetched directly; independent browser results are the merged CINNABAR/LATTICE/ANVIL witnesses, not a new MAX browser run. Admitted one local contrast defect and one progressive-enhancement content work package with separate acceptance boundaries. No new Product mutation; existing theme and offline findings remain separate.

2026-12-04 MAX SOLO: exact Product `209ca4b7f2663ad3bed0322a53629d1471f06380` source confirms both current catalogue attribute interpolation and the calculator/cart capacity divergence. [PROBIT W22](https://github.com/FedorMilovanov/AuditRepo/pull/651) independently reports the same 45/30/75/15 catalogue census and bounds the second sink as latent; MAX source inspection corroborates the mechanism, not a new browser run. Capacity is admitted from merged LATTICE synthesis addenda 1–2 and current source; no new Product mutation, runtime or live certification. The mobile performance residual remains open. Same-head source check of offline navigation and theme authority corroborates merged independent runtime witnesses at `025b9b2`: exact compare shows two intervening commits and eight changed files, none in service worker, shared theme JS or suburb hub; homepage still has both OS-scoped metas. No new browser run claimed. Offline gallery content and other PWA candidates are not counted separately in this wave.

The 2026-12-02 SABLE current-head pass at Product `025b9b241c0d51156157f54f7f65320918dc7179` (merged PR `#200`) admits one bounded direct defect, `MC-CATALOG-ATTR-ESCAPE-001`. Evidence is clean-checkout local rendered DOM and independent CDP accessibility-tree names on `/` and all 14 suburb catalogs plus exact source (45 truncated image alts/names, 30 truncated arrow names, 75 malformed attributes, 15 correct headings). Exact-current Pages deployment `8234699753` and CI live-release/transport-smoke succeeded for `025b9b2`; SABLE's direct production fetch failed, so production rendered DOM remains unobserved. The owner reports TBT improvement from PR `#200` but explicitly keeps `#100` open for LCP/field-p75 acceptance; SABLE's raw A/B artifact remains unread after three download failures.

The 2026-09-12 suburb sitemap-freshness root and `MC-WEBKIT-RESILIENCE-001` (closed across PRs `#107`, `#181`, and `#182` at `main@8c67865d37e79f2772558f90c231f3aa2d604fc5`) remain closed and absent from MASTER.

`MC-LIGHTHOUSE-TBT-DIVERGENCE-001` is reconciled into `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`): CI `Lighthouse` workflows are green, while strict owner mobile LCP/TBT budgets remain unproven in cold runs and field CrUX.

Product issue `#82` closed `completed` on `2026-11-05`. Measurement/GSC wait-for-signal items `#84` and `#145` remain in `../WORK_QUEUE.md`, not MASTER defects.

## Terminal rule

Admit a row only after exact-current evidence proves mandatory work. Solved work leaves this matrix in the same closure wave.
