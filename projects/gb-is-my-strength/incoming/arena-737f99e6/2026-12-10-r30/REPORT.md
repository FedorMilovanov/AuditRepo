# R30 · CSS cascade gate comment-integrity revalidation

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`.
- Project: `gb-is-my-strength`; Role: AUDIT / RED TEAM.
- AuditRepo base: `30478b39db896bbd5e61fa168cde0ec22f2516f8`.
- Audited anchor: Product main `475e575d387399f5a846abfe44b98f1610378f2d` (read-only); prior anchor `2c0a9bb7c91ed7cb1173c8488177877aeb79373b` also checked.
- Evidence anchor: validator blob `b4be42b05fad16aeb1430aaee45cf979ec65c095`, baselines blob `570fb15c4e10003ea8c544ca7fe77ec767853ec9`.

## Summary

The existing `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` row needs to remain **PARTIAL / NARROWED**, not be retired. Product #2574 has landed and the current per-root priority ceilings are real, but the current validator still parses and measures raw CSS comments. Isolated current-head experiments reproduce both a false PASS (inert comment padding hides unlayered dilution) and false RED results (inert comments create layer syntax or `!important` debt). This is a refinement of the existing system row, not a new Product defect ID.

## Current source and resolved portions

Exact Product main: `2c0a9bb7c91ed7cb1173c8488177877aeb79373b`.

> **Superseding correction:** the line above is a stale anchor label retained for history. The current Product remote-main readback is `475e575d387399f5a846abfe44b98f1610378f2d`; `2c0a9bb7…` is only the prior anchor. See `evidence/corpus-hygiene.json`.

- `package.json:134` exposes `node scripts/css-layer-validator.js css/site.css --ceiling=200`; the static-publication chain includes `css:layer:validate`.
- `data/css-cascade-baselines.json` now defines all three roots and ceilings: site `200`, Home `52`, floating-cluster `524`. Product #2574, merged as `b17c05666f3c4479781d4f6b7f8e73eab228b5f7`, is the related priority-ceiling fix.
- The real command `node scripts/css-layer-validator.js css/site.css --ceiling=200` exits **0** and fans out to all three governed roots. Current measurements are site **18.0% / 200**, Home **35.3% / 52**, floating-cluster **10.2% / 523** (floors 18.0 / 35.3 / 10.1 respectively).
- The real `node scripts/css-layer-baselines-contract-test.js` exits **0**: **15 groups**, including priority and discovery negative witnesses.
- The declared 80% target remains informational until migration reaches it. That declared policy is not counted here as a new defect.

## Current-head discriminating experiment

All mutations were made only in temporary copies of the exact source files. Node was `v22.22.3`; the command was the real project invocation above. The 120 added rules are actual unlayered CSS, not comments.

| Case | Exit | Reported site coverage | Meaning |
|---|---:|---:|---|
| Control | 0 | 18.0% | Current source passes its 18.0% floor. |
| Add 120 unlayered rules | 1 | 17.5% | The floor correctly rejects the dilution. |
| Same 120 rules + one inert 9,504-character CSS comment inside the first named layer | 0 | 19.7% | The comment alone changes a failing result into a PASS. |

For the last two cases, removing CSS comments makes the files identical, and both contain 15 `@layer` tokens. Thus no layered declaration was added; the reported progress is an artifact of counting comment characters in the numerator and denominator (`scripts/css-layer-validator.js:434-446`).

Inverse comment-only witnesses also fail incorrectly:

| Inert comment inserted into otherwise identical `site.css` | Exit | Observed error |
|---|---:|---|
| `/* @layer inert-fake{} */` | 1 | Late/undeclared fake layer; two errors. |
| `/* !important */` | 1 | Count becomes 201 against the fully consumed ceiling 200. |

For both inverse cases, comment-stripped files are identical to the control. The raw structural parsing is at `scripts/css-layer-validator.js:385-386`; the raw priority count is at `:413`; the raw ratio calculation is at `:434-446`. `stripCssComments` is used for layer-syntax discovery (`:102`), but these structural and metric paths still consume the raw CSS string.

## Root cause and disposition

The gate's ratchet and ceilings are useful, but its measurement is not comment-invariant. A comment can therefore change the result without changing CSS semantics. The correct disposition is to keep and narrow the existing row around comment-aware parsing/measurement; do not create a duplicate finding and do not claim the whole row is fixed merely because #2574 landed.

Recommended Product-owner closure work (not implemented here because Product is read-only):

1. Use CSS-aware comment handling before structural checks, priority counting and coverage measurement; preserve token boundaries rather than concatenating text around removed comments.
2. Add the paired dilution/padding regression and both inverse comment cases to `css-layer-baselines-contract-test.js`.
3. Keep the existing per-root floors and ceilings, and separately preserve the owner-paced 80% migration policy.
4. Run the real validator and contract test on the exact final Product head, then let the existing AuditRepo matrix owner narrow the row with this evidence.

## Ownership and delivery boundary

No Product file was changed. The current open Product PR file sets do not intersect `scripts/css-layer-validator.js`, `scripts/css-layer-baselines-contract-test.js` or `data/css-cascade-baselines.json`; dependency PRs #2563/#2404/#2403 touch `package.json`, which this package also leaves untouched. AuditRepo's shared matrix is concurrently owned by other open PRs, so this package deliberately makes no shared-matrix edit. The handoff is the exact evidence and closure criterion above.

## Evidence and limitations

- `evidence/css-layer-source-anchors.json` — full SHAs, blob IDs, current invocation, contract result and ownership check.
- `evidence/css-layer-comment-repro.json` — raw machine-readable A/B and inverse results, including comment-stripped equality and the real contract-test output.
- `evidence/reproduce_css_comment_metrics.py` — rerun with `--product-root <exact-checkout> --source-sha <full-SHA> --output <json>`; it uses only temporary copies.
- Independent clean-clone verification: a separate blobless Git clone checked out the same exact files; the reproducer matched all packaged A/B, inverse and contract-test outcomes.

This is a synthetic source-gate/test-harness experiment. It is not a browser, production-like build, live-site or visual acceptance witness, and it does not assert a reader-visible regression. Those are not needed to prove the specific validator integrity defect demonstrated here.

## Superseding integration and corpus-hygiene readback

- PR #870 is **MERGED** at `2026-12-28T17:25:58Z`; merge commit `951e8c590e468d401fd2b0b128e3b997e92968ba` contains all five original r30 files. Its `validate` and `preflight` checks both passed.
- The independent blobless-clone rerun reproduced all 11 compared result groups. Its output is byte-identical to `evidence/css-layer-comment-repro.json` (SHA-256 `2be2161c98c8b66eeafdd4de77fb1f2376760992169011e461f23f22ffcd78d2`); only the selected anchored paths were checked for source integrity in the partial clone.
- Own-corpus scan: 30 packages, 41 valid JSON files, zero invalid JSON, zero exact duplicate file groups and zero exact duplicate package signatures. The ignored r30 `__pycache__` artifact was removed; no historical package or foreign evidence was deleted.
- A wider read-only scan found 33 exact duplicate-file groups elsewhere in `incoming`, but none involve `arena-737f99e6`; those foreign groups were left untouched.
- The historical `IDENTIFICATION.md` checkpoint is superseded by the current addendum in the same file. Product and the shared MASTER matrix remain unchanged.

Machine-readable anchors, commands, exit codes and limitations are in `evidence/corpus-hygiene.json`.
