# R36 · AST CSS parser candidate and collective handoff

## Identity and status

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`.
- Branch: `arena/737f99e6-auditrepo`.
- Project: `gb-is-my-strength`; Role: AUDIT / RED TEAM + isolated engineering handoff.
- Date: 2026-12-10.
- Evidence anchor: `6bc57ac44278699898bb8bca739a5b6462beefb1` (Product `main`, read-only).
- AuditRepo review base: `f3b2c990e9ee7c46f1ff69188343c56b6044dd6b`; the branch is synchronized with latest `origin/main` before push/merge.
- Status: **CANDIDATE / NOT APPLIED; MATRIX UNCHANGED IN THIS DELIVERY**. AuditRepo PR `#901` is merged; Product remains READ-ONLY.

## Deliverables

| File | Purpose |
|---|---|
| `evidence/css-parser-candidate.patch` | Five-file Product candidate: AST syntax module, validator, contract tests, and only the direct PostCSS root declarations in `package.json`/`package-lock.json`. |
| `evidence/reproduce_css_parser_candidate.js` | Portable original-vs-candidate runner with deterministic fixtures and assertions. |
| `evidence/css-parser-candidate-review.json` | Raw commands, exits, stdout/stderr, source hashes, metrics, normalization comparisons, two metric-compatibility controls, and limitations. |
| `REPORT.md` | Engineering decision, current-main evidence, ownership boundaries, and closure criteria. |
| `evidence/css-row-proposed.md` | Historical proposed in-place CSS row text, preserved for owner review and **not applied**; merged PR `#901`'s matrix row remains authoritative. |
| `evidence/sequential-matrix-review.json` | Raw dependency/typography review metadata and the resolved PR `#901` ownership handoff; no rows closed. |

The existing active row `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` in
`projects/gb-is-my-strength/verified/MASTER_BUG_MATRIX.md` remains untouched in
this delivery. AuditRepo PR `#901` merged its verified CSS/dependency matrix
updates at `f3b2c990e9ee7c46f1ff69188343c56b6044dd6b`; r36 does not overwrite
that shared row. No duplicate ID, parallel matrix, new alias registry, or Product
edit is made.

## Reproduce

Use a fresh isolated Product checkout at the anchor above and the Node version
required by `package.json` (`>=22.23.4`). Apply the patch only in that isolated
checkout, install dependencies, and run:

```text
git -C /path/to/isolated-product apply --check /path/to/AuditRepo/projects/gb-is-my-strength/incoming/arena-737f99e6/2026-12-10-r36/evidence/css-parser-candidate.patch
git -C /path/to/isolated-product apply /path/to/AuditRepo/projects/gb-is-my-strength/incoming/arena-737f99e6/2026-12-10-r36/evidence/css-parser-candidate.patch
cd /path/to/isolated-product
npm ci --ignore-scripts
node scripts/css-layer-baselines-contract-test.js
node scripts/css-layer-validator.js css/site.css --ceiling=200
node scripts/css-layer-validator.js css/home.css --single
node scripts/css-layer-validator.js css/floating-cluster.css --single
```

Then run the packaged A/B reproducer from this r36 directory with an original
read-only checkout and the patched isolated checkout:

```text
cd /path/to/AuditRepo/projects/gb-is-my-strength/incoming/arena-737f99e6/2026-12-10-r36
node evidence/reproduce_css_parser_candidate.js \
  --original-root /path/to/read-only-product-main \
  --candidate-root /path/to/isolated-patched-product \
  --source-sha 6bc57ac44278699898bb8bca739a5b6462beefb1 \
  --output /tmp/r36-css-parser-evidence.json
```

The saved apply check used the isolated PostCSS lab through `NODE_PATH`; it did
not run a full Product `npm ci` or Product CI. See `REPORT.md` for that explicit
limitation and the open package-lock owners.
