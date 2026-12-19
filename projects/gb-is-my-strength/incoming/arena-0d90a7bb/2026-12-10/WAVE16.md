# Wave 16 — current Product-state recheck

This is a read-only provenance and applicability refresh after Product `main` and
its Pages deployment advanced. Keep three Product states distinct: classic/default
genealogy in `main`; the separate G09 candidate PR #2536; and the integrated ASTRO
W13 Avraam map. CI, source hashes, and a deployment record are technical evidence,
not visual or owner acceptance.

Evidence: [`evidence/24-current-main-revalidation.txt`](evidence/24-current-main-revalidation.txt).

## 1. Classic/default genealogy is still the Product `main` experience

Current Product `main` is `e86fac109c7d6888d60c0e4c47925e387daf42ca`. The latest
successful GitHub Pages deployment record is #8632390485, also on that exact SHA
(`github-pages`, `success`; environment URL `https://gospod-bog.ru/`). The previous
successful record, #8627893792, was on `b17c05666f3c4479781d4f6b7f8e73eab228b5f7`.
The earlier claim that `e86fac1` had not deployed is superseded. A deployment record
is not a live-browser visit or visual acceptance.

The complete `b17c056..e86fac1` source diff is limited to four release/Reader
contract files and does not touch genealogy or W13 route/engine files. WAVE15's
classic/default genealogy result therefore remains applicable to current `main`:
154 persons / 181 relations; the zero-dependency `scene-layout.test.mjs` was rerun
at current `main` and passed **30/30**. The prior executed badge-budget and
projection replays at the same Product SHA match their evidence after the recorded
output normalizations. These are source/data replays, not a fresh first-frame
browser measurement. Do not relabel them as G09 or Avraam-map results.

## 2. G09 Spatial Atlas remains a separate, changing candidate — PR #2536

Product PR [#2536](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536)
remains **open and draft**, based on Product `main`
`e86fac109c7d6888d60c0e4c47925e387daf42ca`. At the latest API read-back, its head
had advanced from `3160388aa2968dfa5eb05b6f6d980019f69a17c6` to
`eceb7e30997c78b7a39d277576dde03c7594b989` by one commit, titled “polish G09 spatial
art direction across REF04/06/09, mobile/tablet, and footer framing.” GitHub reports
`mergeable=true`, `mergeable_state=BLOCKED`; the current 34 check-runs comprise 29
queued, 1 success, and 4 skipped. The old head's green checks and artifacts are not evidence for
this newer head. The review list is empty and `reviewDecision` is unset.

A03 comments #7818916430 (pass 12) and #7819764351 (pass 13) explicitly report
measurements on **the older exact head `3160388aa`**, not `eceb7e3`. Both comments
are by PR author FedorMilovanov (`author_association=OWNER`); their numeric/rendered
findings are author-reported claims, not independent AuditRepo measurements or an
acceptance verdict. At head 316, GitHub check-runs were 23 success / 3 skipped; this
matches A03's count, but not A09's “24/24 active checks PASS (3 skipped).” Exact
source mechanics and the inability to retrieve the cited frames are documented in
evidence24. No Product screenshots/PDF were inspected, and no visual/owner
acceptance is claimed.

The latest head's change list includes `SpatialAtlasView.tsx`, `.css`, `spatialScene.ts`,
`spatialIcons.tsx`, `genealogy-spatial-contract.mjs`, and `rodosloviye/index.astro`.
The Astro-file patch only adds `scroll-margin-top: 0`; this does not change the
reported default-route/CTA semantics. The commit does not modify
`genealogy-browser-contract.mjs`, where the MCP/non-MCP collision-pair exclusion was
read on head 316. Those static diff observations do not establish rendered visual
quality or resolve the reported issues. Current-head CI is still queued; the PR
remains outside `main`, and classic/default remains the Product default.

The previous head `90c1e973…` had two failed checks (the reduced-motion release
gate and `Require proven candidate outcome` in Candidate Merge Gate), but that
check set is **superseded**. The old Actions log could not be retrieved (HTTP `EOF`);
GitHub job metadata identified the failed steps. The corresponding release gate
passed on head 316; this does not describe the current head `eceb7e3`.

AuditRepo's standalone [`prototype/spatial-atlas-lab/`](../../../prototype/spatial-atlas-lab/)
remains a separate comparison artifact. Its own prior Chromium 153 report says
`ok: true` for that lab and includes desktop/mobile captures; it was not rerun here.
It is not Product runtime, not PR #2536, and not production or owner-acceptance evidence.

## 3. ASTRO W13 Avraam is integrated and included in the successful deployment

The selected ASTRO W13 edition is `/karty/avraam/`, not `/rodosloviye/` and not
G09. Product PR [#2570](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2570)
was merged on 2026-12-15 as `7de3dfafc06a7b47a8902dd52b565997db2fbcff`; the
merged-head check snapshot had 51 successful and 4 skipped checks (technical CI,
not visual or rights acceptance). Earlier PR #2557 is closed unmerged and is not
this release's provenance. Current `main` selects W13 and imports the versioned
route; deployment #8632390485 is on that same `e86fac1` SHA. This verifies
source/deployment provenance, not the live page's rendering.

At current `main`, **33/33** files listed in W13 `integrity.json` match their
SHA-256 entries. The route has **38 photo records** (36 Commons URLs and 2 other
external URLs); decoded `src`/`thumb` filenames agree for all 36 Commons pairs.
The pinned Commons registry contains 94 entries but has **0 exact filename matches**
for those 36 route filenames. This is a registry coverage gap, not proof of a
missing image or an unlicensed image. Hash integrity proves byte identity only; it
does not establish license or attribution rights.

Three current route-internal `alt`/`credit` contradictions remain:

- `places[16]` (`kadesh`), photos `[0]` and `[1]`: `alt` identifies Benno Rothenberg
  / Meitar Collection / National Library of Israel / Pritzker collection and CC BY
  4.0; the corresponding `credit` fields say CC BY-SA and PD / LOC Matson heritage.
- `places[18]` (`lahairoi`), photo `[1]`: `alt` describes Little Savage as public
  domain; `credit` says CC BY-SA / BiblePlaces Negev heritage.

These are conflicts between fields in the selected route, not a determination of
the canonical licenses. Do not treat integrity hashes as rights evidence, and do
not edit generated W13 assets or claim these conflicts resolved without an approved
owner/export.

The existing Product photo-integrity contract passes, but **does not cover the
selected W13 route**. `scripts/map-photo-integrity-contract-test.js` enumerates
legacy `karty/*/route.json` routes, checks 116 photos / 232 pinned Commons endpoints
across ten free maps, and explicitly locks the legacy `karty/avraam/route.json`.
The W13 route lives separately under `public/karty/avraam/atlas-w13/`, outside that
enumeration. The legacy test's “avraam locked” result is not W13 coverage.

The current W13 map engine also retains two data-derived caption sinks:
`innerHTML` at lines 3693 (photo swipe) and 3710 (photo open) of
`66c6ad36a9d15d33-map-engine.js`. The current 38-photo W13 route has **zero raw
`<` characters in `label`/`credit`**. Record this as a source-level sink and route-
coverage gap, not as proof of an exploitable or live XSS. No browser exploit or live
route check was performed.

## 4. Scope and next evidence

Keep WAVE15 conclusions scoped to classic/default genealogy; evaluate G09 only on
its exact current PR head and required owner/browser journey; and track W13 as a
separate MAPS route. No Product source, generated route, engine, or image was
changed. Remaining evidence gaps are a final exact-head CI result and owner/browser
acceptance for G09, a route-aware photo-integrity check and rights review for W13,
and a direct live-browser inspection of `/karty/avraam/` if separately authorized.
