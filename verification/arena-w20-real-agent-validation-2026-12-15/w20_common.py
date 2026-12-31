#!/usr/bin/env python3
"""Shared constants and helpers for the W20 real-agent validation package."""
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
BASE = "c47bf95ee1aec8851d2fa76f3a7b10ba31664128"
W18_HEAD = "6cd0f33959c788c71beff19f9fd05d4ad2510ce0"
W17_HEAD = "22f96199116da9c138717f4aa89cf0d6b31aaf22"
MAIN_SHA = "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9"
OWN_DELIVERY_PR = 762
PATCH_REL = f"{PKG_REL}/W20_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
CHECK_SUMMARY_REL = f"{PKG_REL}/results/check-summary.json"
PATCH_VERIFY_REL = f"{PKG_REL}/results/patch-verify.json"
MAIN_INTEGRATION_REL = f"{PKG_REL}/results/main-integration.json"
SELF_EXCLUDED = {
    PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL,
    PATCH_VERIFY_REL, MAIN_INTEGRATION_REL,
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
    "verification/arena-capability-expansion-2026-12-13/PROJECT_VALUE.md",
    "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md",
    "verification/arena-w13-capability-discovery-2026-12-13/REPORT.md",
    "verification/arena-w18-audit-response-2026-12-15/REPORT.md",
    "verification/arena-w19-autonomous-turn-duration-2026-12-15/REPORT.md",
}
COMMAND_RU = (
    "ДО ГЕЙТА: не жди нового «ПРОДОЛЖАЙ» — пока есть известная разрешённая работа, "
    "делай следующий узкий шаг с receipt/проверкой, без преждевременной сводки; "
    "стоп только BLOCKED, решение владельца, CI/review/merge/HOLD или исчерпание работы."
)
COMMAND_EN = (
    "UNTIL EXTERNAL GATE: do not wait for another CONTINUE — while known authorized work remains, "
    "execute the next narrow step with a receipt/check and do not end the turn with a premature summary; "
    "stop only on BLOCKED, owner decision, CI/review/merge/HOLD, or exhausted work."
)
NEW_COMMENT_IDS = [
    7736992766, 7737021301, 7737053460, 7737061357, 7737074743,
    7738864186, 7738889387, 7738896098, 7738921878, 7738932685,
]


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def sha256(path: Path) -> str | None:
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


def git(*args: str, text: bool = True) -> str:
    return subprocess.check_output(["git", "-C", str(ROOT), *args], text=text).strip()


def run(args, cwd=ROOT, env=None, timeout: int = 600) -> dict:
    p = subprocess.run(args, cwd=str(cwd), env=env, text=True, capture_output=True, timeout=timeout)
    return {
        "args": [str(a) for a in args],
        "returncode": p.returncode,
        "stdoutTail": p.stdout[-1200:],
        "stderrTail": p.stderr[-1200:],
    }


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
    """W20C: never overwrite a published receipt by default."""
    base = os.environ.get("ARENA_W20_RECEIPT_DIR")
    out_dir = Path(base) if base else Path(tempfile.mkdtemp(prefix="arena-w20-receipts-"))
    out_dir.mkdir(parents=True, exist_ok=True)
    resolved = out_dir.resolve()
    if resolved.is_relative_to(ROOT.resolve()) and os.environ.get("ARENA_ALLOW_HISTORICAL_WRITE") != "1":
        raise SystemExit(f"refusing to overwrite tracked historical evidence without explicit allowance: {resolved}")
    (out_dir / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
