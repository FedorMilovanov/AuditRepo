#!/usr/bin/env python3
"""W20 MAIN-admission check from the current staged tree."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from w20_common import (  # noqa: E402
    MAIN_SHA, OWN_DELIVERY_PR, REGRESSIONS, ROOT, git, now, run, write_receipt,
)


def main() -> int:
    actual_main = git("rev-parse", "origin/main")
    left, right = (int(x) for x in git("rev-list", "--left-right", "--count", "origin/main...HEAD").split())
    gh = subprocess.run(
        ["gh", "pr", "list", "--state", "open", "--head", "arena/c13e3c10-auditrepo",
         "--base", "main", "--json", "number"],
        cwd=str(ROOT), text=True, capture_output=True,
    )
    open_prs = json.loads(gh.stdout) if gh.returncode == 0 else []
    numbers = sorted(p["number"] for p in open_prs)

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
        "branchHasWaveHistory": right >= 89,
        "exactlyOneOpenDeliveryPr": numbers == [OWN_DELIVERY_PR],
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
        "schemaVersion": "2026-12-15-w20-main-integration-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "generatedAt": now(),
        "mainSha": actual_main,
        "headShaAtCheck": git("rev-parse", "HEAD"),
        "aheadBehind": {"behindMain": left, "aheadOfMain": right},
        "openDeliveryPrNumbersAtCheck": numbers,
        "changedPathCountFromMain": len(changed),
        "checks": checks,
        "commands": commands,
        "regressions": regressions,
        "limits": "Local staged-tree checks only; exact-head CI and independent integrator review must be repeated after the W20 commit updates PR #762. No merge or direct MAIN push was performed.",
    }
    write_receipt("main-integration.json", receipt)
    print(json.dumps({"status": receipt["status"], "checks": checks, "changedPathCount": len(changed), "mainSha": actual_main}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
