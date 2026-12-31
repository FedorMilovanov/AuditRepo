#!/usr/bin/env python3
"""Aggregate W20C serialized-integration receipts."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20c_common import BASE, MAIN_SHA, PKG_REL, load, write_receipt  # noqa: E402

R = f"{PKG_REL}/results"


def main() -> int:
    controls = load(f"{R}/controls.json")
    patch = load(f"{R}/patch-verify.json")
    pr = load(f"{R}/pr-intersections.json")
    owner = load(f"{R}/owner-instructions.json")
    lease = load(f"{R}/writer-lease-serialization.json")
    decision = load(f"{R}/integration-decision.json")
    ci = load(f"{R}/active-ci.json")
    agent = load("verification/arena-w20-real-agent-validation-2026-12-15/results/real-agent-status.json")
    checks = {
        "all_controls_pass": controls["ok"] is True and all(controls["controls"].values()) and all(controls["gates"].values()),
        "patch_apply": patch["status"] == "VERIFIED_SESSION_SPECIFIC" and not patch["mismatches"],
        "pr_hunk_ownership": pr["ok"] is True and pr["excludedPrNumbers"] == [762] and pr["openPrCount"] == pr["externalOpenPrCount"] + 1 and sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) == 0 and sum(len(p["w20cSpecificConflictRegions"]) for p in pr["pulls"]) == 0,
        "owner_directives_read": owner["readFully"] is True and owner["ownerDirectiveCount"] == 9 and owner["lateIndependentControlsRead"] is True and len(owner["lateIndependentControlIds"]) == 3,
        "writer_lease_serialized": lease["status"] == "SERIALIZED",
        "integration_narrow": decision["decision"] == "NARROW_SERIALIZED_INTEGRATION" and decision["historicalArtifactsPreserved"] is True,
        "active_ci_recorded": ci["currentPr762Head"] == BASE and ci["auditRepoMainAfterPr764Merge"] == MAIN_SHA and ci["mergeTreeStagedW20CWithNewMain"]["returnCode"] == 0 and all(c["conclusion"] == "success" for c in ci["currentHeadCheckRuns"]) and all(c["conclusion"] == "success" for c in ci["pr764HeadCheckRuns"]),
        "real_agent_validation_pending": agent["status"] == "PENDING" and agent["policyReplay"]["empiricalEfficiencyClaimed"] is False,
    }
    summary = {
        "schemaVersion": "2026-12-15-w20c-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "limits": "Serialized integration is locally verified; real-agent empirical validation, independent W18/W16 acceptance, full W13 replay, exact-head CI for the new commit and integrator review remain external/PENDING.",
    }
    write_receipt("check-summary.json", summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
