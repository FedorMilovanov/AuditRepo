# 03 — Telegram: the 15-video review reserve with elapsed windows

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (media operations)
- **Category:** OPPORTUNITY (process) — not a defect
- **Source SHA:** VCM `main@8b6f94b1` (ledger `state/milovi-cake-telegram@8a5bea9f`)
- **Confidence:** high (ledger read directly)

## Summary

The Milovi Telegram ledger holds 23 entries. Only 3 are published/verified. The other 20 are pending/impossible, of which **15 form a video review reserve whose publication windows (8–22 Nov 2026) have now elapsed.** The channel's last public post was 24 Nov. The reserve is not lost, but it is stale: the windows it was scheduled against have passed, and the channel has been silent for 8 days.

## Ledger state (from `docs/operations/current-state.md`, 1 Dec 2026)

| State | Count | Detail |
|---|---|---|
| `published/verified` | 3 | #27 Paris-Brest, #28 history article, #30 Books (3D cake) |
| `pending/impossible` | 20 | see breakdown |
| `may_exist` | 0 | — |

The 20 pending/impossible entries break down as:

| Group | Count | Detail |
|---|---|---|
| 15-video review reserve | 15 | windows 8–22 Nov 2026 — **elapsed** |
| NO REPLAY source exclusions | 2 | `20261108-001` → #30, `20261117-002` → #27 |
| Holds | 3 | `20261121-002`, `20261125-001`, `20260821-001` |

## Live channel confirmation

`fetch_page https://t.me/s/MiloviCake` (public history, Aug 2024 → 24 Nov 2026):

- Newest message is **#30 (24 Nov 2026)**, 3D cake «Книги», 6 views.
- #29 (7 Nov) history article — carries `?utm_source=chatgpt.com` (see 01 §1.5).
- #27 (6 Nov) Paris-Brest.
- #28 is not visible in the public preview (consistent with a non-video post or a preview limit — not treated as missing).
- Older posts (2024) link YouTube Shorts, VK Clips, and the legacy `milovi-cake.clients.site`.

The live channel matches the ledger's 3 published/verified entries. No discrepancy here (unlike VK, §02.3).

## The elapsed-window problem

The 15-video reserve was scheduled against 8–22 Nov windows. Those windows have passed. The question is not whether the videos exist — they are in the reserve — but whether the **editorial intent** behind the windows still holds:

- Were the windows tied to specific dates/events that have passed?
- Are the videos still timely, or have they aged out?
- Does the owner still want them published, or were they superseded by the manual VK cadence?

This is an **editorial decision**, not an engineering fix. The automation (single supported writer `milovi-telegram-feed-publisher.yml`) is intact; what is missing is a decision on the stale reserve.

## Cadence context

| Platform | Last activity | Cadence |
|---|---|---|
| VK wall | 2 Dec 2026 ("7 h ago") | ~16 posts / 26 days, manual |
| Telegram | 24 Nov 2026 (#30) | silent 8 days |
| YouTube | 29 Nov 2025 | dormant ~1 year (see 04) |
| Dzen | ~8 months ago (article) | dormant (see 04) |

Telegram is the **only automated platform**, and it is the one that has gone quiet — because its content reserve expired. VK is active only because the owner posts manually. The automation/incentive structure is inverted: the platform with automation has no fresh content; the platform with fresh content has no automation.

## Proposed direction

1. **Owner/editorial review of the 15-video reserve**: publish, re-window, or retire. Do not auto-reactivate elapsed jobs (standing prohibition on reactivating expired jobs without authorization).
2. **Reconcile the reserve against the VK wall**: many of the reserve videos may already exist as VK Clips (the wall is full of product clips). Cross-posting decisions should use the VCM state model (`READY_NOT_PUBLISHED`, `POSSIBLE_MATCH`, `DUPLICATE_CONFIRMED`), not title matching.
3. **Decide the Telegram cadence**: if the channel is meant to be active, the reserve needs fresh windows; if it is a quiet archive, that should be explicit.

## What this is NOT

- Not a claim that the Telegram automation is broken. The 3 published/verified entries prove the lane works.
- Not a request to publish the reserve. No provider writes are proposed or authorized.
- Not a claim that all 15 videos must be published. Editorial suitability, rights, and timeliness are owner decisions.

## Relation to existing findings

The 2 NO REPLAY exclusions and 3 holds are correctly recorded in the ledger and are not findings. The elapsed windows are the only new information: the reserve's scheduling assumptions are now stale.
