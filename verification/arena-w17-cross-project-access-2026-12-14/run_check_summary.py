#!/usr/bin/env python3
"""Aggregate W17 checker outputs into one compact, self-excluded summary."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w17_common import BASE, MAIN_SHA, PATCH_REL, PKG, ROOT, load, write_receipt  # noqa: E402

# W16-AUDIT-22: exact provenance and required check IDs, not len >= 10.
COLD_SCHEMA = "2026-12-14-w17-cross-project-cold-start-1"
COLD_TREE_SHA = "96c4b6948adb4fd7e7f0c6b8d1a52e51ad4dca54"
COLD_REQUIRED_CHECKS = {
    "allTenDocMapsHaveW17Marker", "projectDocMapLinksToReadme",
    "projectDocMapHasNoRestoreCommand", "readmeW17WaveLink",
    "readmeProjectEntrypointSentence", "guideTaskRouting", "guideW17Append",
    "matrixSingleIndex", "canonicalRestoreSource", "rootToolsAbsent",
    "managerAtCanonicalPath", "catalogShaMatches", "restoreVerified",
    "restoredModuleLoads",
}
MAIN_SCHEMA = "2026-12-14-w17-main-integration-1"
MAIN_HEAD_SHA = BASE
MAIN_REQUIRED_CHECKS = {
    "mainStillAtBranchBase", "noMainCommitsAhead", "branchHasWaveHistory",
    "exactlyOneOpenDeliveryPr", "rootToolsAbsent", "managerAtCanonicalPath",
    "threeZipSidecarsPresent", "duplicatePngRemoved", "validatorPass",
    "artifactAdmissionPass", "structurePass", "workflowSyntaxPass",
    "allSevenRegressionsPass",
}


def receipt_provenance(receipt: dict, kind: str) -> bool:
    """Validate schema, exact check IDs, all-true values and source anchors."""
    if kind == "cold":
        return (
            receipt.get("schemaVersion") == COLD_SCHEMA
            and receipt.get("status") == "VERIFIED_SESSION_SPECIFIC"
            and receipt.get("sourceStagedTreeSha") == COLD_TREE_SHA
            and isinstance(receipt.get("checks"), dict)
            and set(receipt["checks"]) == COLD_REQUIRED_CHECKS
            and all(v is True for v in receipt["checks"].values())
        )
    if kind == "main":
        return (
            receipt.get("schemaVersion") == MAIN_SCHEMA
            and receipt.get("status") == "VERIFIED_SESSION_SPECIFIC"
            and receipt.get("mainSha") == MAIN_SHA
            and receipt.get("headShaAtCheck") == MAIN_HEAD_SHA
            and isinstance(receipt.get("checks"), dict)
            and set(receipt["checks"]) == MAIN_REQUIRED_CHECKS
            and all(v is True for v in receipt["checks"].values())
        )
    return False


def run(args, cwd=ROOT):
    return subprocess.run(args, cwd=str(cwd), text=True, capture_output=True)


def main() -> int:
    doc = load(f"{PKG.relative_to(ROOT).as_posix()}/results/doc-map-links.json")
    cold = load(f"{PKG.relative_to(ROOT).as_posix()}/results/cross-project-cold-start.json")
    pr = load(f"{PKG.relative_to(ROOT).as_posix()}/results/pr-intersections.json")
    patch = load(f"{PKG.relative_to(ROOT).as_posix()}/results/patch-verify.json")
    mainint = load(f"{PKG.relative_to(ROOT).as_posix()}/results/main-integration.json")
    links = load(f"{PKG.relative_to(ROOT).as_posix()}/results/link-check.json")
    cap = load(f"{PKG.relative_to(ROOT).as_posix()}/results/capability-map.json")

    validator = run(["python3", "scripts/validate_audit_repo.py"])
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PATCH_REL}"])
    status = run(["git", "status", "--short"])
    patch_file = ROOT / PATCH_REL
    checks = {
        "project_doc_map_links": doc.get("status") == "VERIFIED_SESSION_SPECIFIC" and doc.get("ok") is True,
        "cross_project_cold_start": receipt_provenance(cold, "cold"),
        "pr_hunk_ownership": bool(pr.get("ok")) and sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]) == 0 and sum(len(r["w17SpecificConflictRegions"]) for r in pr["pulls"]) == 0,
        "patch_apply": patch.get("status") == "VERIFIED_SESSION_SPECIFIC" and not patch.get("mismatches") and patch_file.is_file(),
        "main_integration": receipt_provenance(mainint, "main"),
        "documentation_links": links.get("ok") is True and not links.get("brokenLinks"),
        "capability_map": cap.get("capabilityCount") == len(cap.get("capabilities", [])) and cap.get("statusCounts", {}).get("PARTIAL", 0) > 0,
        "validator_pass": validator.returncode == 0 and "AUDITREPO VALIDATION: PASS" in validator.stdout,
        "staged_whitespace": whitespace.returncode == 0,
        "one_delivery_pr": mainint.get("openDeliveryPrNumbersAtCheck") == [762],
        "no_drive_content_committed": not (ROOT / "google_drive").exists(),
    }
    summary = {
        "schemaVersion": "2026-12-14-w17-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "verifyReceipts": "deferred until manifest exists; run verify_receipts.py after build_manifest.py",
        "validator": {"returnCode": validator.returncode, "outputTail": (validator.stdout + validator.stderr)[-500:]},
        "linkCheck": {"returnCode": 0 if links.get("ok") else 1, "brokenLinks": len(links.get("brokenLinks", []))},
        "gitDiffCheck": {"returnCode": whitespace.returncode, "outputTail": whitespace.stdout[-500:]},
        "gitStatusLines": len(status.stdout.splitlines()),
        "limits": "Local static, replay and repository-gate checks only; exact-head CI, independent integrator review and remote readback after the W17 commit are recorded separately.",
    }
    write_receipt("check-summary.json", summary)
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
