# R36 · CSS parser engineering decision

## Decision

Proposed disposition for `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING`: **PARTIAL / NARROWED — AST candidate ready for GB owner review**. Do not retire the row and do not create a duplicate finding. The active row is not edited in this delivery. AuditRepo PR `#901` has merged its verified matrix updates; this r36 handoff does not overwrite that shared row. The candidate replaces raw-CSS regex structural/metric parsing with a real CSS syntax tree, while preserving the existing per-root floors and ceilings. It is a handoff patch, not a Product change or an accepted baseline migration.

The current Product `main` was read back as `6bc57ac44278699898bb8bca739a5b6462beefb1`. The validator, contract test, baselines, and package command still have the raw-parser behavior reviewed in r30/r32. No open Product PR owns `scripts/css-layer-validator.js`, `scripts/css-layer-baselines-contract-test.js`, `scripts/css-layer-syntax.js`, or `data/css-cascade-baselines.json`.

## Current-main original witness

The original 15-group contract test passed. The real commands and metrics were:

| Root | Original exit | Layered | `!important` |
|---|---:|---:|---:|
| `css/site.css` | 0 | 18.0% | 200 |
| `css/home.css` | 0 | 35.3% | 52 |
| `css/floating-cluster.css` | 0 | 10.2% | 523 |

The project fan-out `node scripts/css-layer-validator.js css/site.css --ceiling=200` also exited 0. The raw count includes tokens in comments: AST classification finds site `197` declaration priorities + `3` comment tokens, and floating-cluster `518` + `5`; Home has `52` declaration priorities and no comment-only priority tokens.

## Candidate design

`scripts/css-layer-syntax.js` uses **PostCSS 8.5.33** as the CSS tokenizer/parser:

1. Parse the original stylesheet and let PostCSS reject unclosed comments, strings, and blocks, plus unexpected closing braces.
2. Replace only actual PostCSS comment nodes with one space, preserving token boundaries and leaving quoted strings untouched; parse the normalized stylesheet again.
3. Read layer declarations/blocks, declaration `important` flags, media at-rules, and rule selectors from AST nodes rather than raw regex matches.
4. Measure layered source ranges as a union, so nested layer blocks are not double-counted.
5. Keep the established char-span convention and the existing floors/ceilings. The candidate does **not** change `data/css-cascade-baselines.json`, any CSS content, or the 80% target.

PostCSS is declared as a direct pinned devDependency (`8.5.33`); the version was already present in the lockfile as a transitive package. The only package manifest changes are the two root dependency declarations. This avoids relying on a hidden transitive install.

## Isolated apply and regression result

The complete patch was applied with `git apply --check` and `git apply` to a fresh clone of Product `6bc57ac…`. The applied candidate passed:

- `node scripts/css-layer-baselines-contract-test.js` — **PASS, 26 groups** (the original 15 plus 11 parser/range/discovery groups).
- Real single-root validation and project fan-out — all exit 0 with the original floors `18.0 / 35.3 / 10.1` and ceilings `200 / 52 / 524`.
- Candidate semantic metrics: site **19.0% / 197**, Home **36.2% / 52**, floating-cluster **10.1% / 518**.
- `data/css-cascade-baselines.json` and all three CSS files remained byte-identical to Product `main`.

The candidate normalization was byte-identical to the recorded r30 v4 comment scanner on all three real roots (normalized lengths `323838`, `112780`, and `168287`). This is a real-root equivalence witness, not a claim that the historical v4 candidate as a whole was accepted.

**Metric-compatibility gate:** the candidate removes comment bytes from the normalized denominator as well as from structural parsing. Consequently its `19.0% / 36.2% / 10.1%` layered percentages are not directly comparable with the original raw-source `18.0% / 35.3% / 10.2%` percentages, even though the floors and ceilings are unchanged. The packaged reproducer includes two deterministic 400-character inert-comment controls (in addition to the 17 parser probes):

| Fixture | Original layered | Candidate normalized layered | Exit original/candidate |
|---|---:|---:|---:|
| Comment in unlayered CSS | 7.4% | 58.6% | 0 / 0 |
| Comment inside a layer block | 91.3% | 46.2% | 0 / 0 |

The GB owner must explicitly choose and review the measurement policy (raw-source compatibility versus comment-normalized measurement) before using these outputs for baseline acceptance or claiming an `18.0→18.6` migration. This candidate does not make that decision.

### Negative controls

| Probe | Original → candidate exit | Candidate interpretation |
|---|---:|---|
| Closed comment containing braces/layer/priority tokens | 1 → 0 | Inert comment no longer creates structure or priority debt. |
| Comment-only `!important`, ceiling 0 | 1 → 0 | Inert comment is not a declaration. |
| Real declaration `!important`, ceiling 0 | 1 → 1 | Negative control retained. |
| Brace, fake layer, priority, or media token in a valid string | 1/0 → 0 | String data is not parsed as CSS structure. |
| Comment-like text inside a long string, floor 40 | 1 → 1 | String content is preserved and below-floor result remains. |
| Unclosed comment / string / block | 0 or 1 → 1 | Invalid syntax fails closed. |
| Extra closing brace | 1 → 1 | Negative control retained. |
| Comment inside a valid at-rule parameter list | 0 → 0 | Legal token separation remains valid. |
| Split layer name / invalid layer block | 0 → 1 | Tokens cannot be joined into a false valid declaration; invalid blocks fail. |
| Escaped quote followed by fake tokens | 1 → 0 | Escape-aware string parsing retained. |
| Comment-only top-level `@layer` discovery | not discovered → not discovered | No false governed root. |

The full raw outputs, fixture hashes, commands, and expected-exit assertions are in `evidence/css-parser-candidate-review.json`; every packaged check passed.

## MASTER and ownership disposition

- The existing active `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` row remains the only CSS matrix target; no duplicate ID, parallel matrix, or registry was created.
- **Ownership reconciliation:** AuditRepo PR `#901` (`arena/f2bcb980-auditrepo`, head `57c52cf06073fd5953a6882a1739a3c859fd5464`) merged as `f3b2c990e9ee7c46f1ff69188343c56b6044dd6b`. Its verified CSS/dependency rows are now on `main`. The r36 matrix was left unchanged rather than overwriting those updates; `evidence/css-row-proposed.md` is retained only as an unapplied owner-review artifact. No foreign row was overwritten.
- Current reviewed base includes merged `#893`, `#896`, `#900`, and `#901`. No foreign row was edited.
- Product open PRs `#2403`, `#2404`, `#2563`, and `#2619` touch `package-lock.json`. The candidate's two lockfile lines therefore require explicit coordination with those owners before a Product PR; this audit did not merge or modify them.
- No active row was closed without a fresh closure witness. The CSS candidate is an engineering handoff, not a declared fix.

## Sequential active-row review receipt

- `SYS-DEPENDENCY-ADVISORY-LIFECYCLE`: the old “no scheduled run observed” statement is stale. Current Actions metadata contains scheduled runs `52306975619` (failure), `50799117420` (failure), and `49398628934` (failure), plus successful run `47863887539`. The three recent failures reached `Enforce dependency security contract`; the raw job log/artifact could not be downloaded because the sandbox's blob transport failed. The workflow, security contract/tests, disposition ledger, `package.json`, and `package-lock.json` are byte-identical between failed head `2c0a9bb7…` and current Product `6bc57ac…`; ancestry was not assumed from the grafted/shallow clone. Existing Product PR `#2579` owns report-integrity changes and remains open. Merged AuditRepo PR `#901` now records the scheduled failure in the shared matrix; this review did not edit that row, close it, or invent a fresh npm audit.
- `SYS-MATERIAL-TYPOGRAPHY-GATE-FAILOPEN`: current Product `main` still exposes only `typograf:dry`; neither `validate:static-publication` nor its light variant invokes `scripts/typograf.js --check`. The strict read-only parser remains available, but no fresh built-corpus defect count or strict-gate closure is claimed.
- Raw details and run metadata are in `evidence/sequential-matrix-review.json`. No row was closed and no foreign row was changed.

## GB engineer handoff / closure boundary

1. Review the metric-compatibility decision first, then apply the patch in a Product-owned PR, coordinating the `package.json`/`package-lock.json` changes with the open lockfile owners. Apply any future AuditRepo matrix change only through a separate non-conflicting owner review; this delivery intentionally preserves the merged PR `#901` row.
2. Run the 26-group contract and real project fan-out on the exact final Product head using the required Node `>=22.23.4`.
3. Obtain independent negative-control review on that exact head, including unclosed syntax, strings/escapes, comment invariance, real priority ceilings, discovery, and nested ranges.
4. Keep baseline protection and target completion separate. Any future floor migration, including a proposed site-floor change, requires its own owner-reviewed evidence and an explicit measurement-policy decision; **no `18.0→18.6` change is asserted or applied here**.
5. Continue the owner-paced bounded migration toward 80% with browser/theme/mobile/print controls; do not mass-delete justified priorities.

## Limitations

- Same-agent isolated source-gate evidence only; no independent-reviewer acceptance.
- No browser, build, live-site, visual, production-like, or full Product CI run is claimed.
- The sandbox ran Node `22.22.3`; npm emitted the repository's existing `>=22.23.4` engine warning. Final Product CI must use the required runtime.
- The clean apply check used the isolated PostCSS lab through `NODE_PATH`; a full `npm ci` was not run.
- Product and the original dirty AuditRepo checkout were not modified by this investigation.
