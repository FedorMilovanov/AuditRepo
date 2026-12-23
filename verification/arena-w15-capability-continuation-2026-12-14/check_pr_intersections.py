#!/usr/bin/env python3
"""Recompute hunk-level ownership evidence for the W15 continuation package.

Read-only with respect to the working branch: it uses GitHub PR metadata, local
fetched PR refs, a temporary detached worktree at the W15 base, and
non-published patch application to test whether open-PR hunks collide with W15
hunks. It writes only ``pr-intersections.json`` in this directory.

GitHub's PR diff endpoint refuses very large diffs (300 files / 20,000 lines),
so PR patches are reconstructed locally with ``git diff <baseSha> <headSha>``
limited to W15 paths. A baseline three-way application without the W15 patch
distinguishes pre-existing conflict regions from W15-specific ones.
"""
from __future__ import annotations

import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).with_name("results") / "pr-intersections.json"
BASE = "c9354a4309f0e7368c7305a7f550e6e7b3793d24"
REPO = "FedorMilovanov/AuditRepo"
HUNK = re.compile(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@")


def run(args, cwd=ROOT, check=True, text=True):
    return subprocess.run(args, cwd=cwd, text=text, capture_output=True, check=check)


def open_prs():
    return json.loads(run(["gh", "api", f"repos/{REPO}/pulls?state=open&per_page=100"]).stdout)


def ensure_pr_objects(prs):
    """Fetch PR heads and any missing base objects from their base refs."""
    for pr in prs:
        run(
            ["git", "fetch", "origin", f"refs/pull/{pr['number']}/head:refs/remotes/origin/pr/{pr['number']}"],
            check=False,
        )
    for pr in prs:
        if run(["git", "cat-file", "-e", f"{pr['base']['sha']}^{{commit}}"], check=False).returncode != 0:
            run(["git", "fetch", "origin", pr["base"]["ref"]], check=False)


def parse_hunks(patch_text):
    result = {}
    current = None
    for line in patch_text.splitlines():
        if line.startswith("diff --git "):
            current = line.split(" b/", 1)[-1]
            result.setdefault(current, [])
        elif line.startswith("@@") and current:
            m = HUNK.match(line)
            if m:
                old_start, old_count = int(m.group(1)), int(m.group(2) or 1)
                new_start, new_count = int(m.group(3)), int(m.group(4) or 1)
                result[current].append(
                    {
                        "header": line,
                        "oldStart": old_start,
                        "oldEnd": old_start + max(old_count, 1) - 1,
                        "newStart": new_start,
                        "newEnd": new_start + max(new_count, 1) - 1,
                    }
                )
    return result


def w15_changed_files():
    tracked = run(["git", "diff", "--cached", "--name-only", BASE, "--"]).stdout.splitlines()
    untracked = run(["git", "ls-files", "--others", "--exclude-standard"]).stdout.splitlines()
    ignored = {
        "verification/arena-w15-capability-continuation-2026-12-14/W15_CHANGES.patch",
        "verification/arena-w15-capability-continuation-2026-12-14/manifest.json",
        "verification/arena-w15-capability-continuation-2026-12-14/results/pr-intersections.json",
        "verification/arena-w15-capability-continuation-2026-12-14/results/check-summary.json",
        "verification/arena-w15-capability-continuation-2026-12-14/results/patch-verify.json",
    }
    return sorted((set(tracked) | set(untracked)) - ignored)


def w15_hunks(path):
    patch = run(["git", "diff", "--cached", "-U0", BASE, "--", path], check=False).stdout
    ranges = []
    for line in patch.splitlines():
        m = HUNK.match(line)
        if m:
            start, count = int(m.group(3)), int(m.group(4) or 1)
            ranges.append({"header": line, "start": start, "end": start + max(count, 1) - 1})
    return ranges


def pr_local_patch(pr, w15_files):
    """Concrete PR diff on W15 paths, reconstructed from fetched Git objects."""
    result = run(
        [
            "git", "diff", "--binary", "--full-index", "--no-renames",
            pr["base"]["sha"], pr["head"]["sha"], "--", *w15_files,
        ],
        check=False,
    )
    return result.stdout, result.returncode, result.stderr.strip()[-500:]


def ranges_overlap(a, b):
    return a["start"] <= b["end"] and b["start"] <= a["end"]


def conflict_markers(path: Path):
    """Return marker lines and full <<<<<<< ... >>>>>>> regions in a file."""
    markers, regions = [], []
    if not path.is_file():
        return markers, regions
    start = None
    for i, line in enumerate(path.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
        if line.startswith("<<<<<<<"):
            markers.append(i)
            start = i
        elif line.startswith(("=======", ">>>>>>>")):
            markers.append(i)
        if line.startswith(">>>>>>>") and start is not None:
            regions.append({"start": start, "end": i})
            start = None
    return markers, regions


def collect_conflicts(wt: Path, paths):
    lines, regions = {}, {}
    for path in paths:
        f = wt / path
        marker_lines, conflict_regions = conflict_markers(f)
        lines[path] = marker_lines
        regions[path] = conflict_regions
    return lines, regions


def empty_apply(note):
    return subprocess.CompletedProcess(args=[], returncode=0, stdout="", stderr=note)


def main():
    prs = open_prs()
    ensure_pr_objects(prs)
    w15_files = w15_changed_files()
    w15_hunk_map = {p: w15_hunks(p) for p in w15_files}

    with tempfile.TemporaryDirectory(prefix="arena-w15-pr-check-") as td:
        tmp = Path(td)
        wt = tmp / "wt"
        w15_patch = tmp / "w15.patch"
        diff = run(
            [
                "git", "diff", "--cached", "--binary", "--full-index", BASE, "--", ".",
                ":(exclude)verification/arena-w15-capability-continuation-2026-12-14/W15_CHANGES.patch",
                ":(exclude)verification/arena-w15-capability-continuation-2026-12-14/manifest.json",
                ":(exclude)verification/arena-w15-capability-continuation-2026-12-14/results/pr-intersections.json",
                ":(exclude)verification/arena-w15-capability-continuation-2026-12-14/results/check-summary.json",
                ":(exclude)verification/arena-w15-capability-continuation-2026-12-14/results/patch-verify.json",
            ]
        ).stdout
        w15_patch.write_text(diff, encoding="utf-8")
        run(["git", "worktree", "add", "--detach", str(wt), BASE], check=False)
        results = []
        for pr in prs:
            number = pr["number"]
            patch_text, patch_rc, patch_error = pr_local_patch(pr, w15_files)
            hunks = parse_hunks(patch_text)
            intersection_paths = sorted(set(hunks) & set(w15_files))
            intersections = []
            for path in intersection_paths:
                pr_ranges = hunks[path]
                w15_ranges = w15_hunk_map.get(path, [])
                numeric_overlap = any(
                    ranges_overlap({"start": p["oldStart"], "end": p["oldEnd"]}, w)
                    for p in pr_ranges for w in w15_ranges
                )
                intersections.append(
                    {
                        "file": path,
                        "prHunks": pr_ranges,
                        "w15Hunks": w15_ranges,
                        "numericRangeOverlap": numeric_overlap,
                    }
                )

            pr_patch_path = tmp / f"pr-{number}.patch"
            if patch_text.strip():
                pr_patch_path.write_text(patch_text, encoding="utf-8")

            # Baseline: exact W15 base without W15 changes. This identifies
            # conflict regions already caused by pre-existing versus open PRs.
            run(["git", "-C", str(wt), "reset", "--hard", BASE], check=False)
            run(["git", "-C", str(wt), "clean", "-fd"], check=False)
            if patch_text.strip():
                baseline_applied = run(
                    ["git", "-C", str(wt), "apply", "--3way", str(pr_patch_path)], check=False
                )
            else:
                baseline_applied = empty_apply("no intersecting PR hunks")
            baseline_lines, baseline_regions = collect_conflicts(wt, intersection_paths)

            # W15 tree: apply W15 patch and stage it so --3way uses the index.
            run(["git", "-C", str(wt), "reset", "--hard", BASE], check=False)
            run(["git", "-C", str(wt), "clean", "-fd"], check=False)
            run(["git", "-C", str(wt), "apply", str(w15_patch)], check=False)
            run(["git", "-C", str(wt), "add", "-A"], check=False)
            if patch_text.strip():
                applied = run(
                    ["git", "-C", str(wt), "apply", "--3way", str(pr_patch_path)], check=False
                )
            else:
                applied = empty_apply("no intersecting PR hunks")
            conflict_lines, conflict_regions = collect_conflicts(wt, intersection_paths)

            conflict_within_w15 = False
            pre_existing_overlap = []
            w15_specific_conflicts = []
            for item in intersections:
                path = item["file"]
                for w in item["w15Hunks"]:
                    expanded = {"start": w["start"] - 5, "end": w["end"] + 5}
                    for region in conflict_regions.get(path, []):
                        if not ranges_overlap(expanded, region):
                            continue
                        baseline_match = next(
                            (b for b in baseline_regions.get(path, []) if ranges_overlap(expanded, b)),
                            None,
                        )
                        record = {
                            "file": path,
                            "w15Hunk": w,
                            "conflictRegion": region,
                            "baselineConflictRegion": baseline_match,
                        }
                        if baseline_match:
                            pre_existing_overlap.append(record)
                        else:
                            conflict_within_w15 = True
                            w15_specific_conflicts.append(record)

            results.append(
                {
                    "number": number,
                    "title": pr["title"],
                    "headRef": pr["head"]["ref"],
                    "baseRef": pr["base"]["ref"],
                    "baseSha": pr["base"]["sha"],
                    "headSha": pr["head"]["sha"],
                    "prPatchSource": "local git diff baseSha..headSha limited to W15 paths; GitHub PR diff API size limit avoided",
                    "prPatchBytes": len(patch_text.encode("utf-8")),
                    "prPatchRc": patch_rc,
                    "prPatchErrorTail": patch_error,
                    "intersectionFiles": intersection_paths,
                    "intersections": intersections,
                    "baselineThreeWayApplyRc": baseline_applied.returncode,
                    "threeWayApplyRc": applied.returncode,
                    "threeWayApplyErrorTail": applied.stderr.strip()[-500:],
                    "baselineConflictMarkerLines": baseline_lines,
                    "baselineConflictRegions": baseline_regions,
                    "conflictMarkerLines": conflict_lines,
                    "conflictRegions": conflict_regions,
                    "preExistingConflictRegionOverlap": pre_existing_overlap,
                    "w15SpecificConflictRegions": w15_specific_conflicts,
                    "conflictWithinW15Hunks": conflict_within_w15,
                }
            )
        run(["git", "worktree", "remove", "--force", str(wt)], check=False)

    ok = all(
        r["prPatchRc"] == 0
        and not any(x["numericRangeOverlap"] for x in r["intersections"])
        and not r["conflictWithinW15Hunks"]
        for r in results
    )
    out = {
        "schemaVersion": "2026-12-14-w15-pr-intersections-1",
        "w15BaseHead": BASE,
        "repository": REPO,
        "openPrCount": len(prs),
        "w15ChangedFileCount": len(w15_files),
        "w15ChangedFiles": w15_files,
        "method": "Fetch all open-PR heads; reconstruct each PR diff locally from exact base/head SHAs limited to W15 paths; parse hunk headers and compare numeric ranges. In a temporary W15-base worktree, apply each intersecting PR patch twice with git apply --3way: first without W15 changes to identify pre-existing conflict regions, then with the W15 patch staged. A conflict region overlapping a W15 hunk is W15-specific only when the baseline has no corresponding region. Local Git objects avoid GitHub's large-PR diff API limit.",
        "ok": ok,
        "pulls": results,
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"ok": ok, "openPrCount": len(prs), "w15ChangedFileCount": len(w15_files), "out": str(OUT)}, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
