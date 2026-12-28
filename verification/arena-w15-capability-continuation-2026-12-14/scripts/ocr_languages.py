#!/usr/bin/env python3
"""Run six pinned Tesseract language models against clean synthetic fixtures.

The traineddata files are decompressed from local @tesseract.js-data npm
tarballs into the isolated prefix; no network, apt, system install or CDN is
used. Tesseract 5.5.2 comes from the pinned tesseract-bin==1.1.0 wheel.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import os
import subprocess
import sys
import tarfile
import unicodedata
from pathlib import Path

PREFIX = Path(os.environ.get("W15_PREFIX", "/tmp/arena-w15-clean"))
sys.path.insert(0, str(PREFIX / "py"))
TAR = PREFIX / "tarballs"
TESSDATA = PREFIX / "tessdata"
IMAGES = PREFIX / "lang-images"
RESULTS = PREFIX / "results"
TESSDATA.mkdir(parents=True, exist_ok=True)
RESULTS.mkdir(parents=True, exist_ok=True)
BIN = PREFIX / "py" / "tesseract_bin" / "data" / "bin" / "tesseract"
BIN.chmod(0o755)
LANGS = ("eng", "rus", "deu", "fra", "dan", "spa")


def strip_marks(text: str) -> str:
    return "".join(ch for ch in unicodedata.normalize("NFD", text) if not unicodedata.combining(ch))


def compact(text: str) -> str:
    return "".join(ch.lower() for ch in strip_marks(text) if ch.isalnum())


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    trained = {}
    for lang in LANGS:
        archive = TAR / f"tesseract.js-data-{lang}-1.0.0.tgz"
        with tarfile.open(archive, "r:gz") as tf:
            data = tf.extractfile(f"package/4.0.0/{lang}.traineddata.gz").read()
        raw = gzip.decompress(data)
        out = TESSDATA / f"{lang}.traineddata"
        out.write_bytes(raw)
        trained[lang] = {"bytes": len(raw), "sha256": sha256(out), "gzSha256": hashlib.sha256(data).hexdigest()}
    env = {**os.environ, "TESSDATA_PREFIX": str(TESSDATA)}
    version = subprocess.check_output([str(BIN), "--version"], text=True, env=env).strip().splitlines()[0]
    langs = [x.strip() for x in subprocess.check_output([str(BIN), "--list-langs"], text=True, env=env, stderr=subprocess.STDOUT).splitlines()[1:] if x.strip()]
    fixtures = json.loads((RESULTS / "language-fixtures.json").read_text(encoding="utf-8"))
    expected = {r["language"]: r["expected"] for r in fixtures["rows"]}
    rows = []
    for lang in LANGS:
        image = IMAGES / f"{lang}.png"
        proc = subprocess.run([str(BIN), str(image), "stdout", "-l", lang, "--psm", "6"], env=env, text=True, capture_output=True, timeout=120)
        text = proc.stdout.replace("\f", " ").strip()
        normalized = strip_marks(text)
        wanted = strip_marks(expected[lang])
        exact = wanted in normalized
        compact_hit = compact(wanted) in compact(text)
        rows.append({
            "language": lang,
            "expected": expected[lang],
            "text": text,
            "returnCode": proc.returncode,
            "stderrTail": proc.stderr.strip()[-300:],
            "exactDiacriticStrippedHit": exact,
            "compactHit": compact_hit,
            "traineddata": trained[lang],
        })
    ok = all(r["returnCode"] == 0 and r["compactHit"] for r in rows) and set(LANGS).issubset(set(langs))
    receipt = {
        "schemaVersion": "2026-12-14-w15-language-ocr-cli-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "PARTIAL",
        "tesseractVersion": version,
        "availableLanguages": langs,
        "tessdata": str(TESSDATA),
        "rows": rows,
        "compactHits": sum(r["compactHit"] for r in rows),
        "total": len(rows),
        "limits": "Six clean synthetic single-line images and npm 4.0.0 models; no noisy multilingual scan, handwriting, layout/table fidelity, redaction or browser-worker claim.",
    }
    (RESULTS / "language-ocr-cli.json").write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(receipt, ensure_ascii=False, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
