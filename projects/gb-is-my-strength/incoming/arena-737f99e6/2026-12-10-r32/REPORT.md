# R32 · CSS v4 parser review — negative controls

## Identity

- Agent: **СВИДЕТЕЛЬ**, ARENA ID `arena-737f99e6`.
- Project: `gb-is-my-strength`; Role: AUDIT / RED TEAM.
- Date: 2026-12-10.
- Evidence anchor: Product read-only commit `475e575d387399f5a846abfe44b98f1610378f2d`; AuditRepo base `13da592e8ec17838eef0bc4c0beb00f7721c1fd6`; validator blob `b4be42b05fad16aeb1430aaee45cf979ec65c095`.
- Scope: isolated source-gate experiments only; Product and foreign research remain read-only.

## Summary

The exact v4 validator was reconstructed byte-for-byte from the recorded transformation: its SHA-256 is `eecd2027d03f3fd95908932dcc50cc91d8b79c14e9dc2756de47ff1e58b40d0c`, matching the historical evidence. The original 15-group contract test passed. Real-root and project fan-out commands exited 0 for both validators, but the parser review found negative witnesses in string handling and fail-closed behavior. These are probe-level observations, not an overall v4 PASS/RED verdict or independent acceptance.

## Source integrity and reproduction

- All seven anchored Product blob IDs matched the earlier evidence; validator, contract-test and baselines SHA-256 values also matched.
- The v4 probe changes only the validator's recorded comment scanner and the validator CSS read normalization. Its validator hash exactly matches the recorded v4 validator.
- Baselines and contract-test bytes are not asserted to be recovered. Real-root runs use the original baselines; synthetic probes use explicit floor/ceiling arguments.
- Reproduction commands and raw stdout/stderr are in `evidence/css-v4-parser-review.json`.

## Real-root results

| Root | Original exit / layered / priorities | Exact v4 validator exit / layered / priorities |
|---|---|---|
| `css/site.css` | 0 / 18.0% / 200 | 0 / 19.0% / 197 |
| `css/home.css` | 0 / 35.3% / 52 | 0 / 36.2% / 52 |
| `css/floating-cluster.css` | 0 / 10.2% / 523 | 0 / 10.1% / 518 |

The project fan-out command exited 0 for both. The changed v4 metrics are comment-stripped semantic measurements; the `18.0→18.6` floor simulation is not approved or applied by this review.

## Parser negative witnesses

| Probe | Original | Exact v4 validator | Observation |
|---|---:|---:|---|
| Closed comment containing braces/layer/priority tokens | 1 | 0 | Closed-comment normalization works for these witnesses. |
| Closed comment containing only `!important` | 1 at ceiling 0 | 0 | The inert comment is no longer counted. |
| Real priority with ceiling 0 | 1 | 1 | Negative control retained. |
| Unclosed comment | 0 | 0 | Invalid input exits 0; fail-closed handling is absent. |
| Unclosed string | 0 | 0 | Invalid input exits 0; fail-closed handling is absent. |
| Brace inside a valid CSS string | 1 | 1 | String-only brace is counted as structure. |
| `@layer` inside a valid CSS string | 1 | 1 | String-only layer token is parsed as layer syntax. |
| `!important` inside a valid CSS string | 1 at ceiling 0 | 1 | String-only priority token is counted. |
| Comment markers inside a string, floor 40 | 1 | 1 | String content is preserved and the below-floor result remains. |
| `@media` inside a valid CSS string | 0, count 1 | 0, count 1 | Informational metric counts a string token. |

Raw fixture bytes, hashes, commands and outputs are preserved in the JSON evidence.

## Disposition and dated supersession

On **2026-12-10**, this review extends the r30 follow-up: the unclosed-comment gap is confirmed, and string-aware structural/priority parsing and unclosed-string handling are additional blockers. The historical r30 and reverify files are retained unchanged.

CSS v4 remains **EXPERIMENTAL / NOT ACCEPTED**. Before Product work, the candidate needs complete string-aware structural parsing, fail-closed unclosed comment/string handling, the new regressions, owner review of the `18.0→18.6` baseline migration, and independent negative-control acceptance on the exact final Product head. Those owner and independent reviews remain open.

## Evidence limits

Same-agent synthetic source-gate evidence only. No browser, build, live-site, visual or production acceptance is claimed. No Product file, foreign research or shared MASTER matrix was edited.
