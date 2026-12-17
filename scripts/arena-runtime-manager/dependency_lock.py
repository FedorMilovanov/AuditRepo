#!/usr/bin/env python3
"""Fail-closed platform-scoped dependency closure validation for Runtime Manager.

The immutable dependency lock lives inside runtime-catalog.json so there is one
canonical catalog. This module plans (but does not install) the exact selected
npm and PyPI closures, rejects unsupported graph edges/platforms, and provides
metadata checks for the downloaded archives. Installers are invoked only after
all selected artifacts pass these checks.
"""
from __future__ import annotations

import base64
import hashlib
import json
import platform
import re
import tarfile
import urllib.parse
import zipfile
from email.parser import Parser
from pathlib import Path
from typing import Any

from pip._vendor.packaging.markers import default_environment
from pip._vendor.packaging.requirements import Requirement
from pip._vendor.packaging.tags import sys_tags
from pip._vendor.packaging.utils import canonicalize_name, parse_wheel_filename
from pip._vendor.packaging.version import Version


class DependencyLockError(RuntimeError):
    """The committed lock cannot prove a complete safe dependency closure."""


def _allowed_https(url: str, hosts: set[str]) -> bool:
    parsed = urllib.parse.urlsplit(url)
    return (
        parsed.scheme == "https"
        and parsed.hostname in hosts
        and parsed.username is None
        and parsed.password is None
        and parsed.port is None
        and not parsed.query
        and not parsed.fragment
    )


def _reject_remote_spec(spec: str, label: str) -> None:
    low = spec.strip().lower()
    if (
        "://" in low
        or low.startswith(("file:", "git+", "github:", "gitlab:", "bitbucket:"))
        or low.endswith(".git")
    ):
        raise DependencyLockError(f"unapproved URL/git/file dependency edge in {label}: {spec}")


def _node_name_from_lock_path(path: str) -> str:
    if not path.startswith("node_modules/"):
        raise DependencyLockError(f"invalid npm lock package path: {path}")
    return path.rsplit("/node_modules/", 1)[-1].removeprefix("node_modules/")


def _resolve_npm_package(parent_path: str, dependency: str, packages: dict[str, Any]) -> str | None:
    current = parent_path
    while current:
        candidate = current + "/node_modules/" + dependency
        if candidate in packages:
            return candidate
        marker = current.rfind("/node_modules/")
        current = current[:marker] if marker >= 0 else ""
    candidate = "node_modules/" + dependency
    return candidate if candidate in packages else None


def _npm_version_tuple(value: str) -> tuple[int, int, int]:
    match = re.fullmatch(r"(0|[1-9][0-9]*)(?:\.(0|[1-9][0-9]*))?(?:\.(0|[1-9][0-9]*))?(?:[-+].*)?", value)
    if not match:
        raise DependencyLockError(f"unsupported npm semantic version: {value}")
    return tuple(int(x or 0) for x in match.groups())


def _npm_satisfies(version: str, spec: str) -> bool:
    actual = _npm_version_tuple(version)
    spec = spec.strip()
    if spec in {"", "*", "x", "X"}:
        return True
    for alternative in spec.split("||"):
        alternative = alternative.strip()
        if not alternative:
            raise DependencyLockError(f"invalid npm semantic range: {spec}")
        tokens = re.findall(r"(?:\^|~|>=|<=|>|<|=)?\s*(?:\d+(?:\.\d+){0,2}|[xX*])", alternative)
        if " ".join(tokens).replace(" ", "") != re.sub(r"\s+", "", alternative):
            raise DependencyLockError(f"unsupported npm semantic range: {spec}")
        ok = True
        for token in tokens:
            token = token.strip()
            match = re.fullmatch(r"(\^|~|>=|<=|>|<|=)?\s*(\d+)(?:\.(\d+|[xX*]))?(?:\.(\d+|[xX*]))?", token)
            if not match:
                raise DependencyLockError(f"unsupported npm semantic range token: {token}")
            op, major, minor, patch = match.groups()
            base = (int(major), int(minor) if minor and minor.isdigit() else 0, int(patch) if patch and patch.isdigit() else 0)
            if minor in {"x", "X", "*"} or patch in {"x", "X", "*"} or (minor is None and not op):
                if actual[0] != base[0]: ok = False
            elif op in {"^", "~"}:
                upper = (base[0] + 1, 0, 0) if op == "^" and base[0] else ((0, base[1] + 1, 0) if op == "^" and base[1] else (0, 0, base[2] + 1)) if op == "^" else (base[0], base[1] + 1, 0)
                if not (actual >= base and actual < upper): ok = False
            elif op == ">=": ok = actual >= base
            elif op == "<=": ok = actual <= base
            elif op == ">": ok = actual > base
            elif op == "<": ok = actual < base
            else: ok = actual == base
            if not ok: break
        if ok:
            return True
    return False


def _npm_platform_compatible(node: dict[str, Any]) -> bool:
    os_name = "win32" if platform.system().lower().startswith("win") else (
        "darwin" if platform.system().lower() == "darwin" else "linux"
    )
    machine = platform.machine().lower()
    cpu = {"x86_64": "x64", "amd64": "x64", "aarch64": "arm64"}.get(machine, machine)
    for field, current in (("os", os_name), ("cpu", cpu)):
        values = node.get(field)
        if not values:
            continue
        if isinstance(values, str):
            values = [values]
        denied = {v[1:] for v in values if isinstance(v, str) and v.startswith("!")}
        allowed = {v for v in values if isinstance(v, str) and not v.startswith("!")}
        if current in denied or (allowed and current not in allowed):
            return False
    libc = node.get("libc")
    if libc:
        libc_name, _ = platform.libc_ver()
        if not libc_name:
            return False
        if libc == "glibc" and libc_name.lower() not in {"glibc", "gnu libc"}:
            return False
        if libc == "musl" and "musl" not in libc_name.lower():
            return False
    return True


def _strip_private_fields(entry: dict[str, Any]) -> dict[str, Any]:
    return {k: v for k, v in entry.items() if k not in {"expectedSha256", "expectedBytes", "artifactId"}}


def plan_npm(catalog: dict[str, Any], root_artifact_ids: list[str]) -> dict[str, Any]:
    target = catalog.get("dependencyClosureLock", {}).get("target") or {}
    node_platform = "win32" if platform.system().lower().startswith("win") else ("darwin" if platform.system().lower() == "darwin" else "linux")
    machine = platform.machine().lower()
    node_arch = {"x86_64": "x64", "amd64": "x64", "aarch64": "arm64"}.get(machine, machine)
    if target.get("nodePlatform") != node_platform or target.get("nodeArch") != node_arch:
        raise DependencyLockError(f"npm lock target unsupported: expected {target.get('nodePlatform')}/{target.get('nodeArch')}, actual {node_platform}/{node_arch}")
    lock = catalog.get("dependencyClosureLock", {}).get("npm")
    if not isinstance(lock, dict) or lock.get("lockfileVersion") != 3:
        raise DependencyLockError("missing or unsupported embedded npm package-lock v3")
    packages = lock.get("packages")
    all_root_deps = lock.get("rootDependencies")
    if not isinstance(packages, dict) or "" not in packages or not isinstance(all_root_deps, dict):
        raise DependencyLockError("npm lock is missing root/package map")
    artifacts = {a["id"]: a for a in catalog.get("artifacts", [])}
    selected_roots: dict[str, str] = {}
    for artifact_id in root_artifact_ids:
        artifact = artifacts.get(artifact_id)
        if not artifact or artifact.get("ecosystem") != "npm" or not artifact.get("sourceUrl"):
            raise DependencyLockError(f"requested npm root lacks a verified direct catalog artifact: {artifact_id}")
        name, version = artifact.get("name"), artifact.get("version")
        path = "node_modules/" + name
        entry = packages.get(path)
        if not entry or entry.get("version") != version:
            raise DependencyLockError(f"npm lock root missing/mismatched for {artifact_id}")
        if all_root_deps.get(name) != version:
            raise DependencyLockError(f"npm root dependency pin disagrees for {artifact_id}")
        if entry.get("resolved") != artifact.get("sourceUrl") or entry.get("integrity") != artifact.get("registryIntegrity"):
            raise DependencyLockError(f"npm root source/integrity differs from catalog for {artifact_id}")
        if entry.get("expectedSha256") != artifact.get("expectedSha256") or entry.get("expectedBytes") != artifact.get("expectedSize"):
            raise DependencyLockError(f"npm root SHA-256/size differs from catalog for {artifact_id}")
        selected_roots[name] = version
    if len(selected_roots) == 0:
        return {"rootDependencies": {}, "packages": {}, "selectedPaths": [], "optionalPlatformSkips": []}

    selected: set[str] = set()
    downloadable: set[str] = set()
    optional_skips: list[dict[str, str]] = []
    queue: list[tuple[str, bool]] = [("node_modules/" + name, False) for name in sorted(selected_roots)]
    visited: set[tuple[str, bool]] = set()
    while queue:
        path, optional_edge = queue.pop()
        if (path, optional_edge) in visited:
            continue
        visited.add((path, optional_edge))
        node = packages.get(path)
        if not isinstance(node, dict):
            if optional_edge:
                optional_skips.append({"path": path, "reason": "optional dependency absent from lock"})
                continue
            raise DependencyLockError(f"required npm package absent from lock: {path}")
        name = _node_name_from_lock_path(path)
        version = node.get("version")
        url = node.get("resolved")
        integrity = node.get("integrity")
        if not isinstance(version, str) or not isinstance(integrity, str) or not integrity.startswith("sha512-"):
            raise DependencyLockError(f"npm package lacks pinned version/SRI: {path}")
        if node.get("link") or not _allowed_https(str(url or ""), {"registry.npmjs.org"}):
            raise DependencyLockError(f"npm package has unapproved resolution (URL/git/file/link): {path}")
        sha = node.get("expectedSha256")
        size = node.get("expectedBytes")
        if not isinstance(sha, str) or not re.fullmatch(r"[0-9a-f]{64}", sha) or not isinstance(size, int) or size <= 0:
            raise DependencyLockError(f"npm package lacks committed SHA-256/size: {path}")
        compatible = _npm_platform_compatible(node)
        if not compatible:
            if not optional_edge:
                raise DependencyLockError(f"required npm package is incompatible with this OS/CPU: {path}")
            # npm omits incompatible optional packages from node_modules. Keep
            # the locked record out of the expected installed closure as well.
            # If another required edge reaches this record, its non-optional
            # queue entry will independently fail closed above.
            optional_skips.append({"path": path, "reason": "lock OS/CPU/libc constraints exclude this host"})
            continue
        selected.add(path)
        if not node.get("inBundle"):
            downloadable.add(path)
        for field, is_optional in (("dependencies", False), ("optionalDependencies", True)):
            dependencies = node.get(field) or {}
            if not isinstance(dependencies, dict):
                raise DependencyLockError(f"invalid {field} map in npm lock: {path}")
            for dep_name, dep_spec in sorted(dependencies.items()):
                _reject_remote_spec(str(dep_spec), f"{path} -> {dep_name}")
                resolved = _resolve_npm_package(path, dep_name, packages)
                if resolved is None:
                    if is_optional:
                        optional_skips.append({"path": path + " -> " + dep_name, "reason": "optional dependency absent from lock"})
                        continue
                    raise DependencyLockError(f"unlocked required npm edge: {path} -> {dep_name} {dep_spec}")
                target_node = packages[resolved]
                if not _npm_satisfies(str(target_node.get("version", "")), str(dep_spec)):
                    raise DependencyLockError(f"locked npm version {target_node.get('version')} at {resolved} violates {dep_name}@{dep_spec} from {path}")
                queue.append((resolved, is_optional))
        peers = node.get("peerDependencies") or {}
        meta = node.get("peerDependenciesMeta") or {}
        if not isinstance(peers, dict) or not isinstance(meta, dict):
            raise DependencyLockError(f"invalid peer dependency metadata: {path}")
        for dep_name, dep_spec in sorted(peers.items()):
            _reject_remote_spec(str(dep_spec), f"peer {path} -> {dep_name}")
            resolved = _resolve_npm_package(path, dep_name, packages)
            optional_peer = bool((meta.get(dep_name) or {}).get("optional"))
            if resolved is None:
                if optional_peer:
                    optional_skips.append({"path": path + " -> peer " + dep_name, "reason": "optional peer not selected"})
                    continue
                raise DependencyLockError(f"unlocked required npm peer: {path} -> {dep_name} {dep_spec}")
            peer_version = str(packages[resolved].get("version", ""))
            if not _npm_satisfies(peer_version, str(dep_spec)):
                raise DependencyLockError(f"locked npm peer {dep_name}@{peer_version} violates {dep_spec} from {path}")
            queue.append((resolved, optional_peer))

    # Include only reachable package records. npm ci validates root/package-lock parity
    # and materializes this pruned graph without consulting a registry.
    root_record = {"name": "arena-runtime-prefix", "version": "0.0.0", "dependencies": selected_roots}
    pruned_packages: dict[str, Any] = {"": root_record}
    for path in sorted(selected):
        pruned_packages[path] = _strip_private_fields(packages[path])
    pruned_lock = {"name": "arena-runtime-prefix", "lockfileVersion": 3, "requires": True, "packages": pruned_packages}
    return {
        "rootDependencies": selected_roots,
        "packages": {path: packages[path] for path in sorted(selected)},
        "selectedPaths": sorted(selected),
        "downloadPaths": sorted(downloadable),
        "optionalPlatformSkips": optional_skips,
        "packageJson": {"name": "arena-runtime-prefix", "version": "0.0.0", "private": True, "dependencies": selected_roots},
        "packageLock": pruned_lock,
    }


def _python_environment_supported(target: dict[str, Any]) -> None:
    env = default_environment()
    expected = target.get("markerEnvironment") or {}
    for key, value in expected.items():
        actual = env.get(key)
        if actual != value:
            raise DependencyLockError(f"PyPI lock marker target mismatch for {key}: expected {value!r}, actual {actual!r}")
    exact_target = {
        "python_version": f"{platform.python_version_tuple()[0]}.{platform.python_version_tuple()[1]}",
        "python_full_version": platform.python_version(),
        "implementation_name": platform.python_implementation().lower(),
        "sys_platform": __import__("sys").platform,
        "os_name": "nt" if __import__("os").name == "nt" else "posix",
        "platform_machine": platform.machine().lower(),
    }
    for key, actual in exact_target.items():
        if expected.get(key) != actual:
            raise DependencyLockError(f"PyPI lock platform target mismatch for {key}: expected {expected.get(key)!r}, actual {actual!r}")


def plan_pypi(catalog: dict[str, Any], root_artifact_ids: list[str]) -> dict[str, Any]:
    lock = catalog.get("dependencyClosureLock", {}).get("pypi")
    target = catalog.get("dependencyClosureLock", {}).get("target") or {}
    if not isinstance(lock, dict) or not isinstance(lock.get("packages"), dict):
        raise DependencyLockError("missing PyPI dependency closure lock")
    _python_environment_supported(target)
    artifacts = {a["id"]: a for a in catalog.get("artifacts", [])}
    locked = lock["packages"]
    root_names: set[str] = set()
    for artifact_id in root_artifact_ids:
        artifact = artifacts.get(artifact_id)
        if not artifact or artifact.get("ecosystem") != "pypi" or not artifact.get("sourceUrl"):
            raise DependencyLockError(f"requested PyPI root lacks a verified direct catalog wheel: {artifact_id}")
        name = canonicalize_name(artifact.get("name", ""))
        entry = locked.get(name)
        if not entry or entry.get("version") != artifact.get("version"):
            raise DependencyLockError(f"PyPI lock root missing/mismatched for {artifact_id}")
        if entry.get("sourceUrl") != artifact.get("sourceUrl") or entry.get("expectedSha256") != artifact.get("expectedSha256") or entry.get("expectedBytes") != artifact.get("expectedSize"):
            raise DependencyLockError(f"PyPI root URL/SHA-256/size differs from catalog for {artifact_id}")
        root_names.add(name)
    if not root_names:
        return {"rootNames": [], "packages": {}, "edges": [], "environment": default_environment()}

    environment = default_environment()
    selected: set[str] = set()
    requested_extras: dict[str, set[str]] = {name: {""} for name in root_names}
    queue = list(sorted(root_names))
    edges: list[dict[str, Any]] = []
    while queue:
        name = queue.pop(0)
        if name in selected:
            continue
        node = locked.get(name)
        if not isinstance(node, dict):
            raise DependencyLockError(f"required PyPI package absent from lock: {name}")
        version = node.get("version")
        url = node.get("sourceUrl")
        sha = node.get("expectedSha256")
        size = node.get("expectedBytes")
        if not isinstance(version, str) or not _allowed_https(str(url or ""), {"files.pythonhosted.org"}):
            raise DependencyLockError(f"PyPI package lacks exact version or approved HTTPS wheel URL: {name}")
        if not isinstance(sha, str) or not re.fullmatch(r"[0-9a-f]{64}", sha) or not isinstance(size, int) or size <= 0:
            raise DependencyLockError(f"PyPI package lacks SHA-256/size pin: {name}")
        try:
            wheel_name, wheel_version, _, wheel_tags = parse_wheel_filename(node["filename"])
        except Exception as e:
            raise DependencyLockError(f"invalid locked wheel filename for {name}: {e}") from e
        if canonicalize_name(str(wheel_name)) != name or str(wheel_version) != version:
            raise DependencyLockError(f"wheel filename identity mismatch for {name}")
        current_tags = {str(t) for t in sys_tags()}
        if not ({str(t) for t in wheel_tags} & current_tags):
            raise DependencyLockError(f"wheel is not compatible with this Python/platform: {node['filename']}")
        selected.add(name)
        for raw_req in node.get("requiresDist", []):
            try:
                req = Requirement(raw_req)
            except Exception as e:
                raise DependencyLockError(f"invalid Requires-Dist in {name}: {raw_req!r}: {e}") from e
            if req.url is not None:
                raise DependencyLockError(f"direct URL/file dependency edge is forbidden: {name} -> {raw_req}")
            parent_extras = requested_extras.get(name, {""})
            marker_extras = parent_extras or {""}
            if req.marker and not any(req.marker.evaluate({**environment, "extra": extra}) for extra in marker_extras):
                continue
            dep_name = canonicalize_name(req.name)
            dep = locked.get(dep_name)
            if not dep:
                raise DependencyLockError(f"unlocked required PyPI edge: {name} -> {raw_req}")
            try:
                actual_version = Version(dep["version"])
            except Exception as e:
                raise DependencyLockError(f"invalid locked PyPI version for {dep_name}") from e
            if req.specifier and not req.specifier.contains(actual_version, prereleases=True):
                raise DependencyLockError(f"locked PyPI version {dep_name}=={actual_version} violates {raw_req} from {name}")
            child_extras = set(req.extras)
            available_extras = {str(x).lower() for x in dep.get("providesExtra", [])}
            if child_extras - available_extras:
                raise DependencyLockError(f"unlocked PyPI extras {sorted(child_extras-available_extras)} requested by {raw_req}")
            previous = requested_extras.setdefault(dep_name, {""})
            before = set(previous)
            previous.update(child_extras)
            edges.append({"from": name, "requirement": raw_req, "to": dep_name, "lockedVersion": dep["version"], "markerEvaluated": str(req.marker) if req.marker else None, "selectedExtras": sorted(child_extras)})
            if dep_name not in selected:
                queue.append(dep_name)
            elif previous != before:
                # Re-evaluate a package if an additional extra becomes active later.
                selected.remove(dep_name)
                queue.append(dep_name)
    return {
        "rootNames": sorted(root_names),
        "packages": {name: locked[name] for name in sorted(selected)},
        "edges": edges,
        "environment": environment,
    }


def validate_npm_tarball(path: Path, lock_path: str, node: dict[str, Any]) -> dict[str, Any]:
    expected_name = _node_name_from_lock_path(lock_path)
    integrity = node.get("integrity")
    if not isinstance(integrity, str) or not integrity.startswith("sha512-"):
        raise DependencyLockError(f"npm lock lacks SHA-512 SRI for {lock_path}")
    actual_sri = "sha512-" + base64.b64encode(hashlib.sha512(path.read_bytes()).digest()).decode("ascii")
    if actual_sri != integrity:
        raise DependencyLockError(f"npm tarball SRI mismatch for {lock_path}")
    try:
        with tarfile.open(path, "r:gz") as archive:
            member = archive.extractfile("package/package.json")
            if member is None:
                raise DependencyLockError(f"npm archive lacks package/package.json: {lock_path}")
            manifest = json.loads(member.read())
    except DependencyLockError:
        raise
    except Exception as e:
        raise DependencyLockError(f"invalid npm tarball for {lock_path}: {e}") from e
    if manifest.get("name") != expected_name or manifest.get("version") != node.get("version"):
        raise DependencyLockError(f"npm tarball identity mismatch for {lock_path}")
    for field in ("dependencies", "optionalDependencies", "peerDependencies", "peerDependenciesMeta"):
        actual = manifest.get(field) or {}
        expected = node.get(field) or {}
        if actual != expected:
            raise DependencyLockError(f"npm tarball {field} differs from lock for {lock_path}")
        for dep, spec in actual.items():
            _reject_remote_spec(str(spec), f"{lock_path} -> {dep}")
    bundled = manifest.get("bundleDependencies") or manifest.get("bundledDependencies") or []
    if isinstance(bundled, dict):
        bundled = list(bundled)
    if bundled:
        raise DependencyLockError(f"npm bundled dependencies are not represented as independently pinned lock nodes: {lock_path}: {sorted(map(str, bundled))}")
    return {"name": expected_name, "version": manifest["version"], "requires": manifest.get("dependencies", {}), "optional": manifest.get("optionalDependencies", {}), "peers": manifest.get("peerDependencies", {}), "bundledDependencies": []}


def validate_pypi_wheel(path: Path, package: dict[str, Any]) -> dict[str, Any]:
    try:
        with zipfile.ZipFile(path) as archive:
            metadata_files = [x for x in archive.namelist() if x.endswith(".dist-info/METADATA")]
            if len(metadata_files) != 1:
                raise DependencyLockError(f"wheel METADATA count is not one for {package.get('normalizedName')}")
            message = Parser().parsestr(archive.read(metadata_files[0]).decode("utf-8", "strict"))
    except DependencyLockError:
        raise
    except Exception as e:
        raise DependencyLockError(f"invalid wheel archive for {package.get('normalizedName')}: {e}") from e
    name = canonicalize_name(message.get("Name", ""))
    version = message.get("Version")
    if name != package.get("normalizedName") or version != package.get("version"):
        raise DependencyLockError(f"wheel METADATA identity mismatch for {package.get('normalizedName')}")
    requires = message.get_all("Requires-Dist", []) or []
    if requires != package.get("requiresDist", []):
        raise DependencyLockError(f"wheel Requires-Dist differs from lock for {name}")
    extras = message.get_all("Provides-Extra", []) or []
    if [x.lower() for x in extras] != [str(x).lower() for x in package.get("providesExtra", [])]:
        raise DependencyLockError(f"wheel Provides-Extra differs from lock for {name}")
    return {"name": name, "version": version, "requires": requires, "extras": extras}


def plan_dependency_closure(catalog: dict[str, Any], requested_artifact_ids: list[str]) -> dict[str, Any]:
    npm_roots = [i for i in requested_artifact_ids if any(a.get("id") == i and a.get("ecosystem") == "npm" for a in catalog.get("artifacts", []))]
    pypi_roots = [i for i in requested_artifact_ids if any(a.get("id") == i and a.get("ecosystem") == "pypi" for a in catalog.get("artifacts", []))]
    return {"npm": plan_npm(catalog, npm_roots), "pypi": plan_pypi(catalog, pypi_roots)}
