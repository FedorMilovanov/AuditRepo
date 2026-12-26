# MAX Multiagent Orchestrator Handoff — The Legendary Poet

Date: 2026-12-16 (W17 controlling override; historical body originally dated 2026-08-12)

**Universal Arena launch rule (2026-12-03):** this is project-specific handoff/context, not a standalone MAX prompt. For a fresh session, an ordinary owner assignment is sufficient; apply the common [ARENA_CORE_PROMPT.md](../../references/ARENA_CORE_PROMPT.md) principles and use this file as project context, preserving the current W17 authority; W137 remains historical. Do not copy the historical kickoff text as a separate prompt.

## CURRENT HANDOFF OVERRIDE — W17 / MAX SOLO (2026-12-16)

This section supersedes W137's volatile Product snapshot and current-task instructions. W137 remains historical. Before acting, read the common [AUDITREPO_OPERATING_MODEL.md](../../AUDITREPO_OPERATING_MODEL.md), [ARENA_CORE_PROMPT.md](../../references/ARENA_CORE_PROMPT.md), and [LOCAL_EXECUTION_RESOURCE_PROTOCOL.md](../../LOCAL_EXECUTION_RESOURCE_PROTOCOL.md). The user has appointed one MAX SOLO: no parallel MAX instances, worker agents, duplicate implementations or speculative branches. Existing GitHub Actions are verification jobs, not editing agents. MAX is the sole coordinator and AuditRepo control-plane writer. Prefer authorized API/CLI execution; use the local Commander only where a real local build or test materially improves evidence. Do not repeat broad audits without a changed surface or new contradictory witness.

### W17 — current Product truth

- Product [main](https://github.com/FedorMilovanov/TheLegendaryPoet) was re-read at `941d945d`. Re-read current main, each PR head/base and exact check runs before every promotion; W15's full-main certificate does not transfer to later candidate SHAs.
- [PR #672](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/672) remains the active editorial correction. MAX updated its existing branch only; no new Product PR. Current head: `f54822062432689be7427e28bd69e7ef8ab4c98c`. The two text corrections distinguish the 1923 contemporary reading / unknown early autograph from the later Tolstaya-Esenina testimony about work abroad in 1922 or 1923; exact PSS commentary `es3-435` and the separate memoir source are now cited. Canonical discovery output was regenerated after `essay:browser-data` and `community:targets`, then `sitemap` and `feed`; this corrected the initial three-route fingerprint drift. Local essay, citation, Yesenin Part II publication/provenance, discovery, TypeScript, Vite build, prerender, SEO-output and build-output checks passed. Hosted exact-head static verification is green. The WebKit home job has since passed 16/16 contours; native-window default/texturemapper/Skia variants completed in about 99–102s each, within the unchanged 120s per-process limit. The separate Browser QA iPhone Safari matrix remained in progress at the latest read. Do not request owner re-review until all required exact-head jobs are terminal and green; do not merge until the owner explicitly accepts the editorial correction.
- [PR #727](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/727) is green on its current head but remains Draft with no independent editorial approval. Its scope is seven Blok and two Bryusov metadata pairs; no rights or publication decision is implied. Keep Draft; do not merge on CI alone.
- [PR #725](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/725) remains blocked by a candidate-only native-window diagnostic process timeout, not by a demonstrated product paint assertion. Its regular home/route/desktop-reader contours passed; the default native-window evidence process emitted its diagnosis at 119.235s and the parent `spawnSync` hit its 120s timeout at 120.101s. The preserved artifact result was `INCONCLUSIVE_HEADED_SNAPSHOT_DID_NOT_REPRODUCE` with `temporalScrollValid=true`; no native paint regression was demonstrated.
- [PR #669](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/669) remains non-green: exact head `fc992fac` failed two of 29 Browser QA contours (45s mini-player invoker tap timeout; mobile hidden-chrome poll timeout). Neither failing test file is changed by that PR. This is not a proven Simonov content regression, but the fail-on-flaky gate remains binding.

### W17 — QA root and ownership

- Existing [issue #698](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/698) remains OPEN and is the single QA-reliability record. W17 comments record the #669 exact-head failures, #725 source-level process-budget diagnosis, and the preserved inconclusive #725 artifact result. The later #672 WebKit home PASS (16/16; native variants about 99–102s) confirms that the 120s timeout is intermittent but leaves little margin. A focused repair is prepared locally, not pushed: worktree `C:\\Temp\\TLP-W17-QA`, branch `fix/qa-webkit-native-window-phase-timing-20261216`, commit `dcbd86474a0422b5cef627ede7b70c946d8e8f2c`. It preserves the 120s limit, runs Xvfb/Playwright in a dedicated process group, terminates and verifies live descendants on timeout or exit, writes a capture manifest, closes WebKit before CPU-only PNG analysis, moves pixel analysis to a tested Node decoder, and records per-phase timings. Local targeted checks passed; process-group tests passed 3/3 in a Linux test container and were skipped on Windows. The full `npm run check` was not a valid Windows certificate (Linux-only Bash/build-tools tests and a CRLF-sensitive workflow text validator); hosted Linux CI remains authoritative. Do not push until #672's full exact-head matrix is terminal. Keep #698 open until hosted CI proves the diagnostic completes within budget and no live process-group member remains. Do not accept a retry as closure, swallow diagnostic failure, or weaken the strict native-paint gate.
- [PR #719](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/719) proposes `@types/node 26.6.12`, while the supported runtime range is `>=22.22.0 <25`. Keep it open pending certification/landing of the #725 runtime-contract policy and verified normal Dependabot disposition; do not close it prematurely.
- Issues [#343](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/343) and [#704](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/704) are now GitHub-closed by the owner (Dec 15 and Dec 16 respectively). [#698](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/698) remains open. The verified MASTER matrix still has no active Product P2/P3 row; #698 is QA reliability evidence, not by itself a confirmed production defect. Do not change MASTER without a newly verified engineering root.
- [#677](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/677) remains concept-only for Borodino: no new architecture, mass writing, production changes or foreign-branch edits without a newly agreed owner scope. #630/#633 remain the separate SEO lane; do not create a competing implementation.

### Next sequence

1. Re-read exact check runs for #672 head `f5482206` and let its existing full matrix finish; never update a branch while its exact-head jobs are active.
2. If all required #672 checks pass, post one concise owner re-review request. Preserve the merge hold until explicit editorial acceptance.
3. After #672 is terminal, push the prepared local #698 lifecycle branch as one focused Product PR and run its exact-head Linux checks. Keep the 120s limit and strict native-paint gate; #698 stays open until the diagnostic completes and process-group cleanup is positively verified.
4. Keep #725's Node policy as a separate root/PR; do not mix it into the QA lifecycle repair.
5. After the wave, append one compact CLOSURE_LEDGER entry. Update MASTER only if a verified engineering root is added, closed, parked or reclassified.

## HISTORICAL HANDOFF OVERRIDE — W137 / MAX SOLO

This W137 section was the controlling override at 2026-12-02. It is retained as historical context; the W17 section above supersedes its volatile Product snapshot and current-task instructions.

### W137 — controlling correction to the W132/W133 snapshots

- **Visual #657 remains HOLD.** Exact-head `a9ecb207` fails the new cold/reload paint gate (job [143676822440](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46940364128/job/143676822440)). The [raw artifact 15642480759](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46940364128/artifacts/15642480759) shows the transparent top-left 180×180 CSS-pixel square on all eight music captures, including the no-grain candidate; zero matching prefix glyph pixels and 646 suffix pixels. This **disproves the earlier definitive no-layer repair claim**, including that wording in the historical W132/W133 report. Neither raster nor removal alone is certified. Preserve the existing strict paint gate and add pre-first-paint isolated compositor diagnostics; do not infer a physical iPhone failure solely from hosted WebKit PNG alpha. [Detailed evidence and next experiment](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/657#issuecomment-7355849230).
- **Reader #659 remains the single current MASTER P2.** Its desktop-WebKit failure is a false-negative geometry assertion for narrower horizontally disjoint event prose; a wide lead must still prove actual two-axis overlap. The independent early index-capture failure in the core browser job must also be diagnosed, not waived. [Exact evidence and prepared repair](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/659#issuecomment-7355371644). Reconcile both failures once the existing run terminates; preserve all meaningful acceptance checks.
- Product #663 has since merged at `da81baee0493354315215307231d4407ed9558d0` (seven Suno Markdown files only). The W132 Museum witness remains tied to `cbcedf33`; no new live source identity is claimed. All Product candidates must be rechecked against current main immediately before promotion. Preserve the existing shared-path integration order, including a genuinely clean combined #653/#657 candidate, and do not treat any stale SHA or a cancelled AuditRepo Preflight as certified.

### SUPER MAX SOLO — subsequent acceptance (2026-12-02, after W133)

The W133 HEAD/check-count statements below are historical snapshots, not live gates. Current source and certification authority remains the Product PRs, not this handoff. Re-read GitHub instead of refreshing volatile check counts in MASTER.

- [#659](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/659): automatic exact-head checks appeared on `69b3eb65`; no closure before full browser/merge certification and resulting-main production proof.
- [#657](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/657): [a9ecb207](https://github.com/FedorMilovanov/TheLegendaryPoet/commit/a9ecb20778af1ced4eb2c42810d0b4d127d42e9f) adds native cover decode, solid-tile rejection and positive music-label paint checks. Original [historical artifact 15570185015](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/artifacts/15570185015) was independently re-audited in W133: all 160,380 pixels in x=[0,540), y=[243,540) are RGBA(0,0,0,0) in both cold no-grain captures and hot no-grain capture, while adjacent x=[540,1080) is fully opaque. Baseline/settled-repeat have alpha<255 throughout the same tile. Old grayStd=2.970 wrongly passed no-grain; current uniform guard rejects all historical bad captures. This is a localized WebKit paint/compositor/readback hole, NOT proof of an opaque black rectangle on physical iPhone, and no-grain alone is not a proven repair. [Exact finding](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/657#issuecomment-7355228534). Current a9ecb207 pixel and glyph guards must pass fresh Safari captures; inspect alpha coverage, not just RGB.
- [#653](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/653): exact-head [Brand Deep Audit artifact](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46932319327/artifacts/15639696474) at `9ec4ec93` is green but its 390×844 mobile screenshot still shows the first CTA cards entering the fixed dock band and labels at the viewport edge. Do not treat title-only geometry as CTA acceptance. Resolve on the combined release candidate; do not cancel active expensive checks merely to refresh this snapshot.
- [#343](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/343): resulting-main `cbcedf33` full Browser QA PASS, fresh-process iPhone Safari `reader-journeys` 22/22 (including the previous #650 Escape case 22 without retry), run [46912281864](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46912281864). Historical #650 failure is not reproduced on current main; keep the issue as release-regression watch through #653's compositing change rather than creating a duplicate current production P2. [Exact evidence](https://github.com/FedorMilovanov/TheLegendaryPoet/issues/343#issuecomment-7355229324).
- [#663](https://github.com/FedorMilovanov/TheLegendaryPoet/pull/663): [90da553b](https://github.com/FedorMilovanov/TheLegendaryPoet/commit/90da553b2288c087de3840bf612964403cf9735c) removes the fixed-16:9 contradiction in the final Suno export checklist; verify and merge-certification remain the gates.
- Desktop Commander CLI access to GitHub was verified without foreground UI or new credentials. Use the existing authorized API/CLI transport; do not request duplicate logins.

These are scoped candidate/release-gate facts, not new production matrix rows or a terminal attestation. The one live Reader P2 stays open.

### Authoritative source and current production proof

- Product: [FedorMilovanov/TheLegendaryPoet](https://github.com/FedorMilovanov/TheLegendaryPoet)
- Product `main`: `cbcedf33d47ba16d87514a704aff48c2fdc61b66`.
- AuditRepo `main` at W132 start: `5b59db0ab394023df09425eadcf8f491a62a9cb0`.
- Product #654 merged by `FedorMilovanov` at 2026-12-02T15:15:03Z. Pages build/deploy PASS. Post-deploy live smoke [46919437764](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46919437764) PASS; `site-source.txt` matched `cbcedf33` before and after. 16/16 Memory Places author routes, JSON parity and gallery interactions; 30/30 images decoded; zero runtime/network/asset errors.
- Full W132 production evidence: [reverify report](reverify/REVERIFY_cbcedf33_2026-12-02_post-deploy-museum-smoke.md), [artifact 15628668541](https://github.com/FedorMilovanov/TheLegendaryPoet/actions/runs/46919437764/artifacts/15628668541).

### Only active MASTER root

- `TLP-POEM-PICKER-OVERLAP-001`, owner Product #659, remains **OPEN P2**.
- Fresh production screenshots prove the closed floating picker still paints over Memory Places prose on Lermontov and remains visible on Yesenin. The Lermontov crop visibly shows prose continuing behind the button.
- Current #659 candidate at W133 readback: `69b3eb65f4bfe4c8049592f767d4d175b2366d04`, base `cbcedf33`, 28 commits ahead / 0 behind, Draft. It adds a desktop-WebKit overlap contour and includes `webkit-reader-desktop` in the test's supported project set. At 2026-12-02 16:58 UTC this exact head had zero check runs/suites/Actions runs; the earlier `cb29e7bf` queue is historical. No prior SHA certifies `69b3eb65`.
- Do not close this P2 on Museum smoke alone. Require exact-head Chromium/Android/iPhone Browser QA, route, Brand, verify, contracts, Gitleaks and merge certification; then resulting-main Pages and fresh Lermontov/Yesenin production screenshots proving no overlap, picker return in biography, and operability of an already-open/focused menu.

### Current Product PR order and conflicts

- #653 Fet: HEAD `9ec4ec932b21d1482e624b711833c03f43bd0218`, base `e37ebfed`; compare against current main `cbcedf33`: 72 ahead / 2 behind, Draft, zero exact-head checks at 17:02 UTC. New commits restore the natural-entry readiness deadline to 5,000 ms (the separate Escape-unmount gate remains 5,000 ms) and make the Fet response observer wait for an exact-path GET with status 200/206 before verifying MIME, exact `currentSrc`, duration and native playback. The previous status-0 failure on `de8e7c31` is historical; the new head is not yet certified. The MP3 blob/manifest remain unchanged and source-validated. The branch still contains the raster `.noise-bg` and `public/shell-grain.png`; it must be combined with #657's no-layer repair before first Pages deployment. Do not deploy the raster variant.
- #657 Visual: HEAD `a6592b93c6a1c92c710175e34acce485261cf63d`, base `ae7e0507`; compare against current main `cbcedf33`: 15 ahead / 3 behind, Draft, zero exact-head checks at 17:02 UTC. The prior WebKit run on `7ae99ae6` completed 13/15 isolated contours then failed `music-cold-no-grain` with `Error: No tests found` (artifact 15632484943); this was the stale grep, not a pixel threshold failure. The latest source now changes the singleton test to assert zero noise owners through boot/hydration/SPA and corrects the grep; the wrapper path is valid because it imports `mobile-webkit-isolated.spec.mjs`. Subsequent `a9ecb207` already awaits native cover decode and adds solid-tile rejection plus positive glyph paint. The old variance threshold alone is invalid. No-layer is a candidate, not an accepted repair; inspect the original screenshot alpha plane and require fresh cold/reload evidence. The final combined #653/#657 candidate must remove `.noise-bg` from HTML/CSS and the #653-only `public/shell-grain.png` before the first Pages deployment.
- #633 SEO: HEAD `92b23a3e`, Draft. Discovery manifest/sitemap/feed validation now passes; remaining red Verify/Analytics Route share one root: CSS 300174/300000 bytes. The PR adds about 0.67 kB to the main CSS relative to current main. It shares six changed paths with #653 and must integrate after #653; refresh its IndexNow seed only after a successful post-merge Pages/IndexNow run.
- #650 share-selection: HEAD `93fe854d`, Draft; exact-head Browser QA/merge-certification failures remain. Keep separate from #659's poem picker.
- #651 Pages artifact action bump: HEAD `bce13720`, one-file `upload-pages-artifact@5.0.0` change, current base `cbcedf33`; required checks pending. Independent but not urgent.

### W133 exact changed-path conflict graph

Current GitHub changed-path readback (not inferred from old comments):

- **#653 ↔ #657:** `index.html`, `src/index.css`, `qa/home-polish.spec.mjs`, `qa/shell-noise-singleton.spec.mjs`.
- **#653 ↔ #659:** `.github/workflows/manual-browser-qa.yml`. Merge #659 first; when #653 is reconciled, preserve the desktop-WebKit picker step plus #653's Safari-before-Chromium and timeout changes additively.
- **#657 ↔ #659:** `qa/poets-status.spec.mjs`. Preserve #659's Memory Places geometry/operability tests when bringing forward #657 visual changes.
- **#653 ↔ #633:** `index.html`, `package.json`, `public/discovery-manifest.json`, `public/sitemap.xml`, `scripts/validate-library.ts`, `src/pages/PoetDetailPage.tsx`.

Safe order: #659 independently on current main; then one combined #653/#657 no-layer release candidate; then #633 after canonical discovery regeneration and CSS budget repair. This supersedes any older note that #659 has no changed-path overlap with #653.

### Continuation rules

1. Re-read current Product main, each PR head/base, exact check runs and deployment source before any edit or merge. This document is a handoff, not a live API.
2. Preserve active expensive browser/brand jobs; do not update a branch while its exact-head jobs are running.
3. No green result transfers across a commit change or merge. Verify the exact candidate and resulting main separately.
4. Keep #653 before #633 because of shared SEO files; coordinate #653/#657 noise-layer choice; preserve #657/#659 shared `qa/poets-status.spec.mjs` tests.
5. Keep #659 as the sole owner of the existing P2. No new Product branch or duplicate implementation.
6. After each substantive wave, update the existing Product PR handoff comments and the single AuditRepo MASTER/verification record. Do not repeat broad audits without a changed surface or new contradictory witness.

The original sections below remain historical operating principles; where they prescribe a multiagent pool or contain old source/count snapshots, this W132 MAX SOLO override takes precedence.



This document is a **brain/orchestrator handoff**, not a second bug matrix. The only active root authority remains `verified/MASTER_BUG_MATRIX.md` on current AuditRepo `main`.

## 0. Mission

Run The Legendary Poet repair program as a continuously updated multiagent system:

- MAX is the **brain**: reads current truth, builds dependency/conflict graph, decides wave composition, writes bounded worker prompts, receives reports, reviews evidence, chooses the next work, and owns AuditRepo control-plane updates.
- Worker agents are **bounded executors**: one coherent root family per task, minimal Product edits, exact tests, concise report back to MAX.
- Workers do **not** independently redefine priorities, duplicate roots, rewrite the MASTER matrix, or start adjacent refactors because they noticed them.
- Product repairs happen in `FedorMilovanov/TheLegendaryPoet`; durable audit truth lives in `FedorMilovanov/AuditRepo`.

## 0.1 Engineering-first coordination — owner directive 2026-11-25

Follow the [shared MAX Engineering First policy](../../AUDITREPO_OPERATING_MODEL.md#max--engineering-first-крупные-волны-минимум-координационной-суеты). MAX executes small safe in-scope fixes and integration personally; delegate only coherent substantial root-family packages with acceptance evidence. Workers finish their package autonomously and send one cumulative handoff when ready, or immediately escalate a genuine blocker/P0/ownership conflict. The historical instruction to refill the worker pool does not require per-minute handoffs or report-only waves. No artificial duration quota; preserve independent QA, owner/branch boundaries and release gates.

## 1. Freshness rule — mandatory before every wave

Never trust the SHA/count in this document as permanently current.

At the start of every orchestration cycle:

1. read current `FedorMilovanov/TheLegendaryPoet@main` SHA;
2. compare it with the last known audited Product head;
3. read current AuditRepo `projects/the-legendary-poet/verified/MASTER_BUG_MATRIX.md`;
4. read current `WORK_QUEUE.md` and latest verification reports referenced by README/MASTER;
5. search Product for open PRs/issues already owning the same root;
6. collapse duplicate symptoms before assigning work.

Product head verified during this handoff: `d59cceccb0c49af59b1be38d4c547a6240b3005a`.

At handoff time the current active matrix contained **30 roots = 1 P1 + 21 P2 + 8 P3**. Re-read it; parallel agents can move it.

## 2. Current active roots at handoff

### P1

- `TLP-COMM-ABUSE-001`

### P2

- `TLP-COMM-DELIVERY-001`
- `TLP-COMM-ORDER-001`
- `TLP-COMM-A11Y-001`
- `TLP-COMM-READSTATE-001`
- `TLP-COMM-TARGET-001`
- `TLP-THEME-001`
- `TLP-A11Y-RUNTIME-001`
- `TLP-A11Y-CONTRAST-001`
- `TLP-DISCOVERY-001`
- `TLP-READER-TEXT-001`
- `TLP-AUDIT-004`
- `TLP-AUTHORING-ID-001`
- `TLP-AUDIO-SESSION-001`
- `TLP-ANALYTICS-CONSENT-001`
- `TLP-RATING-SOURCE-001`
- `TLP-AUDIO-RELEASE-001`
- `TLP-ROUTE-REDIRECT-001`
- `TLP-SECONDARY-DATA-001`
- `TLP-SEARCH-001`
- `TLP-RATING-METHOD-001`
- `TLP-RATING-URLSTATE-001`

### P3

- `TLP-ANALYTICS-ROUTE-001`
- `TLP-READING-PROGRESS-001`
- `TLP-AUDIO-COMPLETION-001`
- `TLP-HOME-MEDIA-PERF-001`
- `TLP-A11Y-MOTION-001`
- `TLP-A11Y-STATUS-001`
- `TLP-COMM-TEXT-001`
- `TLP-SHELL-NOISE-001`

The exact evidence and terminal outcome for each root must be read from the current MASTER, not reconstructed from memory.

## 3. Critical negative evidence — do not waste agents reopening these without a new witness

Current audits have explicitly bounded or retracted these claims:

- Breadcrumb current-page semantics are correct (`aria-current="page"`).
- Shared `useDialogSurface` / `overlayRuntime` provides real topmost Tab containment and stack-aware Escape for registered modal surfaces.
- Current community schema source enables RLS, revokes base-table access and public views omit `voter_id`; do not claim a source-level public voter-id/base-table leak. Deployed Supabase state is a separate external evidence boundary.
- Current inspected comment rendering uses React escaped string content; no raw-HTML/XSS path was established.
- Community form labels/help and RatingStars keyboard radiogroup semantics were rechecked as correct.
- Shared external-link hygiene sampled in the audit is not a current root.
- ArticleImage shared dialog ownership and TrackReleaseCard interactive nesting were rechecked as correct.
- Sampled published essay images explicitly classify `kind`; missing-kind fallback is authoring hardening, not proof current images are mislabeled.
- No current future-dated published release witness was established.
- Audio master-version identity is a latent invariant; no current replacement-corruption witness was established.
- `AudioPlayerProvider` above lower ErrorBoundaries is resilience topology only until a normal current provider-level throw is reproduced.
- Do not call ordinary modal Tab escape a bug; the real runtime issues are narrower focus lifecycle/hidden chrome/hash/collection/overlay exceptions in `TLP-A11Y-RUNTIME-001`.

## 4. Root-family conflict map

MAX should assign workers by **edit footprint**, not by row count.

### Family A — Community integrity / convergence

Roots: `COMM-ABUSE`, `COMM-DELIVERY`, `COMM-ORDER`, `COMM-A11Y`, `COMM-READSTATE`, `COMM-TARGET`, `COMM-TEXT`.

Likely shared files: community store/identity/target stores/hooks/components and `docs/community-schema.sql`.

Rule: do not run several implementation agents simultaneously against the same community store/SQL core. Prefer one community integrator for P1 + delivery authority, then downstream presentation/a11y/text agents after the core branch lands or rebases.

### Family B — Global accessibility / theme

Roots: `THEME`, `A11Y-RUNTIME`, `A11Y-CONTRAST`, `READER-TEXT`, `A11Y-MOTION`, `A11Y-STATUS`.

Likely shared files: `index.css`, App shell, dialog/focus hooks, navigation components, poem text, controls.

Rule: separate **runtime focus semantics** from **visual token/motion work** when possible. Any agent touching global CSS must declare that footprint so MAX avoids concurrent token conflicts.

### Family C — Discovery / hosting / SEO

Roots: `DISCOVERY`, `ROUTE-REDIRECT`.

Likely shared files: `useSeo.ts`, prerender/sitemap/IndexNow scripts, route contract, deploy workflow, static output validators.

Rule: one discovery/hosting integrator should own static-vs-runtime metadata and legacy source-path hosting semantics so fixes do not create a third authority.

### Family D — Audio

Roots: `AUDIO-SESSION`, `AUDIO-RELEASE`, `AUDIO-COMPLETION` plus audio manifestations inside `A11Y-RUNTIME`.

Likely shared files: audio provider/session store/player components/release validators.

Rule: preferably one audio integrator, or strict sub-branches with declared file ownership.

### Family E — Ratings

Roots: `RATING-SOURCE`, `RATING-METHOD`, `RATING-URLSTATE`.

Likely shared file: `RatingsPage.tsx` and rating aggregation/presentation helpers.

Rule: use one ratings integrator; source provenance, statistical method and URL state can easily collide in the same component.

### Family F — Data / authoring / search

Roots: `AUTHORING-ID`, `SECONDARY-DATA`, `SEARCH`.

These can often run in parallel if file footprints are proven disjoint, but search inventory and authoring ID contracts both touch canonical data identity, so MAX must inspect before scheduling.

### Family G — Analytics/privacy

Roots: `ANALYTICS-CONSENT`, `ANALYTICS-ROUTE`.

Keep UI consent lifecycle and pageview lifecycle under one semantic analytics owner unless the code is clearly disjoint.

### Family H — Performance / shell

Roots: `HOME-MEDIA-PERF`, `SHELL-NOISE`, `READING-PROGRESS`.

Usually lower-conflict and suitable for parallel work after higher-risk core lanes are occupied.

### Family Q — QA harness

Root: `AUDIT-004`.

This is cross-cutting. Do not let a QA worker “fix” every product root. Its job is to convert known false-greens into exact regressions and certify workers' outcomes. Product-specific tests should ideally land with the owning root; the QA integrator closes remaining harness gaps after those changes stabilize.

## 5. Recommended rolling worker pool

Use a rolling pool rather than launching 30 independent agents.

Suggested first wave, after fresh conflict inspection:

1. **Community Integrator** — `COMM-ABUSE` + the server/client authority portion of `COMM-DELIVERY`.
2. **Accessibility Runtime Integrator** — `A11Y-RUNTIME` only; focus/hash/dialog/hidden-chrome/collection lifecycle, no broad CSS redesign.
3. **Discovery/Hosting Integrator** — `DISCOVERY` + `ROUTE-REDIRECT`.
4. **Audio Integrator** — `AUDIO-SESSION` + `AUDIO-RELEASE` + `AUDIO-COMPLETION`, if the file overlap supports one coherent branch.
5. **Ratings Integrator** — three ratings roots in one branch or sequential subcommits.
6. **Independent Verifier / QA Agent** — read-only against the workers' exact heads first; converts acceptance criteria into regressions, does not compete for implementation ownership.

As soon as a worker reports, MAX reviews it, updates the conflict graph and assigns the next eligible family. Keep the pool continuously busy, but never trade file-authority safety for agent count.

## 6. TLP-specific assignment contract

If the owner authorizes delegation, each worker assignment must convey the following substantive information, in ordinary language where sufficient:

- Product repository and exact current base SHA.
- Exact root ID(s) owned by the worker.
- Link/path to current MASTER row and relevant verification reports.
- Explicit **out of scope** roots and negative findings.
- Expected file footprint, or instruction to report it before writing if uncertain.
- Requirement to search open Product issues/PRs for competing ownership.
- Requirement to reproduce/verify current behavior before editing.
- Minimal root-cause fix, not symptom patches across unrelated files.
- Permanent regression tests for the exact failure mode.
- Relevant targeted tests plus repository-wide gates required by repo rules.
- Browser QA when the root is user/runtime behavior.
- No AuditRepo MASTER/README/WORK_QUEUE edits by workers unless MAX explicitly delegates one serialized audit-scribe task.
- Final report format shown below.

## 7. Worker report format — mandatory

Every worker must return a compact machine-readable-ish report:

```text
ROOTS: <IDs>
BASE_HEAD: <sha>
FINAL_HEAD_OR_BRANCH: <sha/branch>
PR: <number/url or none>
STATUS: fixed | partial | blocked | invalidated | absorbed
REPRO_BEFORE: <exact witness>
ROOT_CAUSE: <one paragraph>
FILES_CHANGED: <paths>
TESTS_ADDED_OR_CHANGED: <paths>
TESTS_RUN: <commands + pass/fail>
BROWSER_QA: <projects/journeys + pass/fail/not-run>
CONFLICT_FOOTPRINT: <files/root families likely to collide>
UNRESOLVED: <remaining scope>
NEW_FINDINGS: <candidates only; do not self-promote to MASTER>
NEGATIVE_FINDINGS: <things explicitly disproved>
RECOMMENDED_NEXT: <one bounded action>
```

MAX must treat `NEW_FINDINGS` as candidates requiring independent verification before matrix promotion.

## 8. Merge protocol

MAX owns merge order.

For each candidate PR/branch:

1. re-read Product `main`;
2. check whether another worker merged overlapping files;
3. rebase/update branch if needed;
4. run targeted tests on the rebased exact head;
5. run required repository-wide gates;
6. run behavior-specific browser QA where warranted;
7. inspect diff for accidental adjacent refactors;
8. merge one conflicting family at a time;
9. verify resulting Product `main` exact SHA;
10. only then update AuditRepo closure/evidence and remove/absorb the root from MASTER.

A green worker branch is not closure evidence after another overlapping merge until it is reverified on the resulting `main`.

## 9. AuditRepo write ownership

To avoid the race already observed during this audit:

- **MAX is the default sole control-plane writer.**
- Workers report; MAX updates `MASTER_BUG_MATRIX.md`, `WORK_QUEUE.md`, project `README.md`, closure ledger and verification packages.
- If MAX delegates AuditRepo writing, delegate it to exactly one audit-scribe agent at a time.
- Before every `update_file`, fetch the latest blob SHA; never overwrite a parallel agent's newer control plane.
- Historical reports are append-only evidence. Active MASTER remains compact.

## 10. Promotion / closure discipline

Promote a new root only when all are true:

- current source witness exists;
- mechanism is distinct from existing rows;
- user/release impact is concrete;
- owner/fix seam is materially different;
- not already owned by an open Product issue/PR;
- not contradicted by full-file or runtime evidence.

Close a root only on exact resulting Product `main`, with permanent regression evidence. Remove closed roots from active MASTER; preserve evidence in verification/closure history.

## 11. What MAX should produce immediately

After reading current Product/AuditRepo state, MAX should output:

1. a current dependency/conflict graph of all still-open roots;
2. a prioritized repair order with rationale (integrity/security/data-loss first, then correctness/a11y/release, then P3 polish/performance);
3. the exact first worker pool and why those branches are non-conflicting enough;
4. bounded worker assignments, only when delegation is explicitly owner-authorized and not prohibited by the controlling W137 override;
5. an audit/merge scribe plan;
6. a reporting/turnaround loop: when report A returns, what MAX checks and which next worker is launched;
7. stop conditions for each root and the whole program.

MAX should think deeply before dispatching. The goal is not maximum simultaneous agents; it is maximum safe throughput with one coherent source of truth.

## 12. Project-specific MAX MISSION ASSIGNMENT — context only, not a separate prompt

**Current authority:** W137 MAX SOLO override above controls the present assignment. It forbids parallel MAX instances, worker agents, duplicate implementations and speculative branches. Do not use the historical multiagent body below that override to launch workers.

For a fresh owner-authorized Arena session, apply the [ARENA_CORE_PROMPT.md](../../references/ARENA_CORE_PROMPT.md) principles and use this project-specific assignment context as needed; an ordinary instruction is sufficient:

- **MISSION FUNCTION:** MAX.
- **PROJECT / REPOSITORY:** FedorMilovanov/TheLegendaryPoet, with AuditRepo project authority under `projects/the-legendary-poet/`.
- **MISSION / OUTCOME:** continue the current owner-authorized TLP engineering repair/acceptance work from live Product main and current AuditRepo MASTER, preserving the W137 MAX SOLO decision unless the owner explicitly changes it.
- **DEPTH:** FULL for initial context load and current-state reconstruction; use STANDARD for subsequent bounded repair/verification tasks unless the owner requests another full audit.
- **SCOPE:** current open MASTER roots, active Product PRs, their dependencies/conflicts and required release/production evidence. Read the current source, not stale SHA/count snapshots in this handoff.
- **METHOD / QUALITY REFERENCE:** this handoff's controlling W137 section, current Product `AGENTS.md`/docs, AuditRepo `MASTER_BUG_MATRIX.md`, `WORK_QUEUE.md`, browser/visual QA and independent verification protocols. Transfer only relevant methods; this handoff is not a second policy core.
- **WRITE AUTHORITY:** one MAX/control-plane writer. Product changes only within current owner-authorized scope. No worker agents while W137 MAX SOLO remains controlling. No production/provider action without its separate authorization.
- **ACCEPTANCE:** exact current Product/AuditRepo heads; active-root and dependency/conflict graph; prioritized next action; evidence-backed disposition; exact-head tests and browser QA; after any merge, verification on resulting main and production readback when release is authorized.

If the owner later authorizes a worker pool, each worker receives one unique bounded assignment under the same common principles; use section 6 only for TLP-specific acceptance additions.
