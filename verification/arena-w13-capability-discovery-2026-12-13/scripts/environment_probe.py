#!/usr/bin/env python3
"""W13 dated environment observation. Publishes no secret values."""
from __future__ import annotations

import json
import os
import platform
import shutil
import socket
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "results"
PREFIX = Path(os.environ.get("PREFIX", "/tmp/arena-w13-runtime"))
W13 = PREFIX / "w13-extension/site-packages-w13"
OLD = PREFIX / "site-packages"
sys.path.insert(0, str(OLD))
sys.path.insert(0, str(W13))

import psutil  # noqa: E402

TOOLS = [
    "python3", "pip3", "node", "npm", "npx", "git", "gh", "gcc", "g++", "clang",
    "make", "cmake", "ninja", "meson", "pkg-config", "rustc", "cargo", "go", "zig",
    "java", "javac", "dotnet", "wasmtime", "wasmer", "gdb", "lldb", "valgrind",
    "perf", "strace", "sqlite3", "ffmpeg", "ffprobe", "convert", "magick", "jq",
    "openssl", "curl", "wget", "tar", "unzip", "7z", "bwrap", "unshare",
    "xdg-dbus-proxy", "Xvfb", "uv",
]


def command(args):
    try:
        return subprocess.check_output(args, text=True, stderr=subprocess.STDOUT).strip()
    except Exception as exc:
        return f"ERROR: {exc}"


def cgroup(path):
    p = Path(path)
    return p.read_text().strip() if p.exists() else None


out = {
    "schemaVersion": "2026-12-13-w13-environment",
    "status": "VERIFIED_SESSION_SPECIFIC",
    "generatedAt": command(["date", "-u", "+%Y-%m-%dT%H:%M:%SZ"]),
    "note": "Dated session observation; recheck after reset/compaction. No secret values are published.",
    "platform": {
        "system": platform.system(),
        "release": platform.release(),
        "version": platform.version(),
        "machine": platform.machine(),
        "processor": platform.processor(),
        "python": sys.version,
        "uname": command(["uname", "-a"]),
    },
    "user": {
        "uid": os.getuid(),
        "gid": os.getgid(),
        "groups": os.getgroups(),
        "id": command(["id"]),
        "shell": os.environ.get("SHELL"),
        "home": str(Path.home()),
        "cwd": os.getcwd(),
    },
    "process": {
        "pid": os.getpid(),
        "cpuCount": os.cpu_count(),
        "affinityCpus": len(os.sched_getaffinity(0)),
        "ulimitSn": command(["bash", "-lc", "ulimit -Sn"]),
        "umask": command(["bash", "-lc", "umask"]),
    },
    "memory": {
        "totalBytes": psutil.virtual_memory().total,
        "availableBytes": psutil.virtual_memory().available,
        "swapBytes": psutil.swap_memory().total,
        "cgroupMemoryMax": cgroup("/sys/fs/cgroup/user/memory.max") or cgroup("/sys/fs/cgroup/memory.max"),
        "cgroupMemoryCurrent": cgroup("/sys/fs/cgroup/user/memory.current") or cgroup("/sys/fs/cgroup/memory.current"),
    },
    "cpu": {
        "cpuMax": cgroup("/sys/fs/cgroup/user/cpu.max") or cgroup("/sys/fs/cgroup/cpu.max"),
        "stat": Path("/proc/stat").read_text().splitlines()[0],
    },
    "disk": {
        "root": str(psutil.disk_usage("/")),
        "tmp": str(psutil.disk_usage("/tmp")),
        "workspace": str(psutil.disk_usage("/home/user/AuditRepo")),
        "dfHuman": command(["df", "-h", "/", "/tmp", "/home/user/AuditRepo"]),
    },
    "network": {
        "hostname": socket.gethostname(),
        "fqdn": socket.getfqdn(),
        "allowedHostResolutions": {h: socket.gethostbyname_ex(h)[2][:3] for h in ["api.github.com", "pypi.org", "registry.npmjs.org"]},
        "proxyVariableNames": sorted(k for k in os.environ if "proxy" in k.lower()),
        "proxyValuesPublished": False,
        "environmentVariableNames": sorted(os.environ.keys()),
        "environmentValuesPublished": False,
        "path": os.environ.get("PATH"),
    },
    "toolVersions": {},
    "pythonModules": {},
    "caches": {},
}

for tool in TOOLS:
    path = shutil.which(tool)
    if path:
        out["toolVersions"][tool] = {"path": path, "version": command([tool, "--version"]).splitlines()[0]}
    else:
        out["toolVersions"][tool] = {"path": None, "version": None}

for mod in ["psutil", "duckdb", "pyarrow", "zstandard", "lxml", "defusedxml", "cv2", "wasmtime", "ziglang", "PIL", "pypdf", "reportlab", "docx", "openpyxl", "pptx"]:
    try:
        m = __import__(mod)
        out["pythonModules"][mod] = getattr(m, "__version__", "import-ok")
    except Exception as exc:
        out["pythonModules"][mod] = f"NO: {exc}"

for p in [Path.home() / ".npm", Path.home() / ".cache/pip", Path.home() / ".cache/ms-playwright", Path("/tmp/arena-w13-runtime"), Path("/tmp/arena-w13-wheelhouse"), Path("/home/user/arena-w13-webkit")]:
    if p.exists():
        out["caches"][str(p)] = {"bytes": sum(f.stat().st_size for f in p.rglob("*") if f.is_file())}
    else:
        out["caches"][str(p)] = {"bytes": 0, "exists": False}

RESULTS.mkdir(parents=True, exist_ok=True)
(RESULTS / "environment.json").write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n")
print(json.dumps({"status": out["status"], "out": str(RESULTS / "environment.json"), "toolCount": len(TOOLS)}, indent=2))
