#!/usr/bin/env python3
"""Arena Runtime Manager — detect, source-check, restore, smoke-test, report.

W18 audit-response revision. The manager is deliberately narrow: approved
egress hosts, SHA-256 verification before installation, fail-closed install
gates, private fresh prefixes, no silent overwrites of tracked historical
receipts, and explicit PARTIAL/BLOCKED/NOT_TESTED boundaries. Runtime prefixes
are reconstructible; Git-tracked catalog/receipts are the durable recovery
mechanism.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import os
import pathlib
import shutil
import stat
import subprocess
import sys
import tempfile
import time
import urllib.parse
from typing import Any

ROOT = pathlib.Path(__file__).resolve().parents[2]
HISTORICAL_RESULTS = ROOT / "verification" / "arena-capability-expansion-2026-12-13" / "results"
TOOLS = pathlib.Path(__file__).resolve().parent
DEFAULT_CATALOG = TOOLS / "runtime-catalog.json"
RECEIPT_ENV = "ARENA_RUNTIME_RECEIPT_DIR"


def now() -> str:
    return dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def sha256_file(path: pathlib.Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def run(cmd: list[str], cwd: pathlib.Path | None = None, env: dict[str, str] | None = None, timeout: int = 900, max_chars: int = 4000) -> dict[str, Any]:
    p = subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True, timeout=timeout, errors="replace")
    return {
        "command": cmd,
        "exitCode": p.returncode,
        "stdoutHead": p.stdout.strip()[:max_chars],
        "stderrHead": p.stderr.strip()[:max_chars],
        "stdoutSha256": hashlib.sha256(p.stdout.encode("utf-8", "replace")).hexdigest(),
    }


def load_catalog(path: pathlib.Path) -> dict[str, Any]:
    return json.loads(path.read_text(encoding="utf-8"))


def default_receipt(name: str) -> pathlib.Path:
    """Never write into tracked historical evidence by default."""
    base = os.environ.get(RECEIPT_ENV)
    if base:
        d = pathlib.Path(base)
        d.mkdir(parents=True, exist_ok=True)
        return d / name
    d = pathlib.Path(tempfile.mkdtemp(prefix="arena-w18-runtime-"))
    return d / name


def assert_not_tracked(path: pathlib.Path) -> None:
    resolved = path.resolve()
    if HISTORICAL_RESULTS.resolve() in resolved.parents and os.environ.get("ARENA_ALLOW_HISTORICAL_WRITE") != "1":
        raise SystemExit(
            f"refusing to overwrite tracked historical evidence: {resolved}; "
            f"pass --out outside the tracked tree or set ARENA_ALLOW_HISTORICAL_WRITE=1 explicitly"
        )


def write_json(path: pathlib.Path, data: Any) -> None:
    path = pathlib.Path(path)
    assert_not_tracked(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, indent=2, sort_keys=True) + "\n", encoding="utf-8")


def lexical_absolute(path: pathlib.Path) -> pathlib.Path:
    """Normalize a path without following symlinks; reject parent traversal."""
    raw = pathlib.Path(path)
    if ".." in raw.parts:
        raise RuntimeError(f"unsafe parent traversal in path: {raw}")
    return pathlib.Path(os.path.abspath(os.fspath(raw)))


def assert_no_symlink_components(path: pathlib.Path) -> pathlib.Path:
    """Reject symlinks in the original path chain before any resolve().

    W16-AUDIT-06 / W16-IA-002: Path.resolve() erases the final symlink, so the
    original prefix and every parent component must be checked lexically. A
    dangling symlink is a symlink even when Path.exists() is false.
    """
    p = lexical_absolute(path)
    for component in [p, *p.parents]:
        if component == pathlib.Path(component.anchor):
            break
        if component.is_symlink():
            raise RuntimeError(f"unsafe symlink in original path chain: {component}")
    return p


def write_owner_marker(directory: pathlib.Path, label: str) -> str:
    run_id = os.urandom(16).hex()
    marker = directory / f".arena-{label}-owner"
    fd = os.open(marker, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
    with os.fdopen(fd, "w", encoding="utf-8") as f:
        f.write(run_id + "\n")
    return run_id


def exclusive_run_dir(path: pathlib.Path | str | None, prefix: str, label: str) -> tuple[pathlib.Path, str]:
    """Create a run-owned directory with no preexisting content or symlink chain."""
    if path is None:
        p = pathlib.Path(tempfile.mkdtemp(prefix=prefix))
    else:
        p = assert_no_symlink_components(pathlib.Path(path))
        if os.path.lexists(p):
            raise RuntimeError(f"{label} must be a fresh nonexistent private directory: {p}")
        p.mkdir(parents=True, exist_ok=False, mode=0o700)
    assert_no_symlink_components(p)
    return p, write_owner_marker(p, label)


def fresh_private_dir(path: pathlib.Path) -> pathlib.Path:
    """Create a new prefix that did not exist, with exclusive run ownership."""
    p = assert_no_symlink_components(pathlib.Path(path))
    if os.path.lexists(p):
        raise RuntimeError(f"prefix must be a fresh nonexistent private directory: {p}")
    p.mkdir(parents=True, exist_ok=False, mode=0o700)
    write_owner_marker(p, "runtime-prefix")
    for child in ("tmp", "verified-artifacts", "site-packages", "node_modules"):
        c = p / child
        assert_no_symlink_components(c)
        c.mkdir(exist_ok=False, mode=0o700)
    return p


def safe_download(url: str, dest: pathlib.Path, allowed_hosts: set[str]) -> dict[str, Any]:
    host = urllib.parse.urlsplit(url).hostname or ""
    if host not in allowed_hosts:
        return {"status": "BLOCKED", "reason": f"host {host} outside approved egress"}
    dest = pathlib.Path(dest)
    assert_no_symlink_components(dest)
    if dest.exists() and (dest.is_symlink() or not dest.is_file()):
        raise RuntimeError(f"unsafe artifact destination: {dest}")
    fd, tmp_name = tempfile.mkstemp(prefix=".download-", dir=str(dest.parent))
    os.close(fd)
    tmp = pathlib.Path(tmp_name)
    r = run([
        "curl", "-fsSL", "--proto", "=https", "--max-redirs", "0",
        "--connect-timeout", "10", "--max-time", "300", "-o", str(tmp), url,
    ], timeout=330, max_chars=1000)
    if r["exitCode"] != 0:
        tmp.unlink(missing_ok=True)
        return {"status": "BLOCKED", "url": url, "curl": r}
    os.replace(tmp, dest)
    return {"status": "DOWNLOADED", "url": url, "curl": r}


def verify_artifact(a: dict[str, Any], dest: pathlib.Path, allowed_hosts: set[str]) -> dict[str, Any]:
    url = a.get("sourceUrl")
    if not url:
        return {"id": a["id"], "status": "NOT_TESTED", "reason": "no direct sourceUrl in catalog"}
    name = a.get("wheelFilename") or (a["id"] + pathlib.Path(urllib.parse.urlsplit(url).path).suffix)
    path = dest / name
    if not (path.is_file() and not path.is_symlink() and sha256_file(path) == a["expectedSha256"] and path.stat().st_size == a["expectedSize"]):
        d = safe_download(url, path, allowed_hosts)
        if d["status"] == "BLOCKED":
            return {"id": a["id"], "status": "BLOCKED", "url": url, "curl": d.get("curl"), "reason": d.get("reason")}
    actual = sha256_file(path)
    size = path.stat().st_size
    ok = actual == a["expectedSha256"] and size == a["expectedSize"]
    return {
        "id": a["id"],
        "status": "VERIFIED_SESSION_SPECIFIC" if ok else "BLOCKED",
        "url": url,
        "expectedSha256": a["expectedSha256"],
        "actualSha256": actual,
        "expectedBytes": a["expectedSize"],
        "actualBytes": size,
        "localVerifiedPath": str(path),
        "hashMatch": ok,
    }


def cmd_sources(args: argparse.Namespace) -> int:
    out = pathlib.Path(args.out or default_receipt("sources.json"))
    md = pathlib.Path(args.markdown or default_receipt("SOURCE_AVAILABILITY.md"))
    work = pathlib.Path(args.work or tempfile.mkdtemp(prefix="arena-w18-source-probes-"))
    r = run([
        sys.executable, str(TOOLS / "source_probe.py"),
        "--catalog", str(args.catalog), "--out", str(out), "--markdown", str(md), "--work", str(work),
    ], cwd=ROOT)
    print(json.dumps(r, indent=2))
    return r["exitCode"]


def verify_closure_archive(url: str, sha256: str, size: int, dest: pathlib.Path, allowed_hosts: set[str]) -> pathlib.Path:
    dest.parent.mkdir(parents=True, exist_ok=True)
    result = safe_download(url, dest, allowed_hosts)
    if result.get("status") != "DOWNLOADED":
        raise RuntimeError(f"closure download failed: {url}: {result}")
    actual_size = dest.stat().st_size
    actual_hash = sha256_file(dest)
    if actual_size != size or actual_hash != sha256:
        raise RuntimeError(f"closure archive hash/size mismatch: {url}")
    return dest


def safe_installer_environment(prefix: pathlib.Path) -> dict[str, str]:
    """Minimal environment for package installers and inventory probes.

    In particular, do not forward NODE_OPTIONS, npm_config_*, PIP_*,
    PYTHONPATH/PYTHONHOME, proxy hooks, or user-controlled startup settings.
    Installer inputs are local and network resolution is disabled, so none of
    those inherited values are necessary. Use only fixed system executable
    search paths and a run-owned HOME/TMPDIR.
    """
    home = prefix / "installer-home"
    home.mkdir(mode=0o700, exist_ok=True)
    return {
        "PATH": "/usr/local/bin:/usr/bin:/bin",
        "HOME": str(home),
        "TMPDIR": str(prefix / "tmp"),
        "LANG": "C.UTF-8",
        "LC_ALL": "C.UTF-8",
        "PYTHONNOUSERSITE": "1",
        "PIP_CONFIG_FILE": os.devnull,
    }


def prepare_dependency_closures(catalog: dict[str, Any], ids: list[str], prefix: pathlib.Path, env: dict[str, str], allowed_hosts: set[str]) -> tuple[dict[str, Any], list[dict[str, Any]]]:
    """Resolve and verify complete local closures before invoking either installer."""
    sys.path.insert(0, str(TOOLS))
    import dependency_lock

    plans = dependency_lock.plan_dependency_closure(catalog, ids)
    evidence: list[dict[str, Any]] = []
    npm_dir = prefix / "verified-artifacts" / "npm-closure"
    py_dir = prefix / "verified-artifacts" / "pypi-closure"
    npm_local_paths: dict[str, pathlib.Path] = {}
    for lock_path, node in plans["npm"]["packages"].items():
        if lock_path not in plans["npm"]["downloadPaths"]:
            continue
        dest = npm_dir / (node["expectedSha256"] + ".tgz")
        verify_closure_archive(node["resolved"], node["expectedSha256"], node["expectedBytes"], dest, allowed_hosts)
        identity = dependency_lock.validate_npm_tarball(dest, lock_path, node)
        npm_local_paths[lock_path] = dest
        evidence.append({"ecosystem": "npm", "path": lock_path, "url": node["resolved"], "sha256": sha256_file(dest), "bytes": dest.stat().st_size, "identity": identity})
    py_local_paths: dict[str, pathlib.Path] = {}
    for name, package in plans["pypi"]["packages"].items():
        dest = py_dir / package["expectedSha256"] / package["filename"]
        verify_closure_archive(package["sourceUrl"], package["expectedSha256"], package["expectedBytes"], dest, allowed_hosts)
        identity = dependency_lock.validate_pypi_wheel(dest, package)
        py_local_paths[name] = dest
        evidence.append({"ecosystem": "pypi", "name": name, "url": package["sourceUrl"], "sha256": sha256_file(dest), "bytes": dest.stat().st_size, "identity": identity})
    plans["npm"]["localPaths"] = npm_local_paths
    plans["pypi"]["localPaths"] = py_local_paths
    return plans, evidence


def install_dependency_closures(plans: dict[str, Any], prefix: pathlib.Path, env: dict[str, str] | None = None) -> list[dict[str, Any]]:
    """Install only preverified local files in a rebuilt, minimal environment."""
    commands: list[dict[str, Any]] = []
    installer_base = safe_installer_environment(prefix)
    npm = plans["npm"]
    if npm["rootDependencies"]:
        npm_project = prefix
        (npm_project / "package.json").write_text(json.dumps(npm["packageJson"], indent=2) + "\n", encoding="utf-8")
        lock = json.loads(json.dumps(npm["packageLock"]))
        for lock_path, node in npm["packages"].items():
            if lock_path in npm["localPaths"]:
                lock["packages"][lock_path]["resolved"] = npm["localPaths"][lock_path].resolve().as_uri()
        (npm_project / "package-lock.json").write_text(json.dumps(lock, indent=2) + "\n", encoding="utf-8")
        npm_env = installer_base.copy()
        user_config = prefix / "npm-user.npmrc"
        global_config = prefix / "npm-global.npmrc"
        user_config.write_text("registry=http://127.0.0.1:9\n")
        global_config.write_text("registry=http://127.0.0.1:9\n")
        npm_env.update({"npm_config_userconfig": str(user_config), "npm_config_globalconfig": str(global_config), "npm_config_registry": "http://127.0.0.1:9", "npm_config_cache": str(prefix / "npm-cache"), "npm_config_offline": "true", "npm_config_audit": "false", "npm_config_fund": "false", "npm_config_ignore_scripts": "true"})
        command = ["npm", "ci", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", "--cache", str(prefix / "npm-cache"), "--userconfig", str(user_config), "--globalconfig", str(global_config)]
        commands.append(run(command, cwd=npm_project, env=npm_env, timeout=1200))
    py = plans["pypi"]
    if py["packages"]:
        wheel_paths = [str(py["localPaths"][name]) for name in sorted(py["packages"])]
        pip_env = installer_base.copy()
        pip_env.update({"PIP_NO_INDEX": "1", "PIP_FIND_LINKS": "", "PIP_CONFIG_FILE": os.devnull})
        command = [sys.executable, "-m", "pip", "--isolated", "install", "--no-index", "--no-deps", "--only-binary=:all:", "--no-cache-dir", "--disable-pip-version-check", "--no-compile", "--target", str(prefix / "site-packages")] + wheel_paths
        commands.append(run(command, cwd=ROOT, env=pip_env, timeout=1200))
    return commands


def discover_npm_package_paths(prefix: pathlib.Path) -> set[str]:
    """Walk physical package roots (including scoped/nested), not npm's lock alone."""
    import stat

    found: set[str] = set()

    def real_directory(path: pathlib.Path) -> None:
        try:
            mode = path.lstat().st_mode
        except OSError as e:
            raise RuntimeError(f"missing npm directory: {path}") from e
        if not stat.S_ISDIR(mode):
            raise RuntimeError(f"not a real npm directory: {path}")

    def visit_package(package: pathlib.Path) -> None:
        real_directory(package)
        manifest = package / "package.json"
        try:
            mode = manifest.lstat().st_mode
        except OSError as e:
            raise RuntimeError(f"missing or nonregular npm manifest: {manifest}") from e
        if not stat.S_ISREG(mode):
            raise RuntimeError(f"missing or nonregular npm manifest: {manifest}")
        found.add(package.relative_to(prefix).as_posix())
        nested = package / "node_modules"
        if nested.exists() or nested.is_symlink():
            visit_modules(nested)

    def visit_modules(modules: pathlib.Path) -> None:
        real_directory(modules)
        for entry in sorted(modules.iterdir()):
            if entry.name == ".bin":
                real_directory(entry)
                continue
            if entry.name == ".package-lock.json":
                try:
                    regular = stat.S_ISREG(entry.lstat().st_mode)
                except OSError:
                    regular = False
                if not regular:
                    raise RuntimeError(f"nonregular installed lock: {entry}")
                continue
            if entry.name.startswith("@"):
                real_directory(entry)
                for package in sorted(entry.iterdir()):
                    visit_package(package)
            else:
                visit_package(entry)

    root = prefix / "node_modules"
    if root.exists() or root.is_symlink():
        visit_modules(root)
    return found


def compare_installed_closure(plans: dict[str, Any], prefix: pathlib.Path) -> dict[str, Any]:
    """Independently compare the physical installed tree to the expected lock."""
    npm_expected = plans["npm"]["packages"]
    actual_paths = discover_npm_package_paths(prefix)
    expected_physical = set(npm_expected)
    if actual_paths != expected_physical:
        raise RuntimeError(f"physical npm tree mismatch: missing={sorted(expected_physical-actual_paths)}, extra={sorted(actual_paths-expected_physical)}")
    npm_observed: dict[str, dict[str, str]] = {}
    root = prefix / "node_modules"
    installed_lock_path = root / ".package-lock.json"
    if npm_expected:
        if not installed_lock_path.is_file() or installed_lock_path.is_symlink():
            raise RuntimeError("npm did not create an installed-tree lock")
        installed_lock = json.loads(installed_lock_path.read_text(encoding="utf-8"))
        observed_paths = set(installed_lock.get("packages", {}))
        expected_paths = set(npm_expected)
        if observed_paths != expected_paths:
            raise RuntimeError(f"installed npm lock path set mismatch: missing={sorted(expected_paths-observed_paths)}, extra={sorted(observed_paths-expected_paths)}")
        for lock_path, expected_node in npm_expected.items():
            actual_node = installed_lock["packages"][lock_path]
            if actual_node.get("version") != expected_node.get("version") or actual_node.get("integrity") != expected_node.get("integrity"):
                raise RuntimeError(f"installed npm lock version/integrity mismatch at {lock_path}")
            for field in ("dependencies", "optionalDependencies", "peerDependencies", "peerDependenciesMeta"):
                if (actual_node.get(field) or {}) != (expected_node.get(field) or {}):
                    raise RuntimeError(f"installed npm lock {field} mismatch at {lock_path}")
            expected_resolved = plans["npm"]["localPaths"].get(lock_path)
            actual_url = urllib.parse.urlsplit(actual_node.get("resolved", ""))
            if expected_resolved and actual_url.scheme == "file":
                actual_path = pathlib.Path(urllib.parse.unquote(actual_url.path))
                if not actual_path.is_absolute():
                    actual_path = prefix / actual_path
                if actual_path.resolve() != expected_resolved.resolve():
                    raise RuntimeError(f"installed npm lock source differs from verified archive at {lock_path}")
            elif expected_resolved:
                raise RuntimeError(f"installed npm lock does not retain local file source at {lock_path}")
    for lock_path, node in npm_expected.items():
        package_json = root / lock_path.removeprefix("node_modules/") / "package.json"
        if not package_json.is_file() or package_json.is_symlink():
            raise RuntimeError(f"installed npm closure missing package path: {lock_path}")
        manifest = json.loads(package_json.read_text(encoding="utf-8"))
        expected_name = lock_path.rsplit("/node_modules/", 1)[-1].removeprefix("node_modules/")
        if manifest.get("name") != expected_name or manifest.get("version") != node.get("version"):
            raise RuntimeError(f"installed npm identity mismatch at {lock_path}")
        npm_observed[lock_path] = {"name": manifest["name"], "version": manifest["version"]}
    py_expected = plans["pypi"]["packages"]
    safe_env = safe_installer_environment(prefix)
    py_list = run([sys.executable, "-m", "pip", "--isolated", "list", "--format=json", "--path", str(prefix / "site-packages")], cwd=ROOT, env=safe_env, timeout=120, max_chars=50000)
    if py_list["exitCode"] != 0:
        raise RuntimeError("pip list failed during closure comparison")
    observed_list = json.loads(py_list["stdoutHead"])
    py_observed = {__import__("pip._vendor.packaging.utils", fromlist=["canonicalize_name"]).canonicalize_name(x["name"]): x["version"] for x in observed_list}
    expected_py = {name: node["version"] for name, node in py_expected.items()}
    if py_observed != expected_py:
        raise RuntimeError(f"installed PyPI closure differs from expected set: expected={expected_py}, observed={py_observed}")
    return {"npm": {"expected": len(npm_expected), "observed": npm_observed}, "pypi": {"expected": expected_py, "observed": py_observed}, "match": True}


def cmd_restore(args: argparse.Namespace) -> int:
    catalog = load_catalog(args.catalog)
    by_id = {a["id"]: a for a in catalog["artifacts"]}
    profiles = args.profiles or ["media", "documents", "ocr", "node-runtime"]
    ids: list[str] = []
    for p in profiles:
        if p not in catalog["profiles"]:
            raise SystemExit(f"unknown profile: {p}")
        for i in catalog["profiles"][p]:
            if i not in ids:
                ids.append(i)
    requested = [by_id[i] for i in ids if i in by_id]
    direct = [a for a in requested if a.get("sourceUrl")]
    unresolved = [a for a in requested if not a.get("sourceUrl")]
    unsupported_ecosystem = [a for a in requested if a.get("sourceUrl") and a.get("ecosystem") not in {"npm", "pypi"}]
    unknown = [i for i in ids if i not in by_id]
    try:
        prefix = fresh_private_dir(pathlib.Path(args.prefix))
    except RuntimeError as e:
        raise SystemExit(str(e))
    env = safe_installer_environment(prefix)

    verified = [verify_artifact(a, prefix / "verified-artifacts", set(catalog["policy"]["allowedHosts"])) for a in direct]
    blocked = [v for v in verified if v["status"] != "VERIFIED_SESSION_SPECIFIC"]
    commands: list[dict[str, Any]] = []
    # W16-AUDIT-01 / W16-IA-001: fail closed before any installer or chmod.
    if blocked or unresolved or unsupported_ecosystem or unknown:
        receipt = {
            "generatedAt": now(),
            "catalogVersion": catalog["catalogVersion"],
            "catalogSha256": sha256_file(args.catalog),
            "profiles": profiles,
            "requestedArtifactIds": ids,
            "prefix": str(prefix),
            "verifiedArtifacts": verified,
            "blockedArtifacts": blocked,
            "unresolvedRequiredArtifacts": [a["id"] for a in unresolved],
            "unsupportedEcosystemArtifacts": [a["id"] for a in unsupported_ecosystem],
            "unknownArtifactIds": unknown,
            "installCommands": [],
            "status": "BLOCKED" if blocked else "PARTIAL",
            "reason": "integrity failure or required artifact has no verified direct restore route",
            "limits": "No installer was invoked and no install-prefix mutation beyond verification was performed.",
        }
        out = pathlib.Path(args.out or default_receipt("runtime-restore.json"))
        write_json(out, receipt)
        print(json.dumps({"ok": False, "out": str(out), "status": receipt["status"], "blocked": len(blocked), "unresolved": len(unresolved)}, indent=2))
        return 1

    # Build the complete platform-specific graph and fetch/verify every archive
    # before any package manager is allowed to mutate the installation prefix.
    closure_plans: dict[str, Any] | None = None
    closure_artifacts: list[dict[str, Any]] = []
    try:
        closure_plans, closure_artifacts = prepare_dependency_closures(
            catalog, [a["id"] for a in direct], prefix, env, set(catalog["policy"]["allowedHosts"])
        )
    except Exception as e:
        receipt = {
            "generatedAt": now(), "catalogVersion": catalog["catalogVersion"],
            "catalogSha256": sha256_file(args.catalog), "profiles": profiles,
            "requestedArtifactIds": ids, "prefix": str(prefix),
            "verifiedArtifacts": verified, "closurePreflight": "BLOCKED",
            "closurePreflightError": f"{type(e).__name__}: {e}",
            "closureArtifacts": closure_artifacts, "installCommands": [],
            "installerInvoked": False, "status": "BLOCKED",
            "limits": "Preflight rejected the closure before invoking npm/pip or chmod.",
        }
        out = pathlib.Path(args.out or default_receipt("runtime-restore.json"))
        write_json(out, receipt)
        print(json.dumps({"ok": False, "out": str(out), "status": "BLOCKED", "installerInvoked": False}, indent=2))
        return 1

    try:
        commands = install_dependency_closures(closure_plans, prefix, env)
    except Exception as e:
        receipt = {
            "generatedAt": now(), "catalogVersion": catalog["catalogVersion"],
            "catalogSha256": sha256_file(args.catalog), "profiles": profiles,
            "requestedArtifactIds": ids, "prefix": str(prefix),
            "verifiedArtifacts": verified, "closurePreflight": "VERIFIED_SESSION_SPECIFIC",
            "closureArtifacts": closure_artifacts, "installCommands": [],
            "installerInvoked": True, "installerInvocationError": f"{type(e).__name__}: {e}",
            "status": "BLOCKED", "reason": "installer invocation raised before a complete command receipt was produced",
        }
        out = pathlib.Path(args.out or default_receipt("runtime-restore.json"))
        write_json(out, receipt)
        print(json.dumps({"ok": False, "out": str(out), "status": "BLOCKED", "installerInvoked": True}, indent=2))
        return 1
    install_ok = all(c["exitCode"] == 0 for c in commands)
    if install_ok:
        try:
            closure_comparison = compare_installed_closure(closure_plans, prefix)
        except Exception as e:
            closure_comparison = {"match": False, "error": f"{type(e).__name__}: {e}"}
    else:
        closure_comparison = {"match": False, "reason": "installer command failed"}
    all_ok = install_ok and closure_comparison.get("match") is True
    if not all_ok:
        receipt = {
            "generatedAt": now(), "catalogVersion": catalog["catalogVersion"],
            "catalogSha256": sha256_file(args.catalog), "profiles": profiles,
            "requestedArtifactIds": ids, "prefix": str(prefix),
            "verifiedArtifacts": verified, "closurePreflight": "VERIFIED_SESSION_SPECIFIC",
            "closureArtifacts": closure_artifacts, "installCommands": commands,
            "installerInvoked": True, "installedClosureComparison": closure_comparison,
            "status": "BLOCKED" if not install_ok else "PARTIAL",
            "reason": "installation failed or installed tree did not equal the expected closure",
        }
        out = pathlib.Path(args.out or default_receipt("runtime-restore.json"))
        write_json(out, receipt)
        print(json.dumps({"ok": False, "out": str(out), "status": receipt["status"], "comparison": closure_comparison}, indent=2))
        return 1

    executable_relpaths = [
        "node_modules/@ffmpeg-installer/linux-x64/ffmpeg",
        "node_modules/@ffprobe-installer/linux-x64/ffprobe",
        "node_modules/node-linux-x64/bin/node",
        "node_modules/firefox-binary/firefox/firefox",
        "node_modules/firefox-binary/firefox/firefox-bin",
        "site-packages/imageio_ffmpeg/binaries/ffmpeg-linux-x86_64-v7.0.2",
    ]
    chmod_receipt = []
    for rel in executable_relpaths:
        p = prefix / rel
        assert_no_symlink_components(p)
        if p.is_file() and not p.is_symlink():
            before = oct(p.stat().st_mode & 0o777)
            p.chmod(p.stat().st_mode | 0o111)
            chmod_receipt.append({"path": str(p), "before": before, "after": oct(p.stat().st_mode & 0o777)})
    lock_path = prefix / "package-lock.json"
    pip_list = run([sys.executable, "-m", "pip", "--isolated", "list", "--format=json", "--path", str(prefix / "site-packages")], cwd=ROOT, env=env, timeout=120, max_chars=20000)
    installed = None
    try:
        installed = json.loads(pip_list["stdoutHead"])
    except Exception:
        installed = None
    all_ok = all(c["exitCode"] == 0 for c in commands)
    receipt = {
        "generatedAt": now(),
        "catalogVersion": catalog["catalogVersion"],
        "catalogSha256": sha256_file(args.catalog),
        "profiles": profiles,
        "requestedArtifactIds": ids,
        "prefix": str(prefix),
        "policy": catalog["policy"],
        "verifiedArtifacts": verified,
        "blockedArtifacts": [],
        "installCommands": commands,
        "installSourceBinding": "all selected npm/PyPI archives verified by SHA-256/size and package identity before local-only install",
        "dependencyClosure": "VERIFIED_SESSION_SPECIFIC",
        "closureArtifacts": closure_artifacts,
        "installedClosureComparison": closure_comparison,
        "executablePermissions": chmod_receipt,
        "packageLock": {"path": str(lock_path), "exists": lock_path.exists(), "sha256": sha256_file(lock_path) if lock_path.exists() else None},
        "pipListJson": installed,
        "durability": "Runtime prefix is reconstructible, not durable. Catalog/receipts are Git-tracked; rerun restore in a new session.",
        "status": "VERIFIED_SESSION_SPECIFIC",
    }
    out = pathlib.Path(args.out or default_receipt("runtime-restore.json"))
    write_json(out, receipt)
    print(json.dumps({"ok": all_ok, "out": str(out), "status": receipt["status"], "verified": len(verified), "blocked": 0, "commands": [c["exitCode"] for c in commands]}, indent=2))
    return 0 if all_ok else 1


def probe_binary(path: pathlib.Path, version_args: list[str]) -> dict[str, Any]:
    if not path.is_file() or path.is_symlink():
        return {"path": str(path), "exists": False, "status": "NOT_TESTED"}
    r = run([str(path)] + version_args, timeout=60, max_chars=500)
    ldd = run(["ldd", str(path)], timeout=60, max_chars=4000)
    missing = [line.strip() for line in ldd["stdoutHead"].splitlines() if "not found" in line]
    return {
        "path": str(path),
        "exists": True,
        "sha256": sha256_file(path),
        "bytes": path.stat().st_size,
        "versionProbe": r,
        "lddMissing": missing,
        "status": "VERIFIED_SESSION_SPECIFIC" if r["exitCode"] == 0 and not missing else "PARTIAL",
    }


def cmd_detect(args: argparse.Namespace) -> int:
    catalog = load_catalog(args.catalog)
    prefix = pathlib.Path(args.prefix).resolve()
    env_path = pathlib.Path(args.environment_out or default_receipt("environment.json"))
    container_path = pathlib.Path(args.container_out or default_receipt("container-probe.json"))
    r1 = run([sys.executable, str(TOOLS / "environment_probe.py"), "--out", str(env_path), "--prefix", str(prefix)], cwd=ROOT)
    r2 = run([sys.executable, str(TOOLS / "container_probe.py"), "--out", str(container_path)], cwd=ROOT)
    binaries = {
        "ffmpeg-npm": (prefix / "node_modules/@ffmpeg-installer/linux-x64/ffmpeg", ["-version"]),
        "ffprobe-npm": (prefix / "node_modules/@ffprobe-installer/linux-x64/ffprobe", ["-version"]),
        "node-linux-x64": (prefix / "node_modules/node-linux-x64/bin/node", ["--version"]),
        "firefox-binary": (prefix / "node_modules/firefox-binary/firefox/firefox", ["--version"]),
    }
    binary_results = {k: probe_binary(p, a) for k, (p, a) in binaries.items()}
    code = (
        "import importlib,json,sys; names=['PIL','pypdf','pypdfium2','reportlab','docx','openpyxl','pptx','lxml','imageio_ffmpeg']; "
        "out={};\n"
        "for n in names:\n"
        " try:\n"
        "  m=importlib.import_module(n); out[n]={'ok':True,'version':getattr(m,'__version__',None),'file':getattr(m,'__file__',None)}\n"
        " except Exception as e: out[n]={'ok':False,'error':str(e)}\n"
        "print(json.dumps(out,sort_keys=True))"
    )
    env = os.environ.copy()
    env["PYTHONPATH"] = str(prefix / "site-packages")
    pr = run([sys.executable, "-c", code], cwd=ROOT, env=env, timeout=120, max_chars=10000)
    try:
        python_modules = json.loads(pr["stdoutHead"].splitlines()[-1])
    except Exception:
        python_modules = {"parseError": pr["stdoutHead"]}
    node_modules = {}
    for name in ["tesseract.js", "tesseract.js-core", "@tesseract.js-data/eng", "espeak-ng", "pandoc-wasm", "playwright", "@sparticuz/chromium"]:
        p = prefix / "node_modules" / name / "package.json"
        assert_no_symlink_components(p)
        if p.is_file():
            d = json.loads(p.read_text(encoding="utf-8"))
            node_modules[name] = {"version": d.get("version"), "path": str(p), "sha256": sha256_file(p)}
        else:
            node_modules[name] = {"present": False, "path": str(p)}
    webkit_root = pathlib.Path("/home/user/arena-webkit-clean3")
    webkit = {
        "installRoot": str(webkit_root),
        "exists": webkit_root.exists(),
        "launcher": str(webkit_root / "launcher.sh"),
        "launcherSha256": sha256_file(webkit_root / "launcher.sh") if (webkit_root / "launcher.sh").is_file() else None,
        "browserVersion": "27.2 (from existing strict re-audit, not relaunched here)",
        "internalSandbox": "NOT ESTABLISHED",
    }
    missing_dependencies = sorted({m for b in binary_results.values() for m in b.get("lddMissing", [])})
    runtime_ready = (
        r1["exitCode"] == 0 and r2["exitCode"] == 0
        and not missing_dependencies
        and all(v.get("status") == "VERIFIED_SESSION_SPECIFIC" for v in binary_results.values())
        and all(v.get("ok") for v in python_modules.values() if isinstance(v, dict))
        and all(v.get("version") for v in node_modules.values())
        and webkit["exists"]
    )
    receipt = {
        "generatedAt": now(),
        "catalogVersion": catalog["catalogVersion"],
        "prefix": str(prefix),
        "environmentProbe": {"exitCode": r1["exitCode"], "path": str(env_path)},
        "containerProbe": {"exitCode": r2["exitCode"], "path": str(container_path)},
        "binaries": binary_results,
        "pythonModules": python_modules,
        "nodeModules": node_modules,
        "webkitExistingRuntime": webkit,
        "missingDependencies": missing_dependencies,
        "status": "VERIFIED_SESSION_SPECIFIC" if runtime_ready else "PARTIAL",
        "limits": "Host-probe completion is not runtime readiness; empty/failing prefixes cannot be VERIFIED_SESSION_SPECIFIC.",
    }
    out = pathlib.Path(args.out or default_receipt("runtime-detection.json"))
    write_json(out, receipt)
    print(json.dumps({"ok": runtime_ready, "out": str(out), "status": receipt["status"], "binaries": {k: v["status"] for k, v in binary_results.items()}}, indent=2))
    return 0 if runtime_ready else 1


EXPECTED_SMOKE_RECEIPTS = {
    "document-stack.json", "node-stack.json", "media-stack.json", "native-build.json", "browser-capability.json",
}


def cmd_smoke(args: argparse.Namespace) -> int:
    prefix = pathlib.Path(args.prefix).resolve()
    try:
        results, results_run_id = exclusive_run_dir(args.results_dir, "arena-w20-runtime-smoke-", "smoke-results")
        work, work_run_id = exclusive_run_dir(args.work, "arena-w20-runtime-work-", "smoke-work")
    except RuntimeError as e:
        raise SystemExit(f"W16-AUDIT-16: {e}")
    started_ns = time.time_ns()
    calls: list[dict[str, Any]] = []
    scripts = [
        ("documents", [sys.executable, str(TOOLS / "document_stack_test.py"), "--prefix", str(prefix), "--work", str(work / "documents"), "--out", str(results / "document-stack.json")]),
        ("node", ["node", str(TOOLS / "node_stack_test.cjs"), "--prefix", str(prefix), "--work", str(work / "node"), "--ocr-image", str(work / "documents" / "ocr-input.png"), "--out", str(results / "node-stack.json")]),
        ("media", [sys.executable, str(TOOLS / "media_stack_test.py"), "--prefix", str(prefix), "--work", str(work / "media"), "--tts-wav", str(work / "node" / "tts.wav"), "--out", str(results / "media-stack.json")]),
        ("native", [sys.executable, str(TOOLS / "native_build_test.py"), "--prefix", str(prefix), "--work", str(work / "native"), "--out", str(results / "native-build.json")]),
        ("browsers", ["node", str(TOOLS / "browser_capability_test.cjs"), "--config", str(ROOT / "verification/arena-capability-expansion-2026-12-13/browser-config.json"), "--work", str(work / "browsers"), "--out", str(results / "browser-capability.json"), "--results", str(results)]),
    ]
    env = os.environ.copy()
    env["PYTHONPATH"] = str(prefix / "site-packages")
    env["NODE_PATH"] = str(prefix / "node_modules")
    env["TMPDIR"] = str(work / "tmp")
    pathlib.Path(env["TMPDIR"]).mkdir(parents=True, exist_ok=True)
    for name, cmd in scripts:
        r = run(cmd, cwd=ROOT, env=env, timeout=900, max_chars=3000)
        calls.append({"name": name, **r})
    receipt_statuses = {}
    receipt_provenance = {}
    for p in sorted(results.glob("*.json")):
        if p.name == "runtime-smoke.json":
            continue
        try:
            d = json.loads(p.read_text(encoding="utf-8"))
            if isinstance(d, dict) and isinstance(d.get("status"), str):
                receipt_statuses[p.name] = d["status"]
        except Exception:
            receipt_statuses[p.name] = "CORRUPT"
        st = p.stat()
        receipt_provenance[p.name] = {
            "createdByThisRun": st.st_mtime_ns >= started_ns,
            "mtimeNs": st.st_mtime_ns,
            "runId": results_run_id,
        }
    missing = sorted(EXPECTED_SMOKE_RECEIPTS - set(receipt_statuses))
    stale = sorted(
        name for name in EXPECTED_SMOKE_RECEIPTS
        if name in receipt_provenance and not receipt_provenance[name]["createdByThisRun"]
    )
    bad_statuses = {k: v for k, v in receipt_statuses.items() if v not in {"VERIFIED", "VERIFIED_SESSION_SPECIFIC"}}
    command_failures = [c["name"] for c in calls if c["exitCode"] != 0]
    degraded = bool(missing or stale or bad_statuses or command_failures)
    receipt = {
        "generatedAt": now(),
        "prefix": str(prefix),
        "work": str(work),
        "workRunId": work_run_id,
        "resultsRunId": results_run_id,
        "startedTimeNs": started_ns,
        "calls": calls,
        "receiptStatuses": receipt_statuses,
        "receiptProvenance": receipt_provenance,
        "missingExpectedReceipts": missing,
        "staleReceipts": stale,
        "unexpectedReceiptStatuses": bad_statuses,
        "commandFailures": command_failures,
        "status": "PARTIAL" if degraded else "VERIFIED_SESSION_SPECIFIC",
        "limits": "Aggregate status requires a fresh run-owned results directory, every expected operation receipt created after this run started, and successful commands; zero exit without output cannot inherit stale receipts.",
    }
    out = results / "runtime-smoke.json"
    write_json(out, receipt)
    print(json.dumps({"ok": not degraded, "out": str(out), "status": receipt["status"], "missing": missing, "calls": [{"name": c["name"], "exitCode": c["exitCode"]} for c in calls]}, indent=2))
    return 0 if not degraded else 1


def cmd_ci_evidence(args: argparse.Namespace) -> int:
    out = pathlib.Path(args.out or default_receipt("ci-evidence.json"))
    r = run([sys.executable, str(TOOLS / "ci_evidence.py"), "--out", str(out)], cwd=ROOT, timeout=300)
    print(json.dumps(r, indent=2))
    return r["exitCode"]


def cmd_durable_check(args: argparse.Namespace) -> int:
    catalog = pathlib.Path(args.catalog)
    ref = args.ref
    commit = run(["gh", "api", f"repos/FedorMilovanov/AuditRepo/commits/{urllib.parse.quote(ref, safe='')}", "--jq", ".sha"], cwd=ROOT, timeout=60)
    commit_sha = commit["stdoutHead"].strip().splitlines()[-1] if commit["stdoutHead"].strip() else None
    remote_path = args.remote_path
    url = f"https://api.github.com/repos/FedorMilovanov/AuditRepo/contents/{urllib.parse.quote(remote_path, safe='/')}?ref={commit_sha}"
    work = pathlib.Path(tempfile.mkdtemp(prefix="arena-w18-durable-check-"))
    body = work / "remote-catalog.json"
    headers = work / "headers.txt"
    curl = run([
        "curl", "-sS", "-D", str(headers), "-o", str(body),
        "-H", "Accept: application/vnd.github.raw",
        "-w", "http_code=%{http_code}\nssl_verify_result=%{ssl_verify_result}\nhttp_version=%{http_version}\nnum_redirects=%{num_redirects}\nscheme=%{scheme}\n",
        "--proto", "=https", "--max-redirs", "0",
        url,
    ], cwd=ROOT, timeout=120)
    metrics = {}
    for line in curl["stdoutHead"].splitlines():
        k, _, v = line.partition("=")
        if k:
            metrics[k] = v
    local_sha = sha256_file(catalog)
    remote_sha = sha256_file(body) if body.is_file() else None
    transport_ok = (
        commit["exitCode"] == 0 and curl["exitCode"] == 0
        and metrics.get("http_code") == "200"
        and metrics.get("ssl_verify_result") == "0"
        and metrics.get("num_redirects") == "0"
        and metrics.get("scheme") == "HTTPS"
    )
    match = transport_ok and local_sha == remote_sha
    etag = None
    if headers.is_file():
        for line in headers.read_text(encoding="utf-8", errors="replace").splitlines():
            if line.lower().startswith("etag:"):
                etag = line.partition(":")[2].strip().strip('"')
    receipt = {
        "generatedAt": now(),
        "ref": ref,
        "commitSha": commit_sha,
        "remotePath": remote_path,
        "url": url,
        "localCatalogSha256": local_sha,
        "remoteCatalogSha256": remote_sha,
        "remoteGitBlobSha": etag,
        "match": match,
        "transport": metrics,
        "curl": curl,
        "status": "VERIFIED_SESSION_SPECIFIC" if match else "PARTIAL",
        "claim": "Git-tracked catalog is recoverable from the GitHub API at an immutable commit; runtime binaries remain reconstructible from pinned sources.",
    }
    out = pathlib.Path(args.out or default_receipt("durable-storage.json"))
    write_json(out, receipt)
    print(json.dumps({"ok": match, "out": str(out), "status": receipt["status"], "match": match}, indent=2))
    return 0 if match else 1


def cmd_report(args: argparse.Namespace) -> int:
    results = pathlib.Path(args.results_dir or HISTORICAL_RESULTS)
    status_path = pathlib.Path(args.status_file or ROOT / "verification/arena-capability-expansion-2026-12-13/capability-status.json")
    statuses = json.loads(status_path.read_text(encoding="utf-8"))
    receipts = {}
    for p in sorted(results.glob("*.json")):
        receipts[p.name] = {"sha256": sha256_file(p), "bytes": p.stat().st_size}
    lines = [
        "# Arena W11+ capability report — 2026-12-13",
        "",
        "Generated by `scripts/arena-runtime-manager/arena_runtime_manager.py report`. Statuses use the required vocabulary only; `PARTIAL` and `BLOCKED` are not softened.",
        "",
        "| Capability | Status | Evidence | Limits / proof |",
        "|---|---|---|---|",
    ]
    for row in statuses:
        lines.append(f"| {row['capability']} | `{row['status']}` | {row['evidence']} | {row['limits']} |")
    lines += ["", "## Receipt index", "", "| File | Bytes | SHA-256 |", "|---|---:|---|"]
    for name, meta in receipts.items():
        lines.append(f"| `{name}` | {meta['bytes']} | `{meta['sha256']}` |")
    lines += ["", "## Boundaries", "", "- One dated session on a 2-vCPU Debian 12 instance; no platform-wide guarantee.", "- No new GitHub Actions workflow or run was created; CI evidence is read-only through official APIs.", "- External bwrap is not WebKit's internal sandbox; software Mesa/headless is not GPU or real-device coverage.", "- Point 08 remains PENDING in the strict re-audit baseline; here its independent reproduction status is `NOT_TESTED`.", ""]
    out = pathlib.Path(args.out or default_receipt("CAPABILITY_REPORT.md"))
    assert_not_tracked(out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text("\n".join(lines), encoding="utf-8")
    print(json.dumps({"ok": True, "out": str(out), "sha256": sha256_file(out), "receipts": len(receipts)}, indent=2))
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--catalog", type=pathlib.Path, default=DEFAULT_CATALOG)
    sub = ap.add_subparsers(dest="command", required=True)
    p = sub.add_parser("sources")
    p.add_argument("--out"); p.add_argument("--markdown"); p.add_argument("--work")
    p.set_defaults(func=cmd_sources)
    p = sub.add_parser("restore")
    p.add_argument("--profiles", nargs="+")
    p.add_argument("--prefix", required=True)
    p.add_argument("--out")
    p.set_defaults(func=cmd_restore)
    p = sub.add_parser("detect")
    p.add_argument("--prefix", required=True)
    p.add_argument("--out"); p.add_argument("--environment-out"); p.add_argument("--container-out")
    p.set_defaults(func=cmd_detect)
    p = sub.add_parser("smoke")
    p.add_argument("--prefix", required=True)
    p.add_argument("--results-dir"); p.add_argument("--work")
    p.set_defaults(func=cmd_smoke)
    p = sub.add_parser("ci-evidence")
    p.add_argument("--out")
    p.set_defaults(func=cmd_ci_evidence)
    p = sub.add_parser("durable-check")
    p.add_argument("--ref", required=True)
    p.add_argument("--remote-path", default="scripts/arena-runtime-manager/runtime-catalog.json")
    p.add_argument("--out")
    p.set_defaults(func=cmd_durable_check)
    p = sub.add_parser("report")
    p.add_argument("--results-dir"); p.add_argument("--status-file"); p.add_argument("--out")
    p.set_defaults(func=cmd_report)
    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    raise SystemExit(main())
