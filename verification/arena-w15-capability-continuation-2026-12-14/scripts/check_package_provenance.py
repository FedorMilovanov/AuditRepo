#!/usr/bin/env python3
"""Record W15 npm registry metadata and tarball-content provenance.

Network is limited to registry.npmjs.org metadata endpoints; tarballs are
inspected locally from the clean prefix. The receipt deliberately records 404s
and the absence of bundled binaries instead of promoting a download route.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import tarfile
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

REGISTRY = "https://registry.npmjs.org"
PACKAGES = [
    ("@tesseract.js-data/eng", "1.0.0"),
    ("@tesseract.js-data/rus", "1.0.0"),
    ("@tesseract.js-data/deu", "1.0.0"),
    ("@tesseract.js-data/fra", "1.0.0"),
    ("@tesseract.js-data/dan", "1.0.0"),
    ("@tesseract.js-data/spa", "1.0.0"),
    ("tesseract.js", "5.1.1"),
    ("tesseract.js-core", "5.1.1"),
    ("@sparticuz/chromium", "158.0.1"),
    ("@sparticuz/chromium-min", "158.0.1"),
    ("@playwright/browser-firefox", "1.66.0"),
    ("playwright-firefox", "1.66.0"),
    ("geckodriver", "8.0.0"),
    ("playwright-core", "1.66.0"),
    ("@sparticuz/firefox", None),
    ("firefox-bin", None),
]
TARBALL_FILES = {
    "@sparticuz/chromium": "sparticuz-chromium-158.0.1.tgz",
    "@sparticuz/chromium-min": "sparticuz-chromium-min-158.0.1.tgz",
    "@playwright/browser-firefox": "playwright-browser-firefox-1.66.0.tgz",
    "playwright-firefox": "playwright-firefox-1.66.0.tgz",
    "playwright-core": "playwright-core-1.66.0.tgz",
    "tesseract.js": "tesseract.js-5.1.1.tgz",
    "tesseract.js-core": "tesseract.js-core-5.1.1.tgz",
}
for lang in ("eng", "rus", "deu", "fra", "dan", "spa"):
    TARBALL_FILES[f"@tesseract.js-data/{lang}"] = f"tesseract.js-data-{lang}-1.0.0.tgz"


def registry_get(name: str, version: str | None):
    encoded = urllib.parse.quote(name, safe="@")
    url = f"{REGISTRY}/{encoded}" + (f"/{version}" if version else "")
    try:
        with urllib.request.urlopen(url, timeout=20) as response:
            return response.status, json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        return error.code, {"error": error.reason}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--prefix", default="/tmp/arena-w15-clean")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    prefix = Path(args.prefix)
    tarballs = prefix / "tarballs"
    rows = []
    for name, version in PACKAGES:
        status, metadata = registry_get(name, version)
        row = {"package": name, "requestedVersion": version, "registryStatus": status}
        if status == 200:
            dist = metadata.get("dist") or {}
            row.update({
                "resolvedVersion": metadata.get("version"),
                "license": metadata.get("license"),
                "distShasum": dist.get("shasum"),
                "distIntegrity": dist.get("integrity"),
                "distTarball": dist.get("tarball"),
                "dependencies": metadata.get("dependencies") or {},
            })
        tarball_name = TARBALL_FILES.get(name)
        if tarball_name and (tarballs / tarball_name).is_file():
            p = tarballs / tarball_name
            with tarfile.open(p, "r:gz") as tf:
                members = sorted(m.name for m in tf.getmembers() if m.isfile())
            row.update({
                "localTarball": tarball_name,
                "localTarballBytes": p.stat().st_size,
                "localTarballSha256": hashlib.sha256(p.read_bytes()).hexdigest(),
                "binMembers": [m for m in members if m.startswith("package/bin/")],
                "hasInstallJs": "package/install.js" in members,
                "traineddataMembers": [m for m in members if m.endswith(".traineddata.gz")],
                "memberCount": len(members),
            })
        rows.append(row)
    full = next(r for r in rows if r["package"] == "@sparticuz/chromium")
    mini = next(r for r in rows if r["package"] == "@sparticuz/chromium-min")
    firefox_stubs = [r for r in rows if r["package"] in ("@playwright/browser-firefox", "playwright-firefox")]
    receipt = {
        "schemaVersion": "2026-12-14-w15-npm-provenance-1",
        "status": "VERIFIED_SESSION_SPECIFIC",
        "source": REGISTRY,
        "rows": rows,
        "findings": {
            "fullChromiumHasBinMembers": bool(full.get("binMembers")),
            "minChromiumHasBinMembers": bool(mini.get("binMembers")),
            "firefoxStubsHaveInstallJs": all(r.get("hasInstallJs") for r in firefox_stubs),
            "firefoxStubsHaveNoBinMembers": all(not r.get("binMembers") for r in firefox_stubs),
            "sixLanguageDataPackages": sum(1 for r in rows if r["package"].startswith("@tesseract.js-data/") and r.get("traineddataMembers")),
            "absentFirefoxPackages": [r["package"] for r in rows if r["registryStatus"] == 404],
        },
        "limits": "Registry metadata and local tarball inspection only; no official Firefox CDN, GitHub release asset, Mozilla host, browser download or system install was attempted. A 404 is not proof that no third-party route exists.",
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"status": receipt["status"], "findings": receipt["findings"], "out": str(out)}, ensure_ascii=False))
    return 0 if receipt["findings"]["fullChromiumHasBinMembers"] and not receipt["findings"]["minChromiumHasBinMembers"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
