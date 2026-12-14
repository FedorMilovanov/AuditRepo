#!/usr/bin/env python3
"""Validate W16 JSON deliverables, Git boundaries and honest status limits."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "95b5c1275c838ea066e8277760f9db75f11e1bd3"
PROTECTED = {
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
    ".github/workflows/auditrepo-deep-audit.yml",
    ".github/workflows/auditrepo-validate.yml",
}
ALLOWED_PREFIXES = (
    f"{PKG_REL}/",
    "scripts/arena-runtime-manager/",
    "tools/arena-runtime-manager/",
    "verification/arena-capability-expansion-2026-12-13/",
    "verification/arena-w12-integration/REPORT.md",
    "verification/arena-w13-capability-discovery-2026-12-13/",
    "verification/arena-webkit-original-2026-12-13/",
    "references/",
    "README.md",
)
ALLOWED_STATUS = {"VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"}
CANONICAL_RESTORE = "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md"


def load(rel):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def run(*args):
    return subprocess.run(args, cwd=ROOT, text=True, capture_output=True, check=True)


def main() -> int:
    cap = load(f"{PKG_REL}/results/capability-map.json")
    cold = load(f"{PKG_REL}/results/cold-start-restore.json")
    gitrec = load(f"{PKG_REL}/results/git-recovery.json")
    connector = load(f"{PKG_REL}/results/connector-surfaces.json")
    connector_check = load(f"{PKG_REL}/results/connector-surfaces-check.json")
    mainint = load(f"{PKG_REL}/results/main-integration.json")
    pr = load(f"{PKG_REL}/results/pr-intersections.json")
    man = load(f"{PKG_REL}/manifest.json")
    patch_verify = load(f"{PKG_REL}/results/patch-verify.json")
    check_summary = load(f"{PKG_REL}/results/check-summary.json")
    links = load(f"{PKG_REL}/results/link-check.json")
    problems = []

    counts = {s: sum(1 for r in cap["capabilities"] if r["status"] == s) for s in ALLOWED_STATUS}
    if counts != cap["statusCounts"]:
        problems.append("capability statusCounts mismatch")
    if cap["capabilityCount"] != len(cap["capabilities"]):
        problems.append("capabilityCount mismatch")
    bad = sorted({r["status"] for r in cap["capabilities"]} - ALLOWED_STATUS)
    if bad:
        problems.append(f"unknown capability statuses: {bad}")
    if counts["VERIFIED"] != 0 or not counts["PARTIAL"]:
        problems.append("artificial all-VERIFIED or honest PARTIAL limits missing")
    for name, receipt in (("coldStart", cold), ("gitRecovery", gitrec), ("connector", connector), ("mainIntegration", mainint)):
        if receipt.get("status") != "VERIFIED_SESSION_SPECIFIC":
            problems.append(f"{name} receipt not VERIFIED_SESSION_SPECIFIC")
    if not connector_check.get("ok") or not mainint.get("checks", {}).get("validatorPass"):
        problems.append("connector check or MAIN validator check failed")
    if not check_summary.get("ok") or not links.get("ok"):
        problems.append("check summary or link check did not pass")
    if not pr["ok"] or sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]) != 0 or sum(len(r["w16SpecificConflictRegions"]) for r in pr["pulls"]) != 0:
        problems.append("open-PR hunk ownership check failed")
    if patch_verify["status"] != "VERIFIED_SESSION_SPECIFIC" or patch_verify["mismatches"]:
        problems.append("clean-base patch apply verification failed")
    if man["generalReadiness"] != "PARTIAL" or man["projectAcceptanceScope"] != "NOT_REQUIRED":
        problems.append("manifest readiness/acceptance changed")
    if not man["patch"]["selfExcluded"] or man.get("historicalW15Head") != BASE:
        problems.append("patch is not self-excluded or W15 base head changed")
    if man["agentName"] != "Линза-13" or "Линза-13" not in (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8"):
        problems.append("agent name missing from report/manifest")
    if not man["googleDrive"]["enabledForConversation"] or not man["googleDrive"]["used"]:
        problems.append("Google Drive enabled state not recorded")
    if man["policy"]["noNewPullRequest"] is not False:
        problems.append("canonical delivery PR not recorded honestly in policy")
    if cap["preservedW13States"] != {"generalReadiness": "PARTIAL", "webkitPoint05": "PARTIAL", "webkitPoint08": "PENDING", "projectAcceptance": "NOT_REQUIRED"}:
        problems.append("preserved W13 states changed")

    changed = set(run("git", "diff", "--cached", "--no-renames", "--name-only", BASE, "--").stdout.splitlines())
    untracked = set(run("git", "ls-files", "--others", "--exclude-standard").stdout.splitlines())
    all_changed = changed | untracked
    protected = sorted(all_changed & PROTECTED)
    if protected:
        problems.append(f"protected files modified: {protected}")
    outside = sorted(
        p for p in all_changed
        if not (p.startswith(ALLOWED_PREFIXES) or p == "README.md")
    )
    if outside:
        problems.append(f"changes outside W16 allowed paths: {outside}")
    historical = sorted(
        p for p in all_changed
        if p.startswith("verification/arena-w14-") or p.startswith("verification/arena-w15-")
    )
    if historical:
        problems.append(f"historical W14/W15 packages modified: {historical}")
    old_receipts = sorted(
        p for p in all_changed
        if p.startswith("verification/arena-capability-expansion-2026-12-13/results/") and p.endswith(".json")
    )
    if old_receipts:
        problems.append(f"historical JSON receipts modified: {old_receipts}")
    immutable = sorted(
        p for p in all_changed
        if (p.endswith(".patch") or p.endswith("/manifest.json")) and not p.startswith(f"{PKG_REL}/")
    )
    if immutable:
        problems.append(f"historical patches/manifests modified: {immutable}")
    tools_left = sorted(p for p in all_changed if p.startswith("tools/arena-runtime-manager/") and (ROOT / p).exists())
    if tools_left:
        problems.append(f"pre-W16 tools files still present: {tools_left}")
    if not (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file():
        problems.append("canonical Runtime Manager missing")
    if (ROOT / "tools").exists():
        problems.append("root tools directory still present")

    manifest_paths = sorted(r["path"] for r in man["changedFiles"])
    if manifest_paths != sorted(all_changed):
        problems.append("manifest changedFiles list does not match the actual W16 file set")

    md_forbidden = []
    for rel in sorted(p for p in all_changed if p.endswith(".md")):
        text = (ROOT / rel).read_text(encoding="utf-8")
        if "restore --profiles" in text and "arena_runtime_manager.py" in text and rel != CANONICAL_RESTORE:
            md_forbidden.append(rel)
    if md_forbidden:
        problems.append(f"markdown restore-command boundary: {md_forbidden}")

    result = {
        "schemaVersion": "2026-12-14-w16-verify-receipts-1",
        "baseHead": BASE,
        "capabilityCount": cap["capabilityCount"],
        "statusCounts": counts,
        "coldStart": cold["status"],
        "gitRecovery": gitrec["status"],
        "connector": connector["status"],
        "mainIntegration": mainint["status"],
        "openPrCount": pr["openPrCount"],
        "numericRangeOverlaps": sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]),
        "w16SpecificConflictRegions": sum(len(r["w16SpecificConflictRegions"]) for r in pr["pulls"]),
        "patchApplyMismatches": len(patch_verify["mismatches"]),
        "checkSummaryOk": bool(check_summary.get("ok")),
        "linkCheckOk": bool(links.get("ok")),
        "protectedFilesModified": protected,
        "outsideW16Files": outside,
        "historicalPackagesModified": historical,
        "historicalReceiptsModified": old_receipts,
        "markdownBoundaryProblems": md_forbidden,
        "problems": problems,
    }
    result["ok"] = not problems
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
