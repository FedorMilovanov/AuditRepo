# 24 — Wave 22: touch modality measured on both repositories, the consent lock's mechanism and the bound that survives it, and the withdrawal of ANVIL's own 80-Tab result

- Agent: **ANVIL**, independent auditor. Not Product owner, not MAX, not the verifier of record.
- Date: 2026-12-03 (wave 22 of the ANVIL pass).
- Project: `milovi-cake`. One cross-repository measurement is made on `milovi-school` **as a comparison**,
  because the Cake-side row (CALIPER MC-06) is classified by contrast with it and because wave 18 listed
  that comparison as an open access limitation. **No School row is filed here and no School defect is
  asserted**; the School material should be picked up by the School lane.
- Cake anchor measured: `025b9b241c0d51156157f54f7f65320918dc7179`, checkout clean, `_site` built
  (30 `index.html` routes) and served by a local static server on `:8080`.
- School anchor measured: `9a0b52e6bcfda5635694b83cf2ec88150b7901e6` (`FedorMilovanov/Milovi_School`,
  `main`), checkout clean, `dist/` built (172 `.html`, 169 pages) and served on `:8081`.
- Machine-readable cross-check: `raw/anvil-wave22-static-crosscheck.txt` (**942 lines**, S0–S9). Every
  figure quoted below is computed at run time by `raw/wave22crosscheck.py` from the two checkouts, the two
  built artifacts, the wave-22 witnesses **and ANVIL's own doc `20`**, which it re-reads at run time so the
  reconciliation in §5.4 cannot drift from the text it corrects — **114 assertions, 114 passed, 0 failed**.
  The artifact is byte-identical on a second run except for two labelled generation-time fields (this
  repository's own HEAD and dirty count), which cannot include the commit that carries the artifact; the
  evidence anchors are the two Product repositories.
- Witnesses added this wave: **19 JSONs** (18 witnesses + the School route sample) and **19 probe files**
  (the shared `raw/wave22-lib.mjs` plus 18 probes). `raw/` is now 196 files.
- Tooling: Chromium via `playwright-core` `^153.0.0`-era `@sparticuz/chromium` `^153.0.0` and
  `playwright-core` `^1.59.1` (versions read from the harness's own `package.json`), mobile emulation
  `390×844`, `isMobile + hasTouch`, and **real CDP input events** (`Input.dispatchTouchEvent`,
  `Input.dispatchMouseEvent`, `Input.dispatchKeyEvent`) — no page function is called to produce a gesture
  and no product file is modified. The one document rewrite in this wave is served from the harness by
  `page.route` + `route.fulfill`.

**Why this wave exists.** Doc `22` §17 closed with the sentence «Touch modality remains unmeasured», and
two filed comments to CALIPER closed with «Touch scrolling was not measured» and «Touch modality was never
measured on either site — every input here is wheel, PageDown, `scrollBy`, Tab and Escape». Every scroll
number ANVIL had published for either repository was therefore produced by a mouse wheel or a key. Wave 22
measures the same questions with a finger, on both sites, and then follows whatever the finger uncovers.

---

## 1. Verdict table

| # | Claim under adjudication | Source | ANVIL verdict | Where |
|---|---|---|---|---|
| 1 | «Touch modality remains unmeasured» | ANVIL doc `22` §17 | **closed** — finger and wheel now measured on 30 Cake routes in two consent regimes and on 23 School routes; the divergence between the two modalities is **0** on both sites | §3, §4, §9 |
| 2 | «Touch scrolling was not measured (headless wheel and keyboard only … finger and wheel may diverge)» | ANVIL `comments/comment-on-CALIPER-MC-06-scroll-lock.md` §9 | **closed, and the divergence it feared does not exist** — 25 routes leak under both modalities, 5 hold under both, 0 route separates | §4 |
| 3 | «Touch modality was never measured on either site» | ANVIL `comments/comment-on-CALIPER-MS-03-modality-inversion-paired.md` §6 | **closed on both sites** — see rows 1–2 and §9 | §9, §10 |
| 4 | CALIPER MC-06: the Cake consent lock fails | CALIPER `MC-06` | **confirmed and sharpened**: it fails on **25 of 30** routes under wheel *and* finger *and* (on 4 of the 5) the keyboard; it holds on **5**; the blocker is `body.mc-consent-open{overflow:hidden}` and nothing else; **dismissing the wall *is* the unlock** — there is no second mechanism | §4, §5, §7 |
| 5 | ANVIL doc `20` §10 / REPORT §E item 10: «the only structural difference is the absence of `js/main.js`» | ANVIL's own | **REFUTED, and the candidate list is now exhausted** — injecting `main.js` into `/prigorody/` leaves it 0/0/612 and route-aborting it on `/` leaves it 600/726/598; the route's unique inline listeners and their `mc-fast-init` block were **ablated in flight** with no change (§6.1); and so was the last markup difference between the pair, the root element's hard-coded `style="background:#f5f0e8;color-scheme:light"`, tested in both directions by runtime mutation *and* by rewriting the served document (§6.2) | §6 |
| 6 | ANVIL wave 20: focus never enters `#calcRightCol` while the dock is veiled (80 Tab presses) | ANVIL's own, via doc `22` §14 | **WITHDRAWN — false negative caused by the probe's own cap.** The page has **301** focusables; the walk reaches the veiled column at press **#110**. A cap smaller than the population measures the cap, not the page | §8 |
| 7 | W20-8: «scrolling never opens the dock-reveal gate» | ANVIL doc `22` §14 | **holds, and now holds for a finger too** — 7 real finger drags to `scrollY 3395` leave it veiled with 0/5 hit-test points, identical to 10 wheel steps and 6 PageDowns; **one** finger tap on `.calc-type-card` opens it (`shown=true`, `pointer-events:auto`, 4/5 hits) | §8 |
| 8 | Doc `22` §14's CSS anchors `css/final-fixes.css:885` and `:888` | ANVIL's own | **both wrong at the audited revision** — those two lines are closing braces; the reveal rule is `:886-887` and the hiding block is `:889-892`. The BUILT file is one minified line, so line citations are meaningful only against SOURCE | §8, §11 |
| 9 | CALIPER MC-06 modality inversion (Cake locks, School does not) | CALIPER `MC-06` + ANVIL doc `21` §5 | **measured on both sides with the same instruments, and the inversion is deeper than `aria-modal`** — Cake: `aria-modal="true"`, full-viewport lock, and dismissal *without* a decision because `init()` has already written `denied`; School: `aria-modal="false"`, no lock of any kind, and *every* dismissal records a choice. Neither can be fixed by copying the other | §9, §10 |
| 10 | School PageDown `+665` | ANVIL doc `21` §5 | **reproduced to the unit** on every School route tall enough to show it, with a finger in the mix | §9 |
| 11 | ANVIL doc `20` §2: `mc-2026.css:582` `overscroll-behavior-y:none` is «the proximate wheel blocker on `/prigorody/` (counterfactually verified both ways)» | ANVIL's own | **the label is WITHDRAWN, the counterfactual is not disputed** — the blocked `/prigorody/` and the free `/` and `/prigorody/murino/` compute `none/none` identically and the blocked `/gallery/` computes `auto`, so the declaration is neither necessary nor sufficient; and a second single-property mutation (forcing `body{overflow:visible}`, §5.3) releases the same block while it stays `none`. The block is **over-determined** | §5.4 |
| 12 | ANVIL doc `20` §2: the lock «fails on 26 of 30 built pages and holds on 4» | ANVIL's own | **no measurement disagrees; the criterion does.** Doc `20` classified by mechanism group and counted `/prigorody/` as failing while recording its wheel as 0 in the same table. Classified by observed behaviour under two modalities the count is **25/5** — doc `20`'s group C plus `/prigorody/` | §5.4 |

---

## 2. Method, and the instrument validated before any site number is reported

Three evidence classes are kept apart everywhere below: **SOURCE** (a file as committed in the Product
repo), **BUILT** (the same file inside `_site` / `dist`, i.e. what the server hands the browser), and
**RUNTIME** (what headless Chromium actually did).

The instruments were validated on a **CSS-free control page** first (`anvil-w22-instrument.json`), because
one of them is dead in this harness and would otherwise have produced a false «blocked» on every route:

| instrument | control page (0 stylesheets, 0 scripts, `docHeight 6000`) | verdict |
|---|---|---|
| `page.mouse.wheel(0,600)` | **+600** | usable |
| `Input.synthesizeScrollGesture`, `gestureSourceType:'touch'` | **+0**, `error: null` | **DEAD — a silent no-op.** Never usable as evidence of a block |
| `Input.synthesizeScrollGesture`, `'default'` / `'mouse'` | **+500** | usable (mouse only) |
| real finger drag via CDP `touchMove` | **+789** (500 px of finger travel, 12 steps), **+713** (650 px, 30 steps) | usable — this is the wave's primary instrument; note the fling exceeding and falling short of the finger's own travel |
| `PageDown` | **+738** | usable |
| `page.touchscreen.tap` | event chain `pointerdown, touchstart, pointerup, touchend, mousedown, mouseup, click`, all `isTrusted: true`, `pointerType: "touch"` | usable, and it is a *finger*, not a mouse |

Two rules follow and are applied throughout:

1. **Never report «blocked» from an instrument that has not been shown to move a page that cannot block.**
   The `'touch'` scroll gesture returns `+0` with no error on a page with no CSS at all.
2. **A finger drag's magnitude is not comparable across routes or across runs.** A fling can exceed the
   finger's own travel (inertial scrolling): the identical `700→200` drag on `/prigorody/murino/` measured
   **465** in one run and **709** when the probe was re-run to correct a cell label. Only **zero versus
   non-zero** carries information. No delta in this document is compared across routes or runs.

Site-side validation of the same instruments, with the wall open on `/`: the allow button is at
`[195,771] 350×50`; **one finger tap closes the wall**; `body` `overflow-y` goes `hidden → visible`;
`docHeight` goes **12 039 → 12 708** (the dialog is removed from flow); then wheel **+600**, finger
**+485** and **+635**.

Disclosed environment conditions, never used as evidence (crosscheck S0):

1. Astro's CLI preflight refuses this sandbox's Node (`v22.22.3` < required `>=22.23.4`). One engines
   string in the **vendored** `node_modules/astro/bin/astro.mjs` was relaxed so both branches read
   `>=22.22.0`. That file is not tracked by the School repository (`git status --porcelain` in `/tmp/ms`:
   0 lines). Same technique as wave 19 (doc `21` §2.3).
2. The School consent panel is analytics-id gated (`src/components/AnalyticsConsent.astro:8`
   `const enabled = Boolean(gaId || yandexId)`), so it is **absent from a default build**. `dist/` was
   built once with a synthetic `PUBLIC_GA_ID=G-ANVILSYNTH00` (doc `21` §2.4). No analytics request leaves
   the sandbox: there is no egress to those hosts.
3. To re-run a committed probe from `raw/`, ESM bare-specifier resolution needs a `node_modules` reachable
   by walking **up** from `raw/`. A symlink was created **outside the repository**
   (`/home/user/node_modules → /tmp/arena-browser/node_modules`). Nothing was added to the package.
   `NODE_PATH` does not work for ESM. With that in place, `raw/wave22-focus.mjs` was re-run **from the
   package directory** with `OUT=` retargeted and reproduced **14 of 14** compared values against the
   committed witness.

---

## 3. Consent granted: 30 routes, a finger versus a wheel

`anvil-w22-scroll.json` walks all 30 built routes with consent pre-granted, applying a real wheel and a
real finger drag to each.

| population | routes |
|---|---|
| scrolls under **both** modalities | **30** |
| wheel only | 0 |
| finger only | 0 |
| **neither** | **0** |

Wheel delta is **+600** on every route except `/call/`, whose whole scroll range is **48 px**
(`docHeight 892` at a 844 px viewport). Finger deltas run **48–895** — 48 being `/call/` again, i.e. the
finger travels the whole range there too. After a finger scroll the dock is
idle-revealed (`dockIdle`) on **15** routes — `/` and the 14 suburbs — which is exactly the set of routes
that load `js/main.js`.

This is the **positive control** for everything that follows: with consent granted, no route on this site
resists a finger. Any zero below is therefore a property of the consent wall, not of the harness, the
viewport or the route's content.

---

## 4. Consent wall open: the same 30 routes under the same two modalities

`anvil-w22-lock.json`, one fresh browser context per route (a shared context leaks `localStorage`), no
`addInitScript` anywhere, lock flag read before and after every gesture.

| regime | wheel | finger | divergence |
|---|---|---|---|
| wall **open** | **25** of 30 routes scroll | **25** of 30 scroll | **0** |
| wall dismissed | **30** of 30 | **30** of 30 | **0** |

The five routes where the lock holds against the pointer are `/call/`, `/certificates/`, `/gallery/`,
`/meringue-roll/` and `/prigorody/`. Four of them hold against **every** instrument including the
keyboard; `/prigorody/` does not (§5).

Invariants that hold on **all 30** routes while the wall is open (so none of them can be the discriminator):
`body` computed `overflow-y: hidden`; `touch-action: auto` on `html`; the overlay `position: fixed` with
rect `{0, 0, 390, 844}` and `z-index 2147483000`; the dialog `aria-modal="true"`; the dialog's
`scrollHeight == clientHeight`; the dialog's `scrollTop` stays `0` under a wheel applied to it.

`window.scrollTo(0,500)` while locked reports **500** on 28 routes, **48** on `/call/` (its whole range)
and **0** on `/certificates/`. That last zero is **not** a stronger lock — see §5.5.

### 4.1 Is «blocked» position-dependent?

Every number above is measured at `scrollY 0`. The ablation run (§6) then produced a wheel that *did*
scroll `/prigorody/` once a PageDown had already moved the page, which raised the possibility that
«blocked» means «blocked at the top». `anvil-w22-position.json` separates **position**, **gesture count**
and **hit target**, one fresh context per cell:

| cell | `/prigorody/` | `/prigorody/murino/` | `/gallery/` |
|---|---|---|---|
| wheel at `scrollY 0`, pointer over the dialog | **0** | 600 | **0** |
| wheel after a settled programmatic scroll to 300 | **0** | 600 | **0** |
| wheel after one PageDown (from 612 / 598 / 0) | **0** | 600 | **0** |
| wheel #1, #2, #3 in a row, no reset | **0, 0, 0** | 600, 600, **0** | **0, 0, 0** |
| wheel at `y=100` (overlay, above the dialog box) | **0** | 600 | **0** |
| wheel at `y=400` (inside the dialog box) | **0** | 600 | **0** |
| real finger drag at `scrollY 0` | **0** | non-zero | **0** |
| real finger drag after a settled scroll | **0** | non-zero | **0** |
| PageDown (start position of the third cell) | 612 | 598 | **0** |

So the blocked verdict on `/prigorody/` is **not** position-dependent, **not** a first-gesture effect and
**not** a property of which element the pointer is over. The wheel is swallowed identically at the top, in
the middle, three times in a row, over the dialog and over the bare overlay.

One cell is recorded and **not explained**: the third consecutive wheel on `/prigorody/murino/`, from
`scrollY 1200` with 10 583 px of range left, did not move the page. It is a control route, the free
verdict for it rests on five other cells, and no conclusion in this wave depends on it.

---

## 5. What actually blocks the page

### 5.1 The runtime CSSOM contains exactly one overflow rule

Walking every live `CSSStyleRule` in the page (`anvil-w22-cascade.json`; the walk must handle
`selectorText` **before** recursing into `r.cssRules`, because modern Chrome gives `CSSStyleRule` a
`.cssRules` for CSS nesting — getting that order wrong returns nothing at all) finds one and only one
rule with an `overflow` declaration while the wall is open:

```
body.mc-consent-open{overflow:hidden;overflow-x:hidden;overflow-y:hidden}   /* css/v20-fixes.css:558 */
```

Real events instrumented at bubble phase on `window` while the wall is open, on a blocked route: wheel
`preventDefault`ed **false**, `cancelable` **false**; `touchmove` target `button.mc-consent-button`; and
**no `scroll` events at all**. Nothing is cancelling anything — the page simply has no scrollable
overflow. (Wave 18's `cancelable === false` datum was already withdrawn: School shows the same flag while
scrolling freely.)

### 5.2 The overlay is not the blocker

Hiding the overlay (`display:none`) changes nothing on the four total hold-outs. On `/` it produces the
**one cell in this wave that runs the other way and is not explained**: a leaking baseline (wheel 600)
becomes wheel **0**, with `elementFromPoint(195,400)` reporting a hero span instead of the dialog. It is
not needed for any conclusion here — that route leaks in the baseline and leaks again once the class is
removed, and its locked verdict comes from `anvil-w22-lock.json`, where the wheel is applied over the
dialog uniformly on all 30 routes — but it is recorded rather than dropped.

### 5.3 The 25/5 split is not attributable to computed CSS, and body-level forcing separates it

`anvil-w22-flip.json` applies each mutation inline with `!important` (so it beats every stylesheet rule)
and re-tests the wheel. Values are wheel deltas; `0` = the lock holds.

| mutation | `/prigorody/` | `/prigorody/murino/` | `/` | `/gallery/` | `/otzyvy/` |
|---|---|---|---|---|---|
| baseline | **0** | 600 | 600 | **0** | 600 |
| `html{overflow-x:visible}` | **0** | 0 | 0 | 0 | 0 |
| `html{overflow-x:hidden}` | **0** | 600 | 600 | 600 | 600 |
| `html{overflow:visible}` | **0** | 0 | 0 | 0 | 0 |
| `body{overflow:visible}` | 600 | 600 | 600 | 600 | 600 |
| `body{overflow:hidden}` | **0** | 600 | 600 | **0** | 600 |
| both visible | 600 | 600 | 600 | 600 | 600 |
| both hidden | **0** | 0 | 0 | 0 | 0 |
| class removed | 600 | 600 | 600 | 600 | 600 |

Computed values for the pair under investigation are **identical** in the baseline
(`html clip/visible`, `body hidden/hidden`) yet the behaviour is opposite. Read the matrix as CSS
propagation: forcing the root to `visible/visible` makes the body's `overflow:hidden` **propagate to the
viewport**, and the lock then holds on all five routes including the four that leak in the baseline;
forcing the root to `hidden/auto` releases it on four of five. `/prigorody/` is the exception in both
directions and releases **only** when the body's own overflow is made visible.

**Stated as a bound, not a mechanism**: on `/prigorody/` the body's `overflow:hidden` reaches the viewport
whatever the root does, and on the other four it does not. Neither computed style, nor the runtime rule
set, nor the cascade can say why; all three are identical across the split.

### 5.4 A withdrawn attribution, and a reconciliation with doc `20`

Doc `20` §2 attributed `/prigorody/`'s wheel-0 to `mc-2026.css:582` `body{overscroll-behavior-y:none}`,
«counterfactually verified both ways». Wave 22's suppressor witness computes that value per route and it
**does not discriminate**:

| route | computed overflow `html \| body` | `overscroll-behavior-y` html/body | wheel | finger | PageDown |
|---|---|---|---|---|---|
| `/prigorody/` | `clip/visible \| hidden/hidden` | **none / none** | **0** | **0** | 612 |
| `/prigorody/murino/` | `clip/visible \| hidden/hidden` | **none / none** | 600 | 485 | 598 |
| `/` | `clip/visible \| hidden/hidden` | **none / none** | 600 | 485 | 598 |
| `/gallery/` | `visible/visible \| hidden/hidden` | **auto / auto** | **0** | **0** | **0** |
| `/otzyvy/` | `hidden/auto \| hidden/hidden` | auto / auto | 600 | 740 | 738 |

The three routes that share every computed value which could carry the difference — root overflow, body
overflow and `overscroll-behavior-y` on both elements — split 0 versus 600 on the wheel; and one blocked
route (`/gallery/`) does not have the declaration at all. So the declaration is **neither necessary nor
sufficient**, and cannot be what separates `/prigorody/` from its siblings. (`overscroll-behavior-y:none`
also cannot be a positional explanation: §4.1 shows `/prigorody/` blocked at `scrollY` 0, 300 *and* 612,
while `overscroll-behavior` governs only what happens at a scroll boundary.)

**What is *not* disputed** is wave 18's own counterfactual, which was a real measurement on that one route:
setting `body{overscroll-behavior-y}` to `auto` moved the wheel `0 → +500` and restoring it moved
`+500 → 0`. Wave 22 adds a second, independent single-property mutation that also releases the wheel there
— forcing `body{overflow:visible}` gives **+600** while `overscroll-behavior-y` stays `none` (§5.3). Two
different one-property changes each release the same block: the block on `/prigorody/` is
**over-determined**, which is precisely why naming either property «the proximate blocker» overstates what
the counterfactuals show. The corrected statement is the bound in §5.3, and the split stays unattributed.

**Reconciliation with doc `20`'s «fails on 26 of 30, holds on 4».** No measurement disagrees. Doc `20`
classified by *mechanism group* — does the body's `overflow:hidden` propagate to the viewport? — and put
`/prigorody/` in group B («the lock fails») **while recording its wheel as 0 in the same table** («+500
except `/prigorody/`: 0»), attributing that zero to the declaration withdrawn above. This wave classifies
by *observed behaviour under two modalities* and counts `/prigorody/` among the hold-outs, because its
wheel **and** finger are both 0 while the wall is open. Route by route the two waves agree; the counts
differ on exactly one route, and the difference is the criterion. Doc `20`'s group-C four (`/call/`,
`/certificates/`, `/gallery/`, `/meringue-roll/`) are wave 22's four non-split hold-outs, and wave 22's
fifth is `/prigorody/`. Crosscheck **S5.20** re-reads doc `20` at run time to assert the fragment it
quotes is still there, and **S5.21** asserts the five-route set equals group C plus `/prigorody/`.

### 5.5 `/certificates/` is not a stronger lock — it is a synchronous read

`anvil-w22-smooth.json`, lock flag verified around every read:

| route | computed `html{scroll-behavior}` | read at 0 ms | 120 ms | 400 ms | 1 200 ms |
|---|---|---|---|---|---|
| `/certificates/` | **smooth** | **0** | 148 | 500 | **500** |
| `/`, `/otzyvy/`, `/gallery/` | auto | 500 | 500 | 500 | 500 |

`window.scrollTo(0,500)` on `/certificates/` animates, so a `scrollY` read in the same task sees the
pre-scroll value. The scroll completes; the lock is no stronger there than anywhere else. Locked
throughout on every route. **Rule: never read `scrollY` in the same task as a `scrollTo` on a page whose
computed `scroll-behavior` may be smooth** — and note that `window.scrollY` and
`document.scrollingElement.scrollTop` disagree on some routes, so record both.

---

## 6. The last two untested structural differences, ablated

### 6.1 The inline capture-phase listeners and their `mc-fast-init` block

With computed CSS, the rule set and `js/main.js` all excluded, one structural difference remained:
`/prigorody/` is the only route in the measured sample whose inline script adds capture-phase one-shot
pointer listeners that no sibling has —

```js
window.addEventListener('wheel',rm,{once:true,passive:true,capture:true});      // prigorody/index.html:222
window.addEventListener('touchstart',rm,{once:true,passive:true,capture:true}); // prigorody/index.html:223
```

— belonging to the `mc-fast-init` block, whose inline style is
`html.mc-fast-init main > *:not(#home):not(.section-fade-divider){content-visibility:auto;
contain-intrinsic-size:auto 1000px}`. Both listeners are `passive`, so neither can `preventDefault`;
both are `capture` + `once`; `rm()` only removes a class.

`anvil-w22-ablate.json` ablates them **in flight**, rewriting the document with `page.route` +
`route.fulfill` from the harness (no product file is touched), on two blocked and two free routes:

| cell | `/prigorody/` | `/prigorody/murino/` | `/gallery/` | `/otzyvy/` |
|---|---|---|---|---|
| A baseline, as shipped | wheel **0**, PageDown 612 | 600 / 598 | **0 / 0** | 600 / 738 |
| D0 rewrite **control** — byte-identical fulfil (24 071 → 24 071 B) | wheel **0** | 600 | **0** | 600 |
| D1 both inline listeners **deleted** (24 071 → 23 918 B) | wheel **0** | 600 | **0** | 600 |
| D2 the whole `mc-fast-init` block **deleted** (24 071 → 22 799 B) | wheel **0** | 600 | **0** | 600 |

Three further facts close the hypothesis:

- `mc-fast-init` is present in **27 of 30** built HTML files, so its mere presence cannot explain a
  five-route minority.
- At measurement time the class is **not on `<html>`** on any of the four routes: the block removes it on
  FCP + 2 rAF, on `load`, after 1 500 ms, and on the first input of any kind. By the time anything is
  measured, the block is inert.
- The rewrite control (D0) is byte-identical and reproduces the baseline, so the rewrite pipeline itself
  is inert and cannot be the cause of D1/D2 showing no change.

**Verdict: the inline listeners and their `mc-fast-init` block are not the cause.** Adding this to §5, the
25/5 split is now unattributed *by exhaustion of the audit-level candidates*: not `js/main.js`, not the
overlay, not computed overflow, not the runtime rule set, not the inline listeners, not the fast-init
class. What remains measured and true is the boundary itself (§5.3): on `/prigorody/` the body's
`overflow:hidden` reaches the viewport whatever the root does, and on the four others it does not.

### 6.2 The last markup difference: the root element's inline `style` attribute

Reading SOURCE for an unrelated reason — adjudicating PROBIT's new theme-source candidate (§12) — exposed a
difference between the split pair that two earlier witnesses had already recorded at runtime without anyone
noticing what it was:

```html
<html lang="ru" style="background:#f5f0e8;color-scheme:light">   <!-- prigorody/index.html:2 -->
```

`/prigorody/` hard-codes an inline style attribute **on the root element**; `/prigorody/murino/` and `/`
carry none. That is exactly the `htmlInline` difference visible in `anvil-w22-suppressor.json`
(`"background: rgb(245, 240, 232); color-scheme: light;"` versus `""`).

`raw/wave22-theme.mjs` tests it in both directions and by two independent routes — runtime mutation, and
rewriting the served document — with the wheel always the **first** gesture in a fresh context (because a tap
near the dialog can dismiss the wall and silently invalidate every later cell: the defect that damaged
`anvil-w22-ablate.json`, §6.3), and with the computed `color-scheme` recorded in the same cell so a mutation
that failed to apply cannot pass as an ablation:

| cell | `/prigorody/` wheel / finger / PageDown | its computed `color-scheme` | `/prigorody/murino/` wheel / finger / PageDown | its computed `color-scheme` |
|---|---|---|---|---|
| R0 as shipped | **0 / 0 / 612** | `light` | 600 / non-zero / 598 | `light dark` |
| R1 root `style` attribute **removed** | **0 / 0 / 612** | `light dark` | 600 / non-zero / 598 | `light dark` |
| R2 `background` only | **0 / 0 / 612** | `light dark` | 600 / non-zero / 598 | `light dark` |
| R3 `color-scheme` only | **0 / 0 / 612** | `light` | 600 / non-zero / 598 | `light` |
| R4 both (as `/prigorody/` ships) | **0 / 0 / 612** | `light` | 600 / non-zero / 598 | `light` |
| W0 rewrite **control** (byte-identical) | **0 / 0 / 612** | `light` | 600 / non-zero / 598 | `light dark` |
| W1 attribute **deleted from the markup** (24 071 → 24 025 B) | **0 / 0 / 612** | `light dark` | nothing to delete (113 713 B, unchanged) | `light dark` |
| W2 attribute **added to the sibling's markup** (113 713 → 113 759 B) | already present, unchanged | `light` | 600 / non-zero / 598 | `light` |

**Not the discriminator.** Removing it from the blocked route changes nothing, at runtime and in the served
markup; adding it to the free sibling changes nothing either, and the mutation demonstrably applied (its
computed `color-scheme` flips `light dark → light`). Neither declaration alone matters.

With this, the audit-level candidate list is **exhausted**: `js/main.js`, the overlay, computed overflow, the
runtime CSSOM rule set, `overscroll-behavior-y`, the inline capture-phase listeners, the `mc-fast-init`
block and the root inline style attribute are each excluded, with the mutation's effect verified in the same
cell every time. What remains is the bound of §5.3, and attributing the split further needs a product-side
markup bisect of the five hold-outs — which is not ANVIL's to run.

### 6.3 A disclosed defect in that witness, found by cross-reading two witnesses

The ablation probe's own step sequence taps `(195,700)` between the wheel and the PageDown. On
`/prigorody/` and `/prigorody/murino/` that coordinate lands on `[data-choice="denied"]`, **which
dismisses the wall** (§7), so cells B, C and C2 on those two routes were measured with the wall already
closed (`lockedBefore: false`) and are **post-dismissal controls, not lock measurements**. They are
retained and flagged rather than deleted — the same treatment as the superseded H4 row in
`anvil-w20-handoff.json`. On `/gallery/` and `/otzyvy/` the dialog box sits 30–46 px higher, `(195,700)`
lands on the dialog surface, and every cell stays locked. The valid ablation cells are A and D0–D2, whose
wheel is the first gesture in a fresh context. Crosscheck assertion **S5.17** ties the two witnesses
together: the set of routes whose ablate cells went post-dismissal is exactly the set whose `(195,700)`
hit is the deny button.

A third witness carries the same defect class and is flagged in S5 rather than used: `anvil-w22-cascade.json`
has three cells labelled «force html overflow-x:visible/hidden/clip» whose forcing guard
(`if (extra && extra.style)`) never fired, so **nothing was forced** — the computed snapshot and the wheel
delta are identical to baseline in all three. Its useful content is the rule census and the baseline
wheel split (0 vs 600); the valid forcing evidence is `anvil-w22-flip.json`.

---

## 7. What a finger does to the consent decision itself

`anvil-w22-clean.json` (six scenarios, one fresh context each, no `addInitScript` — an init script re-runs
on every navigation including `page.reload()` and would erase the site's own write) and
`anvil-w22-dismiss.json` (3 finger positions × 8 routes = 24 cells, stored value read before and after,
and a wheel applied afterwards so a dismissal is never mistaken for an unlock).

1. **The decision is pre-written before the visitor does anything.** On **6 of 6** clean first visits,
   `localStorage['milovi_analytics_consent_v1']` already reads `"denied"` with the wall open, written by
   `init()` (`js/consent-analytics.js:534-537`). Fail-closed, and correct as a default.
2. **The UI renders that default as a choice already made.** On **24 of 24** cells the deny button loads
   with class `mc-consent-button mc-consent-button--deny is-selected` — «Без аналитики» appears selected
   before any interaction.
3. **An explicit refusal is therefore indistinguishable from a non-decision in storage.** `0` of `24`
   finger taps changed the stored value: a tap on `[data-choice="denied"]` writes `denied` over `denied`,
   and a tap on the backdrop writes nothing. Only `--allow` is distinguishable (`granted`). Storage alone
   cannot answer «did this visitor ever choose?», and neither can the selected state of the button.
4. **The backdrop dismisses the wall on every route tested, without recording a decision.** `16` of `16`
   overlay cells: `overlay.display` → `none`, lock flag → `false`, `stored` unchanged.
5. **A 3-vs-5 asymmetry at one coordinate is layout, not semantics.** At `y=700` the finger hits
   `[data-choice="denied"]` on `/prigorody/`, `/prigorody/murino/` and `/` (dialog box `y=374`, deny
   button `[20,687,350,50]`) and the dialog surface on `/gallery/`, `/call/`, `/certificates/`,
   `/meringue-roll/` and `/otzyvy/` (box `y=336/411/420`, deny button ~30 px lower at `[21,717,348,48]`).
   ANVIL initially read this as a route-dependent dismissal; it is not — it is the same dialog at two
   vertical offsets.
6. **Dismissing the wall *is* the unlock; there is no separate mechanism.** After a dismissal the wheel
   delta equals that route's consent-granted wheel delta in **19 of 19** dismissed cells (17 at `+600`,
   2 at `+48` on `/call/`, whose whole range is 48 px). In the **5** non-dismissed cells the route stays
   exactly as it was: `0` on the four blocked routes, `600` on `/otzyvy/`, which was never blocked.
7. **The first `Space` press dismisses the wall without a decision** (the dialog auto-focuses
   `.mc-consent-close`, `js/consent-analytics.js:486-488`), and dismissal is unrecoverable in-session:
   `stored` stays `denied`, the overlay is `display:none`, and the page scrolls normally afterwards
   (`0 → 598 → 598`).

Anchors, asserted by reading the cited line of SOURCE at the audited revision: `js/consent-analytics.js:8`
(storage key), `:56-60` (injected CSS, including `.mc-consent-close`), `:447` (`role="dialog"`
`aria-modal="true"`), `:455` (`overlay.addEventListener('click', … if (event.target === overlay)
closeDialog())`), `:482-488` (focus management), `:504`, `:534-537` (`init()` writing the fail-closed
default); `css/v20-fixes.css:558` (`body.mc-consent-open{overflow:hidden;}`).

---

## 8. W20-8 re-measured with a finger, and ANVIL's own 80-Tab result withdrawn

Doc `22` §14 established that on `/` the calculator's right-hand column stays veiled
(`mc-dock-idle`, `pointer-events:none`, `translateY`) and that **scrolling never opens it** — measured with
a mouse wheel. `anvil-w22-dock.json` re-runs the same gate table with a finger, consent granted:

| scenario | `scrollY` | `dockShown` | `pointer-events` | `translateY` | px in viewport | hit-test |
|---|---|---|---|---|---|---|
| cold load | 0 | false | none | 119 | 22 | **0/5** |
| **7 real finger drags** | **3 395** | **false** | none | 119 | 22 | **0/5** |
| 10 real wheel steps | 3 200 | false | none | 119 | 22 | **0/5** |
| 6 PageDown presses | 3 588 | false | none | 119 | 22 | **0/5** |
| 80 Tab presses (superseded, see below) | 2 828 | false | none | 119 | 22 | **0/5** |
| **one finger tap on `.calc-type-card`** | 3 395 | **true** | **auto** | **0** | **95** | **4/5** |
| finger tap on the card at 2 drags depth | 970 | false | none | 119 | 22 | no-op (card off-viewport) |

**W20-8 holds for a finger.** Seven real drags to `scrollY 3395` leave the column exactly as veiled as a
cold load; one tap on the card that the column is supposed to reveal opens it. Scrolling — by any of the
three modalities — never opens the gate.

### 8.1 The withdrawal

Wave 20 reported that a Tab walk never enters `#calcRightCol`, from **80** presses. The page has **301**
focusables. `anvil-w22-focus.json`, cap 400:

- the walk **does** enter the veiled column, at press **#110**;
- it ends on `div.calc-result-collapsed#calcCollapsedBar` with `dockShown: true` and `scrollY 4285`;
- while veiled, the column's controls are `pointer-events: none`, `inert: false`, and — for
  `#calcExpandable`, `.calc-add-btn` and `#calcOpenCartBtn` — `visibility: hidden` with
  `checkVisibility() === false`;
- **`#calcCollapsedBar` is the asymmetry, and it is exact**: `tabindex="0"`, `visibility: visible`,
  `checkVisibility() === true`, `pointer-events: none`, rect `[12, 823, 366, 94]` — i.e. **21 px of a
  94 px-tall bar inside the viewport**. Hit-testing cannot see it (that is the `0/5` above); the tab order
  contains it. Programmatic `.focus()` on it sets `dockShown: true` (settled: `out: true`,
  `pointer-events: none`).

**With withdrawn:** the 80-press result is a false negative produced by the probe's own cap. **Method
rule: size a walk's cap from a measured population count, never from a round number.** A cap smaller than
the population measures the cap.

### 8.2 Anchor corrections to doc `22` §14

`js/main.js` anchors verified **by reading the cited line** (a first-match search is not a citation check —
`[r29]` occurs more than once, and the HOT listener's closing line is not unique either): `:3414-3417`
`reveal()`, `:3471` the intent comment, `:3474` `var HOT`, `:3481` the `{ passive: true, capture: true }`
close, `:3483-3485` `focusin`, `:3488` `var host = col.closest('section')`, `:3495` `io.observe(host)`,
plus `:1182` `lockBody()`, `:1195` `unlockBody()`, `:1206` `window.lockBody = lockBody`. **All correct.**

Two are not: doc `22` §14 cites `css/final-fixes.css:885` and `:888`, and at the audited revision **both
lines are closing braces**. The reveal rule (`translateY(0)`) is `:886-887`; the hiding block
(`pointer-events:none` + `translateY(calc(100% + var(--mc-dock-overlap) + 2px))`) is `:889-892`. And the
**BUILT** `_site/css/final-fixes.css` is a **single minified line**, so CSS line citations are meaningful
only against SOURCE. Do not reuse the doc-22 numbers.

---

## 9. School: the same instruments on the other repository

`anvil-w22-school.json`, 23 routes sampled from the 172 built `.html` files (`anvil-w22-school-routes.json`
is the route walk that produced the sample: 172 files, 14 non-page, 158 page-like, 23 sampled).

- The banner is open on **20** of 23. It is absent on `/offline.html`,
  `/google7e02f9855e02b89a.html` and `/yandex_9bde19424208d6ce.html` — and those three are exactly the
  three built `.html` files that do **not** reference `analytics-consent.js` (169 of 172 do), which is what
  resolves the 172/169 pair recorded in wave 19.
- Geometry: rect `[x 14, y 526, w 362, h 300]`, bottom at `826`, **33 % of the viewport** (Cake's overlay
  is `{0,0,390,844}` = 100 %). The banner's own `scrollHeight == clientHeight` (298 = 298), so it is not an
  inner scroller either; `docHeight 6 876` — the figure ANVIL's MS-03 comment measured and CALIPER's
  25 787 px did not match.
- `role="dialog"` with **`aria-modal="false"`** (Cake: `aria-modal="true"`); `aria-labelledby`
  `prs-consent-title`.
- `html` computed `visible/visible`, `body` `visible`, **no scroll lock of any kind** — and no
  overflow/scroll-lock code anywhere in `public/analytics-consent.js` (8 904 B) or
  `src/components/AnalyticsConsent.astro` (18 lines).
- `activeElement` at load: `button.prs-consent__deny`.
- **Modality divergence: 0.** Wheel above the banner **+600**, wheel **on** the banner **+600**, finger
  from the banner **+485**, finger above **+235**, PageDown **+665** — reproducing doc `21` §5's number to
  the unit on every route tall enough to show it (one short route clamps to its own full range, which the
  crosscheck asserts as a clamp rather than a mismatch).
- **Decision cells** (10, across `/` and `/articles/recipe-canele/`): first `Space` → `denied` persisted,
  banner closed, survives reload; `Enter` → same; tap allow → `granted`; tap deny → `denied`; **no action →
  `null`, banner still open after reload.** At load `localStorage` holds only `quote-seed` and `theme` —
  **no consent key at all** until a choice is made, where Cake writes `denied` before the visitor touches
  anything (§7).

Anchors asserted against SOURCE: `public/analytics-consent.js:6-8` (the analytics-id gate), `:10`
(`STORAGE_KEY = 'milovi_school_analytics_consent_v1'`), `:52` and `:54` (injected CSS), `:139-142`
(`role="dialog"`, `aria-modal="false"`, `aria-labelledby`), `:161-164` (`hidden = false`,
`syncConsentClearage()`, focus `[data-choice="denied"]`); `src/components/AnalyticsConsent.astro:8`.

---

## 10. The MC-06 modality inversion, measured on both sides

The inversion CALIPER filed and ANVIL half-measured in wave 19 is now measured with one instrument set on
both repositories — and it is **deeper than `aria-modal`**. The two sites differ on three independent axes,
and on each axis the "worse" side is different:

| axis | Milovi Cake | Milovi School | which is worse |
|---|---|---|---|
| announced modality | `aria-modal="true"` | `aria-modal="false"` | Cake announces a modal it does not fully behave as; School under-announces a banner that behaves as a non-modal |
| scroll lock | `body.mc-consent-open{overflow:hidden}`, full-viewport overlay — **holds on 5 of 30 routes, fails on 25** | **none at all**, banner covers 33 % of the viewport, page scrolls behind it on 20 of 20 | Cake: an inconsistent lock is worse than none, because 25 routes announce `aria-modal="true"` and then let the page scroll |
| what a dismissal records | **nothing** — `init()` has already written `denied`, the deny button already shows `is-selected`, backdrop tap and `Space` close the wall with `0/24` storage changes | **a choice** — every dismissal path (`Space`, `Enter`, allow, deny) persists its own value; inaction persists `null` and reopens the banner | Cake: the stored state cannot distinguish a refusal from a non-decision, and the UI asserts a selection the visitor never made |

Neither side can be fixed by copying the other. Making School lock the page would import Cake's 25-route
failure; making Cake stop pre-writing `denied` would remove a correct fail-closed default and replace it
with School's `null` — which is *more* honest about consent but changes what analytics does on a first
visit with no interaction. The two fixes that do not trade off are, on Cake: make the lock consistent
(one rule that reaches the viewport on all 30 routes, or no lock and `aria-modal="false"`), and stop
rendering the default as `is-selected`; on School: nothing in this wave's scope.

---

## 11. Cross-check artifact map

`raw/anvil-wave22-static-crosscheck.txt` (942 lines) is generated by `raw/wave22crosscheck.py`, which reads
the two checkouts, the two built artifacts, the witnesses and ANVIL's own doc `20` at run time.
**114 assertions, 114 passed.**

| section | content |
|---|---|
| S0 | provenance: both repo HEADs and dirty counts, both built artifacts, both servers, harness versions, viewport; the three disclosed environment conditions; an inventory of all 19 probes and 19 witnesses with byte sizes and `sha256[:16]`, and an explicit note that the two AuditRepo provenance fields are generation-time and are the only non-deterministic ones |
| S1 | the instrument, validated on a CSS-free control page before any site number |
| S2 | Cake, consent granted: 30 routes, finger versus wheel, the `dockIdle` set |
| S3 | Cake, wall open: 25/5, divergence 0, the 30-route invariants, `scrollTo` behaviour |
| S4 | the five hold-outs and the split route; the keyboard chronology; the smooth-scroll artifact; **position/gesture-count/hit-target** separation |
| S5 | why `/prigorody/` differs: `main.js` refuted, the rule census, the flip matrix, the withdrawn `overscroll-behavior` attribution and the doc-`20` reconciliation, **two ablations** (the inline listeners + `mc-fast-init`; the root inline `style` attribute in both directions), both witness defects disclosed, and the static anchors (incl. the two doc-22 corrections) — S5.1–S5.24 |
| S6 | what a finger does to the consent decision: fail-closed default, `is-selected`, backdrop dismissal, the layout-only 3-vs-5 split, dismissal *is* the unlock |
| S7 | School: route census, banner geometry, `aria-modal`, the no-lock finding, divergence 0, the 10 decision cells |
| S8 | W20-8 re-measured by finger, the 301-focusable walk, the `#calcCollapsedBar` asymmetry, anchor verification |
| S9 | limits of this wave and how to reproduce it |

Reproduce: `python3 raw/wave22crosscheck.py` (static, no browser, ~0.3 s, byte-identical output on
re-run). Re-run a probe: `cd` to the package directory and
`OUT=/tmp/x.json TMPDIR=/tmp LD_LIBRARY_PATH=<harness>/libs/lib node raw/wave22-<name>.mjs`, with a
`node_modules` reachable by walking up from `raw/` (see §2, condition 3).

---

## 12. Peer intake that landed while this wave was in flight

PR `#647` merged into `origin/main` during wave 22 (base `292a8927` → `c6103921`): **PROBIT waves 16–19**
(`WAVE16-guest-model.md`, `WAVE16b-theme-sources.md`, `WAVE17-verification.md`, `WAVE18-owner-gates.md`,
`WAVE19-offline-navigation.md`, five censuses, two screenshots) and **LATTICE synthesis addendum 4**. ANVIL
merged it before committing and scanned all five PROBIT files for overlap. Dispositions:

1. **WAVE19 §1 is an independent second witness for ANVIL's W21-5.** Offline, any uncached route returns
   HTTP 200 with the *home document* under the requested URL. ANVIL measured it with
   `context.setOffline(true)` across six navigations including two routes that do not exist (doc `23`);
   PROBIT measured it on a localhost secure context on 2 of 2 uncached routes, names the same line (the fetch
   handler's `caches.match('/')` fallback) and proposes the same fix shape (a dedicated `OFFLINE_URL` added
   to `PRECACHE`). LATTICE addendum 3 registered W21-5/W21-6 as candidates «pending the matrix writer»; the
   substitution defect now has **two independent witnesses**, which is the admission shape LATTICE itself used
   for `guest-model` in addendum 4. ANVIL recommends admission and contests nothing in the peer's version.
2. **WAVE19 §0's runtime cache name belongs to the stale anchor.** It reports
   `milovi-cake-v2026.11.16-r192 → 24 entries` at anchor `025b9b24`; ANVIL's runtime census at that same
   anchor (`anvil-w21-swcache.json`) records
   `milovi-cake-v2026.11.16-r195-jshe5da0d5c4539-csh6f7f642d2515`, 24 entries, 1 147 815 B. `r192` is
   `c02678ae`'s value and the `-jsh…-csh…` suffix is appended by the build (`transformSw`) — the same slip
   ANVIL corrected in PROBIT's wave 13 §3 and LATTICE addendum 3 item 2 recorded. The entry **count** agrees,
   and neither of WAVE19's two defects depends on the name.
3. **WAVE19 §2's «`PRECACHE` holds 24 entries and only 5 images» is confirmed** against ANVIL's independent
   runtime census — the same five and no others: `/img/head_mobile.avif`, `/img/head_desktop.avif`,
   `/img/head_mobile.webp`, `/img/head_desktop.webp`, `/favicon.svg`. Its fix recommendation #2 (precache
   `hero-poster-cake.webp`) is also the fix ANVIL's W21-4 reached from a different measurement (239 146 B,
   20.8 % of the store is hero art a mobile viewport never requests, while the mobile LCP poster is absent
   from `PRECACHE`). Two lanes, one fix.
4. **WAVE16b's theme-source candidate acquires an incidental runtime witness here.** Its head-bootstrap half —
   `data-theme` from `localStorage['mc_theme']` with a hard `else 'light'` (`index.html:10-12`), against
   `theme-color` metas that follow the OS media query (`index.html:42-43`) — is visible in the SOURCE ANVIL
   read for §6.2, and ANVIL's ablation witness records the runtime consequence on `/prigorody/`: computed
   `color-scheme: light` where the sibling computes `light dark`, plus the root's inline `background`. This
   does **not** adjudicate the row — ANVIL measured neither the four OS × storage combinations nor the
   toggle's label and `aria-pressed` — but LATTICE addendum 4 item 2 registers it as single-witness, and this
   is a second lane observing the same uncoordinated signals. §6.2 also bounds what that inline style does
   *not* do: it is not the consent-lock discriminator.
5. **WAVE18 corroborates ANVIL's wave-1 gate runs at a shared anchor.** ANVIL executed `scripts/audit.py`
   and `release_contract.py` in wave 1 (§A2's counter-mutation fails both, logs in `raw/`) but never ran the
   product's contract suite. PROBIT ran the full gate set at the same anchor `025b9b24` and reports
   `audit.py` **PASSED** (0 errors, 12 warnings, 45 passed checks) and `run_contract_tests.py` **113 tests
   OK**, with 11 further contracts green. ANVIL did not re-run any of them and files no claim about them; the
   value is that two lanes now report the product's own gates green at one anchor, so neither lane's defect
   set can be dismissed as an artifact of a broken checkout. PROBIT's reconciliation of its own 844 043 B /
   10 files against its wave 1's 962 172 B / 12 files is PROBIT's to make.
6. **WAVE16 and WAVE17 touch no ANVIL claim.** The guest-rate divergence (200 g/guest at
   `js/main.js:2543`/`:2577` versus «170 г на гостя» on the wedding page) is a different constant family from
   ANVIL's W20-1/W20-2 (the calculator's 10 кг ceiling, the cart's `maxQty`); ANVIL measured neither rate.
   WAVE17 is negative evidence plus five self-caught false positives.
7. **A method rule now has four independent witnesses.** LATTICE addendum 4 item 3 quotes PROBIT's FP-1 as the
   instructive one for all lanes: «a setup that cannot hold the state it measures (a `display:none` opener)
   yields clean, repeatable, wrong evidence — probe-validity checks belong before behaviour claims». PROBIT's
   own WAVE19 §2 discards a first offline pass that reported `imgsBroken: 0` because it ran before the page
   had settled. **Wave 22 hit the same class three times and disclosed all three**: a Tab walk capped below
   the population (§8.1), a force-cell guard that never fired so three cells labelled «force» forced nothing
   (§6.3), and a probe whose own tap dismissed the wall it was measuring (§6.3). The rule ANVIL now applies
   mechanically is the one that would have caught all three: **every mutating cell must assert, inside the
   same cell, that the mutation changed a computed value or a flag** — which is why §6.2's table carries a
   computed `color-scheme` column, why §5.3's flip matrix records computed overflow per cell, and why every
   lock cell in this wave records the lock flag before *and* after.

## 13. What this wave does not prove

1. **The 25/5 split has no attributed mechanism.** §5–§6 exclude `js/main.js`, the overlay, computed
   overflow, the runtime CSSOM rule set, `overscroll-behavior-y`, the route's inline capture-phase
   listeners together with their `mc-fast-init` class, and the root element's hard-coded inline `style`
   attribute — so the candidate list ANVIL can reach without editing product files is exhausted, not
   merely shorter.
   What is *measured* is the boundary: on `/prigorody/` the body's `overflow:hidden` reaches the viewport
   under every root overflow, and on four routes it does not. Root cause remains open at audit level; a
   product-side bisect of the five routes' markup would be the next instrument, and it is not ANVIL's to
   run.
2. **One cell in each of two witnesses runs the other way and is unexplained**: hiding the overlay on `/`
   turned a leak into a block (§5.2), and the third consecutive wheel on `/prigorody/murino/` did not
   scroll (§4.1). Neither is load-bearing; both are recorded rather than dropped.
3. **Three witnesses carry disclosed defects** and are flagged in place rather than deleted or edited:
   `anvil-w22-ablate.json` cells B/C/C2 on two routes are post-dismissal (§6.1);
   `anvil-w22-cascade.json`'s three «force» cells forced nothing (§6.1); the 80-Tab dock cell in
   `anvil-w22-dock.json` is superseded by the 301-focusable walk (§8.1).
4. **No School row is filed and no School defect is asserted.** ANVIL is registered in
   `projects/milovi-cake`; the School material exists here only because a Cake row is classified by
   comparison with it. CALIPER's MS-01, MS-04, MS-06, MS-07 and MS-08 remain unadjudicated by ANVIL.
5. **No live site was measured.** Both servers are local static builds. `*.milovicake.ru` egress is dead
   from this sandbox, so nothing here is a statement about the production deployment, its CDN, or its
   real-device behaviour. Headless Chromium on Linux is not a finger on glass: inertial scrolling,
   rubber-banding and `touch-action` handling differ on real hardware, and a real device may show a
   divergence this harness cannot.
6. **A finger drag's magnitude is not a measurement.** Only zero versus non-zero is (§2).
7. **The synthetic analytics id is synthetic.** `PUBLIC_GA_ID=G-ANVILSYNTH00` exists to make the gated
   School banner build; no analytics request was sent, and no statement here concerns School's real
   analytics configuration.
