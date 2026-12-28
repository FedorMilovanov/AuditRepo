# R30 follow-up — isolated comment-aware CSS validator candidates

## Identity

- Agent: `arena-737f99e6` (СВИДЕТЕЛЬ), branch `arena/737f99e6-auditrepo`.
- Evidence anchor: Product read-only main `475e575d387399f5a846abfe44b98f1610378f2d`.
- Scope: synthetic source-gate experiments in temporary copies only. Product and the shared MASTER matrix were not edited.
- Machine-readable record: `css-comment-fix-experiment.json` (source/candidate hashes, transformations, commands, exits and limitations).

## Question and original witnesses

Can comment handling be made invariant without weakening the real ratchet and priority negative controls? The original validator still consumes raw CSS for brace balance, layer parsing, priority counting and coverage. Its original paired results were:

| Case | Exit | Reported site coverage |
|---|---:|---:|
| Control | 0 | 18.0% |
| Add 120 unlayered rules | 1 | 17.5% |
| Same rules plus an inert 9,504-character comment | 0 | 19.7% |

The inverse inert `/* @layer inert-fake{} */` and `/* !important */` cases both exited 1; the real 15-group contract test exited 0. These are source-gate witnesses, not browser or production evidence.

## Candidate outcomes

All candidates were built only under `/tmp`; none is a Product implementation or an approved patch.

| Candidate | Important change | Contract | Diluted / padded exits | Additional result |
|---|---|---:|---:|---|
| v1 | Strip comments once before downstream checks | 1 | 0 / 0 | Rejected: the diluted negative no longer fails; real site floor changes from 18.0% to 19.0%. |
| v2 | v1 + comment-aware test counter + simulated site floor 18.6 | 0 | 1 / 1 | Passes existing groups, but empty stripping joins `@lay/*…*/er` into `@layer` and causes a false RED. |
| v3 | v2 + replace removed comments with one space | 0 | 1 / 1 | Token-boundary probe passes, but comment-like text inside a CSS string is deleted and can cause a false PASS. |
| v4 | v3 + quote/escape-aware scanner that preserves strings | 0 | 1 / 1 | Passes all tested witnesses, including the string negative; still experimental. |

For v4, the paired control exited 0 at 19.0% with 197 semantic `!important` tokens; diluted and diluted-plus-inert-comment both exited 1 at 18.5%; both inverse comment cases exited 0; the real contract test exited 0 with all 15 groups. The project fan-out command also exited 0. Real-root results were site 19.0% / 197, Home 36.2% / 52, floating-cluster 10.1% / 518. The site floor `18.6` is only a simulation chosen so the control passes and the diluted 18.5% case fails; it is not an approved baseline edit.

## Additional discriminating witnesses

Each fixture used a valid `@layer reset, base;` declaration and a real `reset` block unless stated otherwise.

| Fixture / command limits | Original | v3 | v4 |
|---|---:|---:|---:|
| Comment containing `} { @layer fake{} !important`, ceiling 1000 | 1 (raw brace/layer errors) | 0 | 0 |
| Comment-only `/* !important */`, ceiling 0 | 1 | 0 | 0 |
| Real `.b { color: blue !important; }`, ceiling 0 | 1 | 1 | 1 |
| `@lay/* inert */er` token-boundary probe | 0 | 0 | 0 |
| Long `content: "/*` + 1,200 `x` characters + `*/"` string, floor 40 | 1 at 2.7% | 0 at 44.2% (false PASS) | 1 at 2.7% |
| Unclosed comment followed by a balanced-looking rule body | 0 (gap) | not run | 0 (gap) |

The v4 scanner preserves quoted strings and escapes and replaces comments outside strings with one space. The unclosed-comment probe exited 0 in both original and v4, so explicit comment-balance validation is still required. The JSON records the exact before/after function and the contract-test/registry transformations.

## Commands

Run from the relevant isolated candidate root:

```text
node scripts/css-layer-validator.js css/site.css --ceiling=200
node scripts/css-layer-validator.js css/site.css --single
node scripts/css-layer-validator.js css/home.css --single
node scripts/css-layer-validator.js css/floating-cluster.css --single
node scripts/css-layer-baselines-contract-test.js
PYTHONDONTWRITEBYTECODE=1 python3 <r30-reproducer> --product-root <candidate> --source-sha 475e575d387399f5a846abfe44b98f1610378f2d --output <result.json>
node scripts/css-layer-validator.js <fixture.css> --single --floor=<floor> --ceiling=<ceiling>
```

The executed v4 reproducer command was:

```text
PYTHONDONTWRITEBYTECODE=1 python3 projects/gb-is-my-strength/incoming/arena-737f99e6/2026-12-10-r30/evidence/reproduce_css_comment_metrics.py --product-root /tmp/css-comment-fix-candidate-v4 --source-sha 475e575d387399f5a846abfe44b98f1610378f2d --output /tmp/css-comment-fix-candidate-v4-repro.json
```

The original r30 reproducer remains the authority for the original A/B and inverse evidence. The candidate JSON contains the exact source and candidate SHA-256 hashes; no duplicate reproduction output was committed.

## Disposition and limitations

The original `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING` finding remains **PARTIAL / NARROWED**, not fixed. V4 is a promising isolated repair path, not an approved fix; the unclosed-comment gap must be closed before consideration. Before Product work, the owner needs to review a deliberate baseline migration (including the changed semantic `!important` counts), add string/token-boundary/unclosed-comment regressions, and obtain independent acceptance on the exact final Product head.

These experiments do not prove a browser, build, live-site, visual or production result. They are same-agent reproducibility, not an independent-reviewer witness. No Product file, shared matrix row, foreign package or historical evidence was changed.
