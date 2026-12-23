#!/usr/bin/env python3
"""W16 MAIN-integration admission check from the current staged tree.

Runs the repository's own validator, artifact admission, structure, workflow
syntax and all seven regression suites against the cumulative MAIN-base diff.
No remote write, merge, PR creation or workflow run is performed here.
"""
from __future__ import annotations

import json
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
RESULTS = PKG / "results"
MAIN_SHA = "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9"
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


def run(args, timeout: int = 600) -> dict:
    p = subprocess.run(args, cwd=str(ROOT), text=True, capture_output=True, timeout=timeout)
    return {
        "args": [str(a) for a in args],
        "returncode": p.returncode,
        "stdoutTail": p.stdout[-700:],
        "stderrTail": p.stderr[-700:],
    }


def git(*args: str) -> str:
    return subprocess.check_output(["git", "-C", str(ROOT), *args], text=True).strip()


def main() -> int:
    actual_main = git("rev-parse", "origin/main")
    ahead_behind = git("rev-list", "--left-right", "--count", "origin/main...HEAD")
    left, right = (int(x) for x in ahead_behind.split())
    # gh is a separate CLI; use subprocess directly to avoid git alias confusion.
    gh = subprocess.run(
        ["gh", "pr", "list", "--state", "open", "--head", "arena/c13e3c10-auditrepo",
         "--base", "main", "--json", "number"],
        cwd=str(ROOT), text=True, capture_output=True,
    )
    open_prs = json.loads(gh.stdout) if gh.returncode == 0 else []

    changed = git("diff", "--cached", "--no-renames", "--name-only", "origin/main").splitlines()
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", delete=False, encoding="utf-8") as f:
        f.write("\n".join(changed) + ("\n" if changed else ""))
        changed_path = f.name

    commands = {
        "validate_audit_repo": run(["python3", "scripts/validate_audit_repo.py"]),
        "check_artifact_admission": run(["python3", "scripts/check_artifact_admission.py", "--changed-paths", changed_path]),
        "check_auditrepo_structure": run(["python3", "scripts/check_auditrepo_structure.py"]),
        "check_workflow_syntax": run(["python3", "scripts/check_workflow_syntax.py"]),
    }
    regressions = {Path(p).name: run(["python3", p]) for p in REGRESSIONS}

    sidecars = [
        "verification/arena-w13-capability-discovery-2026-12-13/results/browser/chromium-trace.zip.artifact.json",
        "verification/arena-w13-capability-discovery-2026-12-13/results/browser/webkit-trace.zip.artifact.json",
        "verification/arena-webkit-original-2026-12-13/results/webkit-interaction-trace.zip.artifact.json",
    ]
    checks = {
        "mainStillAtBranchBase": actual_main == MAIN_SHA,
        "noMainCommitsAhead": left == 0,
        "branchHasWaveHistory": right >= 85,
        "noOpenDeliveryPrYet": len(open_prs) == 0,
        "rootToolsAbsent": not (ROOT / "tools").exists(),
        "managerAtCanonicalPath": (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file(),
        "threeZipSidecarsPresent": all((ROOT / p).is_file() for p in sidecars),
        "duplicatePngRemoved": not (ROOT / "verification/arena-webkit-original-2026-12-13/webkit-acceptance.png").exists(),
        "validatorPass": commands["validate_audit_repo"]["returncode"] == 0,
        "artifactAdmissionPass": commands["check_artifact_admission"]["returncode"] == 0,
        "structurePass": commands["check_auditrepo_structure"]["returncode"] == 0,
        "workflowSyntaxPass": commands["check_workflow_syntax"]["returncode"] == 0,
        "allSevenRegressionsPass": all(r["returncode"] == 0 for r in regressions.values()),
    }
    receipt = {
        "schemaVersion": "2026-12-14-w16-main-integration-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "generatedAt": now(),
        "mainSha": actual_main,
        "headShaAtCheck": git("rev-parse", "HEAD"),
        "aheadBehind": {"behindMain": left, "aheadOfMain": right},
        "openDeliveryPrCountAtCheck": len(open_prs),
        "changedPathCountFromMain": len(changed),
        "checks": checks,
        "commands": commands,
        "regressions": regressions,
        "limits": "Local staged-tree checks only; exact-head CI, independent integrator review and merge remain external gates. A delivery PR is opened after this receipt and is not included in openDeliveryPrCountAtCheck.",
    }
    RESULTS.mkdir(parents=True, exist_ok=True)
    (RESULTS / "main-integration.json").write_text(
        json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps({
        "status": receipt["status"], "checks": checks,
        "changedPathCount": len(changed), "mainSha": actual_main,
    }, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
