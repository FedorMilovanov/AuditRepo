#!/usr/bin/env python3
"""Recompute W20 hunk ownership against all external open PRs."""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20c_common import (  # noqa: E402
    BASE, INTERSECTIONS_REL, OWN_DELIVERY_PR, ROOT, SELF_EXCLUDED, comparable_files, git, run,
)

REPO = "FedorMilovanov/AuditRepo"
HUNK = re.compile(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@")


def open_prs():
    return json.loads(subprocess.check_output(
        ["gh", "api", f"repos/{REPO}/pulls?state=open&per_page=100"], cwd=ROOT, text=True
    ))


def ensure_objects(prs):
    for pr in prs:
        subprocess.run(
            ["git", "-C", str(ROOT), "fetch", "origin",
             f"refs/pull/{pr['number']}/head:refs/remotes/origin/pr/{pr['number']}"],
            text=True, capture_output=True, check=False,
        )
    for pr in prs:
        if subprocess.run(
            ["git", "-C", str(ROOT), "cat-file", "-e", f"{pr['base']['sha']}^{{commit}}"],
            capture_output=True,
        ).returncode != 0:
            subprocess.run(["git", "-C", str(ROOT), "fetch", "origin", pr["base"]["ref"]], capture_output=True, check=False)


def parse_hunks(patch_text):
    result, current = {}, None
    for line in patch_text.splitlines():
        if line.startswith("diff --git "):
            current = line.split(" b/", 1)[-1]
            result.setdefault(current, [])
        elif line.startswith("@@") and current:
            m = HUNK.match(line)
            if m:
                os_, oc = int(m.group(1)), int(m.group(2) or 1)
                ns, nc = int(m.group(3)), int(m.group(4) or 1)
                result[current].append({
                    "header": line,
                    "oldStart": os_, "oldEnd": os_ + max(oc, 1) - 1,
                    "newStart": ns, "newEnd": ns + max(nc, 1) - 1,
                })
    return result


def w20_hunks(path):
    patch = subprocess.check_output(
        ["git", "-C", str(ROOT), "diff", "--cached", "--no-renames", "-U0", BASE, "--", path], text=True
    )
    ranges = []
    for line in patch.splitlines():
        m = HUNK.match(line)
        if m:
            start, count = int(m.group(3)), int(m.group(4) or 1)
            ranges.append({"header": line, "start": start, "end": start + max(count, 1) - 1})
    return ranges


def pr_patch(pr, files):
    p = subprocess.run(
        ["git", "-C", str(ROOT), "diff", "--binary", "--full-index", "--no-renames",
         pr["base"]["sha"], pr["head"]["sha"], "--", *files],
        text=True, capture_output=True, check=False,
    )
    return p.stdout, p.returncode, p.stderr.strip()[-500:]


def overlap(a, b):
    return a["start"] <= b["end"] and b["start"] <= a["end"]


def markers(path: Path):
    lines, regions, start = [], [], None
    if not path.is_file():
        return lines, regions
    for i, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
        if line.startswith("<<<<<<<"):
            lines.append(i)
            start = i
        elif line.startswith(("=======", ">>>>>>>")):
            lines.append(i)
        if line.startswith(">>>>>>>") and start is not None:
            regions.append({"start": start, "end": i})
            start = None
    return lines, regions


def collect(wt, paths):
    return {p: markers(wt / p) for p in paths}


def empty(note):
    return subprocess.CompletedProcess(args=[], returncode=0, stdout="", stderr=note)


def main() -> int:
    all_prs = open_prs()
    external = [p for p in all_prs if p["number"] != OWN_DELIVERY_PR]
    ensure_objects(external)
    files = comparable_files()
    hunk_map = {p: w20_hunks(p) for p in files}

    with tempfile.TemporaryDirectory(prefix="arena-w20-pr-check-") as td:
        tmp = Path(td)
        wt = tmp / "wt"
        w20_patch = tmp / "w20.patch"
        excludes = [f":(exclude){p}" for p in sorted(SELF_EXCLUDED)]
        w20_patch.write_text(subprocess.check_output(
            ["git", "-C", str(ROOT), "diff", "--cached", "--binary", "--full-index", "--no-renames",
             BASE, "--", ".", *excludes], text=True
        ), encoding="utf-8")
        subprocess.run(["git", "-C", str(ROOT), "worktree", "add", "--detach", str(wt), BASE], capture_output=True, check=False)
        results = []
        for pr in external:
            patch_text, patch_rc, patch_error = pr_patch(pr, files)
            hunks = parse_hunks(patch_text)
            paths = sorted(set(hunks) & set(files))
            intersections = []
            for path in paths:
                pr_ranges = hunks[path]
                w20_ranges = hunk_map.get(path, [])
                numeric = any(
                    overlap({"start": p["oldStart"], "end": p["oldEnd"]}, w)
                    for p in pr_ranges for w in w20_ranges
                )
                intersections.append({"file": path, "prHunks": pr_ranges, "w20Hunks": w20_ranges, "numericRangeOverlap": numeric})
            pr_file = tmp / f"pr-{pr['number']}.patch"
            if patch_text.strip():
                pr_file.write_text(patch_text, encoding="utf-8")

            subprocess.run(["git", "-C", str(wt), "reset", "--hard", BASE], capture_output=True, check=False)
            subprocess.run(["git", "-C", str(wt), "clean", "-fd"], capture_output=True, check=False)
            baseline = subprocess.run(["git", "-C", str(wt), "apply", "--3way", str(pr_file)], capture_output=True, text=True, check=False) if patch_text.strip() else empty("no intersecting PR hunks")
            baseline_conflicts = collect(wt, paths)

            subprocess.run(["git", "-C", str(wt), "reset", "--hard", BASE], capture_output=True, check=False)
            subprocess.run(["git", "-C", str(wt), "clean", "-fd"], capture_output=True, check=False)
            subprocess.run(["git", "-C", str(wt), "apply", str(w20_patch)], capture_output=True, check=False)
            subprocess.run(["git", "-C", str(wt), "add", "-A"], capture_output=True, check=False)
            applied = subprocess.run(["git", "-C", str(wt), "apply", "--3way", str(pr_file)], capture_output=True, text=True, check=False) if patch_text.strip() else empty("no intersecting PR hunks")
            conflicts = collect(wt, paths)

            w20_specific, pre_existing = [], []
            for item in intersections:
                path = item["file"]
                for w in item["w20Hunks"]:
                    expanded = {"start": w["start"] - 5, "end": w["end"] + 5}
                    for region in conflicts[path][1]:
                        if not overlap(expanded, region):
                            continue
                        baseline_match = next((b for b in baseline_conflicts[path][1] if overlap(expanded, b)), None)
                        record = {"file": path, "w20Hunk": w, "conflictRegion": region, "baselineConflictRegion": baseline_match}
                        (pre_existing if baseline_match else w20_specific).append(record)

            results.append({
                "number": pr["number"], "title": pr["title"],
                "baseSha": pr["base"]["sha"], "headSha": pr["head"]["sha"],
                "prPatchBytes": len(patch_text.encode("utf-8")), "prPatchRc": patch_rc,
                "prPatchErrorTail": patch_error,
                "intersectionFiles": paths, "intersections": intersections,
                "baselineThreeWayApplyRc": baseline.returncode,
                "threeWayApplyRc": applied.returncode,
                "threeWayApplyErrorTail": applied.stderr.strip()[-500:],
                "baselineConflictRegions": {k: v[1] for k, v in baseline_conflicts.items()},
                "conflictRegions": {k: v[1] for k, v in conflicts.items()},
                "preExistingConflictRegionOverlap": pre_existing,
                "w20cSpecificConflictRegions": w20_specific,
                "conflictWithinW20CHunks": bool(w20_specific),
            })
        subprocess.run(["git", "-C", str(ROOT), "worktree", "remove", "--force", str(wt)], capture_output=True, check=False)

    ok = all(
        r["prPatchRc"] == 0
        and not any(x["numericRangeOverlap"] for x in r["intersections"])
        and not r["conflictWithinW20CHunks"]
        for r in results
    )
    out = {
        "schemaVersion": "2026-12-15-w20c-pr-intersections-1",
        "w20cBaseHead": BASE,
        "repository": REPO,
        "openPrCount": len(all_prs),
        "externalOpenPrCount": len(external),
        "excludedPrNumbers": [OWN_DELIVERY_PR],
        "w20cChangedFileCount": len(files),
        "w20cChangedFiles": files,
        "method": "Fetch all external open-PR heads; reconstruct each PR diff locally from exact base/head SHAs limited to W20C paths; parse hunk headers and compare numeric ranges. In a temporary W20B-base worktree, apply each intersecting PR patch twice with git apply --3way: first without W20C changes to identify pre-existing conflict regions, then with the W20C patch staged. The same-branch delivery PR #762 is excluded from the comparison.",
        "ok": ok,
        "pulls": results,
    }
    (ROOT / INTERSECTIONS_REL).write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"ok": ok, "openPrCount": len(all_prs), "externalOpenPrCount": len(external), "w20cChangedFileCount": len(files)}, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
