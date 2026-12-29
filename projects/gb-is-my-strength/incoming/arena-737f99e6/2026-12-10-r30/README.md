# R30 · CSS cascade gate comment-integrity revalidation

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`, branch `arena/737f99e6-auditrepo`.
- Role: AUDIT / RED TEAM; Project: `gb-is-my-strength`.
- AuditRepo base: `30478b39db896bbd5e61fa168cde0ec22f2516f8`.
- Source commit: Product `475e575d387399f5a846abfe44b98f1610378f2d` (read-only); prior anchor `2c0a9bb7c91ed7cb1173c8488177877aeb79373b` was also checked with identical relevant blobs.
- Evidence anchor: `scripts/css-layer-validator.js` blob `b4be42b05fad16aeb1430aaee45cf979ec65c095`; `data/css-cascade-baselines.json` blob `570fb15c4e10003ea8c544ca7fe77ec767853ec9`; contract test blob `b94d025c62bf8558424c7dce08dd5502ff8a81e0`.

## Files

- `REPORT.md` — current-source findings, paired mutation results, disposition and handoff.
- `evidence/css-layer-source-anchors.json` — exact Product/AuditRepo anchors, blob IDs, current invocation and ownership check.
- `evidence/css-layer-comment-repro.json` — machine-readable output of the isolated A/B and inverse comment cases plus the real contract test.
- `evidence/reproduce_css_comment_metrics.py` — stdlib-only reproducer; copies source files to temporary directories and never mutates Product.
- `evidence/corpus-hygiene.json` — post-#870 integration readback, independent-clone integrity comparison, explicit supersessions and duplicate/artifact scan.

## Method

Run the exact current validator and contract test, then use isolated temporary copies to test whether inert CSS comments can change structural parsing, priority counts or layered-coverage results. Compare comment-stripped files and use positive/negative controls. This is a source-gate audit, not a browser, build, live or production acceptance claim.

## Status

The current per-root ceilings and 15-group contract test pass. The existing `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` row remains only partially resolved: comment text can still manufacture a false PASS and cause false RED results. No Product file or shared matrix row was changed; the exact handoff is in `REPORT.md`.
