# Wave 13 — `gb-is-my-strength` `main@22641143` Matrix Reconciliation & Genealogy Kinship Defect

- **Date:** 2026-12-29 (UTC)
- **Product Repository:** `FedorMilovanov/gb-is-my-strength`
- **Product `main` HEAD:** `226411435dc5343749f000c1eb2e98833df13a8f` (`PR #2626` merged `2026-12-29T23:16:04Z`, preceded by `PR #2628` `1ff91e94`)
- **Reproducer & Evidence:** `audit_wave13_gb_facts.mjs` -> `evidence/wave13-gb-facts.json`
- **Deployment Health Check (non-reopening note):** `Deploy to GitHub Pages` succeeded on both new main heads (`1ff91e94` run `52610751634` `success`; `22641143` run `52635047473` `success`); `SYS-MAIN-LIVE-PROMOTION-PIPELINE-STALLED` remains retired in `CLOSURE_LEDGER.md`.

## 1. Narrowed Row: `GBS-SKIP-LINK-TARGET-FOCUS-OMITTED` (`PR #2626`)

Merged [`PR #2626`](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2626) landed partial remediation and `scripts/skip-link-browser-contract.mjs` on `main@22641143`:

- **Target coverage improved (`10 -> 74` targets with `tabindex`):** `targetsWithoutTabindexCount` in `src/**/*.astro` narrowed from **`83`** (`63c832e9`) to **`19`** (`22641143`).
- **Remaining unfocusable live routes (`LANDMARK_GAP_BASELINE = 7`):** `scripts/skip-link-browser-contract.mjs` explicitly tracks **7** routes whose `<main>` landmark still omits `tabindex="-1"`, including:
  - `/` (`#2615 HomeMain.astro`),
  - `/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/` (`#2622 HermenevtikaBody.astro`, where `<a class="skip-link" href="#content">` in the same file still targets `<main id="content">` without `tabindex`),
  - `/rodosloviye/` (`#2536 RodosloviyeBody.astro`),
  - `/articles/diotrefy-nashego-vremeni/` (`DiotrophesDraft.astro`),
  - `/biografii/` (`#2509`), `/hard-texts/` (`#2508`), and `/pastor-series/` (`#2507`).
- **Contract boundary:** `scripts/skip-link-browser-contract.mjs:256` routes `!movedFocus && landmark && landmark.tabindexAttr === null` into `landmarkGaps` instead of failing the `landing` assertion, leaving programmatic focus movement on `Enter` unimplemented on those 7 routes.

## 2. Preserved Runtime Defects on `22641143`

Re-running the Wave 11 Node VM reproducer against `/tmp/gb-current@22641143` confirms both open runtime defects remain unchanged:

1. **`GBS-MAP-ENGINE-HOLD-ZOOM-AND-PROGRESS-INTERVAL-LEAK`** (`PR #2627` still open):
   - `intervalsBeforeInteraction: [150]`, `intervalsDuringHold: [150, 120]`, `intervalsAfterTouchCancel: [150, 120]`, `intervalsAfterDestroy: [150, 120]`, `zoomTickExecutedAfterDestroy: true`.
2. **`GBS-GLOSSARY-HYDRATION-NETWORK-FAILURE-NO-RECOVERY`** (`PR #2619` still open):
   - `afterFailureFetchCount: 2`, `hasDict: false`, `windowOnlineListeners: 0`, `documentVisibilityListeners: 0`, `autoRetriedOnOnline: false`.
3. **`SYS-DEPENDENCY-ADVISORY-LIFECYCLE`** (`PR #2630` still open):
   - `package-lock.json` on `22641143` still pins `parse5@7.3.0`, `svgo@4.1.0`, `css-select@6.0.0`, and `nth-check@2.1.1`.

## 3. New Admitted Defect (`+1 direct`): `GBS-GENEALOGY-NAHOR-BETHUEL-LINEAGE-MISATTRIBUTED`

Direct inspection and JSON verification on `main@22641143` confirm a factual biblical & graph integrity defect in the live `/rodosloviye/` dataset (`src/pages/rodosloviye/index.astro:19-20` imports `data/genealogy/v2/publishable/persons.json` and `relations.json`, compiled from `data/genealogy/genealogy.json`):

- In `data/genealogy/genealogy.json`:
  - `nahor_serug` (`Нахор`, grandfather of Abraham, Gen 11:22–25) lists `children: ["terah", "bethuel"]` (`L667-670`),
  - `bethuel` (`Вафуил`, father of Rebekah and Laban, Gen 22:22–23; 24:15) has `"father": "nahor_serug"` (`L3372`), placing Bethuel as Terah's brother and Abraham's uncle (two generations too high) instead of son of Nahor son of Terah,
  - `terah` lists `"nahor_haran"` in `children` (`L695`), while `nahor_haran` is **missing** from the 154 `persons` records (`v1NahorHaranPresent: false`), leaving `59` dangling `children` references (and `13` asymmetric `mother -> children` links where `mother` is `null` on the child).
- This error propagates directly into the live publishable dataset on `22641143`: `data/genealogy/v2/publishable/persons.json` lacks `nahor--gen-11-26`, `publishable/meta.json` carries unresolved `terah -> nahor_haran`, and `publishable/relations.json` emits direct `kind: "parent"` edges from `nahor--gen-11-22` to **both** `terah--gen-11-24` and `bethuel--gen-22-22`.
- Meanwhile `data/genealogy/v2/edges.json` (the unpromoted v2 corpus) already links `terah--gen-11-24 -> nahor--gen-11-26 -> bethuel--gen-22-22`, and `scripts/genealogy-canonical-kinship-regression-contract.mjs` checks `amram`/`jochebed`/`salmon` without checking `bethuel` or `nahor_haran`.

## 4. Secondary Observation (Non-Blocking)

- `js/site.js:454` constructs `<svg class="gbx-next-suggest__ring" viewBox="0 0 100% 100%" ...>`: percentage units in SVG `viewBox` are invalid per SVG 1.1/2 (`Expected number`). Recorded here without creating a separate low-impact matrix row.

## Verification Command

```bash
node projects/gb-is-my-strength/verification/2026-12-29-wave13-gb-main-22641143-matrix-reverify/audit_wave13_gb_facts.mjs /tmp/gb-current
```
