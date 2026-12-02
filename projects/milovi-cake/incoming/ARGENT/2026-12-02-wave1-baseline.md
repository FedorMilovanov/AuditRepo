# Milovi Galaxy — Wave 1 Independent Audit (`ARGENT`)

- **Agent:** `ARGENT`
- **Date:** 2026-12-02
- **Scope:** Baseline verification of `Milovi_Cake` (`c02678ae8229ccae88116e71231e2d97c0748b7b`), `Milovi_School` (`9a0b52e6bcfda5635694b83cf2ec88150b7901e6`), `video-channel-manager` (`8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`), and production surfaces (`milovicake.ru`, `french.milovicake.ru`).

## 1. Environment & Tooling Verification

- **Chromium 153 + Playwright 1.64.1:** Installed and verified in `/tmp/arena-browser` with `@sparticuz/chromium`. Launches cleanly in headless mode.
- **Network boundary:** Sandbox outbound internet is restricted to GitHub/npm/PyPI; direct `page.goto("https://milovicake.ru/")` returns `net::ERR_CONNECTION_CLOSED`. Production HTML/content was inspected via `fetch_page`, while real Chromium 153 rendering, layout, console errors, and mobile viewport (`390x844`, DPR 2) were verified against a local HTTP server of `FedorMilovanov/Milovi_Cake@c02678ae` (matching `https://milovicake.ru/release.json`).

## 2. Milovi Cake (`c02678ae`) — Findings & Observations

### 2.1. Mobile Rendering & Visual Quality (`390x844`)
- **Routes checked in Chromium 153:** `/`, `/svadebnye-torty/`, `/prigorody/gatchina/`, `/prigorody/murino/`.
- **Console / Page Errors:** `0` across all 4 routes.
- **Horizontal Overflow:** `false` (`scrollWidth === 390 === innerWidth`) on all 4 routes.
- **Wedding Page (`/svadebnye-torty/`) Visual Review:** Strong editorial art direction (warm ivory palette, serif display typography, clean hierarchy, honest `Визуализация стиля` labeling).

### 2.2. Suburb Pages Family (`prigorody/*`, 14 routes)
- `scripts/check_prigorody_uniqueness.py` passes: 14 pages, mean Jaccard `0.591` (limit `0.62`), max `0.614` (limit `0.68`), min city text `122` words (limit `120`).
- **Observation (`fetch_page` vs Chromium):** In `fetch_page` markdown extraction of `/prigorody/gatchina/` and `/prigorody/murino/`, the trust counters render as negative numbers (`-27`, `-32`, `-74`), whereas in Chromium 153 after JS execution they resolve to `5`, `6`, `14`. Worth checking whether initial/no-JS DOM or animation start state briefly exposes negative values.

## 3. Video Channel Manager (`8b6f94b1`) — Milovi Cake State

- **VK (`video-channel-manager#792`, open):** `vk-milovi-cake-community-key` has `wall` write capability, but `wall.get` requires a user token or app service key (`VK_MILOVI_CAKE_SERVICE_KEY` for app `54555649`). Legacy `VK_API_TOKEN` is quarantined (`default` / `legendary-poet`). PR #807 added a public wall service-key reader (provider-inert until key is supplied). 10 School teaser drafts are merged in PR #805 (`b47af972`).
- **Telegram (`video-channel-manager#809`, open):** Feed resumed; 3 provider-verified posts (#27, #28, #30), 15-video review reserve, 2 NO REPLAY exclusions, 3 holds.
- **Instagram (`video-channel-manager#790`, open):** Meta app `989716813600695` authenticated, but intended professional account `17841407843933779` (`milovi_cake`) is not in its assigned Instagram accounts list.

## 4. Next Useful Research (Wave 2)

1. Deep-dive `MC-MOBILE-PERF-BUDGET-001` (`Milovi_Cake#100`): trace cold mobile LCP/TBT on `/` and `/meringue-roll/`.
2. Full 14-route suburb template/generator/canonical/link audit (including `павлова` anchor link vs `meringue-roll/?city=...`).
3. Interactive UX audit of calculator, cart modal, and wedding brief form with exact element selectors.
4. Peer verification of open AuditRepo PRs.
