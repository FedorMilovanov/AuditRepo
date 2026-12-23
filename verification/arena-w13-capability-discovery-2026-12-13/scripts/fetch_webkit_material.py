#!/usr/bin/env python3
"""Rebuild pinned WebKit material from immutable GitHub API blobs with retries.

This is a W13 reproducibility wrapper around the historical W11+ method. It
uses only ``api.github.com`` raw Contents API, verifies every chunk against the
stored SHA256SUMS and each final archive against the independently pinned
SHA-256. It adds sequential fetches and retries because a five-thread parallel
read produced a transient ``IncompleteRead`` in this session. No CDN, Actions
run, apt install or retained local archive is used.
"""
from __future__ import annotations

import argparse
import hashlib
import time
import urllib.request
from pathlib import Path

OWNER = "FedorMilovanov"
REPO = "AuditRepo"
BASE = f"https://api.github.com/repos/{OWNER}/{REPO}/contents"

SOURCES = {
    "webkit-debian-12.zip": {
        "ref": "2225d7b45ccb006285d330de9dd377c7106f02a0",
        "prefix": ".webkit-mirror-tmp/",
        "sums": "SHA256SUMS",
        "manifest": "MANIFEST.txt",
        "chunks": [f"webkit.zip.part-{i:03d}" for i in range(5)],
        "finalSha256": "b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba",
        "finalBytes": 106290873,
    },
    "webkit-debian12-libs.tar.gz": {
        "ref": "5bb1f0d27294e9c253a4c0d012d82d45f45d8e51",
        "prefix": ".webkit-libs-tmp/",
        "sums": "SHA256SUMS",
        "manifest": "MANIFEST.txt",
        "chunks": [f"libs.tar.gz.part-{i:03d}" for i in range(10)],
        "finalSha256": "fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4",
        "finalBytes": 198511693,
    },
}


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def get(ref: str, path: str, attempts: int = 5) -> bytes:
    url = f"{BASE}/{path}?ref={ref}"
    last_error: Exception | None = None
    for attempt in range(1, attempts + 1):
        try:
            req = urllib.request.Request(
                url,
                headers={
                    "Accept": "application/vnd.github.raw",
                    "User-Agent": "arena-w13-capability-discovery/1.0",
                },
            )
            with urllib.request.urlopen(req, timeout=180) as response:
                if response.status != 200:
                    raise RuntimeError(f"HTTP {response.status} for {path}")
                return response.read()
        except Exception as exc:  # transient IncompleteRead / connection reset
            last_error = exc
            if attempt < attempts:
                time.sleep(attempt)
    raise RuntimeError(f"failed to fetch {path} after {attempts} attempts: {last_error}")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    out = Path(args.out).resolve()
    out.mkdir(parents=True, exist_ok=True)

    for archive, meta in SOURCES.items():
        names = [meta["sums"], meta["manifest"], *meta["chunks"]]
        data: dict[str, bytes] = {}
        for name in names:
            blob = get(meta["ref"], meta["prefix"] + name)
            data[name] = blob
            print(f"{archive}: {name}: {len(blob)} B", flush=True)
        sums = {}
        for line in data[meta["sums"]].decode().splitlines():
            digest, filename = line.split()
            sums[filename] = digest
        for name in meta["chunks"]:
            if sha256(data[name]) != sums[name]:
                raise RuntimeError(f"chunk checksum mismatch {archive}/{name}")
        blob = b"".join(data[name] for name in meta["chunks"])
        if len(blob) != meta["finalBytes"] or sha256(blob) != meta["finalSha256"]:
            raise RuntimeError(f"final archive checksum/size mismatch: {archive}")
        (out / archive).write_bytes(blob)
        (out / f"{archive}.sha256").write_text(f"{meta['finalSha256']}  {archive}\n")
        stem = archive.replace(".tar.gz", "").replace(".zip", "")
        for name in [meta["sums"], meta["manifest"]]:
            (out / f"{stem}-{name}").write_bytes(data[name])
        print(f"OK {archive}: {len(blob)} B sha256={meta['finalSha256']}", flush=True)
    with (out / "SHA256SUMS.txt").open("w") as handle:
        for archive, meta in SOURCES.items():
            handle.write(f"{meta['finalSha256']}  {archive}\n")
    print(f"fetch-webkit-material: OK -> {out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
