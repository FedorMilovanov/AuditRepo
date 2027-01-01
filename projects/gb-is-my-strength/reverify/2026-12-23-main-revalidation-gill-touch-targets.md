# Revalidation 2026-12-23 — Gill touch targets, gates and handoff against current Product MAIN

Scope: read-only revalidation of the findings in
[`2026-12-22-evidence-for-max-gb-astra.md`](2026-12-22-evidence-for-max-gb-astra.md) and
[`2026-12-22-gill-touch-targets-pr-2575-live-reverify.md`](2026-12-22-gill-touch-targets-pr-2575-live-reverify.md)
after Product moved on. Product was **not written** (READ-ONLY); all runs were in throwaway
clones outside AuditRepo. Owner gate unchanged: `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM`
stays **OPEN** until integration and proof on the then-current Product HEAD.

## 1. SHA ledger (verified 2026-12-23 via API and fresh clones)

| object | SHA | state |
|---|---|---|
| Product `main` | `2c0a9bb7c…` (Merge #2611) | current baseline for this revalidation |
| Product `main` at the 2026-12-22 evidence | `c0200e456…` | superseded |
| PR #2575 head | `f96a12d73…` (was `f373e9013`) | OPEN, **Draft, BEHIND**, 66 commits, 42 checks SUCCESS, 2 SKIPPED |
| PR #2583 | `5291caf9b…` | **MERGED** (its guard is now on main) |
| PR #2525 | `ec9202c5d…` | MERGED |
| PR #2561 | `b53e5a696…` | MERGED |
| PR #2536 | `462af36f1…` | OPEN, BEHIND |
| AuditRepo PR #769 | merge `cb1809b4` | **MERGED** into AuditRepo main (2026-12-22) |

## 2. What changed since 2026-12-22 — corrections to earlier claims

1. **G1 is SUPERSEDED.** `scripts/gill-canonical-chrome-guard.js` on main now carries the
   canon-C assertions (merged with #2583). `npm run gill:chrome:guard` on `2c0a9bb7c` →
   **exit 0**. `git apply --check G1-gill-chrome-guard.patch` → **fails** (patch target no
   longer matches). Do **not** apply G1. The earlier "B vs C owner decision" is resolved in
   favour of C by merge; no owner action is needed for the guard.
2. **G2 is still REQUIRED for the default smoke gate.** `git apply --check G2-…patch` → clean.
   Fresh production-like build of `2c0a9bb7c` (`npm run strangler:build`, Node 22.23.4) then:
   - `node scripts/dist-smoke-audit.js --no-build --production-like` → **exit 0** (`buildOnly`
     route filtered out);
   - `node scripts/dist-smoke-audit.js --no-build` (the default `strangler:smoke`) → **exit 1,
     10 issues, all `/dev/astro-test/`** (404, canonical, h1, noindex, console 404). The page
     `src/pages/dev/` no longer exists. G2 removes the stale route entry and remains the fix
     for the default gate.
3. **The #2575 "36-file" diff is an artefact of its stale base.** `gh pr diff` compares against
   the old merge-base. `compare/main...f96a12d73` gives the real delta: **ahead 4 / behind 43,
   4 files**:
   - `css/floating-cluster.css` +34 / −6 (the Gill settings fix);
   - `scripts/series-layout-browser-contract.mjs` +15 (new settings-sheet assertions at 320/390);
   - `src/lib/asset-version.js` and `sw.js` (one-line revision bump, `dc88e38e`→`9719796a`).
   The 4 commits: `6393a8711` fix(gill) restore accessible touch targets; `f373e9013`
   preserve cascade ratchets; `6abbf00f3` and `f96a12d73` merges of Reader/settings and MAIN.
   The lane must be **updated with current MAIN** (BEHIND 43) before it can merge; that is for
   the Product integrator, not for this audit.
4. **F6 (OverlayRuntime) stays retracted** (see the 2026-12-22 corrections). Nothing new.

## 3. Runtime re-measurement (new this pass)

Probe: [`evidence/2026-12-23-gill-geometry-probe.mjs`](evidence/2026-12-23-gill-geometry-probe.mjs)
(Playwright-core 1.62.1, Chromium 153 from `@sparticuz/chromium`, static server over the built
`dist`, `#mobSettingsBtn` tap, rect of each control; series and part TOC forced open by class
the same way as the 2026-12-22 evidence). Raw JSON:
`evidence/2026-12-23-main-2c0a9bb7c-geometry.json`, `evidence/2026-12-23-pr2575-f96a12d-geometry.json`.

| element (CSS px) | Product main `2c0a9bb7c` 320 / 390 / 430 | PR #2575 `f96a12d73` 320 / 390 / 430 | floor |
|---|---|---|---|
| settings A− `.font-step--sm` | **20.98×13** (all three) | **44×44** (all three) | 24×24 |
| settings A+ `.font-step--lg` | **33.89×21** | **44×44** | 24×24 |
| settings grabber `#gillSettingsOverlay .toc-sheet__handle` | **48×3.77** | **48×28** | 24 high |
| series TOC grabber `#seriesTocOverlay` | **48×5** | **48×5 — NOT fixed** | 24 high |
| part TOC grabber `#partTocOverlay` | 48×28 | 48×28 | 24 high |
| page errors | 0 | 0 | — |

Reading:
- **Candidate closes everything measured.** PR #2575 head `f96a12d73` **plus** the existing
  addendum `B-PRIME-ADDENDUM-series-toc-handle.patch` (applies cleanly; 23 insertions in
  `GillSeriesOverlay.astro`) → rebuilt, probe: settings A± 44×44, settings grabber 48×28,
  **series grabber 48×28** (was 48×5), part 48×28, at 320/390/430, 0 page errors, guard exit 0.
  Evidence: `evidence/2026-12-23-pr2575-f96a12d-plus-series-addendum-geometry.json`; the applied
  diff: `repairs/2026-12-17/gill-reader-settings-touch-targets/B-PRIME-ADDENDUM-on-pr2575-f96a12d.verify.diff`.
  Visual acceptance of the series grabber going from a 5 px pill to a 28 px track is **owner-only**.
- Main **still has the OPEN defect** exactly as admitted on 2026-12-16 (A− 21×13, A+ 33.9×21,
  grabber 3.77). Runtime proof, not only CSS reading.
- PR #2575 head **fixes the settings sheet** (A± 44×44, grabber 28) and its own CI
  contract now asserts it at 320/390. It does **not** fix the series TOC grabber (48×5); this is
  finding F3 from 2026-12-22, unchanged. The prepared addendum
  `repairs/2026-12-17/gill-reader-settings-touch-targets/B-PRIME-ADDENDUM-series-toc-handle.patch`
  is still the candidate for it. Not applied.
- The defect is therefore **not closed on main**. Closing it needs: #2575 (or a successor)
  updated onto current main, the series handle addendum or an explicit owner decision to leave
  it out, and the proof on the then-current Product HEAD.

## 4. Gates run on current MAIN (clean clone, nothing committed to Product)

| gate | result |
|---|---|
| `npm run gill:chrome:guard` | exit 0 (canon C, merged) |
| `npm run strangler:build` | exit 0 (Node 22.23.4, `npm ci` 378 packages) |
| `dist-smoke-audit --production-like` | exit 0 |
| `dist-smoke-audit` (default) | exit 1, 10 issues `/dev/astro-test/` → G2 still needed |
| `git apply --check` G1 | **fails** → superseded |
| `git apply --check` G2 | clean |
| PR #2575 head checks | 42 SUCCESS, 2 SKIPPED (no failing check) |

Not re-run this pass: WebKit contracts, full visual gallery, owner visual acceptance (out of
scope; owner-only per Reader policy). Sandbox has no WebKit.

## 5. Handoff to MAX GB (ASTRA) — what is different from 2026-12-22

- **Retire G1.** Do not apply it; the guard is already green on main through #2583.
- **G2 stays needed** for the default `strangler:smoke` gate (10 stale-route issues on main).
- **#2575 real delta is 4 files, not 36**, and must be brought up to current main.
- **Settings-sheet defect: fix present on #2575 head, measured.** Still OPEN on main.
- **Series TOC grabber 48×5 is the remaining sub-24 control; the addendum closes it on the #2575 head (measured).** Owner decision: include the
  addendum in the same integration (recommended, verified) or carry it as a stacked item. Either way the defect is not
  closed until the proof is on the integrated Product HEAD.
- Asset revisions: `css/floating-cluster.css` `dc88e38e` (main) → `9719796a` (#2575). `sw.js`
  changes with it. Regenerate with `node scripts/cache-bust.js --write` after the final merge.

Owner decisions still open: (a) include the series-TOC addendum in the Gill integration or not;
(b) who integrates the updated #2575 (MAX GB, lane owner). I am not doing either (Product
READ-ONLY).

## 6. Re-measure 2026-12-31 on Product `main@432063d60` (after #2616)

Product moved: #2575 was **closed** 2026-12-29 and superseded by **#2616** (merged `63c832e9`,
`cb366391` → tree-identical to the accepted #2575 source). A clean clone of `432063d60`, `npm ci`,
`npm run strangler:build` (Node 22.23.4) and the same probe:

| element | main `432063d60`, 320 / 390 / 430 |
|---|---|
| settings A− / A+ | 44×44 / 44×44 — **closed** |
| settings grabber | 48×28 — **closed** |
| part-TOC grabber | 48×28 — ok |
| **series grabber `#seriesTocOverlay`** | **48×5 — still sub-24, no open Product PR fixes it** |
| page errors | 0 |

`gill:chrome:guard` exit 0. `git apply --check` of `B-PRIME-ADDENDUM-series-toc-handle.patch` on
`432063d60`: **applies**. Evidence: `evidence/2026-12-31-main-432063d60-geometry.json`.

Conclusion: the defect is **narrowed, not closed**. The only measured remaining control is the
series TOC grabber. Decision for the Product integrator/owner: apply the addendum (verified on the
#2575 head, applies cleanly to current main) or waive it explicitly. Product READ-ONLY: not applied here.
