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
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
PKG_REL = PKG.relative_to(ROOT).as_posix()
RESULTS = PKG / "results"
LINK = re.compile(r"\[[^\]]*\]\(([^)]+)\)")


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


def run(args, cwd: Path, env=None, timeout: int = 900) -> dict:
    p = subprocess.run(args, cwd=str(cwd), env=env, text=True, capture_output=True, timeout=timeout)
    return {
        "args": [str(a) for a in args],
        "returncode": p.returncode,
        "stdoutTail": p.stdout[-1500:],
        "stderrTail": p.stderr[-1500:],
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", help="new receipt path outside the checkout")
    args = parser.parse_args()
    out = Path(args.out) if args.out else Path(tempfile.mkdtemp(prefix="arena-w16-receipt-")) / "cold-start-restore.json"
    if out.resolve().is_relative_to(ROOT.resolve()):
        raise SystemExit("receipt must be outside the checkout")
    out.parent.mkdir(parents=True, exist_ok=True)
    # Reserve exclusively before running the expensive replay; never overwrite.
    try:
        receipt_file = out.open("x", encoding="utf-8")
    except FileExistsError:
        raise SystemExit(f"receipt already exists: {out}")
    unstaged = subprocess.run(
        ["git", "-C", str(ROOT), "diff", "--quiet"], capture_output=True
    ).returncode
    if unstaged != 0:
        raise SystemExit("stage all W16 changes before cold-start replay; unstaged diff present")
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
    receipt_file.write(json.dumps(receipt, ensure_ascii=False, indent=2) + "\n")
    receipt_file.close()
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({"status": receipt["status"], "checks": checks, "tree": tree_sha, "out": str(out)}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
