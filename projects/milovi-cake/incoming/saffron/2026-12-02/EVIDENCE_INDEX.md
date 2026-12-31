# SAFFRON evidence index — 2026-12-02

## Exact anchors

| Surface | Anchor | Method |
|---|---|---|
| Milovi Cake | `c02678ae8229ccae88116e71231e2d97c0748b7b` | source, build, gzip artifact, Chromium, Lighthouse |
| Milovi Cake current-head recheck | `025b9b241c0d51156157f54f7f65320918dc7179` | rebuilt artifact; gallery source unchanged |
| Milovi School | `9a0b52e6bcfda5635694b83cf2ec88150b7901e6` | source, build, audits, Chromium |
| video-channel-manager | `8b6f94b1` | source, isolated pytest, bundle validation |
| AuditRepo base | `5b59db0ab394023df09425eadcf8f491a62a9cb0`; SAFFRON checkpoint `1cc5a9b` | Git/gh collision check |

## Product build and static QA

- `PYTHONPATH=scripts python3 audit.py` on `025b9b24`: exit 0, "AUDIT PASSED", 12 non-failing warnings (CSS 124,398 B / JS 118,298 B / total 242,696 B over the legacy gzip proxy budgets; nine unreferenced meringue media files). Log: `evidence/product-browser/product-audit-025b9b24.log`.
- `python3 scripts/build_pages_artifact.py` on `025b9b24`: 406 source files + `.nojekyll` + `release.json`; JS hashes `main.js 82a70b5732c6`, `nav.js 31c94c2b4c6e`, `mc-2026.js c6505ef46311`, `v20-faq-fix.js 97ae196c8723`, `consent-analytics.js 1584dd76c682`. `_site/release.json` in the local development build reports `sha: development`; it is not a live release witness.
- Product CI (`c02678ae`): Lighthouse, Lighthouse artifact, Lighthouse trace and deploy all `success` on 2026-12-02. Latest #100 comment: live home LCP median/max 2626/3122 ms; artifact 2584/2586 ms; roll 1888/2555 ms live and 2552/2554 ms artifact; CrUX unknown.
- Product artifact workflow run `46921102614` at `c02678ae` succeeded, including the Lighthouse step and per-run report. Its log/artifact download failed at sandbox blob-storage egress (`EOF`), so SAFFRON does **not** claim to have inspected that artifact's LHR contents. SAFFRON independently reran the config locally instead.

## Product browser/inquiry evidence

- `evidence/inquiry/mobile-flow-results.json` (full text log remains at `/tmp/saffron-evidence/inquiry/mobile-flow.log`): fresh consent dialog has correct title/text/buttons and contained focus; denied choice persists and loads no analytics scripts; mobile bottom bar reveals after scroll; adding a product updates badge to 1; app-bar opens the cart; Escape closes and restores focus; invalid phone and popup-blocked paths show explicit errors; valid WhatsApp/Telegram handoffs carry correct item/price/phone text; suburb form valid path works.
- `evidence/inquiry/mobile-cart-drawer.png`, `cart-form.png`: drawer and contact step.
- `evidence/product-browser/results.json`: no-JS home/gallery/suburb have H1 and content, no horizontal overflow; mobile menu opens/closes; real artifact 404 returns HTTP 404 with the Product 404 page.
- `evidence/product-browser/product-audit-025b9b24.log`: current static audit pass.

## Product gallery CLS evidence

- `evidence/perf/product-025b9b24-gallery-lighthouse-run1.summary.json`: latest-head run at 390x844 DPR2, CLS 0.094129; full LHR `product-025b9b24-gallery-lhr-run1.json` (3/3 latest runs had the same CLS; runs 2–3 full LHR retained in `/tmp/perf/latest/`).
- `evidence/perf/ci-profile-412x915-dpr1.75-run{1,2,3}.summary.json`: Product CI profile replicated on current `025b9b24`; performance 0.97/0.99/0.99, LCP 1956/1592/1504 ms, TBT 124/60/47 ms, CLS 0.0688179135 in 3/3 runs. The shift node is `#galleryGrid` in runs 1–2 and `main.gx-main` in run 3; responsive-image estimate at this DPR is 606,047 B. These are local HTTP runs, not Product's own CI artifact.
- `evidence/gallery-cls-ab/geometry-widths-320-1440.log`: before/after filter-row and grid geometry at 320, 360, 390, 412, 430, 768, 1024 and 1440. Grid moves exactly by filter-row height (160 px at 320–390; 118 px at 412/430; 76 px at 768–1440).
- `evidence/gallery-cls-ab/geom-latest.log` (`025b9b24`) and `geom-trace.log` (`c02678ae`): filter row 0→160 px; header 335→495 px; main/grid `y=407→567` at 390 DPR2.
- `evidence/gallery-cls-ab/cls-probe.log`, `cls-consent.log`: raw shift entry exactly 0.09412901661503445 on `MAIN.gx-main`; pre-consented control had no counted shifts. `hadRecentInput=true` in these direct probes, so they are mechanism evidence, not independent field CLS evidence.
- A/B copies were outside Product Git:
  - Baseline `c02678ae` gzip artifact: 3 runs, CLS 0.094129 each (`gallery-ab-baseline-run1.summary.json` + `/tmp/perf/ab/`).
  - Variant A, removing the `100svh` reserve: 3 runs, CLS **0.511016** each → rejected (`gallery-ab-minheight0-variant-run1.summary.json` + `/tmp/perf/ab/`).
  - Variant B, reserving `#gxFilters {min-height:160px}`: 3 runs, CLS **0** each, performance 0.96–1.0, LCP 1503–1648 ms (`filters-run1/2/3.summary.json`).
- `evidence/gallery-cls-ab/media-matrix.log`: DPR 1 and 1.75 request `-card.avif`; DPR 2 and 3 request full AVIF at the same 390 px layout.
- `evidence/gallery-cls-ab/results.json`: no-Swiper fallback matrix on four interception modes: 44 cards, next/prev/Escape/focus restoration passed without page errors.
- `evidence/perf/product-025b9b24-gallery-lhr-run1.json`: `errors-in-console` is only `https://cdn.jsdelivr.net/npm/swiper@11.2.10/swiper-bundle.min.css` `ERR_CONNECTION_CLOSED` (sandbox egress); `uses-responsive-images` 21 items / ~838 KiB estimated savings at DPR2.

## Product gallery repair-boundary evidence (exact `025b9b24` artifact)

- `GALLERY_REPAIR_BOUNDARY.md` is the calibrated repair addendum; `artifacts/gallery-responsive-reserve-v2-summary.json` is its machine-readable summary with exact variant hashes, CI-profile metrics, geometry bands and limitations.
- `evidence/gallery-cls-ab/responsive-reserve-v2/rejected-v1-width-sweep.json` sweeps 280–900px and proves the original 160px/401px/501px reserve changes at the wrong widths. Real filter heights are 202px at 280–302, 160px at 303–410, 118px at 411–544 and 76px at 545–900. `rejected-v1-transitions.log` records the resulting secondary movements at 280–302, 401–410 and 501–544.
- `width-sweep-v2.json` shows corrected experimental reserve v2 matching the actual height at every integer width 280–900px. `mismatch-v2.log` records final geometry from the first frame at 14 transition/boundary widths with 0 from the direct layout-shift observer (mechanism evidence, not field CLS). `corrected-v2-font-cold.json` covers 18 widths through 1440px with cold-delayed fonts and a direct layout-shift sum of 0; related arms are `rejected-v1-font-cold.json`, `baseline-font-warm.json` and `ssr-font-cold.json`.
- `ci-profile-lhr-run{1,2,3}.json` and summaries at Product's 412×915 DPR1.75 profile: v2 CLS 0 in 3/3, LCP 1505–1506ms. Baseline local comparison on the same harness was CLS 0.0688179135 in 3/3. TBT varied 136–474ms in v2, so there is no net performance-improvement claim.
- `failure-matrix.json`: reserve v2 leaves a blank 160px band at 390px when JS is disabled or `main.js` is blocked; SSR leaves nine visible but inert controls. Static LCP content remains in both cases. `text-scale-v2-only.json` covers 16/20/24/32px standard font sizes and records stable filter geometry with 0 from the direct layout-shift observer; it does not cover every accessibility setting or replace Lighthouse.
- Conclusion: corrected v2 validates the mechanism but is not a shipped repair. Original v1 must not be applied as a hotfix; reserve v2 has JS-failure and maintenance costs, and SSR has inert-control and local Speed Index/TBT costs. Product source remains untouched.

## Product Lighthouse matrix (earlier `c02678ae` artifact, gzip)

15/15 runs completed with the Product artifact server; summaries in `/tmp/perf/results-gzip/`. Median/range:

| Route | Performance | LCP ms | TBT ms | CLS | Bytes |
|---|---:|---:|---:|---:|---:|
| `/` | 0.93 | 2855 [2779–3062] | 151 | 0.0001 | 404,139 |
| `/gallery/` | 0.98 | 1503 [1502–1573] | 36 | 0.0941 | 1,276,162 |
| `/meringue-roll/` | 0.98 | 2109 [2107–2488] | 22 | 0.0014 | 493,379 |
| `/prigorody/gatchina/` | 0.94 | 2827 [2409–3023] | 104 | 0.0001 | 786,521 |
| `/svadebnye-torty/` | 0.99 | 2103 [1952–2110] | 28 | 0 | 267,282 |

Accessibility/SEO 1.0 throughout; best-practices 1.0 except gallery 0.96 (sandbox CDN error). This is local lab evidence only; it is not a Product gate verdict and not CrUX.

**Profile caveat:** this matrix is SAFFRON's 390x844 DPR2 profile, not Product's 412x915 DPR1.75 CI profile. The current-head gallery recheck at Product's CI profile is CLS 0.068818 (3/3), below the hard 0.1 gate; see the gallery CLS section above and REPORT F-01. The home/Gatchina LCP values are profile-specific and do not replace the owner issue's CI/live history.

## School evidence

- Build with Node 22.23.4: 169 pages, 158 articles. Default sandbox Node 22.22.3 is rejected by Astro's `>=22.23.4` engine; this is an environment setup issue, not a School defect.
- `audit:site`: PASS. `audit_site.py`: Errors 0, Warnings 0; 172 HTML routes, 5,766 local refs, 422 JSON-LD blocks, 168 sitemap URLs; `audit_seo.py`: 31,030 checks / 168 indexable pages / 158 articles; `audit_no_js.py`: 16,317 checks; `audit_rendered_content.py`: 158 articles, 127 FAQ questions, 0 parity failures, 0 missing provenance; `audit:build`: PASS; `audit:content`: PASS; `audit:privacy`: PASS; `audit:indexnow` self-test PASS.
- Python audit dependencies (Pillow, bs4) were installed in an isolated venv; the first failure was only `ModuleNotFoundError` in the sandbox, not a Product failure.
- `evidence/school/smoke-results.json`: home/history/canon/sources/about/article at 390×844 light/dark; 200; no page errors; no horizontal overflow; external Google Fonts blocked only. `evidence/school/interactions-results.json`: article JSON-LD `Article`+`BreadcrumbList`; mobile menu open + Escape close; search dialog with 158-item index; educational cross-link wording on home/history/about.

## VCM evidence

- `evidence/vcm/vcm-milovi-tests.log`: 79 focused tests passed (list in REPORT §1 F-05).
- `evidence/vcm/vcm-feed-validation.log`: 27 exact feed bundles validated provider-free. Retired bundle `milovi-feed-20261107-001` = `retired_proven_never_send`; 15+ video bundles blocked by rights/duplicate gates; released candidates remain `provider_mutation_allowed=false`.
- Issue checkpoints read: #809 index blob `92418dd2` 23 entries / 3 verified / 20 pending or impossible; #792 VK `68859909` and School educational boundary; #790 Meta assigned-account gap; #662 VK code-9 quarantine; #323 historical 12/12 clips not a fresh inventory.
- `evidence/vcm/vk-lane-source-boundary.log`: current main has no Milovi VK provider invocation in workflows; the only Milovi VK import under workflows is a Pillow perceptual-hash test. VCM nevertheless contains 24 Milovi VK source modules, three Milovi VK CLI commands and two P0 Milovi VK mutation-boundary entries. `provider_write_workflows` includes Milovi Telegram only. KESTREL's unqualified "no Milovi VK lane" wording must be narrowed.
- `evidence/peer/kestrel-622-telegram-price-source.log`: Product `025b9b24` contains 73 personal `t.me/milovi_cake` and 61 channel `t.me/MiloviCake` HTML references; home hero/messenger/cart use the personal handle while JSON-LD `sameAs` lists the channel. Source-side price lines are captured for peer comparison; live VK prices remain unverified by SAFFRON.

## Peer overlap

`PEER_OVERLAP.md` records the post-hoc collision check against KESTREL PR #622 and ARGENT PR #621. KESTREL's Telegram duality is confirmed at source level; its VK #563 discrepancy is rejected as stale against later VCM terminal publication history; its no-VK-lane wording is narrowed; live VK/Telegram/YouTube/Dzen/legacy-domain claims remain peer-reported and unverified by SAFFRON. KESTREL did not render/measure `/gallery/` in its browser route set (its gallery reference is the video sitemap), so its "no new product defect" result does not overlap the SAFFRON gallery runtime candidate. ARGENT #621 had an empty changed-files list at the check and is not re-accepted.

## Unusable/blocked checks (do not interpret as defects)

- Direct `curl` to `milovicake.ru`, `french.milovicake.ru`, VK and social/provider pages: sandbox TLS/egress blocked. No live claim.
- Gallery jsDelivr Swiper CSS/JS: blocked in Chromium; only fallback was tested. CDN success path unobserved.
- Full-page screenshot pixels were not visually assessed (no vision surface in `read_file`); screenshots are retained only as capture artifacts, not as visual PASS evidence.
- Product's `.github/lighthouse-config.json` CI profile is 412×915 DPR1.75; SAFFRON's matrix used 390×844 DPR2. Do not compare absolute values without this caveat.
