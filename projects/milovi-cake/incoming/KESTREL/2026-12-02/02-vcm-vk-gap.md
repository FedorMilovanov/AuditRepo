# 02 — Video Channel Manager: the Milovi VK gap

- **Agent:** KESTREL
- **Date:** 2026-12-02
- **Project:** milovi-cake (media operations)
- **Category:** SYSTEM ROOT candidate (root cause of "VK underused")
- **Source SHA:** VCM `main@8b6f94b1`; Milovi_Cake `main@c02678ae`
- **Confidence:** high for the structural gap; medium for the publication-record discrepancy (see 2.3)

## Summary

The owner's hypothesis is that VK is underused and media potential is unrealized. The structural reason is now clear: **the Video Channel Manager has no Milovi VK lane at all.** Every Milovi workflow in VCM is Telegram. The VK wall is published manually by the owner, and VCM's own editorial record of a VK post is contradicted by the live wall. Until a VK lane exists (and the credential problem is solved), VK cadence depends entirely on manual posting.

---

## 2.1 No VCM Milovi VK workflow or ledger exists

**Observation.** The 8 Milovi-related workflows in VCM (`.github/workflows/`) are **all Telegram**:

- `milovi-telegram-feed-publisher.yml` (the only supported Milovi writer)
- `milovi-telegram-quality.yml`
- `milovi-telegram-reconcile.yml`
- `milovi-telegram-target-discovery.yml`
- `milovi-telegram-video-artifacts.yml`
- `milovi-telegram-video-source-probe.yml`
- two retired `workflow_dispatch`-only due workflows

There is no `milovi-vk-*` workflow, no VK ledger, no VK state ref. The only Milovi state ref is `state/milovi-cake-telegram@8a5bea9f`. By contrast, other projects in VCM do have VK lanes (e.g. the lordchrist community key `vk-lord-god-community-key` for community 60805374).

**Verification.** `git ls-tree` of VCM at `8b6f94b1`; `grep -ril milovi` over the checked-out scope; `docs/operations/current-state.md` (1 Dec 2026) describes only the Telegram ledger for Milovi.

**Impact.** The automation that exists for Milovi media covers exactly one platform (Telegram). VK — the priority platform per the mission — has zero automation. This is the root cause behind the "VK underused" hypothesis: it is not that automation is failing, it is that **no VK automation was ever built for Milovi.**

---

## 2.2 The VK wall is active but entirely manual

**Observation.** The VK community wall (`m.vk.com/milovi_cake`, community 68859909, 1.1K followers) is **active**: posts 563–580 from 7 Nov to 2 Dec 2026 (~16 posts in 26 days), alternating product clips (bento, heart cake, anniversary cake, 3D capybara, cupcakes, dragon cake, mini cake) with Milovi School article promos. Most product posts link VK Market products.

**Verification.** `fetch_page https://m.vk.com/milovi_cake` (chunks 0–3). Post 563 (7 Nov) is the history article; post 580 is "7 h ago" (chocolate-tempering School post).

**Impact.** The cadence is real but fragile: it depends on the owner posting manually. There is no queue, no schedule, no recovery, no deduplication, no postcondition verification for VK. If the owner stops, VK stops.

---

## 2.3 VCM's VK record is not the publication record

**Observation.** `content/editorial/milovi-cake/history-vk-20261108-1400.json` records an owner-authorized VK wall post for 8 Nov 14:00 MSK using alias `vk-milovi-cake-community-key`, with:

- `provider_write_attempts: 0`
- `verified_vk_post_id: null`
- `never_auto_retry_after_unknown: true`

Yet the live wall shows the history article published as **post 563 on 7 Nov** — a day *before* the scheduled slot, and with a verified post ID that VCM does not know about.

**Verification.** VCM file read at `8b6f94b1`; live wall post 563 observed via `m.vk.com/milovi_cake`.

**Impact.** VCM's record and reality disagree. Either the post was published manually outside VCM (most likely), or VCM's write tracking missed it. Either way, **VCM cannot be trusted as the VK publication record for Milovi.** Any future VK automation must reconcile against the live wall, not against VCM's ledger, or it will double-post.

**Confidence note.** The discrepancy is proven; the mechanism (manual post vs missed tracking) is not. This is recorded as a discrepancy to reconcile, not as a proven VCM bug.

---

## 2.4 VK Video (long-form) is dormant; Clips are the live format

**Observation.** `vkvideo.ru/@milovi_cake` (VK Video channel for community 68859909):

- **Long-form Videos:** newest upload "2 years ago" (1:50 promo, 656 views). The catalogue is 2022–2024 era content.
- **Clips:** active (the wall clips are the current format).

**Verification.** `fetch_page https://vkvideo.ru/@club68859909` (4 chunks).

**Impact.** The long-form VK Video surface is a graveyard of 2–3-year-old uploads. The owner's video potential on VK lives in Clips, which are posted manually to the wall. There is no long-form VK Video strategy and no VCM lane to support one.

---

## 2.5 The credential blocker

**Observation.** The shared VK user token (`legendary-poet`/`default`) is **quarantined** (VCM issue #662) for all projects. The only reviewed community key is `vk-lord-god-community-key` for community **60805374** (lordchrist, wall only). There is **no reviewed community key for Milovi community 68859909.**

**Verification.** `docs/operations/vk-credential-quarantine.md`; `docs/operations/current-state.md`; `docs/operations/project-identity-registry.md` at `8b6f94b1`.

**Impact.** Even if a Milovi VK lane were built, there is currently no authorized credential to run it. This is a hard blocker that must be resolved first. (This audit does not use, request, or bypass any VK credential.)

---

## Root cause statement

The "VK underused" problem is not a content problem (the wall is active) and not an automation-failure problem (there is no VK automation to fail). It is a **structural gap**: VCM was built for Milovi Telegram only, the VK credential for the Milovi community was never provisioned/reviewed, and the shared VK token is quarantined. The result is a manual-only VK presence whose publication record lives outside the system that is supposed to track it.

## Proposed direction (no new machinery)

1. **Provision and review a Milovi community key** for community 68859909 (resolves the #662 blocker for Milovi specifically). Owner/operations action.
2. **Reconcile VCM's VK record against the live wall** before any automation: backfill post IDs 563–580 so a future lane does not double-post. (Read-only reconciliation; no provider writes.)
3. **Decide the VK lane scope** using the existing VCM patterns (single-writer, protected state, postcondition verification) — do not build a parallel VK uploader. The canonical mechanism to extend is VCM itself.
4. **Decide the long-form VK Video question**: revive it, or explicitly retire it and treat Clips as the VK video format.

## What this is NOT

- Not a proposal to build a new VK uploader, scheduler, or registry in AuditRepo. The mission explicitly forbids a parallel ledger; any lane belongs in VCM.
- Not a claim that VCM's Telegram automation is broken. The Telegram lane works (3 published/verified); it is simply the only lane.
- Not an authorization to publish, delete, or mutate anything. This is audit evidence only.

## Relation to existing findings

VCM issue #323 (Milovi VK Clip uploads) is closed — 12 allowlisted sources completed native VK Clip uploads with durable wall mappings. That was a bounded migration, not an ongoing lane. The gap described here is the **absence of the ongoing lane** after that migration closed.
