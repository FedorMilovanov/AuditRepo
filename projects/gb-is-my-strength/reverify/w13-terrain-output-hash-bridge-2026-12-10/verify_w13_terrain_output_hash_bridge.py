#!/usr/bin/env python3
"""Verify the W13 terrain-lock -> Product asset SHA-256 bridge.

No source or Product files are modified. Requires Git object access to the two
AuditRepo source anchors and exact Product trees (clone/check out the pinned
commits, or extract their codeload archives before running).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import math
import subprocess
from datetime import datetime, timezone
from collections import Counter
from pathlib import Path

AUDIT_MAIN = "fb8ca32ef308d628a992e310852f102db470c8fa"
AUDIT_SOURCE_ANCHOR = "cf112e05c9540b740de8c0f9484746fd721fa773"
AUDIT_PR759_HEAD = "32005e310b2079ff372100c889a41a1e9b750af2"
PRODUCT_MAIN = "475e575d387399f5a846abfe44b98f1610378f2d"
PRODUCT_PR2536 = "462af36f17395d738391245877bba01a5eea9e38"
AUDIT_DIR = "projects/gb-is-my-strength/prototype/atlas-avraam/"
PRODUCT_DIR = "public/karty/avraam/atlas-w13/"
LOCK_SHA256 = "ff2f35780806d6672a994058b2a443a9897a67e3b937b276d4cc2e555f6cae45"
TILE_HASHES_SHA256 = "6f78884f37e4a93b85bd49fa52bb4dd6e9300b1c2ecfd751eb96376959e0f43b"
PIPELINE_FILES = (
    "terrain.lock.json",
    "tile-hashes.json",
    "dem.py",
    "relief.py",
    "cedar.py",
    "pack.py",
    "requirements.txt",
    "integrity.py",
)


def sha256(raw: bytes) -> str:
    return hashlib.sha256(raw).hexdigest()


def git_blob_sha1(raw: bytes) -> str:
    header = f"blob {len(raw)}\0".encode("ascii")
    return hashlib.sha1(header + raw).hexdigest()


def git_bytes(repo: Path, revision: str, relpath: str) -> bytes:
    return subprocess.check_output(
        ["git", "-C", str(repo), "show", f"{revision}:{relpath}"],
        stderr=subprocess.PIPE,
    )


def git_names(repo: Path, revision: str, directory: str) -> set[str]:
    raw = subprocess.check_output(
        ["git", "-C", str(repo), "ls-tree", "-r", "--name-only", revision, "--", directory],
        stderr=subprocess.PIPE,
        text=True,
    )
    return set(raw.splitlines())


def verify_checkout_revision(root: Path, expected: str, label: str) -> dict:
    if not (root / ".git").exists():
        return {"expected_commit": expected, "checkout_head": None, "method": "codeload/extracted tree; caller supplies exact pinned tree"}
    actual = subprocess.check_output(
        ["git", "-C", str(root), "rev-parse", "HEAD"], text=True
    ).strip()
    if actual != expected:
        raise SystemExit(f"{label} HEAD mismatch: expected {expected}, got {actual}")
    return {"expected_commit": expected, "checkout_head": actual, "method": "Git HEAD exact match"}


def expected_tile_names() -> set[str]:
    grids = (
        ("all", 7, (27, 41.2, 50, 26.682171063302636)),
        ("local", 9, (33.4, 34.4, 37.4, 29.3)),
    )
    out = set()
    for _name, z, (west, north, east, south) in grids:
        x = lambda lon: (lon + 180) / 360 * 2**z
        y = lambda lat: (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) * 2 ** (z - 1)
        x0, y0, x1, y1 = map(int, (x(west), y(north), x(east), y(south)))
        out.update(f"{z}-{tx}-{ty}.png" for ty in range(y0, y1 + 1) for tx in range(x0, x1 + 1))
    return out


def verify_source(repo: Path) -> tuple[dict, dict, dict]:
    refs = (AUDIT_SOURCE_ANCHOR, AUDIT_PR759_HEAD)
    source_bytes = {}
    source_locks = {}
    source_tiles = {}
    for ref in refs:
        source_bytes[ref] = {name: git_bytes(repo, ref, AUDIT_DIR + name) for name in PIPELINE_FILES}
        source_locks[ref] = json.loads(source_bytes[ref]["terrain.lock.json"])
        source_tiles[ref] = json.loads(source_bytes[ref]["tile-hashes.json"])

    if any(source_bytes[refs[0]][name] != source_bytes[refs[1]][name] for name in PIPELINE_FILES):
        raise SystemExit("The Product-declared source anchor and current #759 head differ in terrain pipeline files")
    lock_raw = source_bytes[refs[1]]["terrain.lock.json"]
    tile_raw = source_bytes[refs[1]]["tile-hashes.json"]
    if sha256(lock_raw) != LOCK_SHA256:
        raise SystemExit("Pinned terrain.lock.json SHA-256 changed")
    if sha256(tile_raw) != TILE_HASHES_SHA256:
        raise SystemExit("Pinned tile-hashes.json SHA-256 changed")

    lock = source_locks[refs[1]]
    wanted_lock_keys = {
        f"{base}{suffix}"
        for base in ("all", "local")
        for suffix in [".png", "-mask.png"] + [f"{i}.webp" for i in range(8)]
    }
    if set(lock) != wanted_lock_keys or len(lock) != 20:
        raise SystemExit("terrain.lock.json no longer has the expected 20 terrain pins")

    tiles = source_tiles[refs[1]]
    if set(tiles) != expected_tile_names():
        raise SystemExit("tile-hashes.json does not exactly match the z7/z9 extents in dem.py")
    zoom_counts = Counter(int(name.split("-", 1)[0]) for name in tiles)
    if dict(zoom_counts) != {7: 72, 9: 70}:
        raise SystemExit(f"Unexpected tile counts by zoom: {dict(zoom_counts)}")

    missing_by_ref = {}
    for ref in refs:
        names = git_names(repo, ref, AUDIT_DIR)
        missing_by_ref[ref] = sorted(
            key for key in lock if AUDIT_DIR + key not in names
        )
    main_names = git_names(repo, AUDIT_MAIN, AUDIT_DIR)

    summary = {
        "current_auditrepo_main": AUDIT_MAIN,
        "terrain_pipeline_files_present_in_current_main": sorted(
            name for name in PIPELINE_FILES if AUDIT_DIR + name in main_names
        ),
        "product_declared_source_anchor": AUDIT_SOURCE_ANCHOR,
        "current_audit_pr_759_head": AUDIT_PR759_HEAD,
        "pipeline_files_compared": list(PIPELINE_FILES),
        "pipeline_files_byte_identical": True,
        "terrain_lock_sha256": sha256(lock_raw),
        "terrain_lock_entry_count": len(lock),
        "terrain_lock_webp_count": sum(name.endswith(".webp") for name in lock),
        "terrain_lock_png_intermediate_count": sum(name.endswith(".png") for name in lock),
        "tile_hash_manifest_sha256": sha256(tile_raw),
        "tile_hash_entry_count": len(tiles),
        "tile_counts_by_zoom": {str(k): v for k, v in sorted(zoom_counts.items())},
        "tile_keys_exactly_match_dem_extents": True,
        "locked_terrain_files_present_in_source_tree": {
            ref: len(lock) - len(missing_by_ref[ref]) for ref in refs
        },
        "locked_terrain_files_absent_in_source_tree": missing_by_ref,
        "terrain_lock": lock,
    }
    if any(len(missing) != len(lock) for missing in missing_by_ref.values()):
        summary["locked_terrain_files_absent_in_source_tree_note"] = "Some pinned assets are present; inspect before interpreting this historical receipt."
    return summary, lock, source_bytes[refs[1]]


def verify_product(root: Path, label: str, revision: str, lock: dict, api_tree_path: Path | None) -> dict:
    revision_check = verify_checkout_revision(root, revision, label)
    folder = root / PRODUCT_DIR
    integrity_path = folder / "integrity.json"
    integrity_raw = integrity_path.read_bytes()
    integrity = json.loads(integrity_raw)
    actual_hashes = {}
    total_bytes = 0
    for relative, expected in integrity.items():
        path = folder / relative
        data = path.read_bytes()
        actual = sha256(data)
        if actual != expected:
            raise SystemExit(f"{label}: integrity mismatch for {relative}: {actual} != {expected}")
        actual_hashes[relative] = actual
        total_bytes += len(data)

    github_blob_check = None
    if api_tree_path is not None:
        api_raw = api_tree_path.read_bytes()
        api_entries = json.loads(api_raw)
        api_by_name = {entry["name"]: entry for entry in api_entries}
        expected_names = set(integrity) | {"integrity.json"}
        actual_names = {path.name for path in folder.iterdir() if path.is_file()}
        if len(api_by_name) != len(api_entries) or set(api_by_name) != expected_names or actual_names != expected_names:
            raise SystemExit(f"{label}: exact Product directory/API inventory mismatch")
        blob_hashes = {}
        for name, entry in api_by_name.items():
            if entry.get("type") != "file":
                raise SystemExit(f"{label}: non-file GitHub API entry {name}")
            digest = git_blob_sha1((folder / name).read_bytes())
            if digest != entry["sha"]:
                raise SystemExit(f"{label}: GitHub blob SHA-1 mismatch for {name}: {digest} != {entry['sha']}")
            blob_hashes[entry["path"]] = digest
        github_blob_check = {
            "exact_commit": revision,
            "endpoint": f"https://api.github.com/repos/FedorMilovanov/gb-is-my-strength/contents/{PRODUCT_DIR}?ref={revision}",
            "api_response_sha256": sha256(api_raw),
            "entry_count": len(api_entries),
            "local_files_matching_github_blob_sha1": len(blob_hashes),
            "all_local_files_match": len(blob_hashes) == len(expected_names),
            "git_blob_sha1_by_path": blob_hashes,
        }

    pairs = []
    for source_name in [f"{base}{i}.webp" for base in ("all", "local") for i in range(8)]:
        digest = lock[source_name]
        output_name = f"{source_name[:-5]}-{digest[:16]}.webp"
        if output_name not in integrity:
            raise SystemExit(f"{label}: missing hash-named Product asset {output_name}")
        actual = sha256((folder / output_name).read_bytes())
        if actual != digest or integrity[output_name] != digest:
            raise SystemExit(f"{label}: source/Product terrain digest mismatch for {output_name}")
        pairs.append({"source_lock_name": source_name, "product_asset_name": output_name, "sha256": digest})

    return {
        "label": label,
        "commit": revision_check,
        "integrity_json_sha256": sha256(integrity_raw),
        "github_blob_verification": github_blob_check,
        "integrity_asset_count": len(integrity),
        "integrity_assets_verified": len(actual_hashes),
        "integrity_all_bytes_match": len(actual_hashes) == len(integrity),
        "terrain_lock_matches": len(pairs),
        "terrain_lock_expected": 16,
        "terrain_product_bytes": sum((folder / pair["product_asset_name"]).stat().st_size for pair in pairs),
        "terrain_assets": pairs,
        "all_integrity_asset_bytes": total_bytes,
        "integrity_sha256_by_path": actual_hashes,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--auditrepo-root", type=Path, required=True)
    parser.add_argument("--product-main-root", type=Path, required=True)
    parser.add_argument("--product-pr2536-root", type=Path, required=True)
    parser.add_argument("--product-main-api-tree", type=Path, help="optional JSON array from the exact-commit GitHub Contents API")
    parser.add_argument("--product-pr2536-api-tree", type=Path, help="optional JSON array from the exact-commit GitHub Contents API")
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()

    source, lock, _source_bytes = verify_source(args.auditrepo_root.resolve())
    products = [
        verify_product(args.product_main_root.resolve(), "Product main", PRODUCT_MAIN, lock, args.product_main_api_tree),
        verify_product(args.product_pr2536_root.resolve(), "Product PR #2536", PRODUCT_PR2536, lock, args.product_pr2536_api_tree),
    ]
    first = {item["product_asset_name"]: item["sha256"] for item in products[0]["terrain_assets"]}
    second = {item["product_asset_name"]: item["sha256"] for item in products[1]["terrain_assets"]}
    if first != second:
        raise SystemExit("The two Product trees do not carry the same 16 terrain assets")

    main_map = products[0]["integrity_sha256_by_path"]
    pr_map = products[1]["integrity_sha256_by_path"]
    common = set(main_map) & set(pr_map)
    payload = {
        "schema_version": 1,
        "recorded_at_utc": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "title": "W13 terrain lock to Product asset hash bridge",
        "anchors": {
            "current_auditrepo_main": AUDIT_MAIN,
            "product_source_anchor_in_release_docs": AUDIT_SOURCE_ANCHOR,
            "auditrepo_pr_759_head": AUDIT_PR759_HEAD,
            "product_main": PRODUCT_MAIN,
            "product_pr_2536": PRODUCT_PR2536,
        },
        "source": source,
        "product_trees": products,
        "product_cross_comparison": {
            "terrain_assets_identical": len(first),
            "common_integrity_entries": len(common),
            "common_integrity_entries_with_same_digest": sum(main_map[name] == pr_map[name] for name in common),
            "main_only_integrity_paths": sorted(set(main_map) - set(pr_map)),
            "pr2536_only_integrity_paths": sorted(set(pr_map) - set(main_map)),
        },
        "limits": [
            "Digest equality verifies Product bytes against the W13 terrain.lock pins; it does not rerun dem.py, relief.py, or the W13 exporter.",
            "The 142 source tile hashes are a consistent manifest, but the source tree does not contain the pinned terrain files; upstream tile bytes were not acquired or rehashed here.",
            "No Product source/ref or deployed site was modified or certified by this check.",
        ],
    }
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "output": str(args.output),
        "terrain_webp_lock_matches": {product["label"]: product["terrain_lock_matches"] for product in products},
        "integrity_checks": {product["label"]: f"{product['integrity_assets_verified']}/{product['integrity_asset_count']}" for product in products},
        "github_blob_checks": {product["label"]: (product["github_blob_verification"] or {}).get("local_files_matching_github_blob_sha1") for product in products},
        "source_locked_files_present": source["locked_terrain_files_present_in_source_tree"],
        "tile_manifest": f"{source['tile_hash_entry_count']} entries; exact z7/z9 coverage",
    }, indent=2))


if __name__ == "__main__":
    main()
