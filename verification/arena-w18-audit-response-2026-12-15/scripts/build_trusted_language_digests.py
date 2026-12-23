#!/usr/bin/env python3
"""Build a W18 trust anchor for the six pinned W15 language tarballs.

Uses registry.npmjs.org metadata and tarballs only; computes SHA-256 of each
tarball, package identity, and both compressed/uncompressed traineddata models.
The result is a small JSON file committed as a dated trust anchor. Historical
W15 receipts are not rewritten.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import subprocess
import tarfile
import tempfile
import urllib.parse
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
OUT = PKG / "results" / "trusted-language-digests.json"
LANGS = ("eng", "rus", "deu", "fra", "dan", "spa")
VERSION = "1.0.0"


def sha(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def curl(url: str) -> bytes:
    p = subprocess.run(["curl", "-fsSL", "--proto", "=https", "--max-redirs", "0", url], capture_output=True, check=True)
    return p.stdout


def main() -> int:
    rows = []
    with tempfile.TemporaryDirectory(prefix="arena-w18-language-") as td:
        tmp = Path(td)
        for lang in LANGS:
            name = f"@tesseract.js-data/{lang}"
            meta_url = "https://registry.npmjs.org/" + urllib.parse.quote(name, safe="") + f"/{VERSION}"
            meta = json.loads(curl(meta_url).decode("utf-8"))
            tarball_url = meta["dist"]["tarball"]
            data = curl(tarball_url)
            tarball_sha = sha(data)
            path = tmp / f"tesseract.js-data-{lang}-{VERSION}.tgz"
            path.write_bytes(data)
            with tarfile.open(path, "r:gz") as tf:
                pkg = json.loads(tf.extractfile("package/package.json").read().decode("utf-8"))
                models = {}
                for variant in ("4.0.0", "4.0.0_best_int"):
                    member = f"package/{variant}/{lang}.traineddata.gz"
                    compressed = tf.extractfile(member).read()
                    raw = gzip.decompress(compressed)
                    models[variant] = {
                        "member": member,
                        "compressedSha256": sha(compressed),
                        "uncompressedSha256": sha(raw),
                        "compressedBytes": len(compressed),
                        "uncompressedBytes": len(raw),
                        "headerHex": raw[:16].hex(),
                    }
            rows.append({
                "language": lang,
                "expectedPackageName": name,
                "expectedVersion": VERSION,
                "metadataUrl": meta_url,
                "tarballUrl": tarball_url,
                "npmDistShasum": meta["dist"].get("shasum"),
                "tarballSha256": tarball_sha,
                "tarballBytes": len(data),
                "models": models,
            })
    out = {
        "schemaVersion": "2026-12-15-w18-language-trust-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "source": "registry.npmjs.org exact-version metadata and tarballs; computed in W18, not from W15 historical receipt",
        "rows": rows,
        "limits": "Trust anchor for packaging/model bytes only; no OCR accuracy or runtime compatibility claim.",
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"rows": len(rows), "out": str(OUT), "bytes": OUT.stat().st_size}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
