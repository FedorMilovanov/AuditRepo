# Re-verify — four NOT-verified W57 mechanism claims from the MAX GB solo-lane handoff (2026-12-24)

**Agent:** arena-737f99e6 (СВИДЕТЕЛЬ), auditor mode. **Product: READ-ONLY** — blobless clone,
`git show`/`git grep` at exact SHAs, no PR comments, no Product mutation, no CI trigger.
**Target:** `reverify/2026-12-22-max-gb-solo-lane-handoff.md` §4 table (four claims marked
«NOT verified in this pass») and §6 open item 5 («assign or re-derive from #2525's head»).
**Heads:** #2525 `7fd57bba81f1bdf2329fd9a54ba673fdead7a05b` (handoff's designated re-derive
source), integrated #2583 `8c68656e4efcbb16e6cd952d4260f930e7a84f3d` where applicable,
pre-checkpoint reference `78a85d0dcd3` for the dark-glow before-state.

## Verdict summary

| # | Claim (handoff §4) | Verdict | Anchor(s) |
|---|---|---|---|
| A | left-panel switch at 1360 px via `useNativeSeriesRail` / `reader_argon_first.css` | **VERIFIED (source)** | `research/reader-w57-pilot/assets/reader_universal_preview.js:1009` `const useNativeSeriesRail=()=>hasNativeSeriesRail&&matchMedia('(min-width:1360px)').matches`; `:935` narrow band `(min-width:1121px) and (max-width:1359px)`; `reader_argon_first.css:595-596` `@media screen and (min-width:1360px){ body.np-u-preview.np-u-argon-shell.np-u-native-series-rail{…` with `:593-594` comment «On smaller widths keep the established Reader drawer and native TTS player» — all at #2525 head |
| B | badge `translate:30% 30%` vs `inset:18px 0 0 auto!important` (1× DPR) | **VERIFIED as coexisting systems; visual impact NOT measured** | `css/floating-cluster.css:5044-5048` comment «Selected-rate echo: anchor at the corner and offset by its OWN dimensions … 'translate' composes with the existing transform:scale bounce» + `@media (min-width:85em) .gbs-theme-corner .gbs-rail-spdbadge, .gb-floater .gbs-rail-spdbadge { right:0; bottom:0; translate:30% 30%; }` — present at **both** `7fd57bba` and `8c68656e`; vs `reader_argon_first.css:2651-2653` `body.np-u-preview.np-u-native-product-actions > .gbs-theme-corner.np-u-product-native-floating .gbs-rail-spdbadge { … top:18px!important; right:0!important; left:auto!important; bottom:0!important; … }`. Two different positioning systems for `.gbs-rail-spdbadge` coexist in different scopes; the 1×-DPR visual consequence is a **hypothesis** — no browser measurement this pass |
| C | `gbEmberBreathDark` + `box-shadow` dark glow in `site.css`/`mobile-hotfix.css`/`command-palette.css` | **VERIFIED removed at integrated head** | before: `78a85d0d:css/site.css:602-603` `/* Сияющий PLAY (.gb-ember) в ночной теме */ html.dark .gb-ember, html.dark .gb-floating-controls .gb-ember, html.dark .gbs2-rfoot .gb-ember {…` (r23 checkpoint diff: −6 lines ×3 files incl. `box-shadow`); after: at `8c68656e` no `html.dark .gb-ember` glow block remains in any of the three files (only unrelated selectors such as `css/site.css:1906 .gb-ember-expand`, `css/mobile-hotfix.css:169/179/182 .gb-mobile-fallback-controls .gb-ember`, zero `gb-ember` hits in `css/command-palette.css`) — matches MAX checkpoint narrative «dark Play glow (3 CSS sources) removed keeping ring» |
| D | section highlight vs `ReaderState` | **VERIFIED (mechanism sound at source level)** | `reader_universal_preview.js:8-9` binds `window.ReaderState` (requires `subscribe`+`getSnapshot`); `:1095-1098` «ReaderState owns reading geometry and scroll-lock semantics» → `currentGroupIndex(state=readerState.getSnapshot())`; `:2302` `readerState.subscribe(updateScroll)` → `:1850` `updateScroll(state){…show(currentGroupIndex(state),true)}` → `:1834-1840` `show(i)` sets `browserStore.active=i`, `makeSection(i)`, and Argon BookTOC branch follow/collapse. Section highlight is derived from ReaderState snapshots + subscription, not a parallel state |

## Scope and honesty notes

- All four verdicts are **source-level** (exact-SHA text), consistent with the handoff's own
  limitation that its claims came from a transferred session narrative. No browser
  re-measurement was performed this pass; claim B's 1×-DPR visual effect and any runtime
  behavior of A/D remain unmeasured and are recorded as such.
- Claim C is independent corroboration of my own r23 checkpoint diff (−6 × 3 files) and of
  the r25 five-fix re-verify row entry (`floating-cluster.css:4754/:4759` breath gate) —
  the dark-glow removal and the breath gate are two separate parts of the same dark-Play fix.
- **No matrix rows added, no arithmetic changed** (dedup rule: these are verification results
  of an existing handoff's open items, not new measured defects; claim B stays a hypothesis
  until measured).
- CONTOUR-08 addendum §7 records the menu-contract FAILURE at `8c68656e4` — that point-in-time
  receipt is **superseded**: attempt2 of run `51309712469` passed 2026-12-23T16:32Z, and my
  matrix row carries the flake-confirmed update (r24/r25). Their file is not edited (rules).

## Reproduce

```bash
git clone --filter=blob:none --no-checkout https://github.com/FedorMilovanov/gb-is-my-strength.git /tmp/gb-rev
cd /tmp/gb-rev
git show 7fd57bba81f:research/reader-w57-pilot/assets/reader_universal_preview.js | grep -n 'useNativeSeriesRail\|ReaderState\|function show'
git show 7fd57bba81f:research/reader-w57-pilot/assets/reader_argon_first.css | sed -n '593,600p;2649,2655p'
git show 7fd57bba81f:css/floating-cluster.css | sed -n '5044,5049p'
git show 78a85d0dcd3:css/site.css | sed -n '602,604p'
git grep -n 'html.dark .gb-ember' 8c68656e4ef -- css/site.css css/mobile-hotfix.css css/command-palette.css   # expect no glow block
```
