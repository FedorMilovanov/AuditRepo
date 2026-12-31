# 15 — PROBIT cross-check: the three dead-CSS populations, and the School claims (wave 11)

**Why now.** Two PROBIT numbers sit next to ANVIL numbers and look contradictory to anyone reading
both packages: PROBIT's wave-10 summary lists «41 % dead CSS» for Cake while ANVIL's A10 reports
**53 %** (290.3 KB of 545.9 KB). Separately, PROBIT's School report makes claims that are cheap to
re-derive at source and that ANVIL had not yet witnessed (`entityGraph.ts:92`, the two orthographies
inside one article, the 155+2+1 composition). Both were closed in this wave. Evidence:
`raw/anvil-css-population-reconciliation.txt`, `raw/anvil-school-probit-claims.txt`,
`raw/anvil-css-coverage-home-4state.json`, probe `raw/csscov-state.mjs`.

## C1 — The CSS percentages do not conflict: three populations, two units

| measurement | scope | unit | criterion | result |
|---|---|---|---|---|
| PROBIT `NOTES-WAVE2` | `/` only | **gzip** | rule matcher; `:hover`/`:focus`/JS-toggled counted **live** (their own caveat: «floors of dead on this route») | 33.2 of 80.7 KB = **41 %** |
| ANVIL A10 (wave 6) | 5-route union, 38 loads incl. menu/cart/consent/fill/lightbox/hover | raw bytes | engine-applied coverage, interactions exercised | 290.3 of 545.9 KB = **53 %** |
| ANVIL wave 11 | `/` cold, no interaction | raw / gzip-proxy | engine-applied coverage, nothing interacted | **62.5 %** raw / 66.4 % gzip-proxy |

The ordering is exactly what the criteria predict: a matcher that counts hover/focus/JS-toggled
selectors as live yields the smallest dead share; a cold load with zero interaction yields the
largest; A10 sits between because interaction marks more CSS used than a cold load while the
5-route union adds route-specific dead CSS a single route never sees.

**What the gap is NOT — proven by experiment.** ANVIL ran `/` cold in four states (mobile-light,
mobile-dark, desktop-light, desktop-dark) and unioned the used ranges: per-state raw unused 62.5 /
58.4 / 70.9 / 67.7 %, **4-state union 62.2 %** — a gain of 1 099 B out of 262 486 B unused (0.4 %).
Theme and viewport state therefore explain essentially nothing; the unused mass is the same bytes in
all four states. The 41 % ↔ 62 % distance is a **criterion** difference, precisely as PROBIT's own
caveat states.

**Rule-count cross-check.** CDP enumeration on `/` sees **1 723** rules (8 external sheets + 2 inline
blocks). PROBIT's «1478 rules never match» is 85.8 % of that population while their byte share is
41 % — internally consistent: never-matching rules are much smaller than average. Their rule count
is a plausible subset of the same enumerated population, not a different parse.

## C2 — Denominators corroborated; one route's basis is mixed

ANVIL resolved every `<link rel=stylesheet>` per route against the built artifact (query strings
stripped): `/` = **9 links / 8 unique files** (fonts-italic linked twice by design, one link inside
`<noscript>`) → raw 411.4 KiB, **gzip −9 = 80.8 KiB**; `/prigorody/gatchina/` identical set →
**80.8 KiB**. PROBIT's 80.7 KB and 80.4 KB denominators therefore **reproduce against the built
artifact**, and so does the «homepage loads 9 stylesheets» claim.

`/dostavka-i-oplata/` does not: PROBIT's denominator is 40.4 KB, the built artifact gives **38.2
KiB** (L9) / 38.5 KiB (L6). Their companion sentence «It ships `style.css` (39.8 KB gz)» identifies
the basis — **source** `css/style.css` is 212 386 B → 39.8 KiB gzipped, while the **built/served**
file is 198 671 B → 36.3 KiB (the served URL carries `csh=c1af046f4112`, the built file's sha256
prefix). So that one route is measured source-side while `/` and gatchina are artifact-side.
Recomputed on built bytes with PROBIT's own numerator: 34.6 / 38.2 = **90.6 %**, i.e. the route is
*worse* than stated. Substance unaffected; the number is basis-sensitive, and the mixed basis is
worth recording because a synthesiser quoting «86 %» and «41 %» together would be mixing source and
artifact bytes.

## C3 — Prune consequence (unchanged, now with a reason)

Use **A10** (interaction-inclusive, 5-route union, raw bytes) as the prune input; treat PROBIT's
per-route percentages as **conservative floors** for «dead on this route»; do **not** quote
cold-load coverage percentages (62–71 %) as prunable mass, since they include hover/focus/JS-toggled
CSS that real users reach. Route-splitting remains unsupported by all three populations.

**Self-consistency boundary ANVIL records against its own earlier wave:** A10's per-sheet totals are
CSSOM text lengths at the wave-2/5/6 build state and do not byte-match the `025b9b2` built files
(A10 `style.css` 206.6 KB ≈ 211 558 B vs built 198 671 B vs source 212 386 B — the source is
identical at `c02678ae` and `025b9b2`). A10's **percentages** are the durable output; its absolute
KB figures carry roughly ±5 % cross-anchor uncertainty and must be re-based before being mixed with
`025b9b2` file bytes.

## S1 — School claims: everything checked reproduces exactly

At `Milovi_School@9a0b52e` (built `dist/`, 169 pages):

- **Composition.** `articles.ts` = 155 ids / 155 unique / 155 `category` / 155 `image`;
  `canonArticles.ts` = 2 (`genin-tarte-au-citron-canon`, `herme-2000-feuilles-canon`);
  `historyArticles.ts` = 1 (`confectionery-profession-history`) → `libraryClientMeta` = **158 =
  155 + 2 + 1**, exactly as PROBIT states. Collision guards exist and throw at `library.ts:22/:28/:35/:40/:45/:156`.
  Built `dist/articles/` holds **158** page directories; SSR stats bar ships
  `data-stat-target` **158 / 19 / 14 / 100**.
- **The two literals, exact lines.** `src/data/entityGraph.ts:92` hardcodes «школе: **158**
  материалов …» inside `schoolNode.description` (EducationalOrganization JSON-LD); the same file's
  header comment (`:5`) also says «the 158 article pages». `src/components/StatsBar.tsx:171`
  hardcodes `target={100}` for «на русском». ANVIL adds the drift mechanism: the **visible**
  material counter *is* computed (`HomeApp.tsx:53 const statsArticleCount = articles.length` →
  `StatsBar.tsx:168`), so the same number has two representations — computed in the UI, literal in
  the schema. Adding an article moves the UI and leaves the JSON-LD at 158.
- **Two orthographies inside one article, exact boundaries.** Whole-file counts `panande` **5** /
  `panade` **15** (exact). The `tech-choux` entry is `deepContents.ts:3507–3639` and contains
  `panade` at **:3540** («**Шаг 1 — panade (панада):**») and `panande` at **:3546** («Перенести
  panande в чашу миксера …») — one of each, same article, as claimed. ANVIL adds the attribution
  PROBIT did not list: the other four `panande` hits are **:923** (`couvreur-full-course`), **:3419**
  and **:3480** (both `tech-glossary-cap`), **:6865** (`paris-brest-race-dessert`) — the *glossary
  entry for the term itself* misspells it twice, which is the highest-value single fix in the set.
  The runtime tooltip can never fire on the misspelling: `ArticleView.tsx:67` (TERMS key `panade`)
  and `:74` (`TERMS_PATTERN`). **Line-number correction:** PROBIT cited `ArticleView.tsx:66/71`;
  the actual lines at this anchor are `:67` and `:74`. Substance unaffected.
- **`plunger pâte`, exact line.** `deepContents.ts:3511`, inside `tech-choux` (3507–3639), the only
  occurrence of `plunger` file-wide, in the mechanism sentence PROBIT quotes verbatim. ANVIL makes
  no claim about the correct French term (not a linguistics pass).

## Boundaries

Coverage runs are single-environment (local `_site` build, plain `http.server`, no network
throttling, Chromium 153 headless shell); gzip proxies computed locally at −9/−6; PROBIT's
33.2/34.6/37.7 KB numerators were **not** re-derived (their matcher script is not in the artefact
set); PROBIT's live-page School observations (`french.milovicake.ru` hero, category chips, the
`recipe-opera-dalloyau` source block) remain single-source — the live host is unreachable from this
sandbox. No Product or provider mutation; no MASTER row claimed; disposition stays with the Cake /
School owners and the authorised synthesiser.
