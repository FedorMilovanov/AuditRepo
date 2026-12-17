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
is still **open and draft**. Its current head is
`3160388aa2968dfa5eb05b6f6d980019f69a17c6`, based on current Product `main`
`e86fac109c7d6888d60c0e4c47925e387daf42ca` (21 commits ahead, 0 behind in the
GitHub compare at read-back). GitHub reports `mergeable=true` and
`mergeable_state=CLEAN`; the PR remains open and draft, outside `main`, and
`SpatialAtlasView.tsx` is absent from current Product `main`. It remains the distinct
10-anchor / 13-cluster G09 scene behind `?atlas=svg` / the Atlas toggle;
classic/default remains the Product default.

The current head's 26 check-runs are **23 successful and 3 skipped**, with no
pending or failed conclusions. `Build and audit production-like candidate`,
`Candidate Merge Gate`, `Browser contract`, and `interactive-audit` passed; the
production-like job's `Genealogy source and data contracts`, `Genealogy full browser
release gate`, and `Genealogy reduced-motion release gate` steps also passed. This
improves technical confidence, but the PR description still calls for browser
screenshot verification against refs 04/06/09 and owner acceptance. The PR is still
a draft; GitHub's `CLEAN` state and passing CI are not owner acceptance. The
owner's latest PR comment lists CI screenshot/diagnostic artifacts for review, but
this audit did not download or inspect them and found no acceptance verdict. No
visual/owner acceptance is claimed here.

A newer independent A03/RISMER report on this exact head (PR comment
[#7818916430](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536#issuecomment-7818916430))
flags L0 label readability at 1024×768 and REF09 L1 readability at 844×390, and
reports shared-control overlap / print leakage still present. Evidence24 records
its measurements alongside source-level checks I independently read on head 316.
I did not reproduce the numeric browser measurements or inspect the images; treat
them as reviewer-reported visual findings, not an owner verdict.

The previous head `90c1e973…` had two failed checks (the reduced-motion release
gate and `Require proven candidate outcome` in Candidate Merge Gate), but that
check set is **superseded** by the current head and must not be reported as the
current result. The old Actions log could not be retrieved (HTTP `EOF`); GitHub job
metadata identified the failed steps. The corresponding release gate and merge
gate now pass on the current head.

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
