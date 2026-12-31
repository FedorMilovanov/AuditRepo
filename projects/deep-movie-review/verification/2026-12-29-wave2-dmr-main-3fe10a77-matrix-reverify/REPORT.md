# Wave 2 Matrix Drift Audit — `DeepMovieReview` (`main@3fe10a77`)

- **Date**: 2026-12-29
- **Product anchor**: `FedorMilovanov/DeepMovieReview` `main@3fe10a77fac158440652f0cd7a3960dca8fb4a06` (`PR #181`, following `PR #160` merged at `c54249a` on `2026-12-09T01:35:21Z` and `PR #182` at `8abd563`)
- **Previous matrix anchor**: `PR #160` pre-merge candidate `34daf42a` / old `main@6edf0d4a` (`2026-12-08`)
- **Automated witness**: `audit_wave2_dmr_facts.mjs` → `evidence/wave2-dmr-facts.json`
- **Hosted deployment & checks on `3fe10a77`**:
  - `Production` deployment `8423335994` (`2026-12-09T21:26:21Z`) points to `3fe10a77fac158440652f0cd7a3960dca8fb4a06`.
  - `CodeQL` (`52357387109`), `Secret scanning` (`52298460537`), `Dependabot Updates` (`52443725972`), and `3fe10a77` Accessibility checks (`safari-voiceover`, `contrast-firefox`) succeeded.

## Verified row status on `main@3fe10a77`

1. **`MOVIE-INTEGRATION` (`34daf42a` → `3fe10a77`)**:
   - The W01 premise ("`#160` conflicts with `main` after `#173`; production points to `6edf0d4a`") is superseded: `PR #160` merged at `c54249a`, followed by `#182` (`8abd563`) and `#181` (`3fe10a77`), and `Production` deployment `8423335994` now tracks `3fe10a77`.
   - Integration backlog now shifts to the open post-`3fe10a77` candidate branches (`#176`, `#178`, `#179`, `#183`, `#184`, `#186`, `#187`); notably `#186` currently fails `app-shell` and `Native iOS Safari` in CI.
2. **`MOVIE-EVIDENCE` (NARROWED on `main@3fe10a77`)**:
   - `src/lib/film-article-integrity.ts:294-335` now excludes `absentFromMaster` from `cited` (`evidence`/`measurement` only), requires explicit `absenceBasis` (`master-audit`, `frame-sweep`, `audio-audit`, `running-time`) and `absenceOf` (`picture` | `sound`), and rejects `frame-sweep` for `sound` and `audio-audit` for `picture`.
   - Residual confirmed on `3fe10a77`: `src/lib/evidence-reliability.ts:103-169` still applies `UNSIGNED_INFORMATION` (`1→2`, `2→3`) only when `unrecorded?.length` is non-empty (removing `unrecorded` elevates `seen` from `MEDIUM` to `HIGH`, ignoring `observations` and lacking signed ledger entries).
3. **`MOVIE-READER` (CONFIRMED on `main@3fe10a77`)**:
   - `src/data/film-registry.ts:19` still passes global `articleMeasuredValues: trumanMeasuredDigitStrings` without `slug` scoping (`src/lib/film-package-integrity.ts:147,981,1005`), and `src/components/film-article/article-view.tsx:427` still keys `<OpeningKnowledgeDiagram />` on raw `props.block.id === "truman-article-method-3"` without `filmSlug`.
4. **`MOVIE-PDF` (CONFIRMED on `main@3fe10a77`; remediation open in `PR #186`)**:
   - `scripts/inspect-reading-pdf.py:87,170` still relies on `len(manifest.get("files", [])) == 17` and `len(matrixTextHashes) == 8` without an independent 17-key `(file, level, javascript)` expectation table; `PR #186` (`fix(pdf): validate independent 17-file reading matrix`) is open.
