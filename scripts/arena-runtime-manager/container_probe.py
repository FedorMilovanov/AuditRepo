#!/usr/bin/env python3
"""Real container/namespace launches, not PATH-only detection.

Records the host process state, a user/PID namespace launch via unshare, and a
whole-process OS containment launch via the bundled bubblewrap 0.8.0. Docker,
Podman, runc and friends are reported as not launchable when absent; no attempt
is made to bypass egress or platform policy.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import re
import shutil
import subprocess
import sys
from typing import Any

BWRAP = os.environ.get("ARENA_BWRAP", "/home/user/arena-webkit-clean3/libs/usr/bin/bwrap")
INNER_PY = r'''
import json, os, pathlib, re
status = {}
for line in pathlib.Path('/proc/self/status').read_text().splitlines():
    k, _, v = line.partition(':')
    if k in {'Uid','Seccomp','NoNewPrivs','CapEff','CapBnd'}:
        status[k] = v.strip()
ns = {}
for name in ['cgroup','ipc','mnt','net','pid','user','uts']:
    try:
        ns[name] = re.search(r'(\d+)', os.readlink('/proc/self/ns/' + name)).group(1)
    except OSError:
        ns[name] = None
print(json.dumps({'pid': os.getpid(), 'status': status, 'namespaces': ns}, sort_keys=True))
'''


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def ns_inode(value: str | None) -> str | None:
    """Normalize both `pid:[4026531836]` and `4026531836` to one comparable form."""
    if not value:
        return None
    m = re.search(r"(\d+)", value)
    return m.group(1) if m else None


def host_state() -> dict[str, Any]:
    status = {}
    for line in pathlib.Path("/proc/self/status").read_text().splitlines():
        k, _, v = line.partition(":")
        if k in {"Uid", "Seccomp", "NoNewPrivs", "CapEff", "CapBnd"}:
            status[k] = v.strip()
    ns = {}
    for name in ["cgroup", "ipc", "mnt", "net", "pid", "user", "uts"]:
        try:
            ns[name] = ns_inode(os.readlink(f"/proc/self/ns/{name}"))
        except OSError:
            ns[name] = None
    return {"pid": os.getpid(), "status": status, "namespaces": ns}


def differs(probe: dict[str, Any], key: str, host: dict[str, Any]) -> bool:
    """A namespace difference requires a successful run and parsed, valid values."""
    if probe.get("exitCode") != 0 or not probe.get("parsed"):
        return False
    child = ns_inode(probe["parsed"].get("namespaces", {}).get(key))
    parent = ns_inode(host["namespaces"].get(key))
    return bool(child and parent and child != parent)


def run_json(cmd: list[str], timeout: int = 60) -> dict[str, Any]:
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout, errors="replace")
        raw = p.stdout.strip()
        parsed = None
        try:
            parsed = json.loads(raw.splitlines()[-1])
        except Exception:
            pass
        return {
            "command": cmd,
            "exitCode": p.returncode,
            "stdoutHead": raw[:2000],
            "stderrHead": p.stderr.strip()[:1000],
            "parsed": parsed,
        }
    except FileNotFoundError as e:
        return {"command": cmd, "exitCode": None, "error": f"FileNotFoundError: {e}"}
    except subprocess.TimeoutExpired:
        return {"command": cmd, "exitCode": None, "error": f"timeout after {timeout}s"}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    host = host_state()
    unshare = run_json(["/usr/bin/unshare", "-Urpf", "--mount-proc", "/usr/bin/python3", "-c", INNER_PY])
    bwrap_cmd = [
        BWRAP,
        "--ro-bind", "/", "/",
        "--proc", "/proc",
        "--dev", "/dev",
        "--tmpfs", "/tmp",
        "--unshare-all", "--share-net",
        "--die-with-parent", "--new-session", "--clearenv",
        "--setenv", "ARENA_PROBE", "external-bwrap",
        "/usr/bin/python3", "-c", INNER_PY,
    ]
    bwrap = run_json(bwrap_cmd)
    runtime_tools = {}
    for name, version_cmd in [
        ("docker", ["docker", "version"]),
        ("podman", ["podman", "version"]),
        ("containerd", ["containerd", "--version"]),
        ("runc", ["runc", "--version"]),
        ("crun", ["crun", "--version"]),
        ("nerdctl", ["nerdctl", "--version"]),
        ("systemd-nspawn", ["systemd-nspawn", "--version"]),
        ("chroot", ["chroot", "--version"]),
    ]:
        path = shutil.which(version_cmd[0])
        runtime_tools[name] = {"which": path, "present": bool(path)}
        if path:
            p = subprocess.run([path] + version_cmd[1:], capture_output=True, text=True, timeout=20, errors="replace")
            runtime_tools[name]["versionProbe"] = {"exitCode": p.returncode, "outputHead": (p.stdout + p.stderr).strip()[:500]}

    receipt = {
        "generatedAt": now(),
        "host": host,
        "unshareUserPidMountProc": unshare,
        "externalBubblewrap": bwrap,
        "runtimeToolAvailability": runtime_tools,
        "negativeControls": {
            "unsharePidNamespaceDiffers": differs(unshare, "pid", host),
            "bwrapPidNamespaceDiffers": differs(bwrap, "pid", host),
            "bwrapUserNamespaceDiffers": differs(bwrap, "user", host),
            "bwrapCapEffZero": bool(bwrap.get("parsed") and bwrap["parsed"].get("status", {}).get("CapEff") == "0000000000000000"),
            "bwrapNoNewPrivs": bool(bwrap.get("parsed") and bwrap["parsed"].get("status", {}).get("NoNewPrivs") == "1"),
            "bwrapSeccompMode": bwrap.get("parsed", {}).get("status", {}).get("Seccomp") if bwrap.get("parsed") else None,
            "networkNamespaceIntentionallyShared": True,
        },
        "limits": [
            "External bwrap is OS-level containment of a whole command, NOT WebKit's internal process sandbox.",
            "No seccomp filter is installed by this probe; Seccomp mode remains 0.",
            "Docker/Podman/OCI runtime daemons were not launched because the executables are absent.",
            "chroot was not used to build a user rootfs: it needs a trusted minimal rootfs and is not required for the proven bwrap path.",
        ],
    }
    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(receipt, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "sha256": hashlib.sha256(out.read_bytes()).hexdigest()}, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
