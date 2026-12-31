#!/usr/bin/env python3
"""Shared constants for the W20D cleanup-identity addendum."""
from __future__ import annotations

import hashlib
import json
import os
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
RESULTS = PKG / "results"
BASE = "db6f2adf86dc2e6d4b97b0ce69894afba8cd15a3"
W20C_HEAD = BASE
MAIN_SHA = "c4306861d2d6da31cc1f8eb25ef239fbea2739f5"
OWN_DELIVERY_PR = 762
PATCH_REL = f"{PKG_REL}/W20D_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
CHECK_SUMMARY_REL = f"{PKG_REL}/results/check-summary.json"
PATCH_VERIFY_REL = f"{PKG_REL}/results/patch-verify.json"
MAIN_INTEGRATION_REL = f"{PKG_REL}/results/main-integration.json"
LATE_COMMENTS_REL = f"{PKG_REL}/results/late-comments.json"
STATE_REL = f"{PKG_REL}/results/state.json"
CLEANUP_IDENTITY_REL = f"{PKG_REL}/results/cleanup-identity.json"
REPOSITORY_GATES_REL = f"{PKG_REL}/results/repository-gates.json"
BOUNDARY_CONTROLS_REL = f"{PKG_REL}/results/boundary-controls.json"
SELF_EXCLUDED = {
    PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL,
    PATCH_VERIFY_REL, MAIN_INTEGRATION_REL,
}
LATE_COMMENT_IDS = [7747002219, 7747047017]
W13_RECOVERY_RECEIPT_SHA = "ee28813d3247af72ddfac38d510e18bbf57594a9a551388192c716c48ad38e1e"
REGRESSIONS = [
    "scripts/check_artifact_admission_regression_test.py",
    "scripts/check_auditrepo_structure_regression_test.py",
    "scripts/check_workflow_syntax_regression_test.py",
    "scripts/matrix_coverage_regression_test.py",
    "scripts/retire_reviewed_refs_regression_test.py",
    "scripts/scaffold_regression_test.py",
    "scripts/validate_audit_repo_regression_test.py",
]
PROTECTED = {
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
    ".github/workflows/auditrepo-deep-audit.yml",
    ".github/workflows/auditrepo-validate.yml",
}
DOCS_EDITABLE = {
    "README.md",
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md",
    "verification/arena-w20c-serialized-integration-2026-12-15/REPORT.md",
}


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def sha256(path: Path) -> str | None:
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


def git(*args: str, text: bool = True) -> str:
    return subprocess.check_output(["git", "-C", str(ROOT), *args], text=text).strip()


def run(args, cwd=ROOT, env=None, timeout: int = 600) -> dict:
    p = subprocess.run(args, cwd=str(cwd), env=env, text=True, capture_output=True, timeout=timeout)
    return {"args": [str(a) for a in args], "returncode": p.returncode, "stdoutTail": p.stdout[-1600:], "stderrTail": p.stderr[-1200:]}


def changed_files() -> list[str]:
    tracked = git("diff", "--cached", "--no-renames", "--name-only", BASE, "--").splitlines()
    untracked = git("ls-files", "--others", "--exclude-standard").splitlines()
    unstaged = git("diff", "--no-renames", "--name-only").splitlines()
    return sorted(set(tracked) | set(untracked) | set(unstaged))


def comparable_files() -> list[str]:
    return [p for p in changed_files() if p not in SELF_EXCLUDED]


def load(rel: str):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def write_committed_receipt(rel: str, data: dict) -> Path:
    """Write a fresh receipt inside this W20D package only."""
    rel_path = Path(rel).as_posix()
    if not rel_path.startswith(f"{PKG_REL}/results/"):
        raise SystemExit(f"refusing receipt outside W20D results: {rel_path}")
    target = ROOT / rel_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return target


def write_receipt(name: str, data: dict) -> None:
    """Never overwrite a published receipt by default."""
    base = os.environ.get("ARENA_W20D_RECEIPT_DIR")
    out_dir = Path(base) if base else Path(tempfile.mkdtemp(prefix="arena-w20d-receipts-"))
    out_dir.mkdir(parents=True, exist_ok=True)
    resolved = out_dir.resolve()
    if resolved.is_relative_to(ROOT.resolve()) and os.environ.get("ARENA_ALLOW_HISTORICAL_WRITE") != "1":
        raise SystemExit(f"refusing to overwrite tracked historical evidence without explicit allowance: {resolved}")
    (out_dir / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
