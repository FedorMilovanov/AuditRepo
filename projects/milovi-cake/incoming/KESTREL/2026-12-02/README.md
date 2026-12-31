# KESTREL — Milovi Galaxy Omega Deep Audit, Wave 1
- Audited anchor (SHA / artifact / live snapshot): `FedorMilovanov/Milovi_Cake@025b9b241c0d51156157f54f7f65320918dc7179`

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (primary); milovi-school and Video Channel Manager (secondary, read-only)
- **Product anchor:** `FedorMilovanov/Milovi_Cake` `main@c02678ae8229ccae88116e71231e2d97c0748b7b` (2026-12-02T15:06:11Z)
- **VCM anchor:** `FedorMilovanov/video-channel-manager` `main@8b6f94b1` (2026-12-02)
- **Milovi School anchor:** `FedorMilovanov/Milovi_School` `main@9a0b52e6` (2026-11-28)
- **Production:** `https://milovicake.ru/` (live-probed 2026-12-02); `https://french.milovicake.ru/` (live-probed 2026-12-02)
- **Method:** source-level read-only analysis at the anchor above + live read-only probes + isolated headless Chromium (local serve of the exact anchor source). No product files modified; no provider writes; no test orders/messages sent.

## What this package contains

| File | Subject |
|---|---|
| [01-cross-platform-identity.md](01-cross-platform-identity.md) | Cross-platform identity/naming inconsistencies: Telegram handle duality, VK price contradictions, stale legacy domain, assortment mismatches |
| [02-vcm-vk-gap.md](02-vcm-vk-gap.md) | Video Channel Manager has no Milovi VK lane; VK wall is manual; VCM record ≠ publication record; VK Video dormancy |
| [03-telegram-reserve.md](03-telegram-reserve.md) | Telegram 15-video review reserve with elapsed windows; ledger state; last public post 24 Nov |
| [04-youtube-dormancy.md](04-youtube-dormancy.md) | YouTube dormancy (last upload 29 Nov 2025) and content-scope contamination |
| [05-suburb-uniqueness.md](05-suburb-uniqueness.md) | Suburb-page uniqueness/overlap evidence; uniqueness-gate stress test; all static checks clean |
| [06-anchor-reverification.md](06-anchor-reverification.md) | Stale-anchor note: all prior AuditRepo evidence is anchored to `8c67865d` (2026-11-21); re-verification results at `c02678ae` |
| [07-visual-browser-evidence.md](07-visual-browser-evidence.md) | Browser readiness, screenshots, and the verified absence of visual defects on tested surfaces |
| [shots/](shots/) | Curated screenshots (390px and 1440px) of home, wedding, suburb, catalog, reviews |
| Cross-project | `projects/milovi-school/incoming/KESTREL/2026-12-02/` — School corpus, indexability, Cake↔School synergy (secondary to this wave) |

## Headline results

**No new product defect was proven in the website itself.** At `c02678ae` the site passes its own contract gates (`faq_contract`, `release_contract`, `a11y_static`, `sync_prigorody_sitemap --check`, `check_prigorody_idempotent`), its `audit.py` is green modulo known WARN-only gzip proxies and sparse-checkout artifacts, and headless-Chromium inspection of home / wedding / suburb / catalog / reviews found no console errors, no failed requests, and no visual defects. The suburb uniqueness gate is not a false-green (story-collapse stress test fails as it should).

**The substantive findings are in the cross-platform identity and media-operations layer**, where the website is not the source of truth:

1. **Telegram handle duality (candidate BUG / OWNER DECISION).** The site links `t.me/milovi_cake` (the owner's *personal* account) 73 times across pages and `t.me/MiloviCake` (the canonical channel) 61 times; `sameAs` lists only the channel. The VK community description also links the personal account. Product docs do not acknowledge the discrepancy.
2. **VK price contradictions (candidate BUG).** VK Market prices disagree with the site on 5 of 7 products; the VK community description states a third price ("от 2700 р. за кг" vs site 2 800 ₽/кг). VK Market also sells a "Торт в размере МИНИ" that does not exist on the site.
3. **Stale legacy domain (candidate BUG).** `milovi-cake.clients.site` (Yandex-generated) is still live and still linked from YouTube descriptions and 2024 Telegram posts. Not acknowledged in product docs.
4. **VCM Milovi VK gap (SYSTEM ROOT candidate).** There is no VCM VK workflow or ledger for Milovi; the VK wall is published manually (posts 563–580, 7 Nov → 2 Dec). A VCM editorial record claims a VK post was never attempted, yet the post is live — VCM is not the VK publication record.
5. **Telegram reserve elapsed (OPPORTUNITY / process).** 15-video review reserve windows (8–22 Nov) have elapsed; only 3 of 23 ledger entries are published/verified; last public post 24 Nov.
6. **YouTube dormancy + scope contamination (OPPORTUNITY).** Last upload 29 Nov 2025; the channel hosts non-cake content (10-hour gorilla video) whose description links the legacy domain.
7. **Dzen scope contamination (OPPORTUNITY).** Personal/travel content (Moscow Metro, Moscow-City) under the cake brand; 15 subscribers; last article ~8 months ago.

## Classification guidance for integrators

- Items 1–3 are **current, reproducible inconsistencies** between the canonical site and public surfaces. They are not in the website's own contract gates, so they are invisible to CI. Recommend: confirm with the owner which Telegram handle is canonical for public links, then align VK description, VK Market prices, and legacy-domain references. Do **not** add Rutube anywhere (standing prohibition).
- Item 4 is a **system root cause** for the "VK underused" hypothesis: the automation that exists (VCM) has no Milovi VK lane, so VK cadence depends entirely on manual posting. Any VK automation proposal must first resolve the quarantined shared VK token (VCM #662) and the missing reviewed community key for community 68859909.
- Items 5–7 are **opportunities**, not defects. They require owner/editorial decisions, not engineering fixes.

## What was NOT verified (access limits, not absence of problems)

- No Search Console / Yandex Webmaster / analytics access — no traffic, position, or conversion claims are made.
- No authenticated VK API access (shared token quarantined; no reviewed Milovi community key) — VK counts are from public wall/video pages only.
- No Firefox/WebKit/physical-device testing — Chromium only, emulated viewports.
- Field (CrUX) performance data not available — `MC-MOBILE-PERF-BUDGET-001` remains as-is; this package neither confirms nor refutes it beyond re-running the static gates.
- Milovi School was probed at the homepage level only; no deep corpus audit in this wave.

## Reproduction

All source checks were run against a read-only sparse clone at `c02678ae` (scratch, not committed). Browser evidence was captured from a local HTTP serve of the same anchor with `img/` and `fonts/` materialized, using `@sparticuz/chromium@153.0.0` + `playwright@1.64.1` isolated under `/tmp/arena-browser` (never in the product `package.json`). Screenshots are in [shots/](shots/).
