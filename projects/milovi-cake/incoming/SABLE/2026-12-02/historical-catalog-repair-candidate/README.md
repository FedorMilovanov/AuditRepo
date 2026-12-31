# Catalog attribute repair — unlanded candidate

Base Product: `FedorMilovanov/Milovi_Cake` at `025b9b241c0d51156157f54f7f65320918dc7179`.
Audit admission PR #624 merged as `e791c84270f1b3d2d8bdffdafb48215b2fe0c769` on 2026-12-02 at 20:59:53 UTC, after exact-head Validate 46957465525 and Preflight 46957465449 succeeded.

## Boundary

This is working material, not a Product repair commit, release, production observation, or closure packet. No MASTER status or admission counter is changed. Both `MC-CATALOG-ATTR-ESCAPE-001` and `MC-MOBILE-PERF-BUDGET-001` remain open. Post-merge main CI is separate from the successful PR checks.

## Candidate

`candidate.patch` reuses the existing hoisted `escapeCartHtml` function at four interpolation sites: catalog image alt, previous/next arrow accessible labels, and Bento variant image alt. No dependency, content, CSS, price, or performance-budget change. The helper already encodes ampersands, angle brackets, double and single quotes.

## Local experiment

A single sequential Chromium browser batch intercepted `js/main.js` responses on the exact-base local server. Fresh contexts blocked service workers. The substituted script used the four-site candidate. A test-only hook inside the script closure enabled the Bento fixture; the hook is **not** in the patch.

On all 15 routes (root plus 14 suburbs): all three Pavlova image alts matched the full product name, both arrow labels matched their full expected names, neither produced malformed Pavlova attributes, and CDP `Accessibility.getFullAXTree` contained both full arrow names. A quote/ampersand/angle-bracket-bearing Bento variant name survived switching unchanged. Results: `experiment-results.json`.

The initial browser launch lacked the existing sandbox library path; using `/tmp/arena-browser/libs/lib` resolved it. An initial fixture attempted to access closure-private `products`; the test-only closure hook resolved this without changing the candidate patch. Only the final successful batch is summarized in the results.

## Still required

Apply the candidate in a dedicated Product-fix phase on the authorized Product branch; add permanent regression tests (including literal entity text to detect double encoding), preserve exact runtime asset revisions and service-worker references, run Product gates and exact-repair-head DOM/AX checks, merge/deploy and verify release identity. Only then prepare a separate AuditRepo closure wave. This AuditRepo session stays on its assigned branch; it does not create or push a Product branch.

## Reproducible red/green regression

`regression.mjs` accepts the exact source `js/main.js`, a matching local server URL, and `baseline` or `candidate`. It requires Playwright and a Chromium browser. It checks the source SHA-256 before running; it is not an arbitrary-head verifier. `CHROMIUM_EXECUTABLE_PATH` optionally selects an existing browser. Use a disposable directory with Playwright installed (or the Product dev dependency); do not install dependencies in AuditRepo.

```sh
# From that disposable runner directory, containing a copy of regression.mjs:
node regression.mjs /path/to/exact-025b9b2/js/main.js http://localhost:8091 baseline
# Expected: exit 1, assertion reports three truncated Pavlova alts on /.
node regression.mjs /path/to/exact-025b9b2/js/main.js http://localhost:8091 candidate
# Expected: exit 0, JSON PASS for 15 routes.
```

The matching server must serve the full exact-base Product tree. Both modes intercept main.js with source supplied to the runner (plus a fixture hook); neither is a deployment or live-byte verification. `baseline-failure.txt` records the actual expected failure. `regression-results.json` records the green 15-route run. The extended variant fixture also contains literal `&quot;`, `&#39;`, and `&amp;` text and an apostrophe, checking that attribute round-trip does not silently decode literal entity text.

No permanent Product test, Product commit or Product PR has been made in this AuditRepo-only branch session. The next execution phase needs the Product checkout as the session repository and its assigned writable branch. Until then these files are an unlanded implementation/test candidate, not completion of the repair.

## Final package verification

The final runner was rerun in both modes: baseline exited 1 at the expected truncated-alt assertion; candidate passed all 15 routes. The final candidate run additionally asserts a full Pavlova image name in the CDP AX tree, as well as both full arrow names. The results expose separate AX image, AX arrow, quote-bearing variant and literal-entity variant outcomes. Initial `experiment-results.json` is retained as the earlier narrower run; `regression-results.json` is the final extended run.

Post-merge AuditRepo Validate `46969499014` and Preflight `46969499028` both succeeded at `e791c84270f1b3d2d8bdffdafb48215b2fe0c769`. Neither check tests or releases this unlanded Product candidate.
