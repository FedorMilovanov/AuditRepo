#!/usr/bin/env python3
"""Aggregate W20B controls into one compact self-excluded summary."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20b_common import BASE, PKG_REL, load, write_receipt  # noqa: E402

R = f"{PKG_REL}/results"


def main() -> int:
    controls = load(f"{R}/controls.json")
    patch = load(f"{R}/patch-verify.json")
    pr = load(f"{R}/pr-path-recheck.json")
    late = load(f"{R}/late-agent-comments.json")
    handoff = load(f"{R}/assistant-handoff.json")
    w16 = load(f"{R}/w16-audit-03-correction.json")
    checks = {
        "controlsPass": controls["ok"] is True and all(controls["controls"].values()) and all(controls["gates"].values()),
        "patchApply": patch["status"] == "VERIFIED_SESSION_SPECIFIC" and not patch["mismatches"],
        "prPathRecheck": pr["ok"] is True and not pr["intersections"],
        "lateCommentsRead": late["readFully"] is True and late["commentCount"] == 9,
        "externalAuthorizationNotExecuted": late["externalOwnerAuthorizationNotExecuted"] is True,
        "assistantWipNotIntegrated": handoff["status"] == "NOT_INTEGRATED",
        "w16Audit03CorrectedAdditively": w16["historicalReceiptPreserved"] is True and w16["outputContractStatus"] == "VERIFIED_SESSION_SPECIFIC" and w16["status"] == "PARTIAL",
    }
    summary = {
        "schemaVersion": "2026-12-15-w20b-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "limits": "Narrow late-comments/output-contract addendum only; full OCR replay, assistant WIP integration, real-agent empirical validation, exact-head CI and independent integrator review remain external/PENDING.",
    }
    write_receipt("check-summary.json", summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
