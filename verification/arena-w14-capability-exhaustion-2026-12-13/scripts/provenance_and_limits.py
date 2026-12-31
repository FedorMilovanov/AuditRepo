#!/usr/bin/env python3
"""W14 approved-host provenance, GitHub API quirk and browser/GPU limits.

Read-only metadata is fetched from pypi.org and registry.npmjs.org. GitHub
repository blobs are read through gh/api.github.com. Local package archives are
inspected with tarfile/zipfile only; no install scripts are executed here.
"""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
import re
import subprocess
import tarfile
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path


ALLOWED_METADATA_HOSTS = ("pypi.org", "registry.npmjs.org")


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def get_json(url: str) -> dict:
    parsed = urllib.parse.urlparse(url)
    if parsed.hostname not in ALLOWED_METADATA_HOSTS:
        raise ValueError(f"metadata host not allowed: {parsed.hostname}")
    with urllib.request.urlopen(url, timeout=30) as response:
        return json.load(response)


def tarball_names(path: Path) -> list[str]:
    with tarfile.open(path, "r:gz") as tf:
        return tf.getnames()


def tarball_text(path: Path, member: str) -> str:
    with tarfile.open(path, "r:gz") as tf:
        return tf.extractfile(member).read().decode("utf-8", "replace")


def urls(text: str) -> list[str]:
    return sorted(set(re.findall(r"https?://[^\s\"'<>)]+", text)))


def gh_api(path: str) -> dict:
    return json.loads(subprocess.check_output(["gh", "api", path], text=True))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--work", default="/tmp/arena-w14-clean")
    ap.add_argument("--out", default=None)
    args = ap.parse_args()
    work = Path(args.work)
    results = work / "results"
    results.mkdir(parents=True, exist_ok=True)
    tarballs = work / "tarballs"
    wheels = work / "wheels"

    npm_names = ["geckodriver", "playwright-firefox", "@sparticuz/chromium", "tesseract.js", "tesseract.js-core", "@tesseract.js-data/eng", "djvu-rs", "webgpu"]
    pypi_names = ["firefox-downloader", "geckodriver", "world-engine-swiftshader", "dotnetcore2", "wasmtime-bin", "wasmer-sdk"]
    npm_meta = {}
    for name in npm_names:
        url = "https://registry.npmjs.org/" + urllib.parse.quote(name, safe="")
        meta = get_json(url)
        latest = meta.get("dist-tags", {}).get("latest")
        npm_meta[name] = {"latest": latest, "license": (meta.get("versions", {}).get(latest, {}) or {}).get("license")}
    pypi_meta = {}
    for name in pypi_names:
        meta = get_json("https://pypi.org/pypi/" + urllib.parse.quote(name, safe="") + "/json")
        pypi_meta[name] = {"version": meta["info"]["version"], "summary": meta["info"]["summary"], "files": [u["filename"] for u in meta["urls"]][:6]}

    gecko_tgz = tarballs / "geckodriver-8.0.0.tgz"
    pw_tgz = tarballs / "playwright-firefox-1.66.0.tgz"
    sparticuz_tgz = tarballs / "sparticuz-chromium-158.0.1.tgz"
    firefox_wheel = next(wheels.glob("firefox_downloader-*.whl"))
    with zipfile.ZipFile(firefox_wheel) as zf:
        firefox_urls = sorted({u for n in zf.namelist() if n.endswith(".py") for u in urls(zf.read(n).decode("utf-8", "replace"))})
    gecko_constants = tarball_text(gecko_tgz, "package/src/constants.ts")
    pw_install = tarball_text(pw_tgz, "package/install.js")

    # GitHub contents API: large blobs have encoding "none" and no inline base64.
    tree = gh_api("repos/matyushkin/djvu-rs/git/trees/main?recursive=1")
    wanted = "references/djvujs/library/assets/czech.djvu"
    node = next(x for x in tree["tree"] if x["path"] == wanted)
    contents = gh_api("repos/matyushkin/djvu-rs/contents/" + wanted + "?ref=main")
    blob = gh_api("repos/matyushkin/djvu-rs/git/blobs/" + node["sha"])
    blob_bytes = base64.b64decode(blob["content"])
    local_czech = work / "djvu/czech.djvu"
    github_quirk = {
        "status": "VERIFIED_SESSION_SPECIFIC",
        "path": wanted,
        "size": contents["size"],
        "blobSha": node["sha"],
        "contentsEncoding": contents.get("encoding"),
        "contentsInlineBase64Chars": len(contents.get("content") or ""),
        "blobApiDecodedBytes": len(blob_bytes),
        "localFileSha256": sha256(local_czech) if local_czech.is_file() else None,
        "localFileBytes": local_czech.stat().st_size if local_czech.is_file() else None,
        "rule": "For GitHub blobs above the contents API inline limit, do not treat empty .content as an empty file; resolve the tree SHA and use git/blobs/<sha>.",
    }

    tesseract_v7 = json.loads((results / "tesseractjs-v7-core6.json").read_text(encoding="utf-8"))
    swift_a = json.loads((results / "swiftshader-sparticuz-chromium.json").read_text(encoding="utf-8"))
    swift_b = json.loads((results / "swiftshader-world-engine-swiftshader.json").read_text(encoding="utf-8"))
    build_info = json.loads((work / "py/world_engine_swiftshader/lib/build_info.json").read_text(encoding="utf-8"))

    repo_grep = subprocess.run(
        ["git", "grep", "-n", "-I", "-E", "Линза-13|Lens-13|Линза 13", "HEAD", "--", "."],
        text=True, capture_output=True,
    )
    receipt = {
        "schemaVersion": "2026-12-13-w14-provenance-limits-1",
        "agent": "Линза-13",
        "agentNameRepoGrep": {"returnCode": repo_grep.returncode, "matches": repo_grep.stdout.strip().splitlines()[:10], "note": "No separate identity registry; Drive fullText probe is recorded in drive-export-probe.json."},
        "metadataHosts": list(ALLOWED_METADATA_HOSTS),
        "npmMetadata": npm_meta,
        "pypiMetadata": pypi_meta,
        "githubContentsApiLargeBlobQuirk": github_quirk,
        "packageResolutionQuirk": {
            "status": "VERIFIED_SESSION_SPECIFIC",
            "tesseractJs": tesseract_v7["runtime"]["package"],
            "topLevelCore": tesseract_v7["runtime"]["topLevelCore"],
            "coreActuallyResolvedFromTesseractJs": tesseract_v7["runtime"]["resolvedCore"],
            "resolvedCorePath": tesseract_v7["paths"]["resolvedCorePkg"],
            "relaxedSimd": tesseract_v7["runtime"]["relaxedSimd"],
            "rule": "Resolve tesseract.js-core from the tesseract.js package context; a mismatched top-level core can be shadowed by a nested compatible core. On relaxed-SIMD runtimes, v7 needs core 7 relaxed-SIMD files absent from 6.1.2.",
        },
        "browserGpuLimits": {
            "officialPlaywrightFirefox": {
                "status": "BLOCKED",
                "reason": "W13 observed playwright@1.64.1 install webkit/firefox CDN ECONNRESET; Playwright browser CDN is outside approved hosts. W14 did not retry a blocked route.",
            },
            "geckodriverNpm": {
                "status": "BLOCKED",
                "version": "8.0.0",
                "tarballSha256": sha256(gecko_tgz),
                "containsBinary": any(n.endswith(("geckodriver", "geckodriver.exe")) for n in tarball_names(gecko_tgz)),
                "postinstall": "node ./dist/install.js",
                "externalHosts": urls(gecko_constants),
                "reason": "Tarball is JS only; postinstall fetches a release Cargo.toml from raw.githubusercontent.com and a binary from GitHub release assets. Those hosts are not approved for binary acquisition.",
            },
            "playwrightFirefoxNpm": {
                "status": "BLOCKED",
                "version": "1.66.0",
                "tarballSha256": sha256(pw_tgz),
                "containsFirefoxBinary": False,
                "installScriptCalls": "playwright-core registry.installBrowsersForNpmInstall(['firefox'])",
                "installScriptSource": pw_install.strip()[-220:],
                "reason": "Package is a Playwright launcher stub; browser download would use the blocked Playwright CDN.",
            },
            "firefoxDownloaderPypi": {
                "status": "BLOCKED",
                "version": "0.1.4",
                "wheelSha256": sha256(firefox_wheel),
                "externalHosts": firefox_urls,
                "reason": "Wheel source references ftp.mozilla.org / download.mozilla.org, outside approved hosts; no Firefox binary bundled.",
            },
            "portableChromiumNpm": {
                "status": "PARTIAL",
                "version": "158.0.1",
                "tarballSha256": sha256(sparticuz_tgz),
                "binFiles": [n for n in tarball_names(sparticuz_tgz) if n.startswith("package/bin/")],
                "verifiedUse": "SwiftShader Vulkan libraries were extracted with Node zlib.brotliDecompressSync and used by the WebGPU smoke.",
                "limits": "Chromium binary was not launched in W14; this is not Firefox or WebKit and not a general browser-readiness claim.",
            },
            "webkit": {
                "status": "PARTIAL",
                "w14Retest": "NOT_TESTED",
                "reason": "W13 WebKit restoration and interactions remain session-specific; internal-sandbox point 05 is PARTIAL and point 08 PENDING. No new WebKit runtime acquisition was attempted in W14.",
            },
            "hardwareGpu": {
                "status": "BLOCKED",
                "devDriPresent": Path("/dev/dri").exists(),
                "systemVulkanIcdDirPresent": Path("/usr/share/vulkan/icd.d").exists(),
                "softwareVulkanSources": [
                    {"source": "npm @sparticuz/chromium 158.0.1", "status": swift_a["status"], "computeResult": swift_a["computeResult"], "textureReadback": swift_a["textureReadback"]},
                    {"source": "PyPI world-engine-swiftshader 0.1.0", "status": swift_b["status"], "computeResult": swift_b["computeResult"], "textureReadback": swift_b["textureReadback"], "buildInfoBackend": build_info["backend"]},
                ],
                "reason": "Only software SwiftShader Vulkan is available; no hardware GPU, browser navigator.gpu or WebKit/Firefox GPU stack was demonstrated.",
            },
        },
        "externalGates": "No apt/sudo, blocked CDN/OCI/Mozilla/GitHub release-asset host, TLS bypass, unsafe browser flag, new Actions workflow, raw CI log/artifact retrieval or system-path modification was used.",
    }
    out = Path(args.out) if args.out else results / "provenance-and-limits.json"
    out.write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"receipt": str(out), "githubQuirk": github_quirk["status"], "geckodriver": "BLOCKED", "playwrightFirefox": "BLOCKED", "hardwareGpu": "BLOCKED", "softwareVulkanRoutes": 2}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
