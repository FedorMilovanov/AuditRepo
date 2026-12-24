#!/usr/bin/env python3
"""W16 cold-start replay: discover, restore and smoke from a fresh staged tree.

The script creates an immutable tree from the staged index, extracts it to a
fresh /tmp directory, verifies that a no-history agent can find the canonical
route, restores only the `ocr` profile, and loads the restored npm module.
It writes one compact receipt and deletes the temporary prefix.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
PKG_REL = PKG.relative_to(ROOT).as_posix()
RESULTS = PKG / "results"
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")
# W20E: one live owner per reservation. No atexit callback owns a numeric fd.
_RESERVED_FDS: dict[str, int] = {}
_RESERVATIONS: dict[str, "_Reservation"] = {}
_O_NOFOLLOW = getattr(os, "O_NOFOLLOW", 0)
_O_DIRECTORY = getattr(os, "O_DIRECTORY", 0)


@dataclass
class _Reservation:
    """Own an unnamed temporary file until the receipt is handed off."""

    fileobj: object
    fd: int
    owned: bool = True

    def close_once(self) -> None:
        if not self.owned:
            return
        self.owned = False
        try:
            self.fileobj.close()
        except OSError:
            pass


def local_links(tree: Path, source_rel: str) -> dict:
    text = (tree / source_rel).read_text(encoding="utf-8")
    links = [u.strip().split()[0] for u in LINK.findall(text)]
    resolved = {}
    for url in links:
        if url.startswith(("http://", "https://", "mailto:", "data:", "#")):
            continue
        rel = url.split("#", 1)[0]
        if not rel:
            continue
        target = (tree / source_rel).parent / rel
        resolved[url] = target.resolve().exists()
    return {"source": source_rel, "links": resolved, "allResolve": all(resolved.values()) and bool(resolved)}


EXPECTED_CATALOG_SHA = "9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a"
RUNTIME_MANAGER_REL = "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md"
MANAGER_REL = "scripts/arena-runtime-manager/arena_runtime_manager.py"
CATALOG_REL = "scripts/arena-runtime-manager/runtime-catalog.json"


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def lexical_abs(path: Path | str) -> Path:
    raw = Path(path)
    if ".." in raw.parts:
        raise SystemExit(f"refusing parent traversal in output path: {raw}")
    return Path(os.path.abspath(os.fspath(raw)))


def assert_no_symlink_chain(path: Path) -> None:
    for component in [path, *path.parents]:
        if component == Path(component.anchor):
            break
        if component.is_symlink():
            raise SystemExit(f"refusing symlink component in output path: {component}")


def open_pinned_parent(out: Path) -> int:
    """Pin every parent component with O_DIRECTORY|O_NOFOLLOW."""
    if not _O_NOFOLLOW or not _O_DIRECTORY:
        raise SystemExit("pinned parent directories require O_NOFOLLOW and O_DIRECTORY")
    flags = os.O_RDONLY | _O_DIRECTORY | _O_NOFOLLOW
    parts = out.parent.parts
    fd = os.open(parts[0], flags)
    try:
        for part in parts[1:]:
            next_fd = os.open(part, flags, dir_fd=fd)
            os.close(fd)
            fd = next_fd
        return fd
    except Exception:
        try:
            os.close(fd)
        except OSError:
            pass
        raise


def write_all(fd: int, data: bytes) -> None:
    view = memoryview(data)
    while view:
        written = os.write(fd, view)
        if written <= 0:
            raise OSError(f"short write to receipt descriptor: {written}")
        view = view[written:]


def reserve_output(explicit: str | None = None) -> Path:
    """W20E: reserve an unnamed temporary descriptor, not a pathname artifact."""
    if explicit:
        out = lexical_abs(explicit)
    else:
        base = os.environ.get("ARENA_W16_RECEIPT_DIR")
        d = Path(base) if base else Path(tempfile.mkdtemp(prefix="arena-w16-cold-start-receipts-"))
        d.mkdir(parents=True, exist_ok=True)
        out = lexical_abs(d / "cold-start-restore.json")
    assert_no_symlink_chain(out)
    resolved = out.resolve()
    try:
        rel = resolved.relative_to(ROOT.resolve())
        in_tracked_results = "results" in rel.parts
    except ValueError:
        in_tracked_results = False
    if in_tracked_results and os.environ.get("ARENA_ALLOW_HISTORICAL_WRITE") != "1":
        raise SystemExit(f"refusing to overwrite tracked historical evidence: {resolved}")
    if os.path.lexists(out):
        raise SystemExit(f"refusing to overwrite existing output: {out}")
    if str(out) in _RESERVATIONS:
        raise SystemExit(f"output is already reserved by this process: {out}")
    out.parent.mkdir(parents=True, exist_ok=True)
    fileobj = tempfile.TemporaryFile(mode="w+b", prefix="arena-w16-receipt-")
    fd = fileobj.fileno()
    reservation = _Reservation(fileobj=fileobj, fd=fd)
    _RESERVATIONS[str(out)] = reservation
    # Compatibility read-only view for external probes; never owns a callback.
    _RESERVED_FDS[str(out)] = fd
    return out


def write_receipt_safely(receipt: dict, out: Path) -> Path:
    """W20E: transfer ownership exactly once and create the receipt atomically."""
    key = str(out)
    reservation = _RESERVATIONS.pop(key, None)
    _RESERVED_FDS.pop(key, None)
    if reservation is None or not reservation.owned:
        raise SystemExit(f"no live reserved descriptor for output: {out}")
    parent_fd = None
    dest_fd = None
    try:
        data = (json.dumps(receipt, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
        reservation.fileobj.write(data)
        reservation.fileobj.flush()
        reservation.fileobj.seek(0)
        assert_no_symlink_chain(out.parent)
        parent_fd = open_pinned_parent(out)
        parent_stat = os.fstat(parent_fd)
        path_parent_stat = os.lstat(out.parent)
        if (parent_stat.st_dev, parent_stat.st_ino) != (path_parent_stat.st_dev, path_parent_stat.st_ino):
            raise SystemExit(f"output parent identity changed: {out.parent}")
        flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL | _O_NOFOLLOW
        dest_fd = os.open(out.name, flags, 0o600, dir_fd=parent_fd)
        while True:
            chunk = reservation.fileobj.read(65536)
            if not chunk:
                break
            write_all(dest_fd, chunk)
        written_stat = os.fstat(dest_fd)
        path_stat = os.lstat(out)
        if (written_stat.st_dev, written_stat.st_ino) != (path_stat.st_dev, path_stat.st_ino):
            raise SystemExit(f"reserved output object identity changed after write: {out}")
    except OSError as exc:
        # Never unlink by pathname: a partial or replaced object is preserved.
        raise SystemExit(f"could not create receipt safely: {exc}") from exc
    except Exception:
        raise
    finally:
        if dest_fd is not None:
            try:
                os.close(dest_fd)
            except OSError:
                pass
        if parent_fd is not None:
            try:
                os.close(parent_fd)
            except OSError:
                pass
        reservation.close_once()
    return out


def run(args, cwd: Path, env=None, timeout: int = 900) -> dict:
    p = subprocess.run(args, cwd=str(cwd), env=env, text=True, capture_output=True, timeout=timeout)
    return {
        "args": [str(a) for a in args],
        "returncode": p.returncode,
        "stdoutTail": p.stdout[-1500:],
        "stderrTail": p.stderr[-1500:],
    }


def main() -> int:
    ap = argparse.ArgumentParser(description="W16 cold-start replay with an exclusive run-owned receipt")
    ap.add_argument("--out", help="new receipt path outside the checkout; overrides ARENA_W16_COLD_START_OUT")
    ns = ap.parse_args()
    explicit_out = ns.out or os.environ.get("ARENA_W16_COLD_START_OUT")
    unstaged = subprocess.run(
        ["git", "-C", str(ROOT), "diff", "--quiet"], capture_output=True
    ).returncode
    if unstaged != 0:
        raise SystemExit("stage all W16 changes before cold-start replay; unstaged diff present")
    out = reserve_output(explicit_out)
    tree_sha = subprocess.check_output(
        ["git", "-C", str(ROOT), "write-tree"], text=True
    ).strip()
    archive = subprocess.check_output(
        ["git", "-C", str(ROOT), "archive", "--format=tar", tree_sha]
    )
    tmp = Path(tempfile.mkdtemp(prefix="arena-w16-cold-start-"))
    tree = tmp / "tree"
    tree.mkdir()
    subprocess.run(["tar", "-x", "-C", str(tree)], input=archive, check=True)

    checks: dict[str, bool] = {}
    readme = (tree / "README.md").read_text(encoding="utf-8")
    guide = (tree / "references/ARENA_AGENT_MASTER_PROMPT.md").read_text(encoding="utf-8")
    matrix = (tree / "references/CAPABILITY_MATRIX.md").read_text(encoding="utf-8")
    runtime = (tree / RUNTIME_MANAGER_REL).read_text(encoding="utf-8")
    checks["readmeWaveLinksW11W16"] = all(
        token in readme for token in (
            "Arena W11+ Capability Expansion", "Arena W12 Operational",
            "Arena W13 Autonomous", "Arena W14 Capability Exhaustion",
            "Arena W15 Capability Continuation", "Arena W16 Tooling Accessibility",
        )
    )
    checks["readmeColdStartSentence"] = "Cold start without research history" in readme
    readme_links = local_links(tree, "README.md")
    checks["readmeLocalLinksResolve"] = readme_links["allResolve"]
    checks["readmeLinksToGuideMatrixRuntime"] = all(any(target in u for u in readme_links["links"]) for target in ("ARENA_AGENT_MASTER_PROMPT.md", "CAPABILITY_MATRIX.md", "RUNTIME_MANAGER.md"))
    checks["centralTargetsExist"] = all((tree / rel).is_file() for rel in (
        "references/ARENA_AGENT_MASTER_PROMPT.md",
        "references/CAPABILITY_MATRIX.md",
        RUNTIME_MANAGER_REL,
    ))
    checks["guideTaskRouting"] = "### 5.2 Task-to-capability routing" in guide
    checks["guideW16Append"] = "## 15. Dated append 2026-12-14" in guide
    checks["matrixSingleIndex"] = "single capability index" in guide and "## 1i. W16 tooling accessibility" in matrix
    checks["canonicalRestoreSource"] = (
        "restore --profiles" in runtime and "arena_runtime_manager.py" in runtime
    )
    checks["rootToolsAbsent"] = not (tree / "tools").exists()
    checks["managerAtCanonicalPath"] = (tree / MANAGER_REL).is_file()
    catalog_sha = sha256(tree / CATALOG_REL)
    checks["catalogShaMatches"] = catalog_sha == EXPECTED_CATALOG_SHA

    prefix = tmp / "prefix"
    restore_receipt = tmp / "restore-receipt.json"
    restore = run(
        [sys.executable, MANAGER_REL, "restore", "--profiles", "ocr",
         "--prefix", str(prefix), "--out", str(restore_receipt)],
        cwd=tree, timeout=900,
    )
    restore_data = json.loads(restore_receipt.read_text(encoding="utf-8")) if restore_receipt.is_file() else {}
    checks["restoreVerified"] = (
        restore["returncode"] == 0
        and restore_data.get("status") == "VERIFIED_SESSION_SPECIFIC"
        and restore_data.get("profiles") == ["ocr"]
        and not restore_data.get("blockedArtifacts")
    )

    env = os.environ.copy()
    env["NODE_PATH"] = str(prefix / "node_modules")
    module = run(
        ["node", "-e", "require('tesseract.js'); console.log('tesseract-js-loaded')"],
        cwd=tree, env=env, timeout=120,
    )
    checks["restoredModuleLoads"] = (
        module["returncode"] == 0 and "tesseract-js-loaded" in module["stdoutTail"]
    )

    receipt = {
        "schemaVersion": "2026-12-14-w16-cold-start-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "generatedAt": now(),
        "sourceStagedTreeSha": tree_sha,
        "sourceTree": "git archive of the staged index; no research history or /tmp prefix reused",
        "entrypointRoute": [
            "README.md",
            "references/ARENA_AGENT_MASTER_PROMPT.md §5.2",
            "references/CAPABILITY_MATRIX.md",
            RUNTIME_MANAGER_REL,
        ],
        "routeLinkResolution": {"readme": readme_links},
        "checks": checks,
        "catalogPath": CATALOG_REL,
        "catalogSha256": catalog_sha,
        "restoreProfile": "ocr",
        "restoreReceiptStatus": restore_data.get("status"),
        "verifiedArtifactCount": len(restore_data.get("verifiedArtifacts", [])),
        "blockedArtifactCount": len(restore_data.get("blockedArtifacts", [])),
        "installCommandReturnCodes": [c.get("exitCode") for c in restore_data.get("installCommands", [])],
        "moduleLoadOutput": module["stdoutTail"].strip(),
        "temporaryPrefix": str(prefix),
        "noOldTempPrefix": True,
        "limits": "One narrow profile and one Node module-load smoke from a fresh tree; not the full W11+ matrix, general readiness or project acceptance.",
        "commands": {"restore": restore, "moduleLoad": module},
    }
    write_receipt_safely(receipt, out)
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({"status": receipt["status"], "checks": checks, "tree": tree_sha, "out": str(out)}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
