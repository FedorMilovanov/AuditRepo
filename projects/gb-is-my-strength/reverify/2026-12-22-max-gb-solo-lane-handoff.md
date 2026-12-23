# HANDOFF — GB MAX SOLO lane (Reader W57 / consent / atlas): verified state and open edges

Date: 2026-12-22 (UTC). Scope: **local read-only** — GitHub API + local diffs, no PR comments,
no Product mutation. Audience: MAX GB (integration owner) and the audit line. Companion:
[`2026-12-22-gill-touch-targets-pr-2575-live-reverify.md`](2026-12-22-gill-touch-targets-pr-2575-live-reverify.md)
(the Gill settings touch-target line, verified end-to-end there).

## 1. Verified PR state (API, 2026-12-22)

| PR | head | base | draft | merge state | files +/− | checks (success/skip/other) |
|---|---|---|---|---|---|---|
| **#2525** `feat(reader): unify W57 annotations and selection safety across Reader routes` | `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b` | `main` | yes | **CLEAN** | 38, +1298/−291 | 27 / 3 / **0** |
| **#2561** `feat(analytics): gate Metrika behind site-wide consent` | `6685a32e7e28520841e226874f9f621111e835ea` | `main` | yes | **BLOCKED** | 33, +2111/−108 | 26 / 3 / **1 failure: `guard`** |
| **#2536** `feat(genealogy): G09 SVG-first spatial atlas candidate` | `19b752f5ab0d20bc431c6d5c8462ad8c285a5a2f` | `main` | yes | **UNSTABLE** | 13, +6928/−4 | 24 / 5 / **1 failure: `Home Chromium WebKit contract`** |
| **#2583** `fix(reader): align Gill controls with W57 desktop and mobile baseline` | `d41bbabb4b56cc29c46f880591a1bda32ac94167` | **`lane/system-reader-selection-safety-20261210` (= #2525)** | yes | **UNSTABLE** | 20, +535/−245 | 15 / 2 / **5 cancelled** (no failures) |

Product `main` = `c0200e456a509fc445cf3243c86ef641698e2123`.

Notes:
- **#2583 is stacked on #2525** (not on `main`): it is the W57-mobile successor that also
  carries the W57 desktop baseline work. It was rebased during this session — an earlier read
  showed head `0ee6162a` with `0ee6162a → d41bbab`; `updatedAt` moved to
  **2026-12-22T10:23:57Z**. The "stacked successor, Draft" characterization holds; the SHA does not.
- **#2561's blocker is confirmed as the `guard` check** (the shared-files guard). The handoff's
  earlier `404.html`+`sw.js` exclusive / `asset-version.js` warning detail was **not re-verified
  in this pass** — treat as secondary until re-read from the check log.
- **#2536's blocker is confirmed as `Home Chromium WebKit contract`** (the handoff's Home
  lifecycle claim matches). The service-worker-bypasses-Playwright-route / real-Metrika-TLS
  mechanism claim was **not re-verified in this pass**.
- Check counts differ from the handoff's earlier "61/60/31 success" — those numbers are not
  reproducible from the current API (27/26/24). Use the table above.

## 2. File overlap / shared-asset conflict map (from `gh pr view --json files`)

| file | #2525 | #2561 | #2583 (stacked on #2525) | #2575 (Gill touch targets) |
|---|---|---|---|---|
| `src/lib/asset-version.js` | ✅ `css/floating-cluster.css`→`300b12ab`, `css/highlights-runtime.css`→`57a53df0`, +7 js revs | ✅ `js/enhancements.js`→`72ed09b1`, `js/floating-cluster-controller.js`→`55d5c8e8`, +`js/site-consent.js` | ✅ `js/highlights.js`→`e4089643` (from #2525's `dbcef211`) | ✅ `css/floating-cluster.css`→`98d372c6` |
| `sw.js` | ✅ | ✅ | ✅ | ✅ |
| `css/floating-cluster.css` | ✅ (dual-progress ring restructure) | — | — | ✅ (touch-target geometry) |
| `js/floating-cluster-controller.js` | — | ✅ | — | — |
| `src/components/…/GillSeriesMobileBar.astro` | — | — | ✅ (search/Analytics/marginalia) | — |
| `scripts/gill-canonical-chrome-guard.js` | — | — | ✅ (**full rewrite of the canon**) | — |
| `404.html`, `js/highlights.js`, `js/site-utils.js` | ✅ | — | ✅ (`js/highlights.js`) | — |

Implication: `asset-version.js`/`sw.js` are a **merge-conflict magnet across four PRs**, but
the collisions are *disjoint keys* (no two PRs bump the same asset's revision) — canonical
integration regeneration via `node scripts/cache-bust.js --write` resolves them mechanically.
`css/floating-cluster.css` collides between #2525 (ring tokens) and #2575 (handle/font-step);
both are small, non-overlapping hunks (different regions: `@media 84.999em/960px` tokens vs
`:748`/`:1543`/`:3640` handle rules) — textual merge should be clean but must be re-verified
on the merged head.

## 3. Canon decision that must be taken (cross-lane)

Two incompatible answers to "what is the canonical Gill settings affordance" are in flight:

- **AuditRepo F1-patch** (`repairs/2026-12-17/product-main-stale-gates/G1-gill-chrome-guard.patch`):
  keeps gear→sliders as the *observed* truth, repoints assertions `bar→rail`/`settingsBtn`,
  adds "no theme in mobile bar" invariants, removes dead `mobGillThemeBtn` code, narrows the
  dead selector at `GillSeriesMobileBar.astro:161`. Verified: **exit 0 on `main`**.
- **#2583's guard** (`scripts/gill-canonical-chrome-guard.js` @ `d41bbab`): redefines the canon
  ("sliders trigger is canonical; rail keeps the two-state theme"), drops the "forbidden sliders"
  prohibition, adds ~20 `must()`s that encode #2583's own later markup. Verified: **exit 1 (9 ❌,
  4 REGRESSION-class) on `main`'s sources** — it is only green on #2583's own tree.

They cannot both stand. Owner decision required before either is integrated; until then
`gill:chrome:guard` stays red on `main` (F4 in the companion doc).

## 4. W57 claims from the transferred session narrative — verification status

| claim | status in this pass |
|---|---|
| PR #2525/#2561/#2536 heads and merge states | **verified** (§1) |
| #2583 stacked on #2525, Draft | **verified** (§1); SHA changed during session |
| #2561 blocked by shared-files guard | **partially verified** (`guard` check fails; detail unverified) |
| #2536 blocked by Home Chromium/WebKit lifecycle | **verified at check level** (mechanism unverified) |
| left-panel switch at 1360px via `useNativeSeriesRail` / `reader_argon_first.css` | **NOT verified** in this pass — local checkout has no `reader_argon_first.css` (it lives in `research/reader-w57-pilot/assets/` of #2525); needs a follow-up read of `reader_universal_preview.js` + `reader_argon_first.css` on #2525's head |
| badge `translate:30% 30%` vs `inset:18px 0 0 auto!important` (1× DPR) | **NOT verified** in this pass |
| `gbEmberBreathDark` + `box-shadow` in `site.css`/`command-palette.css`/`mobile-hotfix.css` (dark glow) | **NOT verified** in this pass |
| section highlight vs `ReaderState` | **NOT verified** in this pass |
| "61/60/31 checks green" | **contradicted** by current API (27/26/24) — numbers stale |

## 5. Recommended integration order (given the verified overlap)

1. **#2525** (W57 annotations, CLEAN, no Gill chrome) — first; it is the base of #2583.
2. **#2575** (Gill settings touch targets, verified §2 of companion doc) — independent of #2525
   except `css/floating-cluster.css` + `asset-version.js`/`sw.js` (disjoint hunks, regenerate).
3. **#2583** (stacked on #2525) — carries the guard canon rewrite; must come with the §3
   canon decision, and its `asset-version.js`/`sw.js` regeneration after both parents.
4. **#2561** (consent) — its `guard` failure is the shared-files guard; resolve after 1–3 so the
   exclusive paths (`404.html`, `sw.js`) are settled.
5. **#2536** (atlas) — independent product surface; its `Home Chromium WebKit contract` failure
   is pre-existing infra behavior, not an overlap with the reader lane.

## 6. Open items for MAX GB

1. Canon decision §3 (F1-patch vs #2583-guard).
2. Series-TOC handle 48×5 (F3, companion doc) — extend #2575 or carry the addendum.
3. `asset-version.js`/`sw.js` canonical regeneration discipline across four PRs (§2).
4. ~~F6: Gill settings sheet not registered with `OverlayRuntime`~~ — **retracted
   2026-12-22** after source-level re-verification (companion doc, corrected §5): the
   sheet registers implicitly via `runtime.open` → `overlayRecord()` auto-create, and the
   observed Escape-close with `hasRuntime:true` is only possible through the runtime
   path. No action.
5. The four unverified W57 mechanism claims (§4) — assign or re-derive from #2525's head.

## 7. Reproduction

```bash
gh pr view <n> -R FedorMilovanov/gb-is-my-strength --json number,title,headRefOid,baseRefName,isDraft,mergeStateStatus,changedFiles,additions,deletions,updatedAt
gh api repos/FedorMilovanov/gb-is-my-strength/commits/<sha>/check-runs --jq \
  '"total="+(.check_runs|length|tostring)+" ok="+([.check_runs[]|select(.conclusion=="success")]|length|tostring)'
gh pr diff <n> -R FedorMilovanov/gb-is-my-strength > /tmp/pr<n>.diff
```
