# Optional Work Queue — the-legendary-poet

Эта очередь содержит только направления, которые реально требуют нового owner-selected решения или следующей bounded wave. Закрытая история живёт в `verified/CLOSURE_LEDGER.md`, verification packages и Git history; очередь не должна становиться биографией проекта.

Current verified engineering matrix: [`verified/MASTER_BUG_MATRIX.md`](verified/MASTER_BUG_MATRIX.md).

Current verified engineering authority lives only in the MASTER matrix. This optional queue intentionally does **not** copy active row counts or active IDs, because duplicated volatile snapshots become stale and can resurrect already closed work. No Product repair lane is selected here.

## Audit marathon disposition

**Current autonomous audit queue: CLOSED AT PRODUCT `d59cceccb0c49af59b1be38d4c547a6240b3005a`.**

Rows that remain active in MASTER are verified Product repair roots, not unfinished audit waves. Do not start another broad audit against an unchanged Product head just because rows remain open. Reopen auditing only on a materially changed relevant surface, a concrete contradictory live/browser witness, new deployed/backend evidence, an owner-selected unanswered surface, or future repair verification.

Product `main` has since advanced past that anchor through the merged repairs recorded in [`verified/CLOSURE_LEDGER.md`](verified/CLOSURE_LEDGER.md), and those repairs were verified individually. That movement is not itself a reopen trigger for the broad audit.

Closeout evidence: [`verification/2026-08-12-audit-marathon-closeout/REPORT.md`](verification/2026-08-12-audit-marathon-closeout/REPORT.md).

## Optional community product-quality opportunities — not current defect rows

These are useful owner-selected improvements after/alongside the active repair roots; they must not be promoted to MASTER without a fresh defect witness.

- **Production shared-backend canary:** if shared comments/ratings are a required product promise, make configuration/reachability/write-capability observable with a dedicated non-destructive health contract rather than inferring it from optional repository variables.
- **Moderation/reporting workflow:** keep guest comments registration-free, but consider a reader `Пожаловаться` action, documented moderation states/reasons and an operator path that does not require direct database surgery for routine abuse handling.
- **Repeat-commenter convenience:** remember the last nickname locally after a durable submission; keep anonymous posting available and do not turn nickname persistence into account registration.
- **Lower first-comment friction:** keep one sensible comment-kind default and consider moving kind selection behind an optional `Тип комментария` disclosure so the primary path stays optional name → text → submit.
- **Community privacy transparency:** if the owner wants the privacy page to describe implementation details more precisely, explain the stable pseudonymous browser UUID and local pending outbox without presenting them as an account/profile.

## Optional editorial/discovery product decisions — not current defect rows

- **Reader-visible update provenance:** article data can carry `dateModified`; decide whether substantial updates should additionally render an explicit `Обновлено` label in the reader UI rather than remaining machine metadata only.
- **Command Palette scope copy:** Footer exposes archive/policy destinations that the palette index does not; the engineering Search root is closed, while final wording versus index expansion remains an optional owner choice.
- **Canonical poet portrait provenance:** current canonical portraits are not proven reconstructions; do not relabel by inference. The authoring release contract is closed for its engineering scope; future portrait existence/provenance gating remains an owner/content boundary, and Product #270 remains longform visual provenance territory.
- **Essay image-kind hardening:** sampled current published image blocks explicitly classify `kind`, so no current mislabel was promoted. Future authoring should make missing `kind` fail closed rather than renderer-defaulting it to `archive`.
- **Consent copy/placement:** the analytics-consent engineering root is closed with a reopenable preference control; final wording and whether that entry lives in Privacy, Footer, or a dedicated settings surface remains an optional owner product choice.

## 2026-08-19 parked observations (arena-bugverifikator)

- `RATINGS-PROMISE-VS-CAPABILITY` — `/ratings` is indexed with a description and JSON-LD promising «Сводный читательский рейтинг русских поэтов: оценки, комментарии и прозрачная методика», while the current production build can only show this-browser data (community remote disabled at build time). The page itself is honest in-UI (`RatingsPage.tsx:188`), so this is an indexed-promise vs delivered-capability gap, not a UI defect. Either soften the indexed wording while the shared backend is off, or accept it as a temporary release state — owner call. Re-check when Product PR #420 lands and the backend is enabled.
- `ESSAY-DEAD-COVER-FIELDS` — `src/data/essays/brikCase.ts:13-14` and `src/data/essays/mayakovskyGromovoy.ts:13-14` still point `cover`/`cardCover` at four `.jpg` files that exist neither in `public/` nor on production (404). They are overridden by the visual layers (`brikCaseVisual.ts:7-8`, `mayakovskyPartTwoVisual.ts`) before export, so `EssayCard.tsx:26` never renders them and no image is broken on the live site. Cleanup only; also worth teaching `validate:covers` to fail on unreachable base values so the next stale path is caught by CI rather than by an audit pass.

## 2026-12-29 — Live PR screening (`FedorMilovanov/TheLegendaryPoet`, Wave 7)

- **Open PR overlap & merge-order note (`#734 @ 1ebc74ce`, `#735 @ 36f633b2`, `#736 @ 6de8eb67`):** `PR #735` (community reliability) is CI-green (`merge-certification: success`), while `PR #735` and `PR #736` (`perf(shell)`) overlap on `8` files (`docs/merge-certification.json`, `public/discovery-manifest.json`, `qa/site-route-integrity.spec.mjs`, `src/App.tsx`, `src/components/Header.tsx`, `src/pages/RatingsPage.tsx`, `src/routes/routeModules.ts`, `src/utils/cn.ts`) and `#734` overlaps on `docs/merge-certification.json`.
- **`PR #736` (`6de8eb67`) blockers:** fails `browser-qa` (`qa/reader-journeys.spec.mjs:1319` `iphone-safari › immersive exit survives lost native completion without early overlay release`) and `verify` (missing `dist/build-budget-report.json`); additionally carries `?qa-bypass-first-page-gate=1` in `src/App.tsx:72` and an empty `catch {}` around `await data` in `loadInitialRoute()` (`src/routes/routeModules.ts:207`) without annotating promise rejection state. Evidence: `projects/gb-is-my-strength/verification/2026-12-29-wave7-post-max-solo-reaudit-and-tlp-screening/evidence/wave7-reaudit.json`.
- **Wave 8 (`PR #737 @ ab2b5ef6`, `PR #738 @ 8b46e466`):** `PR #737` shows `browser-qa: CANCELLED` with other certification jobs green; `PR #738` (`fix(security): update Vite to 7.3.8`) passes `offline-exhibit`, `browser-runtime-proof`, `analytics-route-qa`, `webkit-home-reveal-qa`, `premium-home-qa`, and `premium-iphone-critical-qa`, while `wait for full exact-head Manual Browser QA certification` and `merge-certification` are `FAILURE`. `verified/MASTER_BUG_MATRIX.md` stays untouched (`0` open rows; no new defect admitted against `main@267d40f6`).

## 2026-09-06 parked observation (SSOT integrity audit)

- `HISTORICAL-POINTER-ROT` — eight backtick-quoted relative paths inside **dated historical snapshots** no longer resolve, because the targets were physically moved by earlier waves rather than deleted. Four `verified/*_2026-08-05.md` snapshots (`COMMUNITY_SCALING`, `IMMUTABLE_ESSAY_PUBLICATION`, `SYSTEM_AND_CONTENT_WAVES`, `WORKFLOW_PERFORMANCE_CONSOLIDATION`) cite a sibling-folder path to `MASTER_BUG_MATRIX_2026-08-05.md` under `working/`, where that file no longer is — it now lives in `archive/superseded/`. The snapshot `archive/stale/w4a-a11f6fa-2026-08-05/WORKFLOW_PERFORMANCE_CONSOLIDATION_VERIFIED_2026-08-05.md` cites four more at the wrong depth: `REVERIFY_a11f6fa_2026-08-05.md` (actually its own sibling), the `verification/` and `working/` copies of the 2026-08-05 consolidation and wave-repair documents. **No current authority is affected** — every current-authority pointer in this project resolves. This was deliberately left unrepaired: rewriting frozen snapshots to chase later physical moves is a larger transaction than the navigation nuisance it fixes, and it edits records of what those waves actually said. Owner call: repair the pointers in place, add a redirect note, or accept the rot as an artifact of the physical-move waves.

## 2026-12-24 editorial re-verification & Wave 2 corpus observations (outside MASTER engineering matrix)

- **Scope & authority boundary:** Editorial-only corpus re-verification against `FedorMilovanov/TheLegendaryPoet@941d945d7af3b004128d1768d016f9d85b7ab73f` (Wave 1) and `267d40f66cb54ec7e9374cb7e34d9604f9c83ee6` (Wave 2; `PR #730` changed `suno/clips/PROMO.md` only, `src/data/` identical). `verified/MASTER_BUG_MATRIX.md` (`0` open engineering rows) was not modified.
- **Wave 1 re-verification (`verification/2026-12-24-editorial-wave1-reverify/REPORT.md`):** Confirmed `13/13` candidates (`8` `Admit (editorial)`, `4` `Hold for PR` `#672`/`#676`, `1` `Optional`) across `16` poet profiles (`115` poems) and `13` published essays, including `fetSiyalaNochEssay.ts` (`Suno v6`/`tlp-suno-generation`, `1 Cor. 15:20-23` reference swap), `yeseninKutezhi.ts` (`Research` link, `1922`/`'Москва кабацкая'`, `9/13` `<...>` + `3` unmarked excerpts + `1` complete poem, `1 Cor. 6:9-10` vs `6:12`/`10:23`), `brikCase.ts`/`mayakovsky*` Bible reference discrepancies, `nikolayGumilev.ts` Google Drive/`Слово`, `marinaTsvetaeva.ts` `-fragment` mismatch, internal `textualNote` QA leaks (`alexanderPushkin.ts:188`, `fyodorTyutchev.ts:212`, `valeryBryusov.ts:56`), `39` `djvu.online` + `4` `royallib.com` (`fetNewYearEssay.ts:19`), and `essays/index.ts` `docs/research/*.md` pointers.
- **Wave 2 corpus audit (`verification/2026-12-24-editorial-wave2-corpus-audit/REPORT.md`):** Confirmed `5/5` new findings (`TLP-W2-01..05`) alongside clean cross-file integrity (`0` `http://`, `0` broken `relatedMusicTrackIds` across `12` tracks, `0` broken `poetConnections`/`memory-places` `poetId`s across `16` poets, `0` unresolved essay `sourceIds`):
  - `TLP-W2-01` (`Hold for PR #669`): `simonovSonArtilleristaPublished.ts` renders raw `` `10800112` `` backticks (`L16`), internal provenance/rights note (`L66`), and PDF byte-size + SHA-256 digest (`L102`).
  - `TLP-W2-02` (`Admit (editorial)`): `benislavskayaPublished.ts:49-53` exposes `"Полный платный скан для v1 не требуется и не заказывается."` in public `SourceLibrary`.
  - `TLP-W2-03` (`Hold for PR #676/#678`): English audit jargon (`witness`, `page witness`, `cover witness`, `named memoir witness`, `copy-text`) in reader-facing Russian strings across `essays/index.ts`, `yeseninPartOnePublic.ts`, `yeseninPartTwoExpansion.ts`, `yeseninPartTwoSupplement.ts`, and `sergeiYesenin.ts` (`PR #628`).
  - `TLP-W2-04` (`Hold for PR #628`): `musicTracks.ts:303-305` (`fet-siyala-noch`) exposes `Suno v6` and internal Suno Pro commercial-license hedging.
  - `TLP-W2-05` (`Admit (editorial)`): Complete public-domain poems retain legacy `-fragment` IDs in `osipMandelstam.ts:23`, `nikolayNekrasov.ts:23,33`, `alekseyKonstantinovichTolstoy.ts:23,32`, `valeryBryusov.ts:23,33` (`PR #727`)—distinct from lawful GK RF Art. 1281 short quotes in `konstantinSimonov.ts` and `mandelstam-my-zhivem-fragment`—plus `annaAkhmatova.ts` (`3` testimonies, truncated `Реквием` `'...'`) and `alexanderBlok.ts:661,693` `royallib.com` (`PR #727`).

## Current architecture selection

**None.**

`TLP-HALL-001` / Product #369 remains terminally closed. Frozen Hall safety/evidence stays historical authority, not a current architecture lane or permission to promote WebGL/documentary production without new owner/evidence gates.

Terminal Hall evidence remains under `verification/2026-08-10-hall-v3-root-closure/` and the historical Product #404/#369 closure chain.

## Current disposition

**No autonomous Product transaction is selected now.**

Не создавать повторные schema/workflow/recheck PR или новые broad-audit waves только ради ощущения движения. Не продвигать documentary rights, offline visual approval, WebGL, scale-out или Product repair без нового owner-selected действия/evidence.
