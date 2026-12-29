#!/usr/bin/env python3
"""Recompute hunk-level ownership evidence for the W12 integration package.

Read-only with respect to the working branch: it uses gh/GitHub metadata,
a temporary detached worktree at the W12 base, and non-published patch
application to test whether open-PR hunks collide with W12 hunks. It writes
only ``pr-intersections.json`` in this directory.
"""
from __future__ import annotations

import json
import re
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).with_name("pr-intersections.json")
BASE = "0924bfe5bb3a3f8d41d3ad639447c4fe1bc1836e"
REPO = "FedorMilovanov/AuditRepo"
HUNK = re.compile(r"^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@")


def run(args, cwd=ROOT, check=True, text=True):
    return subprocess.run(args, cwd=cwd, text=text, capture_output=True, check=check)


def open_prs():
    return json.loads(run(["gh", "api", f"repos/{REPO}/pulls?state=open&per_page=100"]).stdout)


def pr_patch(number):
    return run(["gh", "pr", "diff", str(number)], check=False).stdout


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
                old_start = int(m.group(1))
                old_count = int(m.group(2) or 1)
                new_start = int(m.group(3))
                new_count = int(m.group(4) or 1)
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


def w12_changed_files():
    tracked = run(["git", "diff", "--name-only", BASE, "--"]).stdout.splitlines()
    untracked = run(["git", "ls-files", "--others", "--exclude-standard"]).stdout.splitlines()
    ignored = {
        "verification/arena-w12-integration/W12_CHANGES.patch",
        "verification/arena-w12-integration/pr-intersections.json",
    }
    return sorted((set(tracked) | set(untracked)) - ignored)


def w12_hunks(path):
    patch = run(["git", "diff", "-U0", BASE, "--", path], check=False).stdout
    ranges = []
    for line in patch.splitlines():
        m = HUNK.match(line)
        if m:
            start = int(m.group(3))
            count = int(m.group(4) or 1)
            ranges.append({"header": line, "start": start, "end": start + max(count, 1) - 1})
    return ranges


def ranges_overlap(a, b):
    return a["start"] <= b["end"] and b["start"] <= a["end"]


def main():
    prs = open_prs()
    w12_files = w12_changed_files()
    w12_hunk_map = {p: w12_hunks(p) for p in w12_files}

    with tempfile.TemporaryDirectory(prefix="arena-w12-pr-check-") as td:
        tmp = Path(td)
        wt = tmp / "wt"
        w12_patch = tmp / "w12.patch"
        # Working-tree W12 patch, excluding the two self-referential artifacts.
        diff = run(
            [
                "git",
                "diff",
                BASE,
                "--",
                ".",
                ":(exclude)verification/arena-w12-integration/W12_CHANGES.patch",
                ":(exclude)verification/arena-w12-integration/pr-intersections.json",
            ]
        ).stdout
        w12_patch.write_text(diff, encoding="utf-8")
        run(["git", "worktree", "add", "--detach", str(wt), BASE], check=False)
        results = []
        for pr in prs:
            number = pr["number"]
            patch_text = pr_patch(number)
            hunks = parse_hunks(patch_text)
            intersections = []
            for path in sorted(set(hunks) & set(w12_files)):
                pr_ranges = hunks[path]
                w12_ranges = w12_hunk_map.get(path, [])
                numeric_overlap = any(
                    ranges_overlap({"start": p["oldStart"], "end": p["oldEnd"]}, w)
                    for p in pr_ranges
                    for w in w12_ranges
                )
                intersections.append(
                    {
                        "file": path,
                        "prHunks": pr_ranges,
                        "w12Hunks": w12_ranges,
                        "numericRangeOverlap": numeric_overlap,
                    }
                )

            run(["git", "-C", str(wt), "reset", "--hard", BASE], check=False)
            run(["git", "-C", str(wt), "clean", "-fd"], check=False)
            run(["git", "-C", str(wt), "apply", str(w12_patch)], check=False)
            pr_patch_path = tmp / f"pr-{number}.patch"
            pr_patch_path.write_text(patch_text, encoding="utf-8")
            applied = run(["git", "-C", str(wt), "apply", "--3way", str(pr_patch_path)], check=False)
            conflict_lines = {}
            conflict_within_w12 = False
            for item in intersections:
                path = item["file"]
                f = wt / path
                markers = []
                if f.is_file():
                    for i, line in enumerate(f.read_text(encoding="utf-8", errors="replace").splitlines(), 1):
                        if line.startswith(("<<<<<<<", "=======", ">>>>>>>")):
                            markers.append(i)
                conflict_lines[path] = markers
                for marker in markers:
                    for w in item["w12Hunks"]:
                        # Tolerate small line shifts caused by PR hunks earlier in the file.
                        if w["start"] - 5 <= marker <= w["end"] + 5:
                            conflict_within_w12 = True
            results.append(
                {
                    "number": number,
                    "title": pr["title"],
                    "headRef": pr["head"]["ref"],
                    "baseRef": pr["base"]["ref"],
                    "intersectionFiles": [x["file"] for x in intersections],
                    "intersections": intersections,
                    "threeWayApplyRc": applied.returncode,
                    "threeWayApplyErrorTail": applied.stderr.strip()[-500:],
                    "conflictMarkerLines": conflict_lines,
                    "conflictWithinW12Hunks": conflict_within_w12,
                }
            )
        run(["git", "worktree", "remove", "--force", str(wt)], check=False)

    ok = all(
        not any(x["numericRangeOverlap"] for x in r["intersections"])
        and not r["conflictWithinW12Hunks"]
        for r in results
    )
    out = {
        "schemaVersion": "2026-12-13-w12-2",
        "w12BaseHead": BASE,
        "repository": REPO,
        "openPrCount": len(prs),
        "w12ChangedFileCount": len(w12_files),
        "w12ChangedFiles": w12_files,
        "method": "Parse open-PR and W12 hunk headers; compare numeric ranges; apply each open-PR patch with git apply --3way to a temporary W12-base worktree and check conflict markers against W12 hunk ranges. PR hunk line numbers are relative to each PR's own base, so three-way application is authoritative.",
        "ok": ok,
        "pulls": results,
    }
    OUT.write_text(json.dumps(out, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"ok": ok, "openPrCount": len(prs), "w12ChangedFileCount": len(w12_files), "out": str(OUT)}, indent=2))
    return 0 if ok else 1


if __name__ == "__main__":
    raise SystemExit(main())
