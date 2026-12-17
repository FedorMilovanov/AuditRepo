#!/usr/bin/env python3
"""Aggregate W16 checker outputs into one compact, self-excluded summary.

This runs after the self-excluded patch exists. It does not regenerate any
receipt that is already included in the patch; verify_receipts.py runs
separately after build_manifest.py.
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "95b5c1275c838ea066e8277760f9db75f11e1bd3"


def run(args, cwd=ROOT):
    return subprocess.run(args, cwd=cwd, text=True, capture_output=True)


def load(rel):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def main() -> int:
    pr = load(f"{PKG_REL}/results/pr-intersections.json")
    patch = load(f"{PKG_REL}/results/patch-verify.json")
    cold = load(f"{PKG_REL}/results/cold-start-restore.json")
    gitrec = load(f"{PKG_REL}/results/git-recovery.json")
    connector = load(f"{PKG_REL}/results/connector-surfaces.json")
    connector_check = load(f"{PKG_REL}/results/connector-surfaces-check.json")
    mainint = load(f"{PKG_REL}/results/main-integration.json")
    links = load(f"{PKG_REL}/results/link-check.json")
    cap = load(f"{PKG_REL}/results/capability-map.json")

    validator = run(["python3", "scripts/validate_audit_repo.py"])
    whitespace = run([
        "git", "diff", "--cached", "--check", "--", ".",
        f":(exclude){PKG_REL}/W16_CHANGES.patch",
    ])
    status = run(["git", "status", "--short"])
    patch_file = ROOT / PKG_REL / "W16_CHANGES.patch"

    checks = {
        "pr_hunk_ownership": bool(pr.get("ok"))
            and sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]) == 0
            and sum(len(r["w16SpecificConflictRegions"]) for r in pr["pulls"]) == 0,
        "patch_apply": patch.get("status") == "VERIFIED_SESSION_SPECIFIC" and not patch.get("mismatches") and patch_file.is_file(),
        "cold_start_restore": cold.get("status") == "VERIFIED_SESSION_SPECIFIC" and all(cold.get("checks", {}).values()),
        "git_recovery": gitrec.get("status") == "VERIFIED_SESSION_SPECIFIC" and all(gitrec.get("checks", {}).values()),
        "connector_surfaces": connector.get("status") == "VERIFIED_SESSION_SPECIFIC" and connector_check.get("ok") is True,
        "main_integration": mainint.get("status") == "VERIFIED_SESSION_SPECIFIC" and all(mainint.get("checks", {}).values()),
        "documentation_links": links.get("ok") is True and not links.get("brokenLinks"),
        "capability_map": cap.get("capabilityCount") == len(cap.get("capabilities", [])) and cap.get("statusCounts", {}).get("PARTIAL", 0) > 0,
        "validator_pass": validator.returncode == 0 and "AUDITREPO VALIDATION: PASS" in validator.stdout,
        "staged_whitespace": whitespace.returncode == 0,
        "no_drive_content_committed": not (ROOT / "google_drive").exists(),
    }
    summary = {
        "schemaVersion": "2026-12-14-w16-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "verifyReceipts": "deferred until manifest exists; run verify_receipts.py after build_manifest.py",
        "validator": {"returnCode": validator.returncode, "outputTail": (validator.stdout + validator.stderr)[-500:]},
        "linkCheck": {"returnCode": 0 if links.get("ok") else 1, "brokenLinks": len(links.get("brokenLinks", []))},
        "gitDiffCheck": {"returnCode": whitespace.returncode, "outputTail": whitespace.stdout[-500:]},
        "gitStatusLines": len(status.stdout.splitlines()),
        "limits": "Local static, replay and repository-gate checks only; connector calls, remote delivery, PR creation and integrator review are recorded separately.",
    }
    out = PKG / "results" / "check-summary.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
