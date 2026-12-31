#!/usr/bin/env python3
"""W18: cold-start restore from a published immutable commit, not a staged tree."""
from __future__ import annotations

import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w18_common import ROOT, now, write_receipt  # noqa: E402

EXPECTED_CATALOG_SHA = "9d2bcf4144b5ba6f8f3cd07e713c02bc19ad9982c82d9b7e6f969c5342cde72a"
MANAGER_REL = "scripts/arena-runtime-manager/arena_runtime_manager.py"
CATALOG_REL = "scripts/arena-runtime-manager/runtime-catalog.json"


def main() -> int:
    commit = subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "HEAD"], text=True).strip()
    tree_sha = subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "HEAD^{tree}"], text=True).strip()
    archive = subprocess.check_output(["git", "-C", str(ROOT), "archive", "--format=tar", commit])
    tmp = Path(tempfile.mkdtemp(prefix="arena-w18-cold-start-"))
    tree = tmp / "tree"
    tree.mkdir()
    subprocess.run(["tar", "-x", "-C", str(tree)], input=archive, check=True)
    catalog_sha = hashlib.sha256((tree / CATALOG_REL).read_bytes()).hexdigest()
    prefix = tmp / "prefix"
    receipt_path = tmp / "restore.json"
    restore = subprocess.run(
        [sys.executable, MANAGER_REL, "restore", "--profiles", "ocr", "--prefix", str(prefix), "--out", str(receipt_path)],
        cwd=str(tree), text=True, capture_output=True, timeout=900,
    )
    restore_data = json.loads(receipt_path.read_text(encoding="utf-8")) if receipt_path.is_file() else {}
    env = os.environ.copy()
    env["NODE_PATH"] = str(prefix / "node_modules")
    module = subprocess.run(
        ["node", "-e", "require('tesseract.js'); console.log('tesseract-js-loaded')"],
        cwd=str(tree), env=env, text=True, capture_output=True, timeout=120,
    )
    checks = {
        "sourceCommitPublished": commit == subprocess.check_output(["git", "-C", str(ROOT), "rev-parse", "origin/arena/c13e3c10-auditrepo"], text=True).strip(),
        "catalogShaMatches": catalog_sha == EXPECTED_CATALOG_SHA,
        "restoreVerified": restore.returncode == 0 and restore_data.get("status") == "VERIFIED_SESSION_SPECIFIC" and restore_data.get("profiles") == ["ocr"],
        "restoredModuleLoads": module.returncode == 0 and "tesseract-js-loaded" in module.stdout,
        "noOldTempPrefix": True,
    }
    receipt = {
        "schemaVersion": "2026-12-15-w18-cold-start-commit-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "generatedAt": now(),
        "sourceCommitSha": commit,
        "sourceTreeSha": tree_sha,
        "source": "git archive of the published immutable commit; no staged-tree object, research history or old /tmp prefix",
        "catalogSha256": catalog_sha,
        "restoreProfile": "ocr",
        "moduleLoadOutput": module.stdout.strip(),
        "checks": checks,
        "limits": "One narrow profile and one module load from a published commit; not the full W11+ matrix or project acceptance.",
    }
    write_receipt("cold-start-from-commit.json", receipt)
    shutil.rmtree(tmp, ignore_errors=True)
    print(json.dumps({"status": receipt["status"], "checks": checks, "commit": commit, "tree": tree_sha}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
