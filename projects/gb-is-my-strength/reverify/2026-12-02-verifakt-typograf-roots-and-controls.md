# Верифакт — independent red-team of typographic source/build checks

- Existing row: `SYS-MATERIAL-TYPOGRAPHY-GATE-FAILOPEN`. Product main `2dfd80191f27c777f329a7507d6994ae9d978ffc`; AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`.
- Proposal: **PARTIAL/NARROWED**, retain existing owner. A strict mode exists and detects controlled suggestions in the selected tree; canonical `typograf:dry` remains a nonblocking report over legacy `articles/`. These observations are not proof that a given suggestion is an editorial defect, that the legacy tree is the currently built product, or that a real production page has a typography defect. No new row or Product edit.

## Exact scope

`package.json:46` maps `typograf:dry` to `node scripts/typograf.js --dry-run`. The copied script is byte-identical to Product blob `679712eb46f321411349ec46a9025280a284e731`, `scripts/typograf.js`; `package.json` blob `b6eb6c2733d88b1416ec7e1003763942108d04df`. Its own documented modes explicitly distinguish legacy dry reporting and `--check --root=dist/articles`. The strict mode performs article-scoped diagnostics in the selected root; without `--root`, dry mode scans the legacy `articles/` tree and uses `articleOnly:false`. `scripts/typograf.js:161–174` scans only immediate `<root>/<slug>/index.html`. I did not independently run a whole build, deploy or full CI.

Set up an isolated `/tmp/verifakt-typograf`: copy only the script, install **parse5 7.3.0** (Product's pinned version, npm isolated prefix), and symlink the temp copy's `articles` to the read-only Product `articles/` directory. `node scripts/typograf.js --self-test` returned 0, reporting 14 fixtures plus idempotence and 5 article-scope/rule assertions. Current copied-script `--dry-run --json` returned 0, scanned 11 legacy files and reported suggestions in all 11: 7 quote, 0 dash, 2,449 NBSP, 16 ellipsis **affected text nodes**, not 2,472 independent edits or proven copy errors. This independently reproduces the earlier agent's count on the same legacy blobs; it is not independent reader-surface evidence. `--check --root=articles --json` returned 1, also 11/11 suggested but 2,406 NBSP affected text nodes, with `articleOnly:true` (other rule totals unchanged). The 43-node difference is an aggregate scope difference, not a classification of which nodes are defects.

## Discriminating controls

Temporary synthetic root and dist each contain one `<slug>/index.html` with `<main><article>…</article></main>`. Clean prose: `<p>Книга.</p>`. Dirty probe: `<p>Он в доме...</p>`. The copied Product script and pinned parser are unchanged. Each line is the exact exit status of Node; JSON reports include scanned count and per-rule text-node totals.

| Synthetic condition | `--check --root=root` | `--check --root=dist` |
|---|---:|---:|
| clean source-like tree / dirty build-like tree | 0, 0 suggestions | 1, 1 file (NBSP 1, ellipsis 1) |
| dirty source-like tree / clean build-like tree | 1, 1 file | 0, 0 suggestions |

A dirty `--dry-run --root=root` produced the same 1-file suggestion, **exit 0**, because it is a report mode. Thus selecting the build root is meaningful, and the existing strict mode is not a blind alias for source; a green source-only run is no proof of built output. Conversely a strict `dist` result says nothing about source parity. Both trees in this experiment are synthetic, not real source/build artifacts.

Additional synthetic boundary: add a clean `dist/a/index.html` and dirty `dist/parent/child/index.html`: strict `--root=dist` exits 0, `scanned=1`, because the scanner intentionally visits one slug level. This tests its recursion boundary, **not** a demonstrated current missed Product route or a requirement that it scan nested URLs. If new route policy admits deeper paths, enumerate expected route inventory and add a negative fixture against the canonical route scope before claiming full coverage.

## Reproduction

Run in an owned scratch directory, not the Product tree:

```sh
mkdir -p /tmp/verifakt-typograf/scripts /tmp/verifakt-typograf/root/a /tmp/verifakt-typograf/dist/a
cp /path/to/pinned/product/scripts/typograf.js /tmp/verifakt-typograf/scripts/
npm install --prefix /tmp/verifakt-typograf --no-audit --no-fund parse5@7.3.0
cd /tmp/verifakt-typograf
node scripts/typograf.js --self-test
clean='<main><article><p>Книга.</p></article></main>'
dirty='<main><article><p>Он в доме...</p></article></main>'
printf '%s' "$clean" > root/a/index.html
printf '%s' "$dirty" > dist/a/index.html
node scripts/typograf.js --check --root=root --json   # expect 0
node scripts/typograf.js --check --root=dist --json   # expect 1
printf '%s' "$dirty" > root/a/index.html
printf '%s' "$clean" > dist/a/index.html
node scripts/typograf.js --check --root=root --json   # expect 1
node scripts/typograf.js --check --root=dist --json   # expect 0
node scripts/typograf.js --dry-run --root=root --json # expect 0 despite suggestions
mkdir -p dist/parent/child
printf '%s' "$dirty" > dist/parent/child/index.html
node scripts/typograf.js --check --root=dist --json   # expect 0, scanned 1
```

For exact legacy-tree observation, symlink scratch `articles` to the pinned read-only Product `articles/` and run `node scripts/typograf.js --dry-run --json` and `node scripts/typograf.js --check --root=articles --json`; use an owned fresh scratch path to avoid replacing others' data. Environment Linux x86_64, Node 22.22.3, parse5 7.3.0. Product status was clean.

## Closure boundary

Owner should distinguish deliberately nonblocking diagnostics from strict acceptance, choose authoritative authored scopes, and test the actual built route set and parity using discriminating source/dist controls. `--check` is a mechanical typographic suggestion policy and may flag legitimate editorial quotations or style choices; owner review is needed before treating every suggestion as a defect. Preserve readable source; no generated-only bulk fix. MAX integrates the single existing row.
