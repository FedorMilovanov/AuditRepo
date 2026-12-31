#!/usr/bin/env python3
"""Shared constants for the W20C serialized-integration addendum."""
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
BASE = "eaf9dc1384a3eff1355df090e5d106dc57209399"
W20B_HEAD = BASE
W20_HEAD = "608f0eb0bded5dfddf77a6a0001c0988d97c49b0"
W19_HEAD = "c47bf95ee1aec8851d2fa76f3a7b10ba31664128"
MAIN_SHA = "c4306861d2d6da31cc1f8eb25ef239fbea2739f5"
OWN_DELIVERY_PR = 762
ASSISTANT_BRANCH = "arena/01fd2e2e-auditrepo"
ASSISTANT_REMOTE_HEAD = "e913fa27989ca7a8406fff66d48aa09829cbf2f4"
ASSISTANT_HANDOFF_HEAD = "95124869061993b75ff37f06d30f82b2167d3262"
ASSISTANT_HANDOFF_PATCH_SHA = "fefb47f9c5c12539635833084962601c9d31deec7dbb6ee90f4cba6f77704b81"
ASSISTANT_CURRENT_PATCH_SHA = "cdb15bd1422c2cb3bcbee50aadd6b4bc28404d3e342ad36e52ec121427ce30d4"
PR763_HEAD = "a7d79c36582e6623c8f59a00a22240c6fe77a3cb"
GB_PRODUCT_MAIN = "7de3dfafc06a7b47a8902dd52b565997db2fbcff"
GB_DEPLOY_RUN = 49558808964
PATCH_REL = f"{PKG_REL}/W20C_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
CHECK_SUMMARY_REL = f"{PKG_REL}/results/check-summary.json"
PATCH_VERIFY_REL = f"{PKG_REL}/results/patch-verify.json"
SELF_EXCLUDED = {PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL, PATCH_VERIFY_REL}
OWNER_COMMENT_IDS = [
    7730581771, 7730614344, 7730913728, 7740526746, 7740866904,
    7740868168, 7740869418, 7741671098, 7742443304,
]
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
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md",
    "verification/arena-w13-capability-discovery-2026-12-13/REPORT.md",
    "verification/arena-w16-tooling-accessibility-2026-12-14/REPORT.md",
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/REPORT.md",
    "verification/arena-w20-real-agent-validation-2026-12-15/REPORT.md",
    "verification/arena-w20-real-agent-validation-2026-12-15/PROTOCOL.md",
    "verification/arena-w20b-late-comments-2026-12-15/REPORT.md",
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


def write_receipt(name: str, data: dict) -> None:
    """Never overwrite a published receipt by default."""
    base = os.environ.get("ARENA_W20C_RECEIPT_DIR")
    out_dir = Path(base) if base else Path(tempfile.mkdtemp(prefix="arena-w20c-receipts-"))
    out_dir.mkdir(parents=True, exist_ok=True)
    resolved = out_dir.resolve()
    if resolved.is_relative_to(ROOT.resolve()) and os.environ.get("ARENA_ALLOW_HISTORICAL_WRITE") != "1":
        raise SystemExit(f"refusing to overwrite tracked historical evidence without explicit allowance: {resolved}")
    (out_dir / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
