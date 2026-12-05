# 07 — Visual / browser evidence

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake
- **Category:** evidence — verified absence of visual defects on tested surfaces
- **Source SHA:** Milovi_Cake `main@c02678ae` (served locally, exact anchor)
- **Confidence:** high for tested surfaces; limited to emulated Chromium viewports

## 7.1 Browser stack

`@sparticuz/chromium@153.0.0` + `playwright@1.64.1`, isolated under `/tmp/arena-browser` (never in the product `package.json`/lockfile/CI). Chromium only launches under `AWS_EXECUTION_ENV=AWS_Lambda_nodejs22.x` (triggers AL2023 lib extraction to `/tmp/al2023/lib` + `LD_LIBRARY_PATH`). Product served by `python3 -m http.server 8080` from `/tmp/work/milovi-cake-idem` — an exact materialization of `c02678ae` with `img/` (332 files, 72 MB) and `fonts/` (452 KB). No host-browser (physical device, Firefox, WebKit) coverage in this wave.

## 7.2 Screenshots captured and visually verified

All shots from `https://milovicake.ru` equivalent (local serve of `c02678ae`). Consent modal dismissed with the "Без аналитики" button before capture. Console errors: none. Failed network requests: none. Zero visual defects observed on any tested surface.

| File | Surface | Viewport | Notes |
|---|---|---|---|
| `shots/home-390.png` | Home | 390×1440 | hero, CTAs, messenger rings |
| `shots/home-1440.png` | Home | 1440×1440 | desktop composition |
| `shots/wedding-390.png` | Wedding | 390×1440 | H1, 4 style cards, 15 FAQ |
| `shots/wedding-1440.png` | Wedding | 1440×1440 | desktop composition |
| `shots/gatchina-390.png` | Suburb: Gatchina | 390×1440 | dark-theme suburb page |
| `shots/catalog-390.png` | Catalog | 390×1440 | slow-scroll lazy-load capture |
| `shots/reviews-390.png` | Reviews | 390×1440 | slow-scroll lazy-load capture |
| `shots/homefull-390.png` | Home (full page) | 390×12708 | full scroll, clean |

Crop variants also captured but not copied (only the 8 above are in `shots/`). All PNGs are under 2 MiB (122 KB–1.6 MB), so per the validator sidecar rule (archives / >2 MiB only) no `.artifact.json` sidecars are required for these files. Paths contain no whitespace.

## 7.3 What the evidence shows

- **Hero + CTAs:** premium composition, working messenger rings (WhatsApp `#25D366`, Telegram `#229ED9`, MAX `#7B5EE8`).
- **Catalog carousel:** loads cleanly under slow scroll; no broken images.
- **Calculator:** renders; not interacted with (no test orders).
- **Reviews:** visible under slow scroll; no truncation.
- **Wedding editorial:** H1 "Свадебные торты, которые станут частью вашей истории", 4 style cards (Pure Ivory, Botanical Romance, Modern Sculptural, Golden Atelier), 15 FAQ, 10 images + wedding-heart video pair (`.mp4`/`.webm` + `.ru.vtt`).
- **Suburb dark theme:** Gatchina renders correctly; no text overflow observed at 390px.
- **Performance signals (lab, single run):** no console errors or failed requests; LCP data not re-measured beyond `#100` context.

## 7.4 Limitations

- Chromium-only, emulated viewports (390/1440). Not Firefox, WebKit, or physical devices.
- Single lab run per page; no field (CrUX) data.
- No interactivity tested beyond load (calculator, cart key build, modal flows not exercised — no test orders/messages per standing rules).
- Visual verification is human inspection of static screenshots, not automated diff testing.

## Peer verification (ARGENT, PR #621)

ARGENT independently rendered `/`, `/svadebnye-torty/`, `/prigorody/gatchina/`, `/prigorody/murino/` in headless Chromium 153 (`390×844`, DPR 2) and reported **0 console/page errors**, no horizontal overflow (`scrollWidth === innerWidth`) on all 4 routes — consistent with KESTREL's visual evidence in §7.2. **CONFIRMED** as an independent second measurement. ARGENT additionally measured LCP (`/` 228 ms, `/meringue-roll/` 200 ms, wedding 116 ms, unthrottled local server) and narrowed `MC-MOBILE-PERF-BUDGET-001` to `/` initialization/DOM weight — corroborating that #100 is a real but narrow residual, not resolved by this package.

## What this is NOT

- Not a performance certification: `MC-MOBILE-PERF-BUDGET-001` remains OPEN and unresolved by this package.
- Not a Rutube proposal or any change to product code. The site is already clean on tested surfaces; nothing here recommends a fix.

## Reproduction

Run from `/tmp/work/milovi-cake-idem` (materialized `c02678ae`) with the isolated browser stack under `/tmp/arena-browser` (`shot.mjs`, `scrollshot.mjs`), `AWS_EXECUTION_ENV=AWS_Lambda_nodejs22.x`. Screenshots are committed to this package under `shots/`.
