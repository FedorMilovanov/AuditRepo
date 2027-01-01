#!/usr/bin/env python3
"""Replay W13 output identity on two extracted directories. No fetch or rebuild.

Adapted from AuditRepo e1c0ade7, verify_w13_terrain_output_hash_bridge.py.
The terrain pins are fixed. The Product manifest may evolve independently.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re


LOCK_SHA256 = "ff2f35780806d6672a994058b2a443a9897a67e3b937b276d4cc2e555f6cae45"
TILES_SHA256 = "6f78884f37e4a93b85bd49fa52bb4dd6e9300b1c2ecfd751eb96376959e0f43b"


def unique_keys(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError(f"duplicate entry {key!r}")
        result[key] = value
    return result


def read_manifest(path, pin=None):
    if path.is_symlink():
        raise ValueError(f"expected regular file at {path}")
    raw = path.read_bytes()
    if pin and hashlib.sha256(raw).hexdigest() != pin:
        raise ValueError(f"source pin mismatch for {path.name}")
    contents = json.loads(raw, object_pairs_hook=unique_keys)
    if not isinstance(contents, dict) or not contents:
        raise ValueError(f"empty or invalid manifest at {path}")
    for name, digest in contents.items():
        if not re.fullmatch(r"[a-zA-Z0-9][a-zA-Z0-9._-]*", name):
            raise ValueError(f"invalid asset name {name!r}")
        if not isinstance(digest, str) or not re.fullmatch(r"[a-f0-9]{64}", digest):
            raise ValueError(f"invalid SHA-256 for {name}")
    return contents


def verify(source, product):
    lock = read_manifest(source / "terrain.lock.json", LOCK_SHA256)
    tiles = read_manifest(source / "tile-hashes.json", TILES_SHA256)
    # Inclusive tile ranges calculated from the two W13 extents in dem.py.
    grid = {f"{z}-{x}-{y}.png" for z, xs, ys in (
        (7, range(73, 82), range(47, 55)), (9, range(303, 310), range(203, 213))
    ) for x in xs for y in ys}
    if set(tiles) != grid:
        raise ValueError("unexpected W13 tile coordinates")

    manifest = read_manifest(product / "integrity.json")
    terrain = {}
    for stem in ("all", "local"):
        for i in range(8):
            digest = lock[f"{stem}{i}.webp"]
            terrain[f"{stem}{i}-{digest[:16]}.webp"] = digest
    names = {name for name in manifest if re.fullmatch(r"(?:all|local)\d+.*\.webp", name)}
    if names != set(terrain) or any(manifest[name] != digest for name, digest in terrain.items()):
        raise ValueError("Product terrain filenames or hashes differ from the W13 lock")

    paths = list(product.iterdir())
    if any(p.is_symlink() or not p.is_file() for p in paths):
        raise ValueError("the W13 directory must contain regular files only")
    if {p.name for p in paths} != set(manifest) | {"integrity.json"}:
        raise ValueError("Product directory and integrity.json have different file lists")
    total = terrain_bytes = 0
    for name, digest in manifest.items():
        data = (product / name).read_bytes()
        if hashlib.sha256(data).hexdigest() != digest:
            raise ValueError(f"Product byte mismatch for {name}")
        total += len(data)
        if name in terrain:
            terrain_bytes += len(data)
    return dict(assets=len(manifest), assetBytes=total, terrain=len(terrain),
                terrainBytes=terrain_bytes, tileIds=len(tiles))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path, help="directory with the two pinned source manifests")
    parser.add_argument("product", type=Path, help="complete Product atlas-w13 asset directory")
    args = parser.parse_args()
    try:
        print(json.dumps(verify(args.source, args.product)))
    except (OSError, ValueError, KeyError) as error:
        parser.exit(1, f"W13 check failed — {error}\n")
