# W452–W459 — G09 Atlas and MAPS integration audit

Date: 2026-12-12  
Auditor: MAX ATLAS  
Product repository: FedorMilovanov/gb-is-my-strength  
AuditRepo anchor at intake: d6d431d1b934c76dcfb0ad9daceeb0ef44f3641a

## 1. Scope and authority

This intake records the independent work performed after the 2026-12-09 MAX ATLAS W25–W36 intake. It does not duplicate the existing MASTER_BUG_MATRIX, WORK_QUEUE, or the merged research packages #742 and #748.

Current Product main at review: 05c111b2f609813a24c53299e037d214a87ad23c.

Current G09 candidate:
- Product PR #2536.
- Prior exact candidate: f0ff9a908c4c914d6285832408eed6fbae0a1777.
- New TACTILE commit observed: 63c03fcd10475f20b7d857cf005c208b58b8e469.
- PR remains Draft; no merge or release authorization.
- The new commit changed 10 files within the existing G09 component/contract scope. It did not change shared css/site.css or js/site.js.
- At the first exact-head check for 63c03fcd, all 15 workflow runs were queued. No PASS is inferred from queued runs.

A03 evidence:
- Product PR #2462 contains the independent read-only evidence package.
- v8 triage source anchor: 0164866b6b5786ca477db20c9d40b910c7d3d328.
- v9 erratum source anchor: 0b1883602b6908b90616ca7edb6998200f173b3b.
- A03 evidence paths are under audit/evidence/a03-candidate-2536-2026-12-11/ in that PR branch.
- The A03 package is independent evidence, not a Product code change.

## 2. G09 — positive exact-head technical evidence at f0ff9a90

The exact candidate f0ff9a90 had 15/15 GitHub workflow runs successful. The completed Runtime Interactive Audit exercised Chromium and WebKit. Its browser evidence reported:
- 154 admitted persons.
- L0: 10 canonical anchors, 10 populated clusters and 9 honest +N chips.
- Mobile 390×844: 20 L0 anchors/clusters, minimum card height 59 px, no measured overlap or horizontal overflow in that contract.
- Short landscape 844×390: dedicated landscape stage, 279 px stage height, 5/20 L0 items initially visible, minimum card geometry 190×53 px, measured pointer pan of −160 px.
- Negative hit-drag test: dragging an interactive node does not move the camera; empty-corridor drag does.
- Legal-final Joseph→Jesus relation: semantic inspector, click and Escape/focus restoration.
- Print: 4-page A4 PDF, SVG 1440×869, 76 text and 132 path primitives; interactive atlas rails/actions hidden in the Product contract.
- Mutation witnesses rejected an undersized legal relation touch target in Chromium and WebKit.

These are technical/browser witnesses at f0ff9a90 only. They do not certify the later 63c03fcd commit or artistic acceptance.

## 3. A03 v8/v9 correction — withdraw false hit-collision counts

A03 v8 initially reported 29/49 scene nodes partially blocked and 52 partial-block observations. Source-level review found a harness owner-resolution defect:
- Product SpatialAtlasView.tsx renders each fan leaf as a single interactive parent group with data-spatial-hit=true and an onClick handler.
- The data-g09-fan-leaf-rect shape is a child with no independent handler; clicks bubble to the same parent.
- A03 triage3.mjs checked the child marker before resolving the actionable ancestor, so elementFromPoint returning the child rect was misclassified as a competing owner.

A03 v9 erratum subsequently withdrew the 29/49 and 52 partial-block figures. The 18 broad group-envelope pairs are also not Product collisions: connector paths with pointer-events:none enlarged group rectangles without creating a competing action. Do not redesign anchors/fans on those withdrawn figures.

A03 also measured a partial legal-badge envelope, but its exact-head contract reported 21/21 points and 5/5 clicks successful. This is not a confirmed Product defect.

One mobile L0 Isaac result remains unadjudicated: 3/6 sampled points returned no actionable owner. The v9 script samples an axis-aligned envelope of child rectangles and does not record exact coordinates/topmost element. The screenshot shows the card at the lower stage boundary. A03 has been asked to test the actual card hit rect, record sample coordinates and elementFromPoint, pan vertically to bring Isaac fully into view, and repeat the click test. No Product bug is admitted from 3/6 alone.

## 4. Genuine G09 residuals

### 4.1 Route floating controls and print

The visible controls on the route are the injected #gbFloatingControls .gb-fc-theme and .gb-fc-search, not the legacy #themeToggle (which is hidden/0×0 while body.gb-fc-active is set).

Source mechanism:
- js/site.js injects the fallback cluster when it sees .breadcrumb and finds neither [data-fc-root] nor [data-gbs2-theme].
- The route profile for /rodosloviye/ is strict-native-app.
- The existing route also has MobileChromePage site-search and the G09 Navigator's person search.
- The injected theme/search controls overlap the mobile search/topbar in the A03 390×844 and 844×390 captures.
- A03's print probe finds two visible screen buttons under print media: theme and search. Current global print CSS hides .theme-toggle/.mobile-chrome but omits .gb-floating-controls.

This is a genuine shared-control ownership and print residual. It is not authorized for a route-local suppression hack, CSS relocation, or ad-hoc remount. Current AGENTS-REFERENCE §3.10, OWNER-INVARIANTS §3 and GENEALOGY-DEVELOPMENT §4.1 designate PremiumControls/Floating Cluster as owner-sensitive and require SYSTEM coordination for shared shell/router work. The current #2536 TACTILE scope excludes the route shell and shared CSS/JS.

Required disposition: retain exact evidence and obtain a separate owner-approved SYSTEM decision for one canonical theme/search owner and print visibility. Do not change shared css/site.css/js/site.js or reposition the global cluster from SpatialAtlasView.css without that owner authorization.

### 4.2 REF09 mobile family composition

A03 measured the old mobile REF09 graph at approximately 320×246 px in a 390×844 viewport, only 24% of viewport area, with about 352 px empty above, 245 px below and 10–11 px labels.

Source inspection corrected a node-count ambiguity:
- buildAbrahamFamilyScene currently contains 13 curated person placements: Abraham, Sarah, Isaac, Rebekah, Bethuel, Jacob, Esau, Leah, Rachel, Judah, Levi, Joseph and Benjamin.
- A03's 31 scene-node count includes relation/connector geometry; it is not 31 people.
- The separate REF06 tribes-12 scene contains the 12 sons.
- Product pending notes explicitly keep Hagar, Ishmael, Bilhah, Zilpah and Dinah absent from the certified 154-person slice. Do not invent them or their relations.

AuditRepo #738 is a lab-only visual reference. Its REF09 specimen contains 12 child records: 8 reviewed maternal links, 4 absent; Leah/Rachel group cards; explicit status/evidence badges; two family columns at tablet widths, one family column at <=640 px, one-column person cards at <=380 px. It is not a production renderer or the same Product fixture. Use its responsive card language only, preserving Product IDs and uncertainty.

### 4.3 Fan leaf readability

A03 measured the prior L0 fit leaves at 20.6–27.7 CSS px high at 1440×1000 and 18.5–24.8 px at 768×1024. The 12-unit logical text becomes micro-text under the fit camera. The preferred direction is semantic zoom: clean overview with canonical anchors/cluster counts; readable ID-backed fan cards when a cluster is focused or zoomed. Do not shrink REF06/REF09 cards or falsify membership.

## 5. Review of new TACTILE candidate 63c03fcd

Positive changes:
- Adds a compact portrait/vertical family layout for the same 13 curated people.
- Increases fan leaf logical size and adds a desktop screen-space minimum assertion.
- Adds SVG text-collision assertions.
- Adds a details-drawer/right-rail ownership handoff.
- Adds a compact short-landscape camera strip.

Acceptance blockers / evidence gaps:
1. SpatialAtlasView.css relocates/restyles #gbFloatingControls and adds a route-local .mcp-top padding reservation. This conflicts with the explicit PremiumControls/Floating Cluster owner boundary. MAX ATLAS requested removal from #2536 and a separate SYSTEM lane. Do not merge this CSS workaround without owner authorization.
2. The new print rule hides atlas rails/legend/landscape strip but not #gbFloatingControls; the print leak remains open.
3. The compact family bounds are x=-196..196 and y=-22..820. fitBoundsToViewport('portrait') computes zoom from width with a 0.82 minimum, not available height. The stage is about 633 px high at 390×844. The new test checks 13 cards, size and pairwise overlap, but does not prove all rows and the pending-data note are reachable by touch pan/scroll. Add 390×844 and 380×844 reachability evidence, including bottom-row click and note visibility.
4. The new fan minimum is asserted at desktop only. Add a 768×1024 screen-space/readability witness.
5. The new landscape camera strip is an overlay on the stage. Test its click behavior and prove it does not cover scene nodes/legal hit targets at 844×390.
6. assertVisibleGlobalControlsClear currently accepts themeControls.length >= 1. The final owner contract must assert exactly one visible theme owner and exactly one intended site-search trigger; G09 person-search remains distinct.
7. The 15 workflows for 63c03fcd were queued at the time of this review; exact-head results were not yet available.

#2536 remains Draft. The new code is not accepted or merged.

## 6. MAPS — dependency chain and A03 resolver patch

Current Product PR states observed:
| PR | State at review | Current blocker / next step |
|---|---|---|
| #2445 | Open, Draft; 5 ahead / 23 behind | MAX SOLO Writer Lease owner must sync after #2523 dependency fix; one stale Scripture Occurrence Index Contract failure remains on old head. |
| #2454 | Open, Draft; 16 ahead / 23 behind | 24 success + 2 failures on exact old head; both failures are the same Shared Files Guard root duplicated by push and pull_request triggers: AvraamMap is owned by #2445. |
| #2466 | Open, non-Draft; 33 ahead / 0 behind | One unique Shared Files Guard failure due the #2454 shared-file owner. |
| #2448 | Open, Draft; 4 ahead / 265 behind | Needs authorized branch sync and A03-final.diff adoption. |

Required sequence remains #2445 → #2454 → #2466. Do not parallelize shared AvraamMap / MAPS files.

A03-final.diff was re-opened from the existing #2462 evidence branch. Its three base blobs match #2448's current branch versions:
- scripts/atlas-export-sheet.js: fa66af619...
- scripts/lib/atlas-effective-route.js: e33915e55... (new on #2448 branch; absent on MAIN)
- scripts/lib/sheet-engine.js: f435ce719...

The corresponding existing files on current MAIN match #2448's PR base, so no direct main-path overlap was found. The A03 resolver explicitly accepts the exact legacy route order (Pihahiroth before Etham, same stage) and the corrected KANON order from #2466 (Etham before Pihahiroth, next stage). After authorized sync, the existing #2448 owner should run git apply --check and verify the three base blobs before applying the full patch. Do not copy patched files blindly or create a parallel PR.

## 7. AuditRepo preservation and disposition

AuditRepo #742 merged at 782293bf42e916e898d7561beaa6eeb71695dc21.
AuditRepo #748 merged at d6d431d1b934c76dcfb0ad9daceeb0ef44f3641a.
The #748 branch was synchronized to the #742 merge, all 71 evidence files were preserved, and no path collision with MAIN was found. Both are research/evidence intakes, not Product releases.

This report is one incoming evidence package only. No new MASTER row, duplicate matrix, WORK_QUEUE entry or Product code change is made here. A later MASTER admission requires current verified necessary work and an existing owner lane.

## 8. Next verification gates

- TACTILE: keep #2536 Draft; remove unauthorized Floating Cluster relocation; complete family reachability, 768 fan readability and landscape overlay tests; obtain exact-head CI and a new browser artifact.
- A03: correct triage owner resolution, adjudicate Isaac after vertical pan, and review only the delta to the new exact head.
- SYSTEM owner: decide canonical G09 theme/search ownership and print behavior; no route-local workaround before authorization.
- MAPS owners: preserve #2445 → #2454 → #2466 sequence; #2448 remains separate and can adopt A03-final.diff after sync.
- MAX ATLAS: independently re-read new exact heads, CI artifacts and browser evidence; do not infer acceptance from comments or green CI alone.