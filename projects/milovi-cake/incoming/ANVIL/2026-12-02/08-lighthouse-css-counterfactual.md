# 08 — Lighthouse counterfactual on the exact Pages artifact: non-blocking CSS *worsens* mobile LCP

Class: **verified lab experiment** (W3-artifact + W4-browser-runtime), second-witness calibration
for `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`). **Measurement only — no product change proposed.**
Raw: `raw/anvil-lighthouse-cf-summary.json` (selected audits + full throttling config identity).

## Harness

- Artifact: `npm run build:pages` at Product `main@c02678ae…` → `_site` (406 files + `release.json`),
  served with the Product's own `scripts/serve_pages_artifact_h2.mjs` over HTTP/2 + self-signed
  loopback cert (same fixture style as `.github/workflows/lighthouse-artifact.yml`).
- Lighthouse **12.8.2** (CLI), `formFactor: mobile`, `throttlingMethod: simulate`
  (rtt 150 ms / 1638.4 kbps / CPU×4 — identical to CI), screen 412×823@1.75 (LH12 default;
  CI uses 412×915@1.75 — the only harness delta, labelled).
- Browser: Chromium 153.0.8010.0 via `CHROME_PATH` (same binary family as all ANVIL probes).
- n=1 per variant (lab directional evidence; CI remains the n=3 gate).

## Results on `/`

| variant | FCP | **LCP** | TBT | CLS | bytes | perf score |
|---|---:|---:|---:|---:|---:|---:|
| baseline (7 blocking stylesheets, as shipped) | 1658 ms | **2333 ms** | 58 ms | 0.0016 | 401 364 B | 0.98 |
| CF: 6 sheets → `media="print" onload="this.media='all'"` | 1507 ms | **3157 ms** | 524 ms | – | 460 160 B | 0.55 |

## Interpretation (why the naive lever fails)

1. **Baseline calibration:** ANVIL single-run LCP 2333 ms reproduces the CI artifact median
   (2327 ms, n=3, per MASTER) within 6 ms on an independent toolchain → the residual's numbers
   are harness-stable; the CI *warning* (3157 ms) belongs to the live-URL workflow variant, and
   the budget breach is a **variance/median boundary** problem (2327–2520 spread), not a collapse.
2. **CF regression mechanism:** the mobile LCP element is the `.hero-art` poster, whose visibility
   and geometry are *defined by the blocking CSS* (`.hero-art{display:none}` + the ≤768 px block in
   `final-fixes.css`). Deferring the sheets paints an unstyled DOM earlier (FCP −151 ms) but delays
   the poster's qualifying paint (+824 ms), and forces a full restyle/relayout against hydrated JS
   (TBT +466 ms). Byte weight also rises above the product's own CI cap (460 160 > 438 272 B).
3. **Consequence for the repair lane:** "split/defer the CSS chain" is a **falsified direction** for
   the mobile LCP budget. Remaining plausible levers (untested here, listed for the owner lane):
   prune dead CSS bytes at source (the 116.6 KB gzip chain of `02`), reduce poster bytes, or
   server/edge-side gains — each must keep the poster's CSS-defined geometry render-critical and
   must re-run the n=3 artifact gate plus `total-byte-weight` assert.

## Boundaries

- No Product file modified: the CF copy lives in `/tmp/_site-cf` (throwaway), generated from the
  built artifact, never committed.
- Does not close or narrow `MC-MOBILE-PERF-BUDGET-001` by itself: field CrUX p75 remains unproven
  (no access); this experiment only removes one wrong repair direction and calibrates the harness.
