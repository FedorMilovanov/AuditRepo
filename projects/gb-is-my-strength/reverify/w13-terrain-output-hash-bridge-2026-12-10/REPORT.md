# W13 terrain outputs → Product assets: SHA-256 bridge

**Recorded:** 2026-12-28 UTC

**Scope:** read-only comparison of the W13 terrain lock against the exact Product `main` and Product PR #2536 asset trees. This is a new cross-repository output-identity receipt, not a new terrain defect and not an end-to-end regeneration claim.

## Result

All **16/16** W13 terrain WebP hashes in AuditRepo's `terrain.lock.json` match the actual hash-named terrain files in both:

- Product `main` [`475e575d387399f5a846abfe44b98f1610378f2d`](https://github.com/FedorMilovanov/gb-is-my-strength/commit/475e575d387399f5a846abfe44b98f1610378f2d)
- Product PR #2536 [`462af36f17395d738391245877bba01a5eea9e38`](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536/commits/462af36f17395d738391245877bba01a5eea9e38)

The Product output names follow the source pins: `all0.webp` → `all0-d77fa0b48b9ce69d.webp`, etc.; the suffix is the first 16 hex characters of the exact source SHA-256. Both Product trees contain the same 16 terrain asset bytes (**7,875,242 bytes** total). Independently, every declared Product W13 asset passed its own `integrity.json` byte check: **33/33** on `main`, **33/33** on #2536. A second exact-ref check computed Git blob SHA-1 IDs from the local trees and matched every file returned by the GitHub Contents API: **34/34** files (33 assets plus `integrity.json`) on each commit. Across those Product manifests, 31 common paths retain identical digests; the only two replaced paths are the expected map-engine JS and atlas CSS.

The Product release note points to AuditRepo source commit [`cf112e05c9540b740de8c0f9484746fd721fa773`](https://github.com/FedorMilovanov/AuditRepo/commit/cf112e05c9540b740de8c0f9484746fd721fa773). The same eight terrain-pipeline files (`terrain.lock.json`, `tile-hashes.json`, `dem.py`, `relief.py`, `cedar.py`, `pack.py`, `requirements.txt`, `integrity.py`) are byte-identical at that source anchor and current AuditRepo PR #759 head [`32005e310b2079ff372100c889a41a1e9b750af2`](https://github.com/FedorMilovanov/AuditRepo/pull/759/commits/32005e310b2079ff372100c889a41a1e9b750af2). The source `terrain.lock.json` SHA-256 is `ff2f35780806d6672a994058b2a443a9897a67e3b937b276d4cc2e555f6cae45` at both anchors.

The upstream tile-hash manifest has **142 entries** (72 at z7, 70 at z9). Recomputing the slippy-map tile ranges from the exact extents in `dem.py` yields exactly those same keys—no missing or extra keys. This is a structural manifest check only, not a check of the tile payload bytes.

## Evidence boundary

At both AuditRepo source anchors, **0/20** paths named by `terrain.lock.json` are tracked. The 20 pins comprise the two DEM PNGs, two shoreline masks, and sixteen style WebPs. The source tree includes their hashes and generation code, but not those pinned files. `tile-hashes.json` likewise records expected SHA-256 values, not the 142 tile payloads.

Therefore this check establishes that the current Product terrain assets are byte-identical to the W13 source lock's *expected output hashes*. It does **not** establish that the missing input bytes were fetched and verified, rerun `dem.py`/`relief.py`/`cedar.py`/the exporter, or reproduce the terrain from raw inputs. The previously documented offline-input / full source-to-assets reproducibility gap remains; this report narrows it to the input-and-regeneration edge rather than implying terrain-output drift. It also makes no hosted deployment or live-site claim.

## Archive-locator follow-up

A bounded public-storage search found no terrain-named archive or raw terrain-input path in the exact current AuditRepo `main` tree (`fb8ca32ef308d628a992e310852f102db470c8fa`, 8,002 entries) or current AuditRepo PR #759 source tree (`32005e310b2079ff372100c889a41a1e9b750af2`, 5,972 entries). The current `main` tree has no `prototype/atlas-avraam` paths; the PR #759 tree has 117 such paths, but no archive and none of the 20 `terrain.lock.json` input/output files. Its six matching PNG paths are release screenshots, not terrain inputs. The six ZIP blobs tracked in current `main` (6,158,566 bytes total) were downloaded at that exact ref, matched their Git blob IDs, and their 109 member names were scanned: no terrain-lock/input filename, coordinate-named tile, or nested ZIP appeared. The only 20 raster-named members are PNG screenshots under arena-quiz evidence paths; ZIP member payload bytes were not searched.

The public GitHub Releases listings for AuditRepo and Product are both empty. The two inspected exact-#759-head AuditRepo Actions runs completed successfully but retained zero artifacts. Of 94 visible #759 comments, exactly one names a candidate archive: the 2026-12-12 W16 note says the operator tested a local `Abraham-W10.zip` (94,756,819 bytes) whose terrain lock had the same SHA-256 as the W13 source lock. That comment reports 20/20 lock inputs accepted and four negative controls rejected, but publishes neither an archive SHA-256 nor a durable download URL; this pass did not possess the ZIP to rehash or rerun.

This locates the remaining evidence gap precisely: a recoverable archive locator/integrity receipt is missing from the bounded public search, not proof that the inputs never existed. Private Drive/mail/local operator storage and every historical external workspace were outside scope. Full search inventory and exact refs are recorded in [`evidence/archive-availability.json`](evidence/archive-availability.json).

## Reproduction

The verifier uses Python's standard library. It reads the pinned source commits from an AuditRepo Git object database and validates actual Product files in two exact Product trees. If using Git checkouts, each Product tree must be at its pinned HEAD; extracted codeload trees are also supported when the caller supplies the exact pinned archive.

```sh
python3 verify_w13_terrain_output_hash_bridge.py \
  --auditrepo-root /path/to/AuditRepo \
  --product-main-root /path/to/gb-is-my-strength-at-475e575d \
  --product-pr2536-root /path/to/gb-is-my-strength-at-462af36f \
  --output evidence/current-hash-bridge.json
```

For the additional Git blob-ID layer, this run supplied the optional `--product-main-api-tree` and `--product-pr2536-api-tree` inputs. They can be captured with `gh api 'repos/FedorMilovanov/gb-is-my-strength/contents/public/karty/avraam/atlas-w13?ref=<exact-commit>' --jq '[.[] | {name,path,sha,type}]'`; pass the resulting JSON arrays to those flags. The recorded machine-readable output is [`evidence/current-hash-bridge.json`](evidence/current-hash-bridge.json), including the 34 Git blob IDs per commit. The bounded archive-locator search is recorded separately in [`evidence/archive-availability.json`](evidence/archive-availability.json). No Product files or refs were modified. The workspace deliverables are this report, its verifier, and those two JSON evidence receipts.

## Owner-lane / delivery note

The relevant source/export lane is the existing open [AuditRepo PR #759](https://github.com/FedorMilovanov/AuditRepo/pull/759); the Product candidate remains [PR #2536](https://github.com/FedorMilovanov/gb-is-my-strength/pull/2536). This check adds no parallel implementation or duplicate palette test. A concise result was posted to the active source/export lane at [#759 comment](https://github.com/FedorMilovanov/AuditRepo/pull/759#issuecomment-8158696450). Live GitHub readback on 2026-12-28 reports the assigned branch's PR, [#746](https://github.com/FedorMilovanov/AuditRepo/pull/746), closed and unmerged, while Arena metadata says `pr_open`; no open PR currently points at the assigned branch. This evidence work stays on that assigned branch, but a push does not reopen #746. No PR was reopened or created in this wave.
