#!/usr/bin/env python3
"""Aggregate W18 audit-response receipts into one compact summary."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w18_common import BASE, PATCH_REL, PKG_REL, ROOT, load, write_receipt  # noqa: E402


def run(args, cwd=ROOT):
    return subprocess.run(args, cwd=str(cwd), text=True, capture_output=True)


def main() -> int:
    r = f"{PKG_REL}/results"
    audit = load(f"{r}/audit-response.json")
    nav = load(f"{r}/navigation.json")
    cold = load(f"{r}/cold-start-from-commit.json")
    full = load(f"{r}/full-main-integration.json")
    spanish = load(f"{r}/spanish-diacritic.json")
    cap = load(f"{r}/capability-map.json")
    findings = load(f"{r}/findings-map.json")
    links = load(f"{r}/link-check.json")
    patch = load(f"{r}/patch-verify.json")
    mainint = load(f"{r}/main-integration.json")
    pr = load(f"{r}/pr-intersections.json")
    validator = run(["python3", "scripts/validate_audit_repo.py"])
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    checks = {
        "all_agent_comments_mapped": findings["findingCount"] == 32,
        "negative_controls_pass": audit.get("status") == "VERIFIED_SESSION_SPECIFIC" and all(audit.get("controls", {}).values()),
        "navigation_from_published_commit": nav.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "cold_start_from_published_commit": cold.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "full_main_integration_recorded": full.get("status") == "PARTIAL" and full.get("externalOpenPrCount", 0) >= 20 and full.get("externalOpenPrCount") == pr.get("externalOpenPrCount"),
        "spanish_false_substitution_recorded": spanish.get("status") == "PARTIAL",
        "capability_map": cap.get("capabilityCount") == len(cap.get("capabilities", [])) and cap.get("statusCounts", {}).get("PARTIAL", 0) > 0,
        "documentation_links": links.get("ok") is True and not links.get("brokenLinks"),
        "patch_apply": patch.get("status") == "VERIFIED_SESSION_SPECIFIC" and not patch.get("mismatches"),
        "main_integration": mainint.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "pr_hunk_ownership": bool(pr.get("ok")) and sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) == 0,
        "validator_pass": validator.returncode == 0 and "AUDITREPO VALIDATION: PASS" in validator.stdout,
        "staged_whitespace": whitespace.returncode == 0,
        "no_drive_content_committed": not (ROOT / "google_drive").exists(),
    }
    summary = {
        "schemaVersion": "2026-12-15-w18-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "verifyReceipts": "run verify_receipts.py after build_manifest.py",
        "limits": "Local negative controls and structural gates only; exact-head CI, independent integrator review and merge remain external gates.",
    }
    write_receipt("check-summary.json", summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
