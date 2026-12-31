# Reader-lane candidate audit — PR #2583 chain after MAX GB ASTRO limit fall

- Title: Reader candidate defect verification and fix-chain custody audit (Product PR #2583 / #2525, 2026-12-22)
- Source commits: `1fc27564c42e279314e523a20453742cf6a61d4d` (PR #2583 head 2026-12-22T12:46:44Z), `5695c98b55e9135238b72a8b04366b366a58f5ff` (checkpoint `max-gb-reader-2525-2583-20261222`), `7fd57bba81` (PR #2525 head), `78a85d0dcd` (PR #2583 head before final push), `c0200e456a` (Product `main`)
- Evidence anchor: `projects/gb-is-my-strength/incoming/arena-084415e4/2026-12-22/READER-LANE-CANDIDATE-AUDIT.md` (this file); source diffs read from the fetched Product refs listed above
- Observed on anchor: GitHub PR/CI states and check lists fetched 2026-12-22 (runs `51061137xxx` for #2583 head, run `50628839260` for #2536, runs `50736490102`/`50736490413` for #2561)

## Agent identity

- Agent: HEB — Arena `arena-084415e4`, AuditRepo research/verification engineer. Product is read-only for this agent; nothing in `FedorMilovanov/gb-is-my-strength` was modified by this audit.
- Writer-lease note: the Reader candidate lane is MAX GB ASTRO's writer lease (`max-gb-solo-reader-20261219@4` per her commit trailers). This audit **reads and records**; it does not extend, transfer or seize the lease.

## 0. Question and outcome

**Question (owner, 2026-12-22):** MAX GB ASTRO hit her weekly limit mid-Reader work. What did she manage to push, is the work safe on GitHub, and what do the checks show? Continue as auditor and write the research into the MASTER matrix per AuditRepo rules.

**Outcome:** the complete fix chain **is on GitHub and is already the head of PR #2583** (branch `arena/f4bdf44c-gb-is-my-strength`, head `1fc27564c42e279314e523a20453742cf6a61d4d`, pushed 12:46:44Z — one minute before the PR's last update), with a one-commit-behind backup at `checkpoint/max-gb-reader-2525-2583-20261222` (`5695c98b`). Observers who saw `78a85d0d` read a pre-push state. Every owner-reported Reader defect from the working session has a source-verified fix candidate inside that head; the head's CI run was **still in flight** at audit time (11 pass / 2 skipping / 7 pending, 0 failed so far). Visual acceptance remains the owner's. Four verified defect rows are admitted into `verified/MASTER_BUG_MATRIX.md` in the same delivery.

## 1. Custody and state snapshot (2026-12-22)

| Lane | Head | PR state | Checks at audit time |
|---|---|---|---|
| Product `main` | `c0200e456a` («docs(editorial): уточнить…#2562») | — | — |
| PR #2583 «fix(reader): align Gill controls with W57 desktop and mobile baseline», branch `arena/f4bdf44c-gb-is-my-strength`, base = #2525 branch | `1fc27564c42e279314e523a20453742cf6a61d4d` | Draft, UNSTABLE, updated 12:46:46Z | run `51061137xxx` **in progress**: 11 pass (Browser contract, Source contracts, Vosk, validate, audit, writer-lease CAS…), 2 skipping, 7 browser contracts pending (Home, reader semantic projection, full-site menu, Consent UI, Reader controls real-assets, Hermenevtika chrome, Grok flag, Native owners, favorite-store) |
| PR #2525 (base lane `system-reader-selection-safety`) | `7fd57bba81` | Draft, CLEAN | green; personal visual acceptance by owner separate |
| PR #2536 (TACTILE, G09) | `19b752f5ab` | Draft, UNSTABLE | `Home Chromium WebKit contract` **fail** (run `50628839260`) — hosted Home lifecycle still red |
| PR #2561 | `6685a32e7e` | Draft, BLOCKED | `G3/JOURNAL mobile keyboard and sources (firefox)` **fail** (run `50736490102`), `guard` **fail** (run `50736490413`) |
| Backup checkpoint | `5695c98b55e9135238b72a8b04366b366a58f5ff` | branch only, no PR | no CI; one commit behind PR head (missing `1fc2756`) |

**Fix chain (all on the PR #2583 head):** `48f515c` (native series rail across desktop sizes + quiet dark Play, 2026-12-21) → `1aa6fc7` (remove dark Play pulse during real playback, 2026-12-21) → `930b683` (pin quiz footer, cap upward drawer, 2026-12-22) → `78a85d0d` (test: require real quiz drawer overflow) — merged with the Gill follow-up at `57e52bd` — → `68af819` (Analytics taps inside the label; scroll last source clear of the quiz) → `4afe564` (single header search; quiz vs standalone accordions) → `5695c98` (quiz below the scrollport; centre Analytics; lining figures for playback rates) → `1fc2756` (retain full mobile speed tap target).

## 2. Findings — owner-reported defects, source-verified at `78a85d0d`/`7fd57bba`, fixed by candidates at `1fc27564c4`

### 2.1 GBS-READER-MOBILE-HEADER-LABEL-HIT-ZONE-OVERFLOW

- Description: on phones the visible «Аналитика» icon+label is optically shifted toward Play (`initGillAnalyticsOpticalAlignment` in `src/components/article-pilots/gill-series/GillSeriesMobileBar.astro` moves the painted ink via `--gb-analytics-ink-shift` to the midpoint of the Home SVG and the Play ring) while the 44px hit target stays put, so the label ink ends **outside its own button**, over the speed target. Real taps on the last letters open the speed panel instead of Analytics. Runtime witness (owner + concurrent MAX-auditor, pre-fix build): button ends x=149/164/172/188 vs label ink x=182.5/190/198/206 at 375/390/414/430 px; taps on label ends switched to speed in Chromium and WebKit. Old tests clicked button centres and missed the edge band. Owner also reports the label is not optically centred («ближе к левому краю»).
- Candidate fixes (source-verified in the chain): `68af819` clamps the shift with `lastCentre = bounds.right − (right − icon.left)/2` and `Math.min(targetCentre, lastCentre)`, keeping the complete label inside its button; per-width gap rules (375–389 px: gap 1px, 16px icon, 10.5px font; 390–400: 4px; 401–430: 5px) after a reproduced 401 px icon/«Домой» collision; `5695c98` centres Analytics; `1fc2756` keeps the full `--rate-width:44px` speed tap target with `--play-group: calc(44px + var(--rate-width))` and a `pointer-events:none` rate echo that can never steal Play taps. New tests tap the last letters (per MAX session log).
- Closure boundary: the real-tap suite green at the final head (Chromium+WebKit × 375/390/401/414/430, both themes), owner acceptance against the attached mobile reference (header composition preserved: full label, lens, bookmark), no hit-box overlap at the 401 px transition. Not closed by source presence alone.

### 2.2 GBS-READER-ANALYTICS-QUIZ-DRAWER-SCROLLPORT-OCCLUSION

- Description: «Проверь себя» sits at the foot of the Analytics panel and must expand upward, but the pre-fix implementation (`GillAnalyticsStudy.astro` at `78a85d0d`: `#gbAnalyticsStudy` `position:sticky;bottom:0;z-index:40`, open inner `position:absolute;bottom:calc(100% − 1px)` with `box-shadow:0 −10px 24px`) floats the drawer **over** the card scroller regardless of the remaining scroll room, covering the last sections even after scrolling to the end (owner bug; reproduced by MAX and the concurrent auditor; old screenshots show bottom cards occluded).
- Candidate fixes: `930b683` pins the footer and caps the upward drawer (contract `scripts/series-quiz-source-handoff-browser-contract.mjs` +47 lines of real-overflow checks); `68af819` scrolls the last source clear of the quiz; `5695c98` reworks the panel to flex `column-reverse` with native `details`, inner `position:static`, `--study-limit: min(56dvh,480px,max(140px,calc(100dvh − 220px)))`, `box-shadow:none` — the summary stays visually last (bottom), the body grows upward in flow and never paints over content; `4afe564` compares the quiz against standalone accordions (W127 expectations refreshed).
- Closure boundary: at short desktop heights (e.g. 1440×500) the last test card is reachable and readable with the quiz open in Chromium and WebKit by real taps and scrolling; owner visual acceptance («внизу и открываться вверх»). MAX's candidate checks reported the last card reachable at 500 px height in both browsers — to be re-confirmed green at the final CI head and by the owner.

### 2.3 GBS-READER-W57-SERIES-PANEL-DESKTOP-SYNC

- Description: the W57 series panel and the current-section highlight diverge on parts of the desktop width range: the standard series panel appeared only from 1360 px while the target is one unified panel from 1121 px, with highlight state matching ReaderState including scroll position and anchor navigation. A stale test required a second panel variant on 1121–1359 px (28 failures when the unified panel was introduced).
- Candidate fixes: `48f515c` «keep the native series rail across desktop sizes» (`src/components/article-pilots/_shared/ReaderIntegratedRailToggle.astro`, `src/styles/reader-integrated-rail.css`, `reader-paper-and-rail.css`, `reader-rail-more-actions.css`, `scripts/reader-w57-browser-visual-qa.mjs` +76 lines) — the single native panel across 1121–1920; stale second-panel expectation updated for W57 while the Classic-mode check is preserved (MAX session log). Candidate runtime witness (MAX, at `68af81950`): the standard series panel at seven widths 1121→1920 in Chromium and WebKit; 24 px gap between panel and article at 1280; anchor transitions match ReaderState and highlight on desktop widths.
- Closure boundary: ReaderState-sync (highlight + anchor + scroll) verified at 1121, 1280×800, 1359, 1360, 1366×768, both themes, plus an article outside a series unchanged; owner acceptance against the W57 desktop reference (pre-W58 `42648ab7e`). The W127-quiz and rail Classic-mode checks stay separate.

### 2.4 GBS-READER-SPEED-BADGE-DARK-GEOMETRY

- Description: on the #2525-era candidate the 1× badge sits crooked in its pill («криво указан… в окружности ровно»): the badge used `font:800 8px/8px` without figure control, so proportional/oldstyle figures distort digits; the badge crowds Play at 1280 px; the dark desktop Play shows multiple shadows/frames around 1× and a `gbEmberBreathDark` pulse every 2.8 s during real playback (invisible to animation-disabled visual tests); the owner asks for a bordeaux («ближе к красному») selected-rate colour and no ugly frames, and for all rates 1×/1.25×/1.5×/1.75×/2× to change without crooked shifts on desktop and mobile.
- Candidate fixes (source-verified): `48f515c` strips the dark Play glow (`research/reader-w57-pilot/assets/reader_argon_first.css` −78 lines) leaving one softly painted ring; `1aa6fc7` removes the pulse during real playback and tests with normal motion (`css/floating-cluster.css`, `scripts/reader-play-size-consistency-browser-contract.cjs` +34); `5695c98` fixes the badge geometry with lining/tabular figures — `font-variant-numeric:lining-nums tabular-nums`, `font-feature-settings:"lnum" 1,"tnum" 1,"onum" 0` on the rail badge (9px/700/15px), the desktop `[data-speed]` items and the mobile rate chip — and gives the selected rate the bordeaux `#79343e` on `#fff8ef` with `box-shadow:none; border-color:transparent` in the dark theme; `1fc2756` centres the rate pill (`transform:translateX(-50%)`, `min-width:21px`) and keeps the rate echo `pointer-events:none` so layout shifts on rate change cannot steal taps.
- Closure boundary: an optical-alignment matrix for all five rates on the W57 desktop panel and the mobile bar, both themes, with zero visible shift on change (owner screenshots + `reader-play-size-consistency-browser-contract.cjs` green at the final head); owner confirms the bordeaux `#79343e` hue and the frameless dark Play look. Final look = owner decision; this row is geometry + regression coverage, not art sign-off.

## 3. Witness attribution and limitations of this method

- Runtime reproductions and the candidate-behaviour runs quoted above were produced by the owner and by the concurrent MAX-auditor agent (Remote Desktop Commander sessions on the owner's PC, Chromium/WebKit builds). HEB attributes them as witnesses but did not re-run them: **this sandbox has no browser/Playwright/rasterizer, so raster and pixel claims are NOT independently verified here.**
- What HEB verified directly: GitHub PR heads/CI states at the timestamps above; the full fix-chain topology and every quoted code change by reading the exact diffs of `78a85d0d`, `930b683`, `68af819`, `5695c98`, `1fc2756` (and `48f515c`/`1aa6fc7` for the Play work) against the fetched refs; the presence of the amended contracts.
- CI at the PR #2583 head was still running at audit time; earlier runs of the head showed two Play-contract failures that the author amended against (`reader-play-size-consistency-browser-contract.cjs` diffs). **No green claim is made for the final head here.**
- Historical commit `78a85d0dc` is the author's own test commit in this chain; it is not evidence of a second writer.
- Statuses are a dated snapshot (2026-12-22); re-check exact heads before any decision.

## 4. Summary

MAX GB ASTRO's Reader work survived the limit fall: the entire fix chain for the owner's reported header, quiz, W57-panel and speed-control defects is pushed as the PR #2583 head (`1fc27564c4`), backed up by the checkpoint branch. Four defect rows with honest boundaries are admitted into the MASTER matrix (13 direct + 4 improvements + 1 residual + 25 systems = 43). Remaining gates are outside this audit's reach: the in-flight CI run at the final head, the owner's real-tap/visual acceptance, and the owner's look decision on the bordeaux selection colour. Neighbouring lanes stay as found: #2536 Home contract red, #2561 guard+Firefox red, #2525 green pending personal acceptance.
