#!/usr/bin/env python3
"""W13 hidden/local capability discovery: binaries, caches, runtimes, shims."""
from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
PREFIX = Path(os.environ.get("PREFIX", "/tmp/arena-w13-runtime"))
WEBKIT = Path("/home/user/arena-w13-webkit")

PATTERN = re.compile(
    r"(chrom|firefox|webkit|wpe|node|python|go|rust|zig|java|dotnet|wasm|ffmpeg|ffprobe|convert|magick|vips|sharp|duckdb|sqlite|bwrap|unshare|gdb|lldb|perf|strace|cmake|ninja|meson|clang|gcc|g\+\+|cc$|c\+\+|jq|curl|wget|openssl|tar|unzip|7z|pandoc|tesseract|poppler|djvu|Xvfb|uv)",
    re.I,
)

SCAN_ROOTS = [
    Path("/usr/bin"),
    Path("/usr/local/bin"),
    Path("/opt"),
    Path("/home/user"),
    Path("/tmp/arena-w13-runtime"),
    WEBKIT,
]
EXCLUDE_DIRS = {".git", "node_modules", "site-packages", "site-packages-w13", "__pycache__", ".cache", "verification", "projects", "references", "scripts", "tools", "results"}
MAX_DEPTH = 4


def sha(path: Path) -> str:
    try:
        return hashlib.sha256(path.read_bytes()).hexdigest()
    except OSError:
        return None


def scan_executables():
    found = []
    for root in SCAN_ROOTS:
        if not root.exists():
            continue
        base_depth = len(root.parts)
        for dirpath, dirnames, filenames in os.walk(root):
            depth = len(Path(dirpath).parts) - base_depth
            if depth >= MAX_DEPTH:
                dirnames[:] = []
                continue
            dirnames[:] = [d for d in dirnames if d not in EXCLUDE_DIRS and not d.startswith(".")]
            for name in filenames:
                if not PATTERN.search(name):
                    continue
                p = Path(dirpath) / name
                if not p.is_file() or not os.access(p, os.X_OK):
                    continue
                found.append({"path": str(p), "name": name, "bytes": p.stat().st_size, "sha256": sha(p)})
    # de-duplicate by path
    return sorted({f["path"]: f for f in found}.values(), key=lambda x: x["path"])[:250]


def python_modules():
    import pkgutil
    names = sorted({m.name for m in pkgutil.iter_modules() if PATTERN.search(m.name)})
    return names[:120]


def node_globals():
    try:
        out = subprocess.check_output(["npm", "ls", "-g", "--depth=0", "--json"], text=True, stderr=subprocess.STDOUT)
        data = json.loads(out)
        return sorted(data.get("dependencies", {}).keys())
    except Exception as exc:
        return [f"ERROR: {exc}"]


out = {
    "schemaVersion": "2026-12-13-w13-hidden-capabilities",
    "status": "VERIFIED_SESSION_SPECIFIC",
    "note": "Discovery only; each practically used capability has its own smoke receipt elsewhere in this package.",
    "scanRoots": [str(p) for p in SCAN_ROOTS],
    "maxDepth": MAX_DEPTH,
    "excludedDirs": sorted(EXCLUDE_DIRS),
    "executables": scan_executables(),
    "pythonModuleNamesMatchingPattern": python_modules(),
    "nodeGlobalModules": node_globals(),
    "caches": {},
    "localShims": {},
    "classifications": {
        "officialPlaywrightFirefox": "BLOCKED — official r1572/159.0 ZIP remains on blocked CDN; no Juggler substitute.",
        "officialPlaywrightFfmpegDownload": "BLOCKED — npx playwright install ffmpeg would use blocked CDN.",
        "localFfmpegCompatibilityShim": "VERIFIED_SESSION_SPECIFIC — restored @ffmpeg-installer/linux-x64@4.1.0 copied to ~/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux for Playwright video/HAR; not a system install.",
        "systemAptInstall": "UNSAFE — outside agreed isolated-prefix policy; not attempted.",
    },
}

for p in [
    Path.home() / ".npm",
    Path.home() / ".cache/pip",
    Path.home() / ".cache/ms-playwright",
    Path("/tmp/arena-w13-runtime/verified-artifacts"),
    Path("/tmp/arena-w13-wheelhouse"),
    WEBKIT,
]:
    if p.exists():
        out["caches"][str(p)] = {"bytes": sum(f.stat().st_size for f in p.rglob("*") if f.is_file()), "fileCount": sum(1 for f in p.rglob("*") if f.is_file())}
    else:
        out["caches"][str(p)] = {"bytes": 0, "fileCount": 0, "exists": False}

shim = Path.home() / ".cache/ms-playwright/ffmpeg-1013/ffmpeg-linux"
out["localShims"]["playwrightFfmpeg"] = {
    "path": str(shim),
    "exists": shim.exists(),
    "sha256": sha(shim),
    "bytes": shim.stat().st_size if shim.exists() else 0,
}

out["summary"] = {
    "matchingExecutables": len(out["executables"]),
    "matchingPythonModules": len(out["pythonModuleNamesMatchingPattern"]),
    "nodeGlobalModules": len(out["nodeGlobalModules"]),
    "caches": len(out["caches"]),
}
RESULTS.mkdir(parents=True, exist_ok=True)
(RESULTS / "hidden-capabilities.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"status": out["status"], "summary": out["summary"], "out": str(RESULTS / "hidden-capabilities.json")}, indent=2))
