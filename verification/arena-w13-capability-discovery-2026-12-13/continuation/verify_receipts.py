#!/usr/bin/env python3
"""Validate the W13 continuation JSON deliverables and Git boundaries."""
from __future__ import annotations
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "0efb1d3d126837c02f0d351f8d0d4d986bc3edfd"
PROTECTED = {
    "references/ARENA_CORE_PROMPT.md",
    "AUDITREPO_OPERATING_MODEL.md",
    "scripts/validate_audit_repo.py",
    "scripts/validate_audit_repo_regression_test.py",
    ".github/workflows/auditrepo-deep-audit.yml",
    ".github/workflows/auditrepo-validate.yml",
}
ALLOWED = {"VERIFIED", "VERIFIED_SESSION_SPECIFIC", "PARTIAL", "BLOCKED", "NOT_TESTED", "UNSAFE"}


def load(rel):
    return json.loads((PKG / rel).read_text(encoding="utf-8"))


def run(*args):
    return subprocess.run(args, cwd=ROOT, text=True, capture_output=True, check=True)


def main():
    cap = load("results/capability-map.json")
    rec = load("results/runtime-receipts.json")
    prov = load("results/provenance.json")
    pr = load("results/pr-intersections.json")
    man = load("manifest.json")
    problems = []
    counts = {s: sum(1 for r in cap["capabilities"] if r["status"] == s) for s in ALLOWED}
    if counts != cap["statusCounts"]:
        problems.append("capability statusCounts mismatch")
    if cap["capabilityCount"] != len(cap["capabilities"]):
        problems.append("capabilityCount mismatch")
    bad = sorted({r["status"] for r in cap["capabilities"]} - ALLOWED)
    if bad:
        problems.append(f"unknown capability statuses: {bad}")
    for c in rec["cases"]:
        if c["status"] not in ALLOWED:
            problems.append(f"unknown receipt status: {c['status']}")
    if cap["preservedW13States"] != {"generalReadiness": "PARTIAL", "webkitPoint05": "PARTIAL", "webkitPoint08": "PENDING", "projectAcceptance": "NOT_REQUIRED"}:
        problems.append("preserved W13 states changed")
    if man["generalReadiness"] != "PARTIAL" or man["projectAcceptanceScope"] != "NOT_REQUIRED":
        problems.append("manifest readiness/acceptance changed")
    if not pr["ok"] or pr["intersectionCount"] != 0:
        problems.append("open-PR ownership check failed")
    if not man["patch"]["selfExcluded"]:
        problems.append("patch is not self-excluded")
    if not all(w.get("sha256") for w in prov["pypiWheels"]):
        problems.append("wheel without sha256")
    changed = set(run("git", "diff", "--name-only", BASE, "--").stdout.splitlines())
    untracked = set(run("git", "ls-files", "--others", "--exclude-standard").stdout.splitlines())
    all_changed = changed | untracked
    protected = sorted(all_changed & PROTECTED)
    if protected:
        problems.append(f"protected files modified: {protected}")
    outside = sorted(p for p in all_changed if not p.startswith(PKG_REL + "/"))
    if outside:
        problems.append(f"changes outside continuation package: {outside}")
    manifest_paths = sorted(r["path"] for r in man["changedFiles"])
    if manifest_paths != sorted(all_changed):
        problems.append("manifest changedFiles list does not match the actual continuation file set")
    md_forbidden = []
    for rel in sorted(p for p in all_changed if p.endswith(".md")):
        text = (ROOT / rel).read_text(encoding="utf-8")
        if "restore --profiles" in text and "arena_runtime_manager.py" in text:
            md_forbidden.append(rel)
        if 'os.environ["WORK"]' in text or "process.env.WORK" in text:
            if "export WORK=" not in text:
                md_forbidden.append(rel)
    if md_forbidden:
        problems.append(f"markdown boundary phrases: {md_forbidden}")
    result = {
        "baseHead": BASE,
        "capabilityCount": cap["capabilityCount"],
        "statusCounts": counts,
        "receiptCaseCount": len(rec["cases"]),
        "pypiWheelCount": len(prov["pypiWheels"]),
        "openPrCount": pr["openPrCount"],
        "prIntersectionCount": pr["intersectionCount"],
        "protectedFilesModified": protected,
        "outsideContinuationFiles": outside,
        "markdownBoundaryProblems": md_forbidden,
        "problems": problems,
    }
    result["ok"] = not problems
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0 if result["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
