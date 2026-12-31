#!/usr/bin/env python3
"""Structured, command/output-backed Arena environment and resource probe.

The output is a receipt, not a platform guarantee. It records exact commands,
first lines of output, and raw /proc/cgroup facts for one dated session.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import platform
import re
import shutil
import subprocess
import sys
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parents[2]
WEBKIT_BUNDLE = pathlib.Path(os.environ.get("ARENA_WEBKIT_BUNDLE", str(ROOT / "arena-webkit-clean3")))

TOOL_COMMANDS = {
    "bash": ["bash", "--version"],
    "bwrap": ["bwrap", "--version"],
    "bwrap-webkit-bundle": [str(WEBKIT_BUNDLE / "libs/usr/bin/bwrap"), "--version"],
    "xdg-dbus-proxy-webkit-bundle": [str(WEBKIT_BUNDLE / "libs/usr/bin/xdg-dbus-proxy"), "--version"],
    "cargo": ["cargo", "--version"],
    "clang": ["clang", "--version"],
    "cmake": ["cmake", "--version"],
    "containerd": ["containerd", "--version"],
    "convert": ["convert", "-version"],
    "crun": ["crun", "--version"],
    "docker": ["docker", "--version"],
    "eglinfo": ["eglinfo", "-B"],
    "ffmpeg": ["ffmpeg", "-version"],
    "ffprobe": ["ffprobe", "-version"],
    "gcc": ["gcc", "--version"],
    "g++": ["g++", "--version"],
    "gh": ["gh", "--version"],
    "git": ["git", "--version"],
    "glxinfo": ["glxinfo", "-B"],
    "go": ["go", "version"],
    "gs": ["gs", "--version"],
    "ldconfig": ["/sbin/ldconfig", "-p"],
    "libreoffice": ["libreoffice", "--version"],
    "make": ["make", "--version"],
    "ninja": ["ninja", "--version"],
    "node": ["node", "--version"],
    "npm": ["npm", "--version"],
    "nvidia-smi": ["nvidia-smi", "-L"],
    "pandoc": ["pandoc", "--version"],
    "pdfinfo": ["pdfinfo", "-v"],
    "pdftoppm": ["pdftoppm", "-v"],
    "pdftotext": ["pdftotext", "-v"],
    "perl": ["perl", "--version"],
    "pip": ["python3", "-m", "pip", "--version"],
    "pkg-config": ["pkg-config", "--version"],
    "podman": ["podman", "--version"],
    "python3": ["python3", "--version"],
    "ruby": ["ruby", "--version"],
    "runc": ["runc", "--version"],
    "rustc": ["rustc", "--version"],
    "sqlite3": ["sqlite3", "--version"],
    "strace": ["strace", "--version"],
    "tesseract": ["tesseract", "--version"],
    "unshare": ["unshare", "--version"],
    "vulkaninfo": ["vulkaninfo", "--summary"],
    "Xorg": ["Xorg", "-version"],
    "Xvfb": ["Xvfb", "-version"],
}


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def run(cmd: list[str], timeout: int = 20, max_chars: int = 2000) -> dict[str, Any]:
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, errors="replace")
        out = (p.stdout + p.stderr).strip()
        return {
            "command": " ".join(cmd),
            "exitCode": p.returncode,
            "outputHead": out[:max_chars],
            "outputLines": len(out.splitlines()),
            "outputSha256": hashlib.sha256(out.encode("utf-8", "replace")).hexdigest(),
        }
    except FileNotFoundError as e:
        return {"command": " ".join(cmd), "exitCode": None, "error": f"FileNotFoundError: {e}"}
    except subprocess.TimeoutExpired:
        return {"command": " ".join(cmd), "exitCode": None, "error": f"timeout after {timeout}s"}


def read_text(path: str, limit: int = 2000) -> str | None:
    try:
        return pathlib.Path(path).read_text(encoding="utf-8", errors="replace")[:limit]
    except OSError:
        return None


def read_int(path: str) -> int | None:
    s = read_text(path, 100)
    if s is None:
        return None
    s = s.strip()
    if s == "max":
        return -1
    try:
        return int(s)
    except ValueError:
        return None


def ns_ids() -> dict[str, str | None]:
    out: dict[str, str | None] = {}
    for name in ["cgroup", "ipc", "mnt", "net", "pid", "pid_for_children", "time", "user", "uts"]:
        try:
            out[name] = re.search(r"(\d+)", os.readlink(f"/proc/self/ns/{name}")).group(1)
        except OSError:
            out[name] = None
    return out


def proc_status() -> dict[str, str | None]:
    wanted = {"Name", "Uid", "Gid", "Seccomp", "NoNewPrivs", "CapEff", "CapBnd", "Threads"}
    result: dict[str, str | None] = {}
    text = read_text("/proc/self/status", 10000) or ""
    for line in text.splitlines():
        k, _, v = line.partition(":")
        if k in wanted:
            result[k] = v.strip()
    return result


def cpu_model() -> str | None:
    text = read_text("/proc/cpuinfo", 20000) or ""
    for line in text.splitlines():
        if line.startswith("model name"):
            return line.partition(":")[2].strip()
    return None


def mounts() -> list[dict[str, str]]:
    rows = []
    for line in (read_text("/proc/mounts", 200000) or "").splitlines():
        parts = line.split()
        if len(parts) >= 3 and (parts[2] in {"tmpfs", "overlay", "ext4", "xfs", "devtmpfs"}):
            rows.append({"device": parts[0], "mountPoint": parts[1], "fstype": parts[2], "options": parts[3] if len(parts) > 3 else ""})
    return rows[:40]


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--prefix", default="", help="optional restored runtime prefix to inspect")
    args = ap.parse_args()
    tools = {}
    for name, cmd in TOOL_COMMANDS.items():
        which = shutil.which(cmd[0]) if not cmd[0].startswith("/") else cmd[0]
        rec = {"which": which, "detected": bool(which and pathlib.Path(which).exists())}
        if rec["detected"]:
            rec["versionProbe"] = run(cmd, timeout=15, max_chars=500)
        tools[name] = rec

    cgroup_files = [
        "memory.max", "memory.current", "memory.swap.max", "memory.swap.current",
        "cpu.max", "cpu.stat", "pids.max", "pids.current", "io.max", "cpuset.cpus.effective",
    ]
    proc_cgroup = (read_text("/proc/self/cgroup", 1000) or "").strip()
    cgroup_rel = proc_cgroup.split(":", 2)[-1].lstrip("/") if ":" in proc_cgroup else ""
    cgroup_base = f"/sys/fs/cgroup/{cgroup_rel}" if cgroup_rel else "/sys/fs/cgroup"
    cgroups = {name: read_text(f"{cgroup_base}/{name}", 1000) for name in cgroup_files}
    cgroups["procSelfCgroup"] = proc_cgroup
    cgroups["resolvedBase"] = cgroup_base
    cgroups["controllers"] = read_text("/sys/fs/cgroup/cgroup.controllers", 1000)
    cgroups["cgroupVersion"] = "2" if pathlib.Path("/sys/fs/cgroup/cgroup.controllers").exists() else "1-or-unknown"

    gpu = {
        "devDri": sorted(p.name for p in pathlib.Path("/dev/dri").iterdir()) if pathlib.Path("/dev/dri").exists() else None,
        "sysClassDrm": sorted(p.name for p in pathlib.Path("/sys/class/drm").iterdir()) if pathlib.Path("/sys/class/drm").exists() else None,
        "sysBusPciDevices": len(list(pathlib.Path("/sys/bus/pci/devices").iterdir())) if pathlib.Path("/sys/bus/pci/devices").exists() else None,
        "nvidiaProc": pathlib.Path("/proc/driver/nvidia").exists(),
        "display": {k: os.environ.get(k) for k in ["DISPLAY", "WAYLAND_DISPLAY", "XDG_SESSION_TYPE"]},
        "envSoftware": {k: os.environ.get(k) for k in ["LIBGL_ALWAYS_SOFTWARE", "EGL_PLATFORM", "MESA_LOADER_DRIVER_OVERRIDE"]},
    }
    disk = run(["df", "-h", "/", "/tmp", str(ROOT.parent), str(ROOT)], timeout=20, max_chars=2000)
    inodes = run(["df", "-i", "/", "/tmp", str(ROOT.parent), str(ROOT)], timeout=20, max_chars=2000)
    free = run(["free", "-m"], timeout=20, max_chars=1000)
    ulimit = run(["bash", "-lc", "ulimit -a"], timeout=20, max_chars=3000)
    lscpu = run(["bash", "-lc", "nproc; grep -c ^processor /proc/cpuinfo"], timeout=20, max_chars=200)
    os_release = read_text("/etc/os-release", 2000)
    kernel = run(["uname", "-a"], timeout=10, max_chars=500)
    ldd = run(["bash", "-lc", "ldd --version | head -1"], timeout=10, max_chars=300)
    gcc_glibc = run(["bash", "-lc", "getconf GNU_LIBC_VERSION"], timeout=10, max_chars=300)
    python_modules = {}
    mod_names = ["PIL", "numpy", "cv2", "pypdf", "pypdfium2", "reportlab", "docx", "openpyxl", "pptx", "lxml", "imageio_ffmpeg", "sqlite3", "ssl"]
    for mod in mod_names:
        code = f"import importlib,json; m=importlib.import_module('{mod}'); print(json.dumps({{'module':'{mod}','version':getattr(m,'__version__',None),'file':getattr(m,'__file__',None)}}))"
        r = run(["python3", "-c", code], timeout=20, max_chars=1000)
        python_modules[mod] = r
    prefix_info = None
    if args.prefix:
        p = pathlib.Path(args.prefix)
        prefix_info = {
            "path": str(p.resolve()),
            "exists": p.exists(),
            "nodeModules": (p / "node_modules").exists(),
            "sitePackages": (p / "site-packages").exists(),
            "entries": sorted(x.name for x in p.iterdir())[:100] if p.exists() else [],
        }
    receipt = {
        "generatedAt": now(),
        "scope": "one dated Arena/E2B session; recheck every new session",
        "pythonHost": {"implementation": platform.python_implementation(), "version": platform.python_version(), "platform": platform.platform()},
        "identity": {"osRelease": os_release, "kernel": kernel, "cpuModel": cpu_model(), "nproc": os.cpu_count(), "nprocProbe": lscpu},
        "resources": {
            "free": free,
            "disk": disk,
            "inodes": inodes,
            "ulimit": ulimit,
            "meminfoHead": read_text("/proc/meminfo", 2000),
            "mountsSample": mounts(),
        },
        "limits": {
            "procStatus": proc_status(),
            "namespaceInodes": ns_ids(),
            "cgroups": cgroups,
            "openFileLimit": read_text("/proc/sys/fs/file-max", 100),
            "pidMax": read_text("/proc/sys/kernel/pid_max", 100),
            "threadsMax": read_text("/proc/sys/kernel/threads-max", 100),
        },
        "graphics": gpu,
        "toolchain": {"ldd": ldd, "glibc": gcc_glibc, "tools": tools},
        "pythonModulesSystem": python_modules,
        "runtimePrefix": prefix_info,
        "environmentLimits": [
            "Only approved egress hosts are used by the Runtime Manager; no proxy, auth, or TLS bypass.",
            "Absence from PATH is not proof of absence from the image; this receipt records which paths and commands were checked.",
            "Resource numbers are current observations on 2-vCPU/4-GiB-class instances, not platform-wide limits.",
        ],
    }
    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(receipt, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "sha256": hashlib.sha256(out.read_bytes()).hexdigest()}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
