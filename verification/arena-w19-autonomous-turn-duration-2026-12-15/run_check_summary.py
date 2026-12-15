#!/usr/bin/env python3
"""Aggregate W19 research receipts into one compact summary."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w19_common import BASE, PATCH_REL, PKG_REL, ROOT, load, write_receipt  # noqa: E402


def run(args, cwd=ROOT):
    return subprocess.run(args, cwd=str(cwd), text=True, capture_output=True)


def main() -> int:
    r = f"{PKG_REL}/results"
    owner = load(f"{r}/owner-observations.json")
    event = load(f"{r}/event-windows.json")
    factor = load(f"{r}/factor-analysis.json")
    drive = load(f"{r}/drive-surface.json")
    replay = load(f"{r}/turn-policy-replay.json")
    command = load(f"{r}/command-candidate.json")
    cap = load(f"{r}/capability-map.json")
    neg = load(f"{r}/negative-controls.json")
    links = load(f"{r}/link-check.json")
    patch = load(f"{r}/patch-verify.json")
    mainint = load(f"{r}/main-integration.json")
    pr = load(f"{r}/pr-intersections.json")
    validator = run(["python3", "scripts/validate_audit_repo.py"])
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    model = next(x for x in factor["ranking"] if x["factor"] == "model")
    checks = {
        "owner_observations_recorded": owner["status"] == "NOT_TESTED" and owner["independentlyVerified"] is False,
        "event_windows_partial": event["status"] == "PARTIAL" and len(event["waves"]) == 3,
        # W20C: historical root-cause wording is a hypothesis, not a certified finding.
        "root_cause_mapped": False,
        "model_attribution_not_tested": model["status"] == "NOT_TESTED",
        "drive_read_only": drive["enabledForConversation"] and drive["readOnly"] and drive["writes"] == 0 and drive["sharedDrives"] == 0 and len(drive["teamHubComments"]) == 4,
        "command_no_new_regulation": command["coreEdited"] is False and command["operatingModelEdited"] is False and command["newRegulationCreated"] is False,
        # W20C: deterministic branch replay cannot certify live-agent efficiency.
        "policy_replay_pass": False,
        "capability_map": cap["capabilityCount"] == len(cap["capabilities"]) and cap["generalReadiness"] == "PARTIAL" and cap["statusCounts"]["VERIFIED"] == 0,
        "negative_controls_pass": neg["ok"] is True and all(neg["controls"].values()) and all(neg["repositoryGates"].values()),
        "documentation_links": links["ok"] is True and not links["brokenLinks"],
        "patch_apply": patch["status"] == "VERIFIED_SESSION_SPECIFIC" and not patch["mismatches"],
        "main_integration": mainint["status"] == "VERIFIED_SESSION_SPECIFIC",
        "pr_hunk_ownership": bool(pr["ok"]) and pr["excludedPrNumbers"] == [762] and pr["openPrCount"] == pr["externalOpenPrCount"] + 1 and sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) == 0,
        "validator_pass": validator.returncode == 0 and "AUDITREPO VALIDATION: PASS" in validator.stdout,
        "staged_whitespace": whitespace.returncode == 0,
        "no_drive_content_committed": not (ROOT / "google_drive").exists(),
    }
    summary = {
        "schemaVersion": "2026-12-15-w19-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "verifyReceipts": "run verify_receipts.py after build_manifest.py",
        "limits": "W20C correction: historical deterministic policy replay is not causal or live-agent efficiency evidence; this aggregate intentionally remains PARTIAL until independent live telemetry. Exact-head CI and independent integrator review remain external gates.",
    }
    write_receipt("check-summary.json", summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
