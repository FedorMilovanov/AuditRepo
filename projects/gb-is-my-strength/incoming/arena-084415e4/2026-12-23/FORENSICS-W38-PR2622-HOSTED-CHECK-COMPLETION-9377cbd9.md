# Wave 38 — MAX #2622 exact-head hosted checks completed

**AuditRepo preparation base:** `bc6e6d241ef6134b0da85ca316e57468e5499f95`. Before publication, the session branch was fast-forwarded to current main `4d91b3041141649b83673e076fb0e1a218786480` (PR #805).

**Product:** [PR #2622](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2622), base `077097203acb57556fc18fbc50c70e0763cafb4c` → head `9377cbd9afe1412288bc29c718e75bfa10a47fe1`.

**Mode:** read-only exact-head status and test-scope review; no Product edits, merge, deployment, or release acceptance.

## 1. Current exact-head status

- PR #2622 is still **OPEN / draft**, `CLEAN`, 6 commits ahead / 0 behind / 25 changed files; no formal review decision or submitted review was present at the latest read.
- The PR rollup is **43 SUCCESS / 3 SKIPPED / 0 FAILURE / 0 IN_PROGRESS** (46 total).
- [Reader Controls Accessibility run 52493827262](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52493827262) completed **SUCCESS** on the exact head. Its accessibility/residual contracts, W57 dark visual contract, canonical mobile contract, real-asset matrix and final archival-media contract all completed successfully. `Publish canonical mobile failure details` was skipped; no step failed or was cancelled.
- [Reader W57 pilot browser visual QA run 52493827276](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52493827276) also completed **SUCCESS** on the same head.
- [Grok Hermeneutics Product Pilot run 52493827236](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/52493827236) completed **SUCCESS** on the same head. This is the relevant exact-head article-rail check: its flag-on build runs the Hermenevtika article route through the three-engine Grok rail browser contract described below.
- The completed Reader Controls run exposes two non-expired artifacts through the Actions API: `reader-controls-a11y-52493827262` (51,978,825 bytes) and `reader-mobile-canonical-52493827262` (925,502 bytes). This addendum records their metadata and the check/step conclusions; it does not claim a local archive download or visual inspection of their contents.

The latest owner-authored readback is [comment 8183131709](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2622#issuecomment-8183131709). It independently reports the exact-head hosted job successful, the overall 43/3/0 rollup, and bounded local checks in a detached Product worktree (including residual Chromium 1568/1568, route semantics 2713/2713, and focus traversal 11/11). Those detached-worktree counts are attributed to that comment, not presented as this AuditRepo session's reruns. The comment explicitly leaves #2622 OPEN/DRAFT and says no source edit, merge, deployment, or closure occurred. It also says hosted log/artifact downloads return EOF.

## 2. The article-toggle question remains separate from the green check

The candidate source adds an article-specific `canFold` branch at the 1121px `readerDesktop` breakpoint, gated by `nativeFold` ([`ReaderIntegratedRailToggle.astro` at exact Product head, lines 45–60](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/src/components/article-pilots/_shared/ReaderIntegratedRailToggle.astro#L45-L60)). On the Hermenevtika route, the route-scoped Grok flag defaults on and passes `nativeFold` when the projected Grok TOC exists ([`HermenevtikaRail.astro`, lines 13–22](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/src/components/article-pilots/hermenevtika/HermenevtikaRail.astro#L13-L22); [`ReaderRail.astro`, lines 31–35](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/src/components/article-pilots/_shared/ReaderRail.astro#L31-L35)). The product workflow explicitly builds with `PUBLIC_GB_GROK_HERMENEUTICS_PILOT=1` and runs `scripts/grok-rail-pilot-browser-test.mjs` ([workflow lines 112–126](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/.github/workflows/grok-hermeneutics-pilot.yml#L112-L126)).

That successful exact-head check is meaningful article-fold evidence, not merely a source or CI-green inference: its real-browser fixture is `/articles/hermenevticheskaya-otsenka-hristotsentrichnoy-germenevtiki/`, launched in Chromium, Firefox and WebKit; its viewport set is 390, 1199, 1200 and 1440px (including a short-height 1440 case) ([script lines 14–16, 71–77](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/scripts/grok-rail-pilot-browser-test.mjs#L14-L16)). At desktop viewports the contract activates `#hrailLayoutToggle` and checks fold animation containment, settled 68px compact geometry, `aria-expanded=false`, compact mode, and inert TOC; the article fold assertions are at [lines 307–359](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/scripts/grok-rail-pilot-browser-test.mjs#L307-L359). The route contract treats 1199 as hidden and 1200 as visible ([lines 151–152](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/scripts/grok-rail-pilot-browser-test.mjs#L151-L152)).

The remaining boundary gap is narrower: the **article** toggle is not activated or measured at exactly 1121px (nor at 1120/1121 as a pair). The 1121px click in the passing W57 visual script targets `.gbs-rail [data-reader-rail-toggle]`, then waits for the compact **series** rail and restored TOC ([lines 322–333](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/scripts/reader-w57-browser-visual-qa.mjs#L322-L333)). The residual contract recognizes either article or series rail, but its shared-frame checks cover controls/labels/targets/SVG shapes and do not activate the fold toggle ([lines 452–472](https://github.com/FedorMilovanov/gb-is-my-strength/blob/9377cbd9afe1412288bc29c718e75bfa10a47fe1/scripts/reader-controls-residual-browser-contract.mjs#L452-L472)). The owner comment's `article-mobile-light` case is chrome-label focus traversal, not fold evidence.

**Disposition:** article folding is directly exercised on the exact candidate at 1200px and above. The `canFold` 1121px edge and its interaction with the route's 1200px visibility boundary remain a **coverage gap only**; no article-fold defect has been reproduced. CI success is not used to imply this untested boundary or Product acceptance.

A focused follow-up probe should use the same nativeFold-enabled Hermenevtika article route at 1120, 1121, 1199 and 1200px in isolated browser state. Record rail/toggle visibility and operability, `aria-expanded`, compact/body state, TOC `inert`/`aria-hidden`, content geometry and overflow. Also cross the 1200 visibility boundary with a compact choice already persisted, so the difference between the 1121 `canFold` gate and the tested 1200 rail visibility is observed rather than assumed. Keep this distinct from the already-passing series W57 boundary and from visual owner acceptance.

## 3. MAIN and disposition

The previous AuditRepo W57 evidence PR [#786](https://github.com/FedorMilovanov/AuditRepo/pull/786) is already **MERGED** (merge commit `6fa1c0abd534ed4d17e8d47333fc1b6190a7edcd`). AuditRepo main also already contains the wave-37 report from PR #890; its earlier Product status snapshot was 41 pass / 1 pending / 3 skipped. This addendum updates that snapshot with the later exact-head completion, without reopening #786 or rewriting the historical wave-37 report.

The Product PR has not merged and remains draft. Product main is still the PR base. The independent Product Deploy run `52450994680` remains failed at `Verify live service worker generation transition`; its cause is still unknown and is not inferred here. This is separate from the now-green #2622 hosted checks.

- W57 matrix row remains open; **no row is closed or upgraded**. The article-toggle boundary is recorded as unverified, not as a bug.
- No Product code or Product branch was changed.
- The 611 pre-existing local untracked audit files were preserved in stash `preserve local audit artifacts before W38 sync to current main`; they are not part of this addendum.
- The Product evidence was first assembled against AuditRepo main `bc6e6d24…`; before publication this fixed session branch was fast-forwarded to the newer current `main` `4d91b304…` (PR #805). The report/receipt are to reach real AuditRepo `main` via a new follow-up PR from this branch, then be re-read from the resulting main commit. This is not a reopening of PR #786.

## Evidence receipt

Machine-readable PR/check/source scope: [`evidence/w38/w38-pr2622-hosted-check-completion.json`](evidence/w38/w38-pr2622-hosted-check-completion.json).
