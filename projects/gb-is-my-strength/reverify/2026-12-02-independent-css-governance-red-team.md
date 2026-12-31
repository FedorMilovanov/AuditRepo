# Independent red-team: CSS cascade governance

- Existing ID: `SYS-CSS-CASCADE-GOVERNANCE-NONENFORCING`.
- Disposition recommendation to MAX: **PARTIAL/NARROWED**, not closure. Product main at verification: `09f060445ff38fe6b335dabe5c7398fc300cb003`; AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`.
- Scope: independent source-gate execution and synthetic mutations, not a browser, build, actual production check, or proof of an existing visual regression. Product checkout left clean. CSS/control-plane owner must decide implementation; MAX alone integrates MASTER.

## Current truth and overlap

The existing MASTER row at line 215 asserts no enforcing baseline at old `d056a19c` and requires per-root baseline, all-root priority ceilings, negative witnesses and separating progress from target completion. Product commit `2395b9ee8e26ecf8c0cc2ebb6fc0ff2e988da081`, now ancestral to HEAD, adds per-root floors and a baseline test. This is real partial progress, not sufficient evidence to retire the row: `css/home.css` still has no `!important` ceiling, the 80% target remains advisory, and the measurement has a demonstrable blind spot. Treat this as refinement of the existing system row, not a new bug. No current claim that the other six commit titles alleging lane closure have been independently verified.

At HEAD, `scripts/css-layer-validator.js` blob `3e3ffc61baa11f8a8a31efd9927765a090179c5b`, `data/css-cascade-baselines.json` blob `00ea3f2824e45f648e60d35fd4a2fb8411fabb95`, `css/site.css` blob `08793dee747b36611906acaf09c9c5668871fae6`, `css/home.css` blob `3543fa5b8a03c89c89f2b1e22a5edb89012a456e`. Lines 429–449 measure character spans inside named layer blocks divided by all source characters, including comments. Lines 30–35 set home ceiling to null; lines 457–459 make 80% a warning. `package.json:134` exposes the check; `.github/workflows/deploy.yml:151–152` invokes the static-publication chain containing it. This establishes workflow configuration, not successful execution of a particular CI run.

## Discriminating independent experiment

Node v22.22.3 on Linux x86_64; copied only the validator, baseline JSON and three CSS roots from the clean pinned Product into a separate `/tmp/css-mut` scratch tree, and invoked `node scripts/css-layer-validator.js css/site.css --ceiling=200` from that tree. Exit codes below are from the validator, not from a pipeline. Measured in a synthetic copy; no actual reader surface or other gates were run.

| Case | Mutation | Exit / observed |
|---|---|---|
| Control | original files | 0; home 35.3%, floating 10.1%, site 18.0%; 80% warning |
| A | append 120 actual unlayered rules (9,020 characters) to site | 1; site 17.5%, below 18.0% floor |
| B | retain A and insert an inert 9,504-character CSS comment inside the first named layer | 0; reported site 19.7%, despite identical added unlayered rules; no layered declaration was added by the comment |
| C | remove baseline | 2; missing-baseline internal contract |
| D | set site floor to 17.0 | 2; genesis floor violation |
| E | create new syntactically valid `css/rogue.css` with a named layer | 0; file discovered and checked for syntax, 43.6% coverage reported, no floor assigned |
| F | add 200 `!important` declarations inside home named layer | 0; home important count 52→252 and coverage 38.4% |

A/B show that **this gate's reported coverage can be increased by inert comments**, masking an otherwise detected unlayered expansion. This is a synthetic counterexample to the semantic interpretation of the numeric floor, not a claim that anyone intentionally gamed it or that the CSS addition is itself a user-visible failure. F confirms the already-recorded missing home ceiling; no inference that all added declarations would be justified or harmful in a real change. E confirms discovery of the file, not automatic per-root baseline governance. Existing `scripts/css-layer-baselines-contract-test.js` exercises below-floor synthetic dilution and malformed/unknown baseline data but does not include the paired comment-padding case. Another CI check may catch a specific real change; the full CI was not run.

### Reproduce A/B independently

Use a clean checkout of the exact SHA; run in a scratch directory, never mutate Product. Copy `scripts/css-layer-validator.js`, `data/css-cascade-baselines.json`, and `css/{site,home,floating-cluster}.css` into matching paths. In scratch cwd run the validator once (expect 0), then:

```sh
python3 - <<'PY'
p='css/site.css'; s=open(p).read()
add=''.join(f'.mut-{i}{{color:#123456;padding:{i}px;margin:0 auto;border:1px solid #abcdef}}\n' for i in range(120))
open(p,'w').write(s+add)
PY
node scripts/css-layer-validator.js css/site.css --ceiling=200 # expect 1
python3 - <<'PY'
import re
p='css/site.css'; s=open(p).read()
m=re.search(r'@layer\s+[A-Za-z_][\w.-]*\s*\{',s)
pad='/*'+(' padding-comment-x '*500)+'*/'
open(p,'w').write(s[:m.end()]+pad+s[m.end():])
PY
node scripts/css-layer-validator.js css/site.css --ceiling=200 # expect 0
```

## Proposed minimum closure

Keep the existing single owner/guard. Establish an owner-approved, semantically meaningful measurement invariant (at minimum comments/whitespace must not manufacture layer progress), prove positive and negative paired mutations against that invariant, decide and enforce a justified home priority ceiling, and specify discovery/ownership of additional roots. Distinguish ratchet regression protection from attainment of 80%; the latter remains an owner-paced migration unless owner changes the requirement. Re-run relevant existing CI on exact final head; browser/theme/mobile/print checks are needed for actual CSS changes, not for the synthetic gate experiment. No production claim until independently witnessed.

Environment/capability: Git 2.39.5 cloned the pinned Product (READY_VERIFIED); Node v22.22.3 actually executed the validator (READY_VERIFIED); GitHub CLI 2.23.0 accessed issue/PR metadata (READY_VERIFIED). 2 CPUs, approximately 3.8 GiB memory reported; no browser/build required or exercised in this bounded source experiment. Scratch is disposable; this report carries commands and outcomes. The measured old-anchor-to-HEAD count (`git rev-list --count 3ce78622..09f06044`) is 839 commits reachable from HEAD but not anchor, not 839 linear mainline commits.
