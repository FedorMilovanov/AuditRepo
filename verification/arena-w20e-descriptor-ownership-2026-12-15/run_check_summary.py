#!/usr/bin/env python3
"""Aggregate W20E receipts without claiming external acceptance."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20e_common import (  # noqa: E402
    BASE, BOUNDARY_CONTROLS_REL, CHECK_SUMMARY_REL, DESCRIPTOR_OWNERSHIP_REL,
    INDEPENDENT_BWRAP_REL, INTERSECTIONS_REL, LATE_COMMENT_IDS,
    LATE_COMMENTS_REL, MAIN_INTEGRATION_REL, MAIN_SHA, OWN_DELIVERY_PR,
    PATCH_VERIFY_REL, REPOSITORY_GATES_REL, STATE_REL, W20D_SUPERSEDED_REL,
    load, write_committed_receipt,
)


def main() -> int:
    comments = load(LATE_COMMENTS_REL)
    state = load(STATE_REL)
    ownership = load(DESCRIPTOR_OWNERSHIP_REL)
    superseded = load(W20D_SUPERSEDED_REL)
    bwrap = load(INDEPENDENT_BWRAP_REL)
    boundaries = load(BOUNDARY_CONTROLS_REL)
    gates = load(REPOSITORY_GATES_REL)
    integration = load(MAIN_INTEGRATION_REL)
    patch = load(PATCH_VERIFY_REL)
    pr = load(INTERSECTIONS_REL)
    agent = load("verification/arena-w20-real-agent-validation-2026-12-15/results/real-agent-status.json")
    checks = {
        "fourLateCommentsReadFully": (
            comments["readFully"] is True
            and [c["id"] for c in comments["comments"]] == sorted(LATE_COMMENT_IDS)
        ),
        "stateAndWriterLeaseReconciled": (
            state["head"] == BASE
            and state["remoteDeliveryHeadBeforeNewCommit"] == BASE
            and state["mainHead"] == MAIN_SHA
            and state["pullRequest"]["headRefOid"] == BASE
            and state["branch"] == "arena/c13e3c10-auditrepo"
            and state["upstream"] == "origin/arena/c13e3c10-auditrepo"
        ),
        "descriptorOwnershipRegressionPass": ownership["ok"] is True and all(ownership["controls"].values()),
        "w20dRegressionSupersededAndPassing": superseded["ok"] is True and superseded["w20eRegressionRc"] == 0,
        "independentBwrapControlRecorded": (
            bwrap["status"] == "VERIFIED_SESSION_SPECIFIC"
            and bwrap["negativeControlsPass"] == 9
            and bwrap["browserLaunchClaimed"] is False
        ),
        "boundaryControlsPass": boundaries["ok"] is True and all(boundaries["controls"].values()),
        "repositoryGatesPass": gates["ok"] is True and all(gates["gates"].values()),
        "newMainMergeTreeClean": (
            integration["cleanMergeTree"] is True
            and integration["status"] == "VERIFIED_SESSION_SPECIFIC"
            and integration["mainMatchesExpected"] is True
            and integration["currentMainHead"] == MAIN_SHA
        ),
        "patchApply": (
            patch["status"] == "VERIFIED_SESSION_SPECIFIC"
            and not patch["mismatches"]
            and patch["applyCheckReturnCode"] == 0
            and patch["applyReturnCode"] == 0
        ),
        "prHunkOwnership": (
            pr["ok"] is True
            and pr["excludedPrNumbers"] == [OWN_DELIVERY_PR]
            and pr["openPrCount"] == pr["externalOpenPrCount"] + 1
            and sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) == 0
            and sum(len(p["w20eSpecificConflictRegions"]) for p in pr["pulls"]) == 0
        ),
        "realAgentValidationPending": (
            agent["status"] == "PENDING"
            and agent["submissionCount"] == 0
            and agent["policyReplay"]["classification"] == "POLICY_REPLAY_ONLY"
            and agent["policyReplay"]["empiricalEfficiencyClaimed"] is False
        ),
    }
    summary = {
        "schemaVersion": "2026-12-15-w20e-check-summary-1",
        "baseHead": BASE,
        "actualMainHead": MAIN_SHA,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "limits": "Narrow local W20E correction, independent external-bwrap evidence and integration-tree check only. Exact-head hosted CI for the new commit, final-tree merge-tree recheck, independent W18/W16 acceptance, real-agent empirical validation and independent integrator review/merge remain external/PENDING. No merge or product acceptance claim.",
    }
    write_committed_receipt(CHECK_SUMMARY_REL, summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
