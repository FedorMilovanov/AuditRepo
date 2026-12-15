#!/usr/bin/env python3
"""Inspect pinned @tesseract.js-data language packages without network access.

The caller must place the six npm tarballs in "$W15_PREFIX/tarballs":
  @tesseract.js-data/{eng,rus,deu,fra,dan,spa}@1.0.0
The script verifies package contents, gzip headers and SHA-256 digests. It does
not claim that any of the models has been used for OCR in this session.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import os
import sys
import tarfile
from pathlib import Path

PREFIX = Path(os.environ.get("W15_PREFIX", "/tmp/arena-w15-clean"))
TARBALLS = PREFIX / "tarballs"
RESULTS = PREFIX / "results"
RESULTS.mkdir(parents=True, exist_ok=True)
ROOT = Path(__file__).resolve().parents[3]
DEFAULT_TRUST = ROOT / "verification/arena-w18-audit-response-2026-12-15/results/trusted-language-digests.json"
TRUST_PATH = Path(os.environ.get("W15_LANGUAGE_TRUST", str(DEFAULT_TRUST)))
LANGS = ("eng", "rus", "deu", "fra", "dan", "spa")


def member_bytes(tf: tarfile.TarFile, name: str) -> bytes:
    f = tf.extractfile(name)
    if f is None:
        raise RuntimeError(f"missing archive member {name}")
    return f.read()


def main() -> int:
    trust = {}
    if TRUST_PATH.is_file():
        try:
            trust = {r["language"]: r for r in json.loads(TRUST_PATH.read_text(encoding="utf-8"))["rows"]}
        except Exception as e:
            print(f"trust anchor unreadable: {e}", file=sys.stderr)
    rows = []
    for lang in LANGS:
        path = TARBALLS / f"tesseract.js-data-{lang}-1.0.0.tgz"
        if not path.exists():
            rows.append({"language": lang, "status": "NOT_TESTED", "reason": "missing tarball"})
            continue
        expected = trust.get(lang)
        problems = []
        tarball_sha = hashlib.sha256(path.read_bytes()).hexdigest()
        if not expected:
            problems.append("no trusted digest anchor")
        elif tarball_sha != expected["tarballSha256"]:
            problems.append("tarball SHA-256 mismatch")
        with tarfile.open(path, "r:gz") as tf:
            names = sorted(m.name for m in tf.getmembers() if m.isfile())
            pkg = json.loads(member_bytes(tf, "package/package.json"))
            idx = member_bytes(tf, "package/index.js").decode("utf-8", "replace")
            if expected:
                if pkg.get("name") != expected["expectedPackageName"]:
                    problems.append("package name mismatch")
                if pkg.get("version") != expected["expectedVersion"]:
                    problems.append("package version mismatch")
            trained = {}
            for version in ("4.0.0", "4.0.0_best_int"):
                name = f"package/{version}/{lang}.traineddata.gz"
                data = member_bytes(tf, name)
                raw = gzip.decompress(data)
                item = {
                    "compressedBytes": len(data),
                    "uncompressedBytes": len(raw),
                    "compressedSha256": hashlib.sha256(data).hexdigest(),
                    "uncompressedSha256": hashlib.sha256(raw).hexdigest(),
                    "headerHex": raw[:16].hex(),
                }
                if expected:
                    exp = expected["models"][version]
                    for k in ("compressedSha256", "uncompressedSha256", "compressedBytes", "uncompressedBytes", "headerHex"):
                        if item[k] != exp[k]:
                            problems.append(f"{version} {k} mismatch")
                trained[version] = item
            rows.append({
                "language": lang,
                "status": "VERIFIED_SESSION_SPECIFIC" if not problems else "BLOCKED",
                "tarballBytes": path.stat().st_size,
                "tarballSha256": tarball_sha,
                "expectedTarballSha256": expected["tarballSha256"] if expected else None,
                "package": {"name": pkg.get("name"), "version": pkg.get("version")},
                "members": names,
                "traineddata": trained,
                "indexMentionsVersion": "4.0.0" in idx,
                "problems": problems,
            })
    receipt = {
        "schemaVersion": "2026-12-14-w15-language-packages-1",
        "method": "npm registry tarballs unpacked in memory; compared with W18 trusted SHA-256/name/version/model anchors; gzip CRC also exercised",
        "rows": rows,
        "limits": "Availability, packaging and checksums only; no multilingual OCR accuracy or runtime compatibility smoke. Without the W18 trust anchor the row cannot be VERIFIED.",
    }
    (RESULTS / "language-packages.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(receipt, ensure_ascii=False, indent=2))
    return 0 if all(r["status"] == "VERIFIED_SESSION_SPECIFIC" for r in rows) else 1


if __name__ == "__main__":
    raise SystemExit(main())
