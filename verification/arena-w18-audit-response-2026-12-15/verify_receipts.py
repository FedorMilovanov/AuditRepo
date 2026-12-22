#!/usr/bin/env python3
"""Validate W18 JSON deliverables, Git boundaries and honest status limits."""
from __future__ import annotations

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w18_common import (  # noqa: E402
    BASE, CANONICAL_RESTORE, MAIN_SHA, PKG_REL, PROTECTED, ROOT, changed_files, git, load,
)

ALLOWED_STATUS = {"VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"}
ALLOWED_PREFIXES = (
    f"{PKG_REL}/",
    "scripts/arena-runtime-manager/",
    "references/",
    "README.md",
    "verification/arena-capability-expansion-2026-12-13/",
    "verification/arena-w15-capability-continuation-2026-12-14/",
    "verification/arena-w16-tooling-accessibility-2026-12-14/",
    "verification/arena-w17-cross-project-access-2026-12-14/",
    "verification/arena-webkit-original-2026-12-13/",
)


def main() -> int:
    r = f"{PKG_REL}/results"
    cap = load(f"{r}/capability-map.json")
    findings = load(f"{r}/findings-map.json")
    audit = load(f"{r}/audit-response.json")
    nav = load(f"{r}/navigation.json")
    cold = load(f"{r}/cold-start-from-commit.json")
    full = load(f"{r}/full-main-integration.json")
    spanish = load(f"{r}/spanish-diacritic.json")
    links = load(f"{r}/link-check.json")
    patch = load(f"{r}/patch-verify.json")
    summary = load(f"{r}/check-summary.json")
    mainint = load(f"{r}/main-integration.json")
    pr = load(f"{r}/pr-intersections.json")
    man = load(f"{PKG_REL}/manifest.json")
    problems = []

    counts = {s: sum(1 for x in cap["capabilities"] if x["status"] == s) for s in ALLOWED_STATUS}
    if counts != cap["statusCounts"] or cap["capabilityCount"] != len(cap["capabilities"]):
        problems.append("capability map counts mismatch")
    if counts["VERIFIED"] != 0 or not counts["PARTIAL"]:
        problems.append("artificial all-VERIFIED or honest PARTIAL limits missing")
    if findings["findingCount"] != 32 or findings["statusCounts"]["PARTIAL"] < 1:
        problems.append("findings map incomplete")
    for name, receipt in (("auditResponse", audit), ("navigation", nav), ("coldStart", cold), ("mainIntegration", mainint)):
        if receipt.get("status") != "VERIFIED_SESSION_SPECIFIC":
            problems.append(f"{name} receipt not VERIFIED_SESSION_SPECIFIC")
    if full.get("status") != "PARTIAL" or spanish.get("status") != "PARTIAL":
        problems.append("honest PARTIAL boundaries missing")
    if not all(audit.get("controls", {}).values()) or not summary.get("ok") or not links.get("ok"):
        problems.append("negative controls, summary or link check did not pass")
    if not pr["ok"] or sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]) != 0:
        problems.append("external open-PR hunk ownership check failed")
    if pr["excludedPrNumbers"] != [762] or pr["externalOpenPrCount"] < 20 or pr["externalOpenPrCount"] != full.get("externalOpenPrCount"):
        problems.append("own delivery PR not excluded correctly or open-PR counts inconsistent")
    if patch["status"] != "VERIFIED_SESSION_SPECIFIC" or patch["mismatches"]:
        problems.append("clean-base patch apply verification failed")
    if man["generalReadiness"] != "PARTIAL" or man["projectAcceptanceScope"] != "NOT_REQUIRED":
        problems.append("manifest readiness/acceptance changed")
    if not man["patch"]["selfExcluded"] or man.get("historicalW17Head") != BASE:
        problems.append("patch is not self-excluded or W17 base head changed")
    if man["agentName"] != "Линза-13" or "Линза-13" not in (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8"):
        problems.append("agent name missing from report/manifest")
    if man["deliveryPullRequest"] != 762 or man["newPullRequestOpened"] is not False or man["pullRequestUpdated"] is not True:
        problems.append("delivery is not the existing PR #762 update")
    if man["policy"]["noNewPullRequest"] is not True:
        problems.append("policy incorrectly records a new PR")
    if man["googleDrive"]["enabledForConversation"] or man["googleDrive"]["used"]:
        problems.append("Google Drive off/unused state not recorded honestly")
    if cap["preservedW13States"] != {"generalReadiness": "PARTIAL", "webkitPoint05": "PARTIAL", "webkitPoint08": "PENDING", "projectAcceptance": "NOT_REQUIRED"}:
        problems.append("preserved W13 states changed")
    if nav.get("sourceCommitSha") != git("rev-parse", "HEAD") or cold.get("sourceCommitSha") != git("rev-parse", "HEAD"):
        problems.append("published-commit receipts do not match current HEAD")

    changed = set(git("diff", "--cached", "--no-renames", "--name-only", BASE, "--").splitlines())
    untracked = set(git("ls-files", "--others", "--exclude-standard").splitlines())
    unstaged = set(git("diff", "--no-renames", "--name-only").splitlines())
    all_changed = changed | untracked | unstaged
    protected = sorted(all_changed & PROTECTED)
    if protected:
        problems.append(f"protected files modified: {protected}")
    outside = sorted(p for p in all_changed if not p.startswith(ALLOWED_PREFIXES))
    if outside:
        problems.append(f"changes outside W18 allowed paths: {outside}")
    historical_receipts = sorted(
        p for p in all_changed
        if p.startswith(("verification/arena-w14-", "verification/arena-w15-", "verification/arena-w16-", "verification/arena-w17-"))
        and "/results/" in p and p.endswith(".json")
    )
    if historical_receipts:
        problems.append(f"historical wave JSON receipts modified: {historical_receipts}")
    immutable = sorted(
        p for p in all_changed
        if (p.endswith(".patch") or p.endswith("/manifest.json")) and not p.startswith(f"{PKG_REL}/")
    )
    if immutable:
        problems.append(f"historical patches/manifests modified: {immutable}")
    if not (ROOT / "scripts/arena-runtime-manager/arena_runtime_manager.py").is_file() or (ROOT / "tools").exists():
        problems.append("root layout regression")
    manifest_paths = sorted(x["path"] for x in man["changedFiles"])
    if manifest_paths != sorted(all_changed):
        problems.append("manifest changedFiles list does not match the actual W18 file set")
    md_forbidden = []
    for rel in sorted(p for p in all_changed if p.endswith(".md")):
        text = (ROOT / rel).read_text(encoding="utf-8")
        if "restore --profiles" in text and "arena_runtime_manager.py" in text and rel != CANONICAL_RESTORE:
            md_forbidden.append(rel)
    if md_forbidden:
        problems.append(f"markdown restore-command boundary: {md_forbidden}")

    result = {
        "schemaVersion": "2026-12-15-w18-verify-receipts-1",
        "baseHead": BASE,
        "mainSha": MAIN_SHA,
        "findingCount": findings["findingCount"],
        "capabilityCount": cap["capabilityCount"],
        "statusCounts": counts,
        "negativeControlsOk": all(audit.get("controls", {}).values()),
        "publishedCommitReplayOk": nav.get("status") == "VERIFIED_SESSION_SPECIFIC" and cold.get("status") == "VERIFIED_SESSION_SPECIFIC",
        "openPrCount": pr["openPrCount"],
        "externalOpenPrCount": pr["externalOpenPrCount"],
        "numericRangeOverlaps": sum(x["numericRangeOverlap"] for p in pr["pulls"] for x in p["intersections"]),
        "patchApplyMismatches": len(patch["mismatches"]),
        "checkSummaryOk": bool(summary.get("ok")),
        "linkCheckOk": bool(links.get("ok")),
        "protectedFilesModified": protected,
        "outsideW18Files": outside,
        "historicalReceiptsModified": historical_receipts,
        "markdownBoundaryProblems": md_forbidden,
        "problems": problems,
    }
    result["ok"] = not problems
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
