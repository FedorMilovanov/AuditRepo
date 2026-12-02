# 03 — Desktop LCP attribution candidate: hero `<img>` never becomes an LCP candidate

Class: **research candidate** (measurement-level). Reproduced locally, root-caused by
elimination; **product impact unproven** (CI/production measure mobile; desktop field
LCP element identity unknown; no CrUX/GSC access).

## Observation (Chromium 153.0.8010.0, 1440×900, local static serve of `main@c02678ae`)

Buffered `largest-contentful-paint` observer sees exactly two entries on `/`:

| profile state | entry 1 | entry 2 (final LCP) |
|---|---|---|
| fresh profile (consent wall open) | `HEADER#siteHeader` 7 440 px² @ ~180 ms | `P#mc-consent-description` 42 224 px² @ ~430 ms |
| `localStorage['milovi_analytics_consent_v1']='denied'` (wall hidden, `overlay.hidden=true`) | `HEADER#siteHeader` 7 440 px² @ ~190 ms | `H1.hero-title` 38 760 px² @ ~430 ms |

In **neither** state does the hero image become a candidate, although at measurement time it
is: `complete:true`, `naturalWidth:1440`, computed `opacity:1`, `animation-name:none`,
`transform:none`, `filter:none`, painted (visible in
`shots/anvil-home-desktop-1440-first-visit.png` behind the blurred consent wall), displayed
1440×900 inside `.hero{min-height:100vh}` → in viewport.

## Hypotheses eliminated by experiment

1. **Consent overlay occlusion/backdrop-filter** — eliminated: with the overlay `display:none`
   (stored `denied`) the hero is still not a candidate (final LCP becomes `h1.hero-title`).
2. **Opacity/animation/transform hiding at paint time** — eliminated: computed styles above;
   Ken Burns (`heroKenBurns`) only applies with `.hero--motion-ready`, absent at measure time.
3. **Image not loaded** — eliminated: `complete:true, naturalWidth:1440`.

## Hypotheses falsified by controlled experiments (wave 2 update, 2026-12-02)

| # | hypothesis | experiment | result |
|---|---|---|---|
| 1 | consent overlay occlusion / backdrop-filter | stored `denied` profile (overlay `display:none`) | falsified — hero still absent from LCP |
| 2 | `loading="lazy"` deferral | A/B scratch copy with the attribute removed, same harness (`raw/anvil-ab-lazy-desktop.json`) | falsified — entries identical (HEADER → H1), hero `loading:auto`, still no IMG candidate |
| 3 | opacity/animation/transform/filter at paint time | computed-style dump at +3.5 s | falsified — all neutral (`opacity:1`, `animation:none`, `transform:none`, `filter:none`) |
| 4 | `contain` on the hero container (computed `contain: layout style` on `#heroPhotoBg`) | minimal-repro matrix: `layout style` / `layout` / `style` / none (`raw/anvil-minimal-contain-matrix.json`) | falsified — IMG is an LCP candidate in **all four** minimal variants |

Minimal-repro control: the same geometry (abs `inset:0` img in `overflow:hidden` box, `::after`
gradient overlay, Ken Burns animation, `contain` values) on a bare page **does** report the IMG
as an LCP candidate (1 270 208 px²) in Chromium 153.0.8010.0 — so the suppression is caused by a
site-specific combination not yet isolated. Remaining suspects for the next witness:
the `<picture>` + `<source media>` selection chain with `preload as=image type=image/avif`,
and the JS-added `.hero--visible` / `.hero--motion-ready` class timing (class-mutation timeline
captured empty after init, i.e. the classes land before or without observable mutation — needs
a parse-time observer).

## Resolution status

Phenomenon: **verified** (both consent states, reproducible). Root cause: **open**, narrowed to
site-specific markup/CSS/JS combination; four candidate mechanisms falsified. Impact boundary
unchanged: measurement/telemetry only (desktop LCP blind to the hero photo); mobile budget lane
unaffected (mobile LCP = eager poster, `01` R1). Disposition: WORK_QUEUE research item with the
bisection recipe above; **not** a MASTER row; no product change proposed by ANVIL.

## Exact reproduction (isolated)

```bash
# serve exact source
python3 -m http.server 8080 --bind 0.0.0.0   # in a clone of main@c02678ae
# headless Chromium 153 + playwright; addInitScript registers buffered LCP observer;
# variant B sets localStorage['milovi_analytics_consent_v1']='denied' before page scripts.
```

Script inputs preserved in `raw/lcp-runs-2026-12-02.json` (runs R1–R3) plus the two desktop
variants described above (values quoted in the table).

## Why this matters / does not matter

- It **does not** change the CI mobile budget (`formFactor: mobile`), where the LCP element
  is the eager poster (`01`, R1).
- It **does** mean any desktop LCP monitoring (field or lab) measures the consent text or the
  H1, i.e. desktop “LCP” is blind to the heaviest desktop paint. If the owner ever extends
  budgets to desktop, this attribution gap must be understood first.
- Suggested disposition: **WORK_QUEUE research item** (bounded A/B), not a MASTER row.
