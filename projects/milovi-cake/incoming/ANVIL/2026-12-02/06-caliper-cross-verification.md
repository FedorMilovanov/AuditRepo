# 06 — Cross-verification of CALIPER #623: MC-03 confirmed, MC-04 mutation proof invalidated

Class: **confirm** (MC-03) + **challenge** (MC-04 mutation evidence), W2-source + W6-history/mutation.
Target: CALIPER `incoming/CALIPER/2026-12-02/REPORT.md` §3, candidates CALIPER-MC-03 and -MC-04.
Anchor: Product `main@c02678ae…`; all mutations ran in throwaway copies (`/tmp/mc-mut`),
never in the Product checkout; no Product file modified, nothing pushed.

## CALIPER-MC-03 (geo-chip grammar) — CONFIRMED, visible copy included

- `prigorody/gatchina/index.html` rendered chip block (ANVIL extraction of `.geo-tags` blocks):
  `['Торты в Гатчине', 'Торты в Коммунаре', 'Торты в Сиверской', 'Торт на день рождения в Гатчине',
  'Торт на свадьбу в Гатчине', 'Детский торт в Гатчину', 'Меренговый рулет в Гатчину',
  'Бенто торт в Гатчину', 'Павлова в Гатчину']` — the last four are the accusative-pattern
  chips, visible to buyers, alongside correct prepositional ones.
- Same strings in `<meta name="keywords" content="…">` of the same page (extracted verbatim).
- Root cause consistent with CALIPER: `prigorody/_cities.csv` carries the accusative in
  `ld_city` (`Гатчину`) and the template glues `<product> в {{city}}`; the hand-written
  `first_geo_tags` («Торты в Гатчине») are correct. Systemic: one generator field, two sinks
  (visible chips + obsolete meta keywords), 14 URLs.
- Witness statement: **confirm**, severity as CALIPER proposes (visible copy correctness +
  system root); fix belongs in generator/CSV, not in generated files.

## CALIPER-MC-04 (asset-revision gate) — mechanism partially true, mutation proof INVALID

CALIPER's evidence json states their mutation was: in `prigorody/gatchina/index.html` replace
literal `consent-analytics.js?v=20261128r01` → `?v=20269999r98`, and both gates stayed green.

**That literal does not exist in `prigorody/gatchina/index.html` at `c02678ae`.** The suburb
page carries only the **versionless** tag `<script defer src="/js/consent-analytics.js"></script>`
(ANVIL grep, pristine copy); the versioned tag exists only in `index.html:1589`. A `sed` on the
versioned literal in gatchina is therefore a **no-op**, and the observed green exits are the
baseline green exits — the mutation proved nothing.

**ANVIL counter-mutation (real):** versionless tag in gatchina → `?v=20269999r98`:
- `python3 scripts/audit.py` → **rc=1**, `❌ Version mismatch: prigorody/gatchina/index.html:
  js/consent-analytics.js?v=20269999r98 NOT in sw.js` (CHECK 3).
- `python3 scripts/release_contract.py` → **rc=1**, `prigorody/gatchina/index.html:
  js/consent-analytics.js revision 20269999r98 != sw.js 20261128r01`.
Logs: `raw/anvil-mutation-audit.txt`, `raw/anvil-mutation-release.txt`.
Baseline on the pristine copy: `audit.py` rc=0.

**What survives of MC-04 (narrower, design-level):**
1. Versionless references are skipped by both gates *by explicit design*
   (`release_contract.py`: `if asset == 'js/consent-analytics.js' and not actual: continue`;
   CHECK 3 only parses `?v=`-bearing references). 29/30 pages use the versionless form, so the
   loader's HTML reference is outside per-asset revision control — intentional (sw.js serves
   `/js/consent-analytics.js` by pathname with `cache:'reload'`, sw.js:78-90).
2. Consequence: `sw.js` PRECACHE entry `'/js/consent-analytics.js?v=20261128r01'` is never
   requested by those 29 pages (they fetch the versionless URL) — a dead precache entry, and
   `/` alone fetches the versioned URL: one file, two cache identities.
3. A *wrong explicit* version, however, **is** caught by both gates (ANVIL counter-mutation),
   so the gate is not "asleep" in the general sense CALIPER's headline implies.
- Recommended disposition: keep as a **verification-design owner decision** (reconcile the
  exemption with the invariant, or document it), not a dormant-gate bug; second witness now
  exists for the narrowed form (ANVIL), while CALIPER's original mutation evidence should be
  marked invalid in any synthesis.

## Also corrected (minor, factual)

CALIPER §3 MC-04 states the same file is referenced twice on `/`; ANVIL grep finds `/`
carries only the versioned tag (line 1589) and the other 29 routes carry only the versionless
one — i.e. 30 references total, not 31.
