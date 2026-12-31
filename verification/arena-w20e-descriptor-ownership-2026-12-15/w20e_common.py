#!/usr/bin/env python3
"""Shared constants for the W20E descriptor-ownership addendum."""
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
BASE = "8e492bafcba3108041700981e1af90902f2c8029"
W20D_HEAD = BASE
MAIN_SHA = "c4306861d2d6da31cc1f8eb25ef239fbea2739f5"
INTEGRATION_TREE = "f39969aec3afc667992ba93ac628102f5a7a9df1"
OWN_DELIVERY_PR = 762
LATE_COMMENT_IDS = [7747957161, 7747975247, 7748043186, 7749037021]
BWRAP_ARCHIVE_SHA = "fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4"
BWRAP_BIN_SHA = "85580dd52ed366ece8844e90fa75ac7c4de8802963071344e123221fb9f6f11e"
BWRAP_RECEIPT_SHA = "cd8ac8a9bc31beb0f2ffd842316abe031e18e85ef3a165b479d099aa7734b38e"

PATCH_REL = f"{PKG_REL}/W20E_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
CHECK_SUMMARY_REL = f"{PKG_REL}/results/check-summary.json"
PATCH_VERIFY_REL = f"{PKG_REL}/results/patch-verify.json"
MAIN_INTEGRATION_REL = f"{PKG_REL}/results/main-integration.json"
LATE_COMMENTS_REL = f"{PKG_REL}/results/late-comments.json"
STATE_REL = f"{PKG_REL}/results/state.json"
DESCRIPTOR_OWNERSHIP_REL = f"{PKG_REL}/results/descriptor-ownership.json"
W20D_SUPERSEDED_REL = f"{PKG_REL}/results/w20d-regression-superseded.json"
INDEPENDENT_BWRAP_REL = f"{PKG_REL}/results/independent-bwrap-control.json"
REPOSITORY_GATES_REL = f"{PKG_REL}/results/repository-gates.json"
BOUNDARY_CONTROLS_REL = f"{PKG_REL}/results/boundary-controls.json"
CONTROLS_REL = f"{PKG_REL}/results/controls.json"
SELF_EXCLUDED = {
    PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL,
    PATCH_VERIFY_REL, MAIN_INTEGRATION_REL,
}

W20D_TEST_REL = "verification/arena-w20d-cleanup-identity-2026-12-15/scripts/test_cleanup_identity.py"
W16_COLD_START_REL = "verification/arena-w16-tooling-accessibility-2026-12-14/scripts/check_cold_start.py"
ACTIVE_SCRIPTS_EDITABLE = {W20D_TEST_REL, W16_COLD_START_REL}
DOCS_EDITABLE = {
    "README.md",
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "references/ARENA_BROWSER_READINESS.md",
    "verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md",
    "verification/arena-w20-real-agent-validation-2026-12-15/REPORT.md",
    "verification/arena-w20c-serialized-integration-2026-12-15/REPORT.md",
    "verification/arena-w20d-cleanup-identity-2026-12-15/REPORT.md",
}
PROTECTED = {
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
    ".github/workflows/auditrepo-deep-audit.yml",
    ".github/workflows/auditrepo-validate.yml",
}
REGRESSIONS = [
    "scripts/check_artifact_admission_regression_test.py",
    "scripts/check_auditrepo_structure_regression_test.py",
    "scripts/check_workflow_syntax_regression_test.py",
    "scripts/matrix_coverage_regression_test.py",
    "scripts/retire_reviewed_refs_regression_test.py",
    "scripts/scaffold_regression_test.py",
    "scripts/validate_audit_repo_regression_test.py",
]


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
    """Write a fresh receipt inside this W20E package only."""
    rel_path = Path(rel).as_posix()
    if not rel_path.startswith(f"{PKG_REL}/results/"):
        raise SystemExit(f"refusing receipt outside W20E results: {rel_path}")
    target = ROOT / rel_path
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return target


def write_receipt(name: str, data: dict) -> None:
    """Never overwrite a published receipt by default."""
    base = os.environ.get("ARENA_W20E_RECEIPT_DIR")
    out_dir = Path(base) if base else Path(tempfile.mkdtemp(prefix="arena-w20e-receipts-"))
    out_dir.mkdir(parents=True, exist_ok=True)
    resolved = out_dir.resolve()
    if resolved.is_relative_to(ROOT.resolve()) and os.environ.get("ARENA_ALLOW_HISTORICAL_WRITE") != "1":
        raise SystemExit(f"refusing to overwrite tracked historical evidence without explicit allowance: {resolved}")
    (out_dir / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
