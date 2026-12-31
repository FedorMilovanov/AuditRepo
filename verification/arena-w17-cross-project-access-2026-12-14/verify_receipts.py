#!/usr/bin/env python3
"""Validate W17 JSON deliverables, Git boundaries and honest status limits."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w17_common import (  # noqa: E402
    BASE, CANONICAL_RESTORE, MAIN_SHA, PKG_REL, PROTECTED, ROOT, changed_files, git, load,
)

ALLOWED_STATUS = {"VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"}
ALLOWED_PREFIXES = (
    f"{PKG_REL}/",
    "projects/",
    "PROJECT_REGISTRY.md",
    "README.md",
    "references/",
    "verification/arena-capability-expansion-2026-12-13/PROJECT_VALUE.md",
)


def main() -> int:
    cap = load(f"{PKG_REL}/results/capability-map.json")
    doc = load(f"{PKG_REL}/results/doc-map-links.json")
    cold = load(f"{PKG_REL}/results/cross-project-cold-start.json")
    mainint = load(f"{PKG_REL}/results/main-integration.json")
    pr = load(f"{PKG_REL}/results/pr-intersections.json")
    man = load(f"{PKG_REL}/manifest.json")
    patch = load(f"{PKG_REL}/results/patch-verify.json")
    summary = load(f"{PKG_REL}/results/check-summary.json")
    links = load(f"{PKG_REL}/results/link-check.json")
    problems = []

    counts = {s: sum(1 for r in cap["capabilities"] if r["status"] == s) for s in ALLOWED_STATUS}
    if counts != cap["statusCounts"] or cap["capabilityCount"] != len(cap["capabilities"]):
        problems.append("capability map counts mismatch")
    bad = sorted({r["status"] for r in cap["capabilities"]} - ALLOWED_STATUS)
    if bad:
        problems.append(f"unknown capability statuses: {bad}")
    if counts["VERIFIED"] != 0 or not counts["PARTIAL"]:
        problems.append("artificial all-VERIFIED or honest PARTIAL limits missing")
    for name, receipt in (("docMapLinks", doc), ("crossProjectColdStart", cold), ("mainIntegration", mainint)):
        if receipt.get("status") != "VERIFIED_SESSION_SPECIFIC":
            problems.append(f"{name} receipt not VERIFIED_SESSION_SPECIFIC")
    if not summary.get("ok") or not links.get("ok"):
        problems.append("check summary or link check did not pass")
    if not pr["ok"] or sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]) != 0 or sum(len(r["w17SpecificConflictRegions"]) for r in pr["pulls"]) != 0:
        problems.append("external open-PR hunk ownership check failed")
    if pr["externalOpenPrCount"] != 20 or pr["excludedPrNumbers"] != [762]:
        problems.append("PR #762 was not excluded from external ownership comparison")
    if patch["status"] != "VERIFIED_SESSION_SPECIFIC" or patch["mismatches"]:
        problems.append("clean-base patch apply verification failed")
    if man["generalReadiness"] != "PARTIAL" or man["projectAcceptanceScope"] != "NOT_REQUIRED":
        problems.append("manifest readiness/acceptance changed")
    if not man["patch"]["selfExcluded"] or man.get("historicalW16Head") != BASE:
        problems.append("patch is not self-excluded or W16 base head changed")
    if man["agentName"] != "Линза-13" or "Линза-13" not in (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8"):
        problems.append("agent name missing from report/manifest")
    if man["deliveryPullRequest"] != 762 or man["newPullRequestOpened"] is not False or man["pullRequestUpdated"] is not True:
        problems.append("delivery is not the existing PR #762 update")
    if man["policy"]["noNewPullRequest"] is not True:
        problems.append("policy incorrectly records a new PR")
    if not man["googleDrive"]["connected"] or man["googleDrive"]["enabledForConversation"] or man["googleDrive"]["used"]:
        problems.append("Google Drive off/unused state not recorded honestly")
    if cap["preservedW13States"] != {"generalReadiness": "PARTIAL", "webkitPoint05": "PARTIAL", "webkitPoint08": "PENDING", "projectAcceptance": "NOT_REQUIRED"}:
        problems.append("preserved W13 states changed")
    if man["openPrRecheck"]["openPrCount"] != 21 or man["openPrRecheck"]["externalOpenPrCount"] != 20:
        problems.append("open-PR counts inconsistent with 21 open / 20 external")

    changed = set(git("diff", "--cached", "--no-renames", "--name-only", BASE, "--").splitlines())
    untracked = set(git("ls-files", "--others", "--exclude-standard").splitlines())
    unstaged = set(git("diff", "--no-renames", "--name-only").splitlines())
    all_changed = changed | untracked | unstaged
    protected = sorted(all_changed & PROTECTED)
    if protected:
        problems.append(f"protected files modified: {protected}")
    if unstaged:
        problems.append(f"unstaged working-tree changes present: {sorted(unstaged)}")
    outside = sorted(p for p in all_changed if not p.startswith(ALLOWED_PREFIXES))
    if outside:
        problems.append(f"changes outside W17 allowed paths: {outside}")
    historical = sorted(p for p in all_changed if p.startswith(("verification/arena-w14-", "verification/arena-w15-", "verification/arena-w16-")))
    if historical:
        problems.append(f"historical W14/W15/W16 packages modified: {historical}")
    old_receipts = sorted(p for p in all_changed if p.startswith("verification/arena-capability-expansion-2026-12-13/results/") and p.endswith(".json"))
    if old_receipts:
        problems.append(f"historical JSON receipts modified: {old_receipts}")
    immutable = sorted(p for p in all_changed if (p.endswith(".patch") or p.endswith("/manifest.json")) and not p.startswith(f"{PKG_REL}/"))
    if immutable:
        problems.append(f"historical patches/manifests modified: {immutable}")
    tools_left = sorted(p for p in all_changed if p.startswith("tools/arena-runtime-manager/") and (ROOT / p).exists())
    if tools_left:
        problems.append(f"pre-W16 tools files still present: {tools_left}")
    if not (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file() or (ROOT / "tools").exists():
        problems.append("root layout regression")
    manifest_paths = sorted(r["path"] for r in man["changedFiles"])
    if manifest_paths != sorted(all_changed):
        problems.append("manifest changedFiles list does not match the actual W17 file set")
    md_forbidden = []
    for rel in sorted(p for p in all_changed if p.endswith(".md")):
        text = (ROOT / rel).read_text(encoding="utf-8")
        if "restore --profiles" in text and "arena_runtime_manager.py" in text and rel != CANONICAL_RESTORE:
            md_forbidden.append(rel)
    if md_forbidden:
        problems.append(f"markdown restore-command boundary: {md_forbidden}")

    result = {
        "schemaVersion": "2026-12-14-w17-verify-receipts-1",
        "baseHead": BASE,
        "mainSha": MAIN_SHA,
        "capabilityCount": cap["capabilityCount"],
        "statusCounts": counts,
        "docMapCount": doc["docMapCount"],
        "crossProjectColdStart": cold["status"],
        "mainIntegration": mainint["status"],
        "openPrCount": pr["openPrCount"],
        "externalOpenPrCount": pr["externalOpenPrCount"],
        "numericRangeOverlaps": sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]),
        "w17SpecificConflictRegions": sum(len(r["w17SpecificConflictRegions"]) for r in pr["pulls"]),
        "patchApplyMismatches": len(patch["mismatches"]),
        "checkSummaryOk": bool(summary.get("ok")),
        "linkCheckOk": bool(links.get("ok")),
        "protectedFilesModified": protected,
        "unstagedWorkingTreeChanges": sorted(unstaged),
        "outsideW17Files": outside,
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
