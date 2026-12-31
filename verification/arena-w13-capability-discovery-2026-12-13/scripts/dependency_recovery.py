#!/usr/bin/env python3
"""W13 dependency-recovery evidence: exact pins, wheelhouse, offline install.

Uses only approved PyPI/npm hosts for acquisition, then proves that a second
install can run with ``--no-index`` / ``--offline`` from the local wheelhouse or
npm cache. No sudo, apt, system install, lifecycle scripts or new CI workflow.
"""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PREFIX = Path(os.path.abspath(os.environ.get("PREFIX", "/tmp/arena-w13-runtime")))
# Keep the manager-owned runtime intact. The W13 extension must not exist yet.
EXTENSION = PREFIX / "w13-extension"
RESULTS = EXTENSION / "results"
WHEELHOUSE = EXTENSION / "wheelhouse"
NPM_TARBALLS = EXTENSION / "npm-tarballs"
OFFLINE_NPM = EXTENSION / "offline-npm"
UV_PREFIX = EXTENSION / "uv"
UV_TARGET = EXTENSION / "uv-offline-target"
W13_PY = EXTENSION / "site-packages-w13"
REQ = ROOT / "scripts" / "requirements-w13.txt"
NPM_PACKAGES = [
    "puppeteer-core@26.1.0",
    "sharp@0.35.6",
    "three@0.187.0",
    "pixelmatch@8.0.0",
    "pngjs@7.0.0",
]


def run(cmd, cwd=None, env=None, check=True, capture=True):
    merged = os.environ.copy()
    if env:
        merged.update(env)
    proc = subprocess.run(
        [str(x) for x in cmd], cwd=cwd, env=merged,
        text=True, capture_output=capture,
    )
    if check and proc.returncode != 0:
        raise RuntimeError(
            f"command failed ({proc.returncode}): {' '.join(map(str, cmd))}\n"
            f"stdout:\n{proc.stdout[-2000:]}\nstderr:\n{proc.stderr[-2000:]}"
        )
    return proc


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def main() -> int:
    # Open the existing manager runtime without following any symlink. Create
    # only a new extension; do not mutate or remove its pre-existing contents.
    fd = os.open(PREFIX.anchor, os.O_RDONLY | os.O_DIRECTORY)
    try:
        for part in PREFIX.parts[1:]:
            child = os.open(part, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW, dir_fd=fd)
            os.close(fd)
            fd = child
        os.mkdir(EXTENSION.name, mode=0o700, dir_fd=fd)
    finally:
        os.close(fd)
    RESULTS.mkdir()
    for p in [WHEELHOUSE, NPM_TARBALLS, OFFLINE_NPM, UV_PREFIX, UV_TARGET, W13_PY]:
        p.mkdir()

    receipt = {
        "schemaVersion": "2026-12-13-w13-dependency-recovery",
        "prefix": str(PREFIX),
        "extension": str(EXTENSION),
        "w13PythonTarget": str(W13_PY),
        "wheelhouse": str(WHEELHOUSE),
        "requirements": REQ.read_text().strip().splitlines(),
        "npmPackages": NPM_PACKAGES,
        "commands": [],
        "status": "PARTIAL",
    }

    def record(name, cmd, proc, extra=None):
        item = {
            "name": name,
            "command": [str(x) for x in cmd],
            "exitCode": proc.returncode,
            "stdoutHead": (proc.stdout or "")[:800],
            "stderrHead": (proc.stderr or "")[:800],
        }
        if extra:
            item.update(extra)
        receipt["commands"].append(item)

    # 1. Acquire exact PyPI wheels and dependencies into a local wheelhouse.
    cmd = [
        sys.executable, "-m", "pip", "download", "--only-binary=:all:",
        "--no-cache-dir", "--disable-pip-version-check", "--dest", WHEELHOUSE,
        "-r", REQ,
    ]
    proc = run(cmd)
    record("pip-download-wheelhouse", cmd, proc)

    wheels = sorted(WHEELHOUSE.glob("*.whl"))
    receipt["wheelCount"] = len(wheels)
    receipt["wheelSha256"] = {w.name: sha256(w) for w in wheels}
    receipt["wheelhouseSha256"] = sha256(
        (WHEELHOUSE / "SHA256SUMS.txt") if (WHEELHOUSE / "SHA256SUMS.txt").exists() else wheels[0]
    ) if wheels else None
    (WHEELHOUSE / "SHA256SUMS.txt").write_text(
        "".join(f"{sha256(w)}  {w.name}\n" for w in wheels)
    )
    receipt["wheelhouseSha256"] = sha256(WHEELHOUSE / "SHA256SUMS.txt")

    # 2. Offline install into the same isolated Python prefix.
    cmd = [
        sys.executable, "-m", "pip", "install", "--no-index",
        "--find-links", WHEELHOUSE, "--target", W13_PY,
        "--ignore-installed", "--no-compile", "--disable-pip-version-check",
        "-r", REQ,
    ]
    proc = run(cmd)
    record("pip-offline-install", cmd, proc)

    # 3. Bootstrap uv from the wheelhouse and prove an offline uv install.
    cmd = [
        sys.executable, "-m", "pip", "install", "--no-index",
        "--find-links", WHEELHOUSE, "--target", UV_PREFIX,
        "--ignore-installed", "--no-compile", "--disable-pip-version-check",
        "uv==0.13.15",
    ]
    proc = run(cmd)
    record("uv-bootstrap-from-wheelhouse", cmd, proc)

    uv_bins = sorted(UV_PREFIX.rglob("uv")) + sorted(UV_PREFIX.rglob("uv.exe"))
    uv_bin = next((p for p in uv_bins if p.is_file() and os.access(p, os.X_OK)), None)
    if uv_bin:
        receipt["uvBinary"] = str(uv_bin)
        proc = run([uv_bin, "--version"])
        record("uv-version", [uv_bin, "--version"], proc, {"uvBinary": str(uv_bin)})
        cmd = [
            uv_bin, "pip", "install", "--offline", "--no-index",
            "--python", sys.executable, "--target", UV_TARGET,
            "--find-links", WHEELHOUSE, "defusedxml==0.7.1",
        ]
        proc = run(cmd)
        record("uv-offline-install", cmd, proc)
        proc = run([sys.executable, "-c", "import defusedxml; print(defusedxml.__version__)"],
                   env={"PYTHONPATH": str(UV_TARGET)})
        record("uv-offline-import", [sys.executable, "-c", "import defusedxml; print(defusedxml.__version__)"], proc)
    else:
        raise RuntimeError("uv bootstrap completed without an executable; offline uv replay not verified")

    # 4. Exact npm install into the isolated prefix; no lifecycle scripts.
    cmd = [
        "npm", "install", "--prefix", EXTENSION, "--ignore-scripts",
        "--no-audit", "--no-fund", "--save-exact", *NPM_PACKAGES,
    ]
    proc = run(cmd)
    record("npm-exact-install", cmd, proc)

    lock = EXTENSION / "package-lock.json"
    pkg = EXTENSION / "package.json"
    receipt["npmLockSha256"] = sha256(lock) if lock.exists() else None
    receipt["npmPackageJson"] = json.loads(pkg.read_text()) if pkg.exists() else None
    shutil.copy2(lock, RESULTS / "npm-lock-w13.json")
    shutil.copy2(pkg, RESULTS / "package-json-w13.json")

    proc = run(["npm", "ls", "--prefix", EXTENSION, "--depth=0"])
    record("npm-ls", ["npm", "ls", "--prefix", EXTENSION, "--depth=0"], proc)

    # 5. npm tarball + cache-backed offline ci in a separate prefix.
    for spec in ["puppeteer-core@26.1.0", "pngjs@7.0.0"]:
        proc = run(["npm", "pack", spec, "--pack-destination", NPM_TARBALLS])
        record(f"npm-pack-{spec}", ["npm", "pack", spec, "--pack-destination", NPM_TARBALLS], proc)
    receipt["npmTarballs"] = {p.name: sha256(p) for p in sorted(NPM_TARBALLS.glob("*.tgz"))}

    shutil.copy2(lock, OFFLINE_NPM / "package-lock.json")
    shutil.copy2(pkg, OFFLINE_NPM / "package.json")
    proc = run([
        "npm", "ci", "--offline", "--ignore-scripts", "--no-audit", "--no-fund",
        "--prefix", OFFLINE_NPM,
    ])
    record("npm-ci-offline", ["npm", "ci", "--offline", "--ignore-scripts", "--prefix", OFFLINE_NPM], proc)
    proc = run([
        "node", "-e",
        "const root=process.argv[1]; console.log('puppeteer-core',require(root+'/puppeteer-core/package.json').version); console.log('sharp',require(root+'/sharp/package.json').version)",
        str(OFFLINE_NPM / "node_modules"),
    ], env={"NODE_PATH": str(OFFLINE_NPM / "node_modules")})
    record("npm-offline-import", ["node", "-e", "..."], proc)

    # 6. Verify a few restored Python modules by real import.
    proc = run([
        sys.executable, "-c",
        "import duckdb,pyarrow,zstandard,psutil,lxml,defusedxml; "
        "print('duckdb',duckdb.__version__,'pyarrow',pyarrow.__version__,'zstandard',zstandard.__version__,'psutil',psutil.__version__,'lxml',lxml.__version__,'defusedxml',defusedxml.__version__)",
    ], env={"PYTHONPATH": f"{W13_PY}:{PREFIX / 'site-packages'}"})
    record("python-imports", [sys.executable, "-c", "import duckdb,pyarrow,zstandard,psutil,lxml,defusedxml; ..."], proc)

    receipt["status"] = "VERIFIED_SESSION_SPECIFIC"
    (RESULTS / "dependency-recovery.json").write_text(
        json.dumps(receipt, ensure_ascii=False, indent=2) + "\n"
    )
    print(json.dumps({
        "status": receipt["status"],
        "wheels": receipt["wheelCount"],
        "uvBinary": receipt.get("uvBinary"),
        "npmTarballs": len(receipt["npmTarballs"]),
        "out": str(RESULTS / "dependency-recovery.json"),
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
