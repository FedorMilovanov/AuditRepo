#!/usr/bin/env python3
"""Build the single versioned Arena runtime catalog from permitted registries.

This script only reads package metadata and downloads immutable tarballs/wheels
from the egress-approved hosts.  It never runs package lifecycle scripts, never
follows a redirect to an unapproved host, and never uses a session-local archive
as a source of truth.  Every artifact is checked against registry metadata and
recorded by SHA-256 + size; the resulting catalog is the input to
arena_runtime_manager.py.

Usage:
  python3 scripts/arena-runtime-manager/build_catalog.py \
    --download-dir /tmp/arena-w11-catalog-downloads \
    --out scripts/arena-runtime-manager/runtime-catalog.json \
    --receipt verification/arena-capability-expansion-2026-12-13/results/catalog-build.json
"""
from __future__ import annotations

import argparse
import base64
import concurrent.futures
import datetime as dt
import hashlib
import json
import os
import pathlib
import subprocess
import sys
import urllib.parse
import urllib.request
from typing import Any

ALLOWED_HOSTS = {
    "api.github.com",
    "codeload.github.com",
    "files.pythonhosted.org",
    "github.com",
    "pypi.org",
    "registry.npmjs.org",
}
NPM_SPECS = [
    ("ffmpeg-npm", "@ffmpeg-installer/linux-x64", "4.1.0"),
    ("ffprobe-npm", "@ffprobe-installer/linux-x64", "5.2.0"),
    ("tesseract-js", "tesseract.js", "5.1.1"),
    ("tesseract-data-eng", "@tesseract.js-data/eng", "1.0.0"),
    ("espeak-ng", "espeak-ng", "1.0.2"),
    ("pandoc-wasm", "pandoc-wasm", "1.2.0"),
    ("firefox-binary", "firefox-binary", "60.7.0"),
    ("chromium-sparticuz", "@sparticuz/chromium", "153.0.0"),
    ("playwright-1641", "playwright", "1.64.1"),
    ("playwright-core-1652", "playwright-core", "1.65.2"),
    ("node-linux-x64", "node-linux-x64", "22.22.3"),
]
PYPI_SPECS = [
    ("imageio-ffmpeg", "imageio-ffmpeg", "0.6.0"),
    ("pillow", "Pillow", "11.3.0"),
    ("pypdf", "pypdf", "6.1.3"),
    ("pypdfium2", "pypdfium2", "5.0.0"),
    ("reportlab", "reportlab", "4.4.4"),
    ("python-docx", "python-docx", "1.2.0"),
    ("openpyxl", "openpyxl", "3.1.5"),
    ("python-pptx", "python-pptx", "1.0.2"),
    ("fpdf2", "fpdf2", "2.8.5"),
    ("lxml", "lxml", "6.0.2"),
    ("typing-extensions", "typing_extensions", "4.15.0"),
    ("et-xmlfile", "et_xmlfile", "2.0.0"),
    ("charset-normalizer", "charset-normalizer", "3.4.3"),
    ("xlsxwriter", "XlsxWriter", "3.2.9"),
]
BLOCKED_SOURCES = [
    {
        "id": "playwright-cdn-webkit-2388",
        "url": "https://cdn.playwright.dev/builds/webkit/2388/webkit-debian-12.zip",
        "purpose": "Official Playwright WebKit 2388 Debian 12 browser ZIP",
        "expectedHost": "cdn.playwright.dev",
    },
    {
        "id": "playwright-cdn-firefox-1572",
        "url": "https://cdn.playwright.dev/builds/firefox/1572/firefox-debian-12.zip",
        "purpose": "Official Playwright Firefox 1572 Debian 12 browser ZIP",
        "expectedHost": "cdn.playwright.dev",
    },
    {
        "id": "raw-githubusercontent-readme",
        "url": "https://raw.githubusercontent.com/FedorMilovanov/AuditRepo/main/README.md",
        "purpose": "Raw GitHub blob host (not an approved shell egress host)",
        "expectedHost": "raw.githubusercontent.com",
    },
    {
        "id": "github-release-asset",
        "url": "https://github.com/cli/cli/releases/download/v2.107.0/gh_2.107.0_checksums.txt",
        "purpose": "GitHub release asset route; expected redirect to a blocked asset host",
        "expectedHost": "github.com",
    },
    {
        "id": "oci-ghcr",
        "url": "https://ghcr.io/v2/",
        "purpose": "GitHub Container Registry OCI v2 API",
        "expectedHost": "ghcr.io",
    },
    {
        "id": "oci-mcr",
        "url": "https://mcr.microsoft.com/v2/",
        "purpose": "Microsoft Container Registry OCI v2 API",
        "expectedHost": "mcr.microsoft.com",
    },
    {
        "id": "apt-debian",
        "url": "https://deb.debian.org/debian/dists/bookworm/Release",
        "purpose": "Debian apt mirror",
        "expectedHost": "deb.debian.org",
    },
    {
        "id": "mozilla-archive",
        "url": "https://archive.mozilla.org/pub/firefox/releases/",
        "purpose": "Mozilla official Firefox release archive",
        "expectedHost": "archive.mozilla.org",
    },
]
GITHUB_SOURCES = [
    {
        "id": "github-api-readme-blob",
        "method": "GET",
        "url": "https://api.github.com/repos/FedorMilovanov/AuditRepo/contents/README.md?ref=d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9",
        "accept": "application/vnd.github.raw",
        "purpose": "Immutable Git-history blob through the approved raw Contents API",
        "ref": "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9",
        "expectedGitBlobSha": "33d64d97d8b2c65860f7f608d4b27aa1d9edf27d",
        "expectedSha256": "c7599f1e669e9a1489b8ac93748aec837c6c238ff15cd26c648df94cda47d9dd",
        "expectedSize": 7391,
        "repeatGet": 2,
    },
    {
        "id": "github-api-git-blob",
        "method": "GET",
        "url": "https://api.github.com/repos/FedorMilovanov/AuditRepo/git/blobs/33d64d97d8b2c65860f7f608d4b27aa1d9edf27d",
        "accept": "application/vnd.github+json",
        "purpose": "Immutable Git blob object through the GitHub Git Data API (base64)",
        "expectedSha256": "c7599f1e669e9a1489b8ac93748aec837c6c238ff15cd26c648df94cda47d9dd",
        "expectedSize": 7391,
        "repeatGet": 2,
    },
    {
        "id": "codeload-playwright-tag",
        "method": "HEAD",
        "url": "https://codeload.github.com/microsoft/playwright/tar.gz/refs/tags/v1.65.2",
        "purpose": "Immutable source archive from codeload.github.com",
        "expectedSha256": "c7436416781063fdb0ca969076f5eb522de697c5a5af7601f0cac8e2f657ed51",
        "expectedSize": 40881829,
        "repeatGet": 2,
    },
    {
        "id": "github-api-webkit-zip-manifest",
        "method": "GET",
        "url": "https://api.github.com/repos/FedorMilovanov/AuditRepo/contents/.webkit-mirror-tmp/MANIFEST.txt?ref=2225d7b45ccb006285d330de9dd377c7106f02a0",
        "accept": "application/vnd.github.raw",
        "purpose": "Pinned historical WebKit ZIP manifest (approved primary install material source)",
        "ref": "2225d7b45ccb006285d330de9dd377c7106f02a0",
        "repeatGet": 2,
    },
    {
        "id": "github-api-webkit-libs-manifest",
        "method": "GET",
        "url": "https://api.github.com/repos/FedorMilovanov/AuditRepo/contents/.webkit-libs-tmp/MANIFEST.txt?ref=5bb1f0d27294e9c253a4c0d012d82d45f45d8e51",
        "accept": "application/vnd.github.raw",
        "purpose": "Pinned historical WebKit Debian 12 libraries manifest",
        "ref": "5bb1f0d27294e9c253a4c0d012d82d45f45d8e51",
        "repeatGet": 2,
    },
]


def utc_now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def assert_allowed(url: str) -> None:
    # W16-AUDIT-18: both scheme and host must be approved before the first
    # opener.open(); hop-by-hop redirect checks remain in the handler below.
    parsed = urllib.parse.urlsplit(url)
    host = parsed.hostname or ""
    if parsed.scheme != "https":
        raise ValueError(f"URL scheme must be https before any request: {parsed.scheme or 'none'} ({url})")
    if host not in ALLOWED_HOSTS:
        raise ValueError(f"URL host not in approved egress set: {host} ({url})")


class AllowlistRedirectHandler(urllib.request.HTTPRedirectHandler):
    """W16-AUDIT-18 / W16-IA-009: check every hop before it is requested."""

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        parsed = urllib.parse.urlsplit(newurl)
        host = parsed.hostname or ""
        if parsed.scheme != "https" or host not in ALLOWED_HOSTS:
            raise RuntimeError(f"BLOCKED redirect to unapproved target: {parsed.scheme}://{host}")
        return super().redirect_request(req, fp, code, msg, headers, newurl)


def get_json(url: str) -> dict[str, Any]:
    assert_allowed(url)
    req = urllib.request.Request(url, headers={"User-Agent": "arena-runtime-catalog/1.0", "Accept": "application/json"})
    opener = urllib.request.build_opener(AllowlistRedirectHandler())
    with opener.open(req, timeout=60) as r:
        if r.status != 200:
            raise RuntimeError(f"HTTP {r.status} for {url}")
        final = urllib.parse.urlsplit(r.geturl())
        if final.scheme != "https" or (final.hostname or "") not in ALLOWED_HOSTS:
            raise RuntimeError(f"BLOCKED final URL outside allowlist: {r.geturl()}")
        return json.loads(r.read().decode("utf-8"))


def download(url: str, path: pathlib.Path) -> dict[str, Any]:
    assert_allowed(url)
    path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        "curl", "-fsSL", "--proto", "=https", "--max-redirs", "0",
        "--connect-timeout", "10", "--max-time", "300",
        "-o", str(path), url,
    ]
    p = subprocess.run(cmd, capture_output=True, text=True, timeout=330)
    if p.returncode != 0:
        raise RuntimeError(f"download failed rc={p.returncode}: {url}: {p.stderr.strip()[:300]}")
    data = path.read_bytes()
    return {
        "bytes": len(data),
        "sha256": hashlib.sha256(data).hexdigest(),
        "sha512": hashlib.sha512(data).hexdigest(),
        "localPath": str(path),
    }


def npm_entry(spec: tuple[str, str, str], download_dir: pathlib.Path) -> dict[str, Any]:
    key, name, version = spec
    meta_url = "https://registry.npmjs.org/" + urllib.parse.quote(name, safe="@/") + "/" + version
    meta = get_json(meta_url)
    dist = meta["dist"]
    tarball = dist["tarball"]
    artifact = download(tarball, download_dir / f"npm-{key}-{version}.tgz")
    integrity = dist.get("integrity", "")
    if integrity.startswith("sha512-"):
        expected = base64.b64decode(integrity.split("-", 1)[1]).hex()
        if expected != artifact["sha512"]:
            raise RuntimeError(f"npm sha512 integrity mismatch for {name}@{version}")
    return {
        "id": key,
        "ecosystem": "npm",
        "name": name,
        "version": version,
        "metadataUrl": meta_url,
        "sourceUrl": tarball,
        "artifactKind": "npm-tarball",
        "expectedSha256": artifact["sha256"],
        "expectedSize": artifact["bytes"],
        "registryIntegrity": integrity,
        "registryShasum": dist.get("shasum"),
        "unpackedSize": dist.get("unpackedSize"),
        "license": meta.get("license"),
        "artifactDownload": artifact,
        "installMethod": "npm-install-ignore-scripts",
        "smoke": "package-manager restore + real operation; see verification receipts",
        "profiles": [],
    }


def choose_wheel(files: list[dict[str, Any]]) -> dict[str, Any]:
    wheels = [f for f in files if f.get("packagetype") == "bdist_wheel"]
    if not wheels:
        raise RuntimeError("no wheel found")
    pure = [f for f in wheels if "py3-none-any" in f["filename"]]
    if pure:
        return sorted(pure, key=lambda f: f["filename"])[0]
    cp311 = [f for f in wheels if "cp311" in f["filename"] and "manylinux" in f["filename"] and "x86_64" in f["filename"]]
    if cp311:
        return sorted(cp311, key=lambda f: f["filename"])[0]
    linux = [f for f in wheels if "manylinux" in f["filename"] and "x86_64" in f["filename"]]
    if linux:
        return sorted(linux, key=lambda f: f["filename"])[0]
    return sorted(wheels, key=lambda f: f["filename"])[0]


def pypi_entry(spec: tuple[str, str, str], download_dir: pathlib.Path) -> dict[str, Any]:
    key, name, version = spec
    meta_url = f"https://pypi.org/pypi/{urllib.parse.quote(name)}/{version}/json"
    meta = get_json(meta_url)
    wheel = choose_wheel(meta["urls"])
    artifact = download(wheel["url"], download_dir / wheel["filename"])
    expected_sha = wheel["digests"]["sha256"]
    if artifact["sha256"] != expected_sha:
        raise RuntimeError(f"PyPI sha256 mismatch for {wheel['filename']}")
    if artifact["bytes"] != wheel["size"]:
        raise RuntimeError(f"PyPI size mismatch for {wheel['filename']}")
    return {
        "id": key,
        "ecosystem": "pypi",
        "name": name,
        "version": version,
        "metadataUrl": meta_url,
        "sourceUrl": wheel["url"],
        "artifactKind": "python-wheel",
        "wheelFilename": wheel["filename"],
        "expectedSha256": artifact["sha256"],
        "expectedSize": artifact["bytes"],
        "registrySha256": expected_sha,
        "requiresPython": meta.get("info", {}).get("requires_python"),
        "license": (meta.get("info", {}).get("license") or "")[:120],
        "artifactDownload": artifact,
        "installMethod": "pip-install-exact-version",
        "smoke": "package-manager restore + real operation; see verification receipts",
        "profiles": [],
    }


def assign_profiles(entries: list[dict[str, Any]]) -> None:
    mapping = {
        "ffmpeg-npm": ["ffmpeg", "media"],
        "ffprobe-npm": ["ffmpeg", "media"],
        "imageio-ffmpeg": ["ffmpeg", "media"],
        "tesseract-js": ["ocr", "documents"],
        "tesseract-data-eng": ["ocr", "documents"],
        "espeak-ng": ["tts", "media"],
        "pandoc-wasm": ["documents"],
        "pypdf": ["documents"],
        "pypdfium2": ["documents"],
        "reportlab": ["documents"],
        "fpdf2": ["documents-optional"],
        "python-docx": ["documents", "office"],
        "openpyxl": ["documents", "office"],
        "python-pptx": ["documents", "office"],
        "lxml": ["documents", "office"],
        "typing-extensions": ["documents", "office"],
        "et-xmlfile": ["documents", "office"],
        "charset-normalizer": ["documents", "office"],
        "xlsxwriter": ["documents", "office"],
        "pillow": ["images", "documents", "media"],
        "chromium-sparticuz": ["chromium"],
        "playwright-1641": ["chromium"],
        "playwright-core-1652": ["webkit", "chromium"],
        "firefox-binary": ["firefox-alt"],
        "node-linux-x64": ["node-runtime"],
    }
    for e in entries:
        e["profiles"] = mapping.get(e["id"], [])


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--download-dir", default="/tmp/arena-w11-catalog-downloads")
    ap.add_argument("--out", default="scripts/arena-runtime-manager/runtime-catalog.json")
    ap.add_argument("--receipt", default="verification/arena-capability-expansion-2026-12-13/results/catalog-build.json")
    args = ap.parse_args()
    download_dir = pathlib.Path(args.download_dir).resolve()
    download_dir.mkdir(parents=True, exist_ok=True)
    started = utc_now()

    entries: list[dict[str, Any]] = []
    errors: list[dict[str, str]] = []
    jobs: list[tuple[str, Any]] = [("npm", s) for s in NPM_SPECS] + [("pypi", s) for s in PYPI_SPECS]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        fut = {}
        for kind, spec in jobs:
            fn = npm_entry if kind == "npm" else pypi_entry
            fut[ex.submit(fn, spec, download_dir)] = (kind, spec)
        for f in concurrent.futures.as_completed(fut):
            kind, spec = fut[f]
            try:
                entries.append(f.result())
                print(f"OK {kind} {spec[1]} {spec[2]}", file=sys.stderr)
            except Exception as e:  # keep exact cause in receipt
                errors.append({"ecosystem": kind, "spec": list(spec), "error": str(e)})
                print(f"ERROR {kind} {spec[1]} {spec[2]}: {e}", file=sys.stderr)
    if errors:
        raise RuntimeError(f"catalog build incomplete: {errors}")
    entries.sort(key=lambda e: (e["ecosystem"], e["id"]))
    assign_profiles(entries)

    github_entries = [
        {
            "id": "webkit-2388-zip",
            "ecosystem": "github-api-immutable-blobs",
            "name": "webkit-debian-12.zip",
            "version": "2388 / 27.2",
            "artifactKind": "reassembled-zip",
            "expectedSha256": "b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba",
            "expectedSize": 106290873,
            "sourceRefs": ["2225d7b45ccb006285d330de9dd377c7106f02a0"],
            "installMethod": "fetch-material-from-github.py + reinstall.sh",
            "smoke": "existing strict re-audit acceptance.cjs / smoke.cjs",
            "profiles": ["webkit"],
            "status": "VERIFIED_SESSION_SPECIFIC",
        },
        {
            "id": "webkit-debian12-libs",
            "ecosystem": "github-api-immutable-blobs",
            "name": "webkit-debian12-libs.tar.gz",
            "version": "strict re-audit bundle",
            "artifactKind": "reassembled-tarball",
            "expectedSha256": "fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4",
            "expectedSize": 198511693,
            "sourceRefs": ["5bb1f0d27294e9c253a4c0d012d82d45f45d8e51"],
            "installMethod": "fetch-material-from-github.py + reinstall.sh",
            "smoke": "dependency-audit.json with 574 sonames / 0 ldd misses",
            "profiles": ["webkit", "system-libraries"],
            "status": "VERIFIED_SESSION_SPECIFIC",
        },
        {
            "id": "firefox-1572-official",
            "ecosystem": "official-cdn",
            "name": "firefox-debian-12.zip",
            "version": "1572 / 159.0",
            "sourceUrl": "https://cdn.playwright.dev/builds/firefox/1572/firefox-debian-12.zip",
            "artifactKind": "browser-zip",
            "expectedSha256": None,
            "expectedSize": None,
            "installMethod": "playwright install firefox (official CDN)",
            "smoke": "playwright firefox.launch + unified browser capability test",
            "profiles": ["firefox"],
            "status": "BLOCKED",
            "limits": "Official CDN host is outside approved shell egress; no independent SHA-256 recovered from Playwright 1.65.2 metadata.",
        },
    ]
    all_entries = entries + github_entries
    catalog = {
        "schemaVersion": "1.0.0",
        "catalogVersion": "2026-12-13-w11-1",
        "generatedAt": utc_now(),
        "purpose": "Single versioned runtime catalog for the Arena Runtime Manager; provenance and exact-artifact recovery, not a guarantee of session persistence.",
        "policy": {
            "allowedHosts": sorted(ALLOWED_HOSTS),
            "noLifecycleScripts": True,
            "noRedirectOutsideAllowlist": True,
            "requireSha256BeforeInstall": True,
            "durableStore": "Git-tracked catalog and receipts in this repository; runtime prefixes are reconstructible and must be rechecked each session.",
            "statusVocabulary": ["VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"],
        },
        "artifacts": all_entries,
        "sourceProbes": GITHUB_SOURCES,
        "blockedSources": BLOCKED_SOURCES,
        "profiles": {
            "media": ["ffmpeg-npm", "ffprobe-npm", "imageio-ffmpeg", "pillow", "espeak-ng"],
            "ocr": ["tesseract-js", "tesseract-data-eng"],
            "documents": ["pypdf", "pypdfium2", "reportlab", "pillow", "python-docx", "openpyxl", "python-pptx", "lxml", "typing-extensions", "et-xmlfile", "charset-normalizer", "xlsxwriter", "pandoc-wasm"],
            "documents-optional": ["fpdf2"],
            "chromium": ["chromium-sparticuz", "playwright-1641"],
            "webkit": ["webkit-2388-zip", "webkit-debian12-libs", "playwright-core-1652"],
            "firefox": ["firefox-1572-official"],
            "firefox-alt": ["firefox-binary"],
            "node-runtime": ["node-linux-x64"],
        },
        "browserCatalog": {
            "chromium": {"package": "@sparticuz/chromium@153.0.0", "playwright": "playwright@1.64.1", "expectedVersion": "153.0.8010.0", "mode": "headless"},
            "webkit": {"revision": "2388", "expectedVersion": "27.2", "mode": "headless WPE / software Mesa surfaceless", "internalSandbox": "NOT ESTABLISHED"},
            "firefox": {"revision": "1572", "expectedVersion": "159.0", "mode": "headless", "officialSource": "BLOCKED"},
        },
    }
    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(catalog, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    receipt = {
        "generatedAt": utc_now(),
        "startedAt": started,
        "catalogPath": str(out),
        "catalogSha256": hashlib.sha256(out.read_bytes()).hexdigest(),
        "artifactCount": len(all_entries),
        "npmCount": len(NPM_SPECS),
        "pypiCount": len(PYPI_SPECS),
        "downloadDir": str(download_dir),
        "allowedHosts": sorted(ALLOWED_HOSTS),
        "errors": errors,
        "artifacts": [
            {
                "id": e["id"],
                "ecosystem": e["ecosystem"],
                "name": e["name"],
                "version": e["version"],
                "sourceUrl": e.get("sourceUrl"),
                "sha256": e.get("expectedSha256"),
                "bytes": e.get("expectedSize"),
                "wheelFilename": e.get("wheelFilename"),
                "registryIntegrity": e.get("registryIntegrity"),
            }
            for e in all_entries
        ],
    }
    rp = pathlib.Path(args.receipt)
    rp.parent.mkdir(parents=True, exist_ok=True)
    rp.write_text(json.dumps(receipt, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "catalog": str(out), "receipt": str(rp), "artifacts": len(all_entries)}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
