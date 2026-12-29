# Wave 8 — Matrix Consolidation, Exact-Main Re-verification, and Upstream PR Screening

- Audited anchors: `077097203acb57556fc18fbc50c70e0763cafb4c` (Merge PR `#2621`) and live re-probe on `6bc57ac44278699898bb8bca739a5b6462beefb1` (`FedorMilovanov/gb-is-my-strength` `main`, Merge PR `#2625`: `scripts/atlas-placement-browser-contract.mjs` only)
- Upstream companion anchors: `FedorMilovanov/gb-is-my-strength` `PR #2624` (`dfbed1db`), `PR #2626` (`e9324f5b`), `PR #2613` (`8898b936`), `PR #2616` (`6ad0a988`), `PR #2617` (`e9d8d78b`); `FedorMilovanov/TheLegendaryPoet` `main` (`267d40f6`), `PR #737` (`ab2b5ef6`), `PR #738` (`8b46e466`)
- Evidence artifact: [`evidence/wave8-matrix-facts.json`](evidence/wave8-matrix-facts.json) (`node audit_wave8_matrix_facts.mjs /tmp/gb-current`)
- Prior wave evidence: [`../2026-12-29-wave7-post-max-solo-reaudit-and-tlp-screening/evidence/wave7-reaudit.json`](../2026-12-29-wave7-post-max-solo-reaudit-and-tlp-screening/evidence/wave7-reaudit.json)

## 1. Executive Summary & Matrix Arithmetic

Wave 8 reconciles `projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md`, `CLOSURE_LEDGER.md`, and `MATRIX_ID_ALIASES.json` directly against exact Product `main@077097203acb`:

- **Retired (`-1 system`):** `SYS-READER-MAX-PR2583-EXACT-HEAD-ACCEPTANCE` — superseded and absorbed. Product `PR #2583` (`5291caf9b76a8ff94021127a8ea02ed3c3e5388e`) merged on `2026-12-25T01:01:02Z`, and all of its owner symptoms and decomposed browser boundaries (`Chromium 158 + WebKit 27.2`, waves 34–37 up to `07709720`) are tracked inside `GBS-READER-OWNER-VISUAL-BATCH` and the nine `GBS-READER-*` rows. Retaining a lane row describing `PR #2583` as «Draft/open at `1fc27564…` with four in-progress checks» violated `AUDITREPO_OPERATING_MODEL.md`.
- **Admitted (`+1 direct`):** `GBS-ATLAS-LABEL-MARKER-COLLISIONS-AND-GATE-UNWIRED` — newly admitted `current-local` defect confirmed by executing `scripts/atlas-gate.js` across all 11 maps on `main@077097203acb` (post-`PR #2623 @ af73d6b0`): **6/11 maps FAIL `G2` (`43` `marker↔marker` collisions)**, static map-level `atlas-gate.js` execution is absent from `.github/workflows/*.yml`, and `atlas-label-audit.js` checks 1:1 SVG units rather than readable viewport scale (`111` collisions hidden in `declutterPlaceLabels()` at `10 px / 1280×900`, greedy placement degraded to `50/63` after Levant updates).
- **Updated in place (verified against `main@077097203acb`, no unverified closures):**
  1. `GBS-JOURNAL-READER-SOURCE-LOCATORS-MISSING`: `PR #2371` is `CLOSED`, and `src/components/article-pilots/diotrophes/FaithfulWitnessSupplement.astro:144-149` on `main@07709720` **already links** `paige-patterson` to `<a href="#sources">` plus the external SWBTS statement (`56/56` source-linked); kept `OPEN` solely for the remaining native browser + live target-visibility boundary.
  2. `SYS-PUBLICATION-MIXED-SCRIPT-SURFACE-COVERAGE`: `scripts/lib/map-copy-integrity.js` (`checkRouteFiles`) is wired into `scripts/validate-map-routes.js:512`, giving `ok: true` and `0` `mixed-cyrillic-latin` tokens across all 11 maps (`Кенyon`, `叙述`, `rebuilding`, `Газa`, `Элияhу` are all fixed on `main@07709720`). Narrowed to the remaining `28` `LEGACY_ROUTE_COPY_DEBT` findings in `karty/avraam/route.json` (`22` precomposed `latin-acute-in-cyrillic`, `1` CJK `'河'`, `1` `'восток восток'`, `4` `'vs'`) tied to closed `PR #2445`, plus non-`karty` dynamic JSON/quiz surfaces before HTML build.
  3. `GBS-PUBLICATION-RESEARCH-SCAFFOLD-READER-LEAK`: source-verified at `main@07709720` — `44` files under `src/` still carry internal prompt/editorial scaffold markers (`Level A`, `поисковым прогоном`, `без сверки локатора`, `doctrinal authority`, `REFINED_V6`), including `TGC не используется как самостоятельный doctrinal authority` in three articles and `74_ARTICLE_RU_REFINED_V6_2026-09-30.md` in Lawson.
  4. `GBS-HERMENEUTIKA-TRANSLATION-AND-COPY-QUALITY`: source-verified at `main@07709720` — `HermenevtikaBody.astro` (`114` numbered markers) still contains `5` bare `Ibid.` notes (`fn[32, 39, 52, 60, 104]`) and `7` bare surname-only notes (`fn[72, 75, 76, 78, 82, 105, 106]`) alongside the Wave 2 scholarly audit findings.
- **Matrix arithmetic:** `38 -> 39` direct, `3` improvements, `1` residual, `21 -> 20` systems = **`63` active work units** (unchanged total, cleaner active scope).

## 2. Exact-Main Re-verification Data (`077097203acb`)

### 2.1 `atlas-gate.js` across 11 maps & CI wiring
- **PASS (`5/11`):** `avraam`, `ishod`, `nachalo`, `pavel`, `revelation`.
- **FAIL (`6/11`, `G2`, `43` `marker↔marker` collisions):**
  - `yeshua`: `marker↔marker=25`
  - `melachim`: `marker↔marker=7`
  - `shoftim`: `marker↔marker=4`
  - `early-church`: `marker↔marker=3`
  - `maccabim`: `marker↔marker=3`
  - `shvatim`: `marker↔marker=1`
- **CI wiring gap:** `.github/workflows/map-archaeology-source-registry.yml` runs only `node --check scripts/atlas-gate.js` (syntax check) and the synthetic unit contract `atlas-gate-enrich-contract-test.js`; `liveMapExecInWorkflows` is `[]`.

### 2.2 Copy integrity (`map-copy-integrity.js`) & `Diotrophes`
- `checkRouteFiles` across `11` `karty/*/route.json` files: `ok: true`, `totalFindings: 28` — **every finding is in `karty/avraam/route.json`** (`english-editorial-leak: 4`, `latin-acute-in-cyrillic: 22`, `cjk-ideograph: 1`, `repeated-cyrillic-word: 1`), allowed by `LEGACY_ROUTE_COPY_DEBT` under `ownerPr: 2445`, even though `PR #2445` (`e107b649`) is `CLOSED`.
- `FaithfulWitnessSupplement.astro:144-149`: `paige-patterson` explicitly renders `<a href="#sources">` and `<a href="https://swbts.edu/news/statement-by-kevin-ueckert-chairman-of-the-board-of-trustees/">`.

### 2.3 Spot-checks of preserved open rows on `main@07709720`
- `GBS-GILL-READER-SETTINGS-TOUCH-TARGETS-SUBMINIMUM`: `css/floating-cluster.css:4239-4240,4711-4712` still styles `.font-step--sm { font-size: 13px; }` and `.font-step--lg { font-size: 21px; }` without `min-width`/`min-height` (`gillSettingsFontStep13pxWithoutMinBox: true`).
- `GBS-AVRAAM-MOBILE-JOURNEY-CAMERA-CANCELLED`: `karty/_engine/map-engine.js:1877` still invokes `cancelAnimationFrame(rafId)` inside `ResizeObserver` (`mapEngineResizeCancelsRaf: true`).

## 3. Upstream PR Screening (`2026-12-29`)

- **`FedorMilovanov/gb-is-my-strength` `PR #2624` (`dfbed1db`, `fix(ci): reject ambiguous failure evidence`):** touches `scripts/ci-failure-lifecycle.cjs` and `scripts/ci-failure-lifecycle-contract-test.cjs` plus `audit/patches/` and `docs/preservation/` snapshots; does not intersect Reader/Atlas runtime mechanisms or `MASTER_BUG_MATRIX.md` defects.
- **`FedorMilovanov/TheLegendaryPoet` open PRs:**
  - `PR #737` (`ab2b5ef6`): `browser-qa` `CANCELLED`, other certification checks green.
  - `PR #738` (`8b46e466`, `fix(security): update Vite to 7.3.8`): `offline-exhibit`, `browser-runtime-proof`, `analytics-route-qa`, `webkit-home-reveal-qa`, `premium-home-qa`, `premium-iphone-critical-qa` `SUCCESS`, but `wait for full exact-head Manual Browser QA certification` and `merge-certification` `FAILURE` (likely gated on `browser-qa` check inside Manual Browser QA workflow).
  - `TheLegendaryPoet` `MASTER_BUG_MATRIX.md` remains clean at `0` open rows (no new defect admitted without reproduced `main@267d40f6` failure).
