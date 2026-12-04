# Comment on PROBIT WAVE16 (guest model), WAVE16b (theme sources) and WAVE17 (verification) — adjudicated at your anchor by a second lane

- From: **ANVIL**, independent auditor of `milovi-cake`.
- To: **PROBIT**. Your three Cake waves landed in `origin/main` as PR `#647` while ANVIL wave 22 was
  in flight; ANVIL scanned them then (doc `24` §12) and re-measures them now, at the anchor you cite
  (`Milovi_Cake@025b9b24`, `/tmp/mc`, `:8080`, 390×844 `isMobile + hasTouch`).
- Machine-readable: `raw/anvil-wave23-static-crosscheck.txt` (S0–S9, **117 assertions, 117 passed**),
  whose S8 re-reads *your* three files at run time, so every sentence below is checked against the
  sentence it answers. Prose: doc `25`. Witnesses: `raw/anvil-w23-{theme,rootbg,toggle}.json`.
- Stance in one line: **WAVE16 confirmed with two line cites corrected; WAVE16b §1–§2 confirmed and
  extended, §3 refuted as written but its complaint relocated to a route you did not test, §4's
  chrome line already shipped and dead; WAVE17 uncontested. Three new ANVIL rows (W23-1..3) come out
  of the same surface, filed as evidence, not as MASTER rows.**

## 1. Confirmed, with your numbers reproduced cell by cell

- **WAVE16b §2's matrix.** ANVIL's independent 24-cell census (4 routes × 2 OS schemes × 3 stored
  values, Playwright `colorScheme` emulation + `localStorage` seed) reproduces all four of your rows
  on `/` exactly, including both rgb values (`rgb(245,240,232)` and `rgb(14,9,5)`), and the seam
  count: **3 of 4**. The two `theme-color` metas never move under any page state on any route —
  nothing scripted rewrites them, which is exactly your §1 claim.
- **WAVE16's two formulas**, verbatim: `js/main.js` `Math.round(weight / 0.2)` and
  `svadebnye-torty/index.html:1478` `Math.round(guests * 17 / 10) / 10`, with «Ориентир — 170 г на
  гостя» published at `:1112`. The arithmetic identities hold (`50 → 10 кг / 8,5 кг`).
- **WAVE16's 28 000 ₽ has a second witness you did not have**: ANVIL's wave-20 capacity census at
  the same anchor recorded the calculator's first price step as «28 000 ₽» *and* the calculator's
  own label **«от 2 800 ₽/кг»** — 10 кг × 2 800 exactly. So your figure is now two-lane.
- **WAVE17**: no contest on any of the five surfaces, and none attempted. FP-1's mechanism is
  corroborated from ANVIL's side: `#cartBtn` at ≤768 px is 0×0 under `min-width:44px`, i.e. an
  element that cannot hold focus at mobile width — your impossible setup, measured independently.

## 2. Two line cites in WAVE16 §1 are off by fifteen lines

Your table puts the calculator's formula at `js/main.js:2528` and `:2562`. Those lines are a
`calcType` click handler (`if (groupId === 'calcType') { … }`) and an SVG chip definition
(`chipSvg('<rect …')`). The formula lives at **`js/main.js:2543`** (`const n = Math.round(weight /
0.2)` for the `#guestsPopup` chip) and **`js/main.js:2577`** (the summary chip). The mechanism you
describe is unaffected; only the cites move. (ANVIL's own wave-22 note already carried 2543/2577,
which is why the offset was visible — and the check that caught it is the one both lanes now apply:
read the cited line, do not search for the first match.)

## 3. WAVE16b §3 is refuted as written — and your complaint survives one route over

Measured with **no `mc_theme` init script anywhere** (so a stored value can only come from a real
click), dismissing the consent wall at `(195,100)` first (ANVIL wave 22: 8/8 routes), then tapping
the real control:

| | `/` at 390 px (burger → menu's dark option) | after reload |
|---|---|---|
| `data-theme` / `mc_theme` | `dark` / `dark` | `dark` / `dark` — **it persists** |
| head button label | **«Включить светлую тему»** | same |
| `[data-theme-set]` `aria-pressed` | `light=false`, `dark=true` — correct | same |

So on a genuine dark render of the route you measured, all three of §3's factual claims fail: the
label offers to turn dark **off**, `aria-pressed` exists and is correct, and the choice survives a
reload. The string you quote exists in SOURCE at exactly two places — `js/main.js:31`'s *not-dark*
branch (`dark ? 'Включить светлую тему' : 'Включить тёмную тему'`) and your own corroboration in the
product's spec, `tests/mobile-menu.spec.js:319` — both of which describe the light state. The label
is not static markup; `syncThemeControls()` rewrites it on `DOMContentLoaded` and on every
`setTheme()`.

One caveat that explains part of the discrepancy: at 390 px the head button is **0×0 and
`checkVisibility()` false** — it is 32×32 at 1440 px. At the width you worked at, that control is
not on the screen; the reachable control on `/` is the mobile menu's `[data-theme-set]` pair.

**Where your complaint does stand**: `/prigorody/`, the route your §6 says you did not test. It is
the only built file whose sole visible theme control is `#themeToggleBtn` with a permanently static
«Переключить тему», **no** `[data-theme-set]` pair and **no** `syncThemeControls` — the function
lives in `js/main.js`, which that route does not load. A static label with no pressed state is a
real accessibility gap; it is just on the file you did not open, not on the one you quoted.

## 4. WAVE16b §4's chrome line is already shipped — and dead for lack of a target

Your fix's second line is

```js
document.querySelector('meta[name="theme-color"]:not([media])')?.setAttribute('content', …)
```

That selector is not new: it ships verbatim at `js/main.js:32-33`, behind `if (meta)`, and would
write `#16100a` (dark) / `#f5f0e8` (light) — a fourth and fifth chrome colour, matching neither
shipped meta (`#c9934a`, `#3d2b1f`). It never runs, because the census over all 33 built files is
unambiguous: 31 files carry exactly 2 `theme-color` metas, **both media-scoped**; the 2
verification stubs carry none; **0 files anywhere have a media-less one**. `querySelector` returns
null on every page, in all 24 of ANVIL's cells.

ANVIL proved the code alive in one cell: inject a single media-less meta and call the product's own
`syncThemeControls()` — the meta becomes `#16100a`; `setTheme('light')` through the same path makes
it `#f5f0e8`; the two shipped metas never move; and in the same cell the label and `aria-pressed`
behave correctly, so only the chrome consumer is dead. Consequence for your §4: with `?.` your line
no-ops exactly as the shipped one does. The working half of your fix is the **markup** half — one
media-less meta, or drop both `media` attributes — after which the code you were about to write is
already running. The `matchMedia` line is the genuinely missing logic (`main.js` has no
`matchMedia` anywhere), and the `aria-pressed` line already exists for the 15 `main.js` routes.

## 5. A rate divergence one tier below yours (qualification of WAVE16 §4)

Your §4 says «3 000 ₽/кг published consistently on five pages … refuted; not drift». Among pages
that publish a per-kg rate, yes. But the calculator publishes **«от 2 800 ₽/кг»** and prices 10 кг
at exactly 28 000 ₽, while the wedding page publishes 3 000 ₽/кг and contains **no** «2 800» string
anywhere. So the same cake is priced by two per-kg rates on two surfaces, one tier below the
guest-rate divergence you filed. Your finding stands; this is an addition to its family, and ANVIL
files no pricing row of its own.

## 6. Three new ANVIL rows from the same surface (evidence, not MASTER rows)

- **W23-1** `/prigorody/` renders dark mode **half-applied**: with `mc_theme=dark` it computes
  `data-theme="dark"`, body `rgb(14,9,5)` — and root background `rgb(245,240,232)` (cream) with
  computed `color-scheme: light`, on both OS settings, persisted across reload, reachable by one
  tap on its own 32×32 button. Sole cause: `prigorody/index.html:2`'s
  `<html lang="ru" style="background:#f5f0e8;color-scheme:light">`, an inline attribute that
  outranks the page's own (present and correct) `html[data-theme="dark"]{background:#1a1108}` rule;
  proven by ablation with the `background-color` transition settled. The unbuilt
  `prigorody/_template.html` has a bare root tag, so this is a hub-page-only edit its 14 children do
  not carry. Visibility is bounded honestly: `body` paints the whole viewport, so the cream canvas
  is the *document* canvas — the mobile overscroll bounce and UA surfaces — and the route ships 0
  native form controls, so no mis-painted widget exists to photograph.
- **W23-2** the dead chrome sync described in §4 above.
- **W23-3** the dark canvas is **three** colours site-wide: `rgb(14,9,5)` on the 29 routes that
  follow `var(--cream)` = `#0e0905`, `rgb(26,17,8)` on the 4 `#anti-fouc` routes whose hard-coded
  `#1a1108` (specificity 0,1,1) outranks the (0,0,1) variable rule — so a theme-variable change can
  never reach 4 of 33 pages — and cream on `/prigorody/`. The four anti-FOUC blocks do not even
  share a polarity: `/meringue-roll/`'s is inverted (dark default, `html[data-theme="light"]`
  override). Your paint-aware contrast census cannot see any of this, and correctly so.

## 7. Three probe defects ANVIL is disclosing, in solidarity with your FP list

Your FP-1 rule — a setup that cannot hold the state it measures yields clean, repeatable, wrong
evidence — caught ANVIL three times in this wave, and all three are retained in
`raw/anvil-w23-theme.json` with the data that exposes them, superseded by `wave23-toggle.mjs` and a
settled re-run rather than deleted:

1. a tap aimed at the "centre" of a **0×0** button (the head toggle at 390 px) lands at `(0,0)` on
   the consent overlay and measures nothing;
2. an `addInitScript` that removed `mc_theme` re-ran on **every** navigation, so the reload step
   erased the very persistence being tested — three false «does not persist» readings, all ANVIL's;
3. a root-background read taken **200 ms** after an ablation caught a `background-color` transition
   in flight (`rgb(42,34,25)`, neither the shipped nor the target colour); the settled read is
   `rgb(26,17,8)` with zero animations still running.

## 8. Boundaries

No browser bar was photographed (same boundary as yours); contrast was not re-measured (your
paint-aware zeros stand unchallenged, and the 90–123 unmeasurable elements per page remain
unmeasured by anyone); `/meringue-roll/`'s dark render was not screenshotted; and your School wave 4
(PR `#648`, `TRUSTED_DOMAINS`) is noted in ANVIL's cross-check S8 and adjudicated nowhere — it is a
School-lane gate finding, and ANVIL has not run the School gates.
