#!/usr/bin/env python3
"""Validate W15 JSON deliverables, Git boundaries and honest status limits."""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "c9354a4309f0e7368c7305a7f550e6e7b3793d24"
PROTECTED = {
    "README.md",
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
    ".github/workflows/auditrepo-deep-audit.yml",
    ".github/workflows/auditrepo-validate.yml",
}
ALLOWED_CANONICAL = {
    "references/ARENA_AGENT_MASTER_PROMPT.md",
    "references/ARENA_BROWSER_READINESS.md",
    "references/ARENA_DOCUMENTS_PDF_OCR.md",
    "references/ARENA_ENVIRONMENT_PASSPORT.md",
    "references/ARENA_HOST_TOOLS_NETWORK.md",
    "references/ARENA_TOOLING_PROFILING.md",
    "references/CAPABILITY_MATRIX.md",
    "verification/arena-capability-expansion-2026-12-13/PROJECT_VALUE.md",
}
ALLOWED_STATUS = {"VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"}


def load(rel):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def run(*args):
    return subprocess.run(args, cwd=ROOT, text=True, capture_output=True, check=True)


def main() -> int:
    cap = load(f"{PKG_REL}/results/capability-map.json")
    replay = load(f"{PKG_REL}/results/clean-replay.json")
    rebuild = load(f"{PKG_REL}/results/clean-rebuild.json")
    pr = load(f"{PKG_REL}/results/pr-intersections.json")
    man = load(f"{PKG_REL}/manifest.json")
    patch_verify = load(f"{PKG_REL}/results/patch-verify.json")
    check_summary = load(f"{PKG_REL}/results/check-summary.json")
    problems = []
    counts = {s: sum(1 for r in cap["capabilities"] if r["status"] == s) for s in ALLOWED_STATUS}
    if counts != cap["statusCounts"]:
        problems.append("capability statusCounts mismatch")
    if cap["capabilityCount"] != len(cap["capabilities"]):
        problems.append("capabilityCount mismatch")
    bad = sorted({r["status"] for r in cap["capabilities"]} - ALLOWED_STATUS)
    if bad:
        problems.append(f"unknown capability statuses: {bad}")
    if counts["VERIFIED"] != 0 or not (counts["PARTIAL"] and counts["BLOCKED"] and counts["NOT_TESTED"]):
        problems.append("artificial all-VERIFIED or honest limits missing")
    if replay["status"] != "VERIFIED_SESSION_SPECIFIC" or replay["passed"] != replay["total"] or replay["total"] < 20:
        problems.append("clean replay not fully verified")
    if rebuild["status"] != "VERIFIED_SESSION_SPECIFIC" or not rebuild["noOldTempPrefix"] or rebuild["wheelCount"] != 6 or rebuild["tarballCount"] != 14:
        problems.append("clean rebuild receipt invalid")
    if not check_summary.get("ok"):
        problems.append("check summary did not pass")
    if not pr["ok"] or sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]) != 0 or sum(len(r["w15SpecificConflictRegions"]) for r in pr["pulls"]) != 0:
        problems.append("open-PR hunk ownership check failed")
    if patch_verify["status"] != "VERIFIED_SESSION_SPECIFIC" or patch_verify["mismatches"]:
        problems.append("clean-base patch apply verification failed")
    if man["generalReadiness"] != "PARTIAL" or man["projectAcceptanceScope"] != "NOT_REQUIRED":
        problems.append("manifest readiness/acceptance changed")
    if not man["patch"]["selfExcluded"] or man.get("historicalW14Head") != BASE:
        problems.append("patch is not self-excluded or W14 base head changed")
    if man["agentName"] != "Линза-13" or "Линза-13" not in (ROOT / f"{PKG_REL}/REPORT.md").read_text(encoding="utf-8"):
        problems.append("agent name missing from report/manifest")
    if not man["googleDrive"]["enabledForConversation"] or not man["googleDrive"]["used"]:
        problems.append("Google Drive enabled state not recorded")
    if cap["preservedW13States"] != {"generalReadiness": "PARTIAL", "webkitPoint05": "PARTIAL", "webkitPoint08": "PENDING", "projectAcceptance": "NOT_REQUIRED"}:
        problems.append("preserved W13 states changed")
    changed = set(run("git", "diff", "--cached", "--name-only", BASE, "--").stdout.splitlines())
    untracked = set(run("git", "ls-files", "--others", "--exclude-standard").stdout.splitlines())
    all_changed = changed | untracked
    protected = sorted(all_changed & PROTECTED)
    if protected:
        problems.append(f"protected files modified: {protected}")
    outside = sorted(p for p in all_changed if not (p.startswith(PKG_REL + "/") or p in ALLOWED_CANONICAL))
    if outside:
        problems.append(f"changes outside W15 package/canonical docs: {outside}")
    manifest_paths = sorted(r["path"] for r in man["changedFiles"])
    if manifest_paths != sorted(all_changed):
        problems.append("manifest changedFiles list does not match the actual W15 file set")
    md_forbidden = []
    for rel in sorted(p for p in all_changed if p.endswith(".md")):
        text = (ROOT / rel).read_text(encoding="utf-8")
        if "restore --profiles" in text and "arena_runtime_manager.py" in text:
            md_forbidden.append(rel)
        if 'os.environ["WORK"]' in text or "process.env.WORK" in text:
            if "export WORK=" not in text:
                md_forbidden.append(rel)
        if "process.env.W15_PREFIX" in text or 'os.environ["W15_PREFIX"]' in text:
            if "export W15_PREFIX=" not in text:
                md_forbidden.append(rel)
    if md_forbidden:
        problems.append(f"markdown boundary phrases: {md_forbidden}")
    result = {
        "baseHead": BASE,
        "capabilityCount": cap["capabilityCount"],
        "statusCounts": counts,
        "cleanReplay": f"{replay['passed']}/{replay['total']}",
        "openPrCount": pr["openPrCount"],
        "numericRangeOverlaps": sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]),
        "w15SpecificConflictRegions": sum(len(r["w15SpecificConflictRegions"]) for r in pr["pulls"]),
        "patchApplyMismatches": len(patch_verify["mismatches"]),
        "checkSummaryOk": bool(check_summary.get("ok")),
        "protectedFilesModified": protected,
        "outsideW15Files": outside,
        "markdownBoundaryProblems": md_forbidden,
        "problems": problems,
    }
    result["ok"] = not problems
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
