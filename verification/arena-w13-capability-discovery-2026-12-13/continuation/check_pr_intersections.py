#!/usr/bin/env python3
"""Recheck open-PR file ownership for the W13 continuation package.

Read-only with respect to GitHub. Writes only the two JSON evidence files in
``continuation/results/``. Because the continuation adds a new directory, a
file-level intersection check is sufficient: zero intersections means no
hunk-level collision is possible.
"""
from __future__ import annotations
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
RESULTS = PKG / "results"
BASE = "0efb1d3d126837c02f0d351f8d0d4d986bc3edfd"
REPO = "FedorMilovanov/AuditRepo"
PATCH_REL = f"{PKG_REL}/CONTINUATION_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
OPEN_PR_MAP_REL = f"{PKG_REL}/results/open-pr-file-map.json"
SELF_EXCLUDED = {PATCH_REL, INTERSECTIONS_REL, OPEN_PR_MAP_REL}


def run(args, text=True):
    return subprocess.run(args, cwd=ROOT, text=text, capture_output=True, check=True)


def changed_files():
    tracked = run(["git", "diff", "--name-only", BASE, "--", PKG_REL]).stdout.splitlines()
    untracked = run(["git", "ls-files", "--others", "--exclude-standard", "--", PKG_REL]).stdout.splitlines()
    return sorted(set(tracked) | set(untracked))


def pr_files(number):
    out = run([
        "gh", "api", "--paginate", "-q", ".[] | .filename",
        f"repos/{REPO}/pulls/{number}/files?per_page=100",
    ]).stdout
    return sorted(set(out.splitlines()))


def main():
    prs = json.loads(run(["gh", "api", f"repos/{REPO}/pulls?state=open&per_page=100"]).stdout)
    files = changed_files()
    comparable = sorted(set(files) - SELF_EXCLUDED)
    # The checker runs before its own evidence files, the manifest and the
    # self-excluded patch exist. Count the expected delivery set explicitly so
    # the manifest does not under-report the final changed-file count.
    delivery_files = sorted(set(files) | {PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, OPEN_PR_MAP_REL})
    pulls = []
    all_intersections = []
    for pr in prs:
        n = pr["number"]
        pf = pr_files(n)
        hit = sorted(set(pf) & set(comparable))
        all_intersections.extend(hit)
        pulls.append({
            "number": n,
            "title": pr["title"],
            "headRef": pr["head"]["ref"],
            "baseRef": pr["base"]["ref"],
            "headSha": pr["head"]["sha"],
            "baseSha": pr["base"]["sha"],
            "fileCount": len(pf),
            "intersectionFiles": hit,
        })
    now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    file_map = {
        "schemaVersion": "2026-12-13-w13-cont-open-pr-file-map-1",
        "generatedAt": now,
        "repository": REPO,
        "method": "gh api read-only; no checkout, merge, write or secret publication",
        "openPrCount": len(prs),
        "pulls": pulls,
    }
    intersections = {
        "schemaVersion": "2026-12-13-w13-cont-pr-intersections-1",
        "generatedAt": now,
        "repository": REPO,
        "baseHead": BASE,
        "continuationChangedFileCount": len(delivery_files),
        "comparableFileCount": len(comparable),
        "expectedDeliveryFiles": delivery_files,
        "selfReferentialExclusions": sorted(SELF_EXCLUDED),
        "openPrCount": len(prs),
        "intersectionCount": len(all_intersections),
        "intersectionFiles": sorted(set(all_intersections)),
        "method": "file-level open-PR ownership recheck; zero intersections makes hunk comparison unnecessary",
        "hunkComparisonRequired": bool(all_intersections),
        "ok": not all_intersections,
        "pulls": pulls,
    }
    (RESULTS / "open-pr-file-map.json").write_text(json.dumps(file_map, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (RESULTS / "pr-intersections.json").write_text(json.dumps(intersections, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"openPrCount": len(prs), "comparableFileCount": len(comparable), "expectedDeliveryFileCount": len(delivery_files), "intersectionCount": len(all_intersections), "ok": intersections["ok"]}, ensure_ascii=False))
    return 0 if intersections["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
