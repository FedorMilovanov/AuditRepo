#!/usr/bin/env python3
"""Aggregate W20 receipts into one compact, self-excluded summary."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20_common import BASE, PATCH_REL, PKG_REL, ROOT, load, write_receipt  # noqa: E402

R = f"{PKG_REL}/results"


def run(args, cwd=ROOT):
    return subprocess.run(args, cwd=str(cwd), text=True, capture_output=True)


def main() -> int:
    code = load(f"{R}/code-controls.json")
    gates = load(f"{R}/repository-gates.json")
    links = load(f"{R}/link-check.json")
    patch = load(f"{R}/patch-verify.json")
    mainint = load(f"{R}/main-integration.json")
    pr = load(f"{R}/pr-intersections.json")
    agent = load(f"{R}/real-agent-status.json")
    correction = load(f"{R}/w19-causality-correction.json")
    addendum = load(f"{R}/findings-map-addendum.json")
    integration = load(f"{R}/full-main-integration-correction.json")
    comments = load(f"{R}/acceptance-comments.json")
    cap = load(f"{R}/capability-map.json")
    validator = run(["python3", "scripts/validate_audit_repo.py"])
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    checks = {
        "all_narrow_code_controls_pass": code["ok"] is True and all(code["controls"].values()),
        "all_repository_gates_pass": gates["ok"] is True and all(gates["gates"].values()),
        "documentation_links_and_additive_corrections": links["ok"] is True and not links["brokenLinks"],
        "patch_apply": patch["status"] == "VERIFIED_SESSION_SPECIFIC" and not patch["mismatches"],
        "main_integration": mainint["status"] == "VERIFIED_SESSION_SPECIFIC",
        "pr_hunk_ownership": bool(pr["ok"]) and pr["excludedPrNumbers"] == [762] and pr["openPrCount"] == pr["externalOpenPrCount"] + 1 and sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) == 0,
        "real_agent_status_pending": agent["status"] == "PENDING" and agent["submissionCount"] == 0 and agent["policyReplay"]["empiricalEfficiencyClaimed"] is False,
        "policy_replay_only": agent["policyReplay"]["classification"] == "POLICY_REPLAY_ONLY" and agent["policyReplay"]["densityMultiplier"] == 12.5,
        "w19_causality_corrected": correction["correction"]["status"] == "NOT_TESTED" and correction["historicalReceiptsPreserved"] is True,
        "w18_findings_addendum": addendum["historicalReceiptPreserved"] is True and len(addendum["newFindings"]) == 5,
        "full_main_integration_corrected": integration["status"] == "PARTIAL" and integration["historicalReceiptPreserved"] is True,
        "all_new_agent_comments_read": comments["readFully"] is True and comments["commentCount"] == 10,
        "capability_map_honest": cap["generalReadiness"] == "PARTIAL" and cap["statusCounts"]["VERIFIED"] == 0 and cap["statusCounts"]["NOT_TESTED"] > 0,
        "validator_pass": validator.returncode == 0 and "AUDITREPO VALIDATION: PASS" in validator.stdout,
        "staged_whitespace": whitespace.returncode == 0,
        "no_drive_content_committed": not (ROOT / "google_drive").exists(),
    }
    summary = {
        "schemaVersion": "2026-12-15-w20-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "verifyReceipts": "run verify_receipts.py after build_manifest.py",
        "limits": "Local code controls, structural gates and additive dated corrections only. Real-agent empirical validation, exact-head CI and independent integrator review remain external/PENDING.",
    }
    write_receipt("check-summary.json", summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
