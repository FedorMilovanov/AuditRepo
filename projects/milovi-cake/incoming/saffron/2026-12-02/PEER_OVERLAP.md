# SAFFRON peer-overlap addendum — KESTREL PR #622 / ARGENT PR #621

## Purpose

KESTREL PR #622 (created 17:39 UTC) and ARGENT PR #621 (created 17:26 UTC) were concurrent with the SAFFRON wave; SAFFRON PR #626 was created later at 18:03 UTC. The wave-start collision check did not catch them, so this addendum records a post-hoc collision check against exact refs. It does not silently import peer claims, merge their work, or convert their live observations into SAFFRON evidence.

- KESTREL ref: `arena/a4cbafd4-auditrepo@acbfb294ca88f581d8c0cbb61bb4995214c59cb2`, PR #622 (created 17:39 UTC; open at check time).
- ARGENT ref: `arena/413ae3d9-auditrepo@75639026c229313037298715c0fc339c3c2ac984`, PR #621 (created 17:26 UTC; closed at check time; changed-files list empty).
- SAFFRON PR #626 was created at 18:03 UTC; ref before this addendum: `14535ebfd9b22aa7a0e03daecff976f55492d957`.
- Product recheck: `025b9b241c0d51156157f54f7f65320918dc7179`; VCM: `8b6f94b1fdb91118e6a23c3b49ee2df2a67f9254`; School: `9a0b52e6bcfda5635694b83cf2ec88150b7901e6`.

## Disposition matrix

| Peer item | SAFFRON disposition | Basis / consequence |
|---|---|---|
| KESTREL Telegram duality (#622 §1.1) | **Confirmed at source level; leave as KESTREL-owned candidate, not a SAFFRON duplicate.** | At `025b9b24`, HTML contains 73 `t.me/milovi_cake` and 61 `t.me/MiloviCake` references. Home hero/messenger/cart links use the personal handle; JSON-LD `sameAs` lists the channel. Live identity of each handle was not retested by SAFFRON because Telegram egress is blocked. See `evidence/peer/kestrel-622-telegram-price-source.log`. This is a distinct Product/owner-decision surface, not covered by the gallery candidate. |
| KESTREL VK Market / description price contradiction (#622 §1.2) | **Source-side site prices verified; live VK prices UNPROVEN by SAFFRON. Keep with KESTREL/owner.** | `llms.txt` has biscuit 2 800 ₽/kg, bento 1 600 ₽, maxi-bento 3 000 ₽, 3D 5 000 ₽/kg. SAFFRON cannot independently fetch VK Market or the VK community description. Do not repeat the price deltas as SAFFRON-verified facts. |
| KESTREL "VCM has no Milovi VK lane" (#622 §2.1) | **Challenge overbroad wording; preserve the narrower structural observation.** | Current VCM `main` has no Milovi-VK-named workflow and no Milovi VK provider invocation in `.github/workflows/*`. The only Milovi VK import under workflows is `pillow-runtime-compat.yml` importing `milovi_gap_thumbnail_evidence` for a Pillow perceptual-hash test, not a provider path. However, VCM contains **24** `src/video_channel_manager/platforms/vk/milovi_*.py` modules, CLI commands `milovi-school-postponed-canary`, `milovi-323-status`, `milovi-323-continue`, and mutation-boundary entries `vk.wall.milovi.immediate.post` / `vk.wall.milovi.school.postponed.post`. `provider_write_workflows` includes Milovi Telegram only. Accurate statement: no workflow-level Milovi VK provider path or active Milovi VK writer was found by static scan; substantial historical/manual/one-shot VK machinery exists. Do not say "VCM has no Milovi VK lane at all". |
| KESTREL VK #563 vs VCM old editorial JSON (#622 §2.3) | **Reject as stale/misleading discrepancy.** | `content/editorial/milovi-cake/history-vk-20261108-1400.json` is the pre-migration plan (`provider_write_attempts:0`, `verified_vk_post_id:null`). Later `docs/operations/milovi-history-vk-postponed-20261108.md` says the release moved from 8 Nov to 7 Nov and was actually published as VK wall #563 and Telegram #28; the one-shot state migration became `published/verified`. `.github/workflows/AGENTS.md` and `retirement-registry-v1.json` preserve that terminal state and explicitly forbid replay. The old JSON is not evidence that VCM lost a live post. |
| KESTREL VK wall / VK Video / Telegram live state (#622 §2.2, §2.4, §09, §13) | **UNPROVEN by SAFFRON; preserve as peer-reported, do not independently confirm or refute.** | Direct VK/Telegram egress is blocked. The source tree proves existence of site video sitemap/content and historical VCM operations, not current public wall ordering, live view counts, dormancy, queue occupancy, or zero overlap. |
| KESTREL legacy domain / live homepage fetch / YouTube / Dzen (#622 §1.3, §04) | **UNPROVEN by SAFFRON; leave with peer/owner.** | Not reachable from this sandbox. These are distinct ecosystem findings and are not silently absorbed into SAFFRON's Product gallery/performance package. |
| KESTREL suburb uniqueness and review rotation (#622 §05) | **Independent static checks overlap; new review-rotation observation left with KESTREL.** | SAFFRON verified `_cities.csv` meta description equality and did not find a suburb meta defect. KESTREL/ARGENT's Jaccard/uniqueness data is a different measurement. The "3 review sets across 14 pages" observation was not re-derived by SAFFRON and is not claimed as SAFFRON's finding. |
| KESTREL School boundary (#622 School `08`) | **Independently consistent; no conflict.** | SAFFRON built School and ran the full audit suite plus browser smoke at the same SHA. KESTREL's homepage-level live probe and SAFFRON's local build/audit are complementary. SAFFRON's stronger build/audit result does not invalidate KESTREL's live boundary observation. |
| KESTREL performance/throttled and visual evidence (#622 `07`, `11`) | **Complementary, not a gallery CLS overlap.** | KESTREL's browser route list did not include rendering `/gallery/`; it references `/gallery/` only for the video-sitemap/VK cross-posting comparison (`13-site-videos-vk-gap.md`). KESTREL reports CLS 0 on home/wedding/suburb/etc. SAFFRON's candidate is specific to `/gallery/` runtime rendering and its JS-rendered filters. KESTREL's LCP-unavailable throttled measurements are not a substitute for Lighthouse and do not close #100. ARGENT PR #621 has no changed files and is not re-accepted here. |
| KESTREL "no new product defect at c02678ae" | **Narrow interpretation.** | It means KESTREL found none on its tested surfaces. It cannot override SAFFRON's independent `/gallery/` geometry/CLS evidence, which is outside that browser route set. Conversely, SAFFRON does not use its gallery result to invalidate KESTREL's tested-surface negative results. |

## SAFFRON VCM claim narrowing

The original `SAFFRON-VCM-BOUNDARY-005` phrase "current evidence supports no AuditRepo defect" is narrowed to:

> "SAFFRON's provider-free tests and bundle validation support no new AuditRepo defect **in the contracts and bundles SAFFRON tested**. They do not prove the absence of a VCM structural/automation gap, do not inspect live VK/Telegram state, and do not supersede KESTREL's distinct ecosystem observations."

KESTREL's own "no VK lane" wording should likewise be read as "no workflow-level Milovi VK provider path found on `main`", not as absence of VCM Milovi VK source code.

## Evidence

- `evidence/peer/kestrel-622-telegram-price-source.log`: Product `025b9b24` Telegram URL counts, per-route files, home contexts, JSON-LD `sameAs` and canonical price source lines.
- `evidence/vcm/vk-lane-source-boundary.log`: VCM `8b6f94b1` Milovi workflow names, no workflow-level Milovi VK provider invocation, 24 Milovi VK source modules, CLI commands, mutation-boundary entries, #323 current-state and editorial history record. The Pillow workflow only imports a perceptual-hash helper and is not a provider path.
- KESTREL source files were read from fetched Git ref `acbfb294`; no KESTREL files are copied into this package.
- ARGENT PR #621 changed-files list was empty; SAFFRON does not claim independent review of an unavailable artifact.

## Net effect on SAFFRON package

- Keep `SAFFRON-MC-GALLERY-FILTER-CLS-001` as an independent Product candidate, not contradicted by peer route coverage.
- Keep the CI-profile calibration: CI-profile CLS 0.068818 is below Product's 0.1 hard gate.
- Keep #100 as the sole existing performance residual owner.
- Do not add KESTREL's Telegram/VK/price/legacy findings to SAFFRON's own finding count. Cross-reference PR #622 and preserve its distinct evidence.
- Do not repeat KESTREL's VK #563 discrepancy or unqualified "no VK lane" wording.
- No provider or product source mutation occurred during this peer check.
