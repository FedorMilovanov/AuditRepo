#!/usr/bin/env python3
"""Check the staged W20D tree against the actual new MAIN without merging."""
from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20d_common import (  # noqa: E402
    BASE, MAIN_INTEGRATION_REL, MAIN_SHA, ROOT, git, run,
    write_committed_receipt,
)


def main() -> int:
    staged_tree = git("write-tree")
    temp_commit = subprocess.check_output(
        ["git", "-C", str(ROOT), "commit-tree", staged_tree, "-p", "HEAD", "-m", "W20D staged tree for merge-tree check"],
        text=True,
    ).strip()
    merge_base = subprocess.check_output(
        ["git", "-C", str(ROOT), "merge-base", temp_commit, "origin/main"], text=True
    ).strip()
    merge_tree = run(["git", "-C", str(ROOT), "merge-tree", "--write-tree", "--messages", temp_commit, "origin/main"])
    merge_lines = merge_tree["stdoutTail"].splitlines()
    merged_tree = merge_lines[0].strip() if merge_lines else None
    counts = git("rev-list", "--left-right", "--count", f"{temp_commit}...origin/main")
    clean = merge_tree["returncode"] == 0 and merged_tree is not None
    main_head = git("rev-parse", "origin/main")
    receipt = {
        "schemaVersion": "2026-12-15-w20d-main-integration-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if clean else "PARTIAL",
        "cleanMergeTree": clean,
        "baseHead": BASE,
        "headAtReceipt": git("rev-parse", "HEAD"),
        "currentMainHead": main_head,
        "expectedMainHead": MAIN_SHA,
        "mainMatchesExpected": main_head == MAIN_SHA,
        "mergeBase": merge_base,
        "stagedTree": staged_tree,
        "temporaryTreeCommit": temp_commit,
        "leftRightCount": counts,
        "mergedTree": merged_tree,
        "mergeTreeReturnCode": merge_tree["returncode"],
        "mergeTreeOutputTail": merge_tree["stdoutTail"],
        "mergeTreeErrorTail": merge_tree["stderrTail"],
        "method": "Create a temporary commit object for the staged W20D tree with parent HEAD; run native git merge-tree --write-tree --messages against origin/main. No merge, rebase, force-push or direct MAIN write is performed. The final W20D commit additionally contains self-excluded W20D-only receipts/manifest that do not exist in MAIN; exact-HEAD merge-tree recheck is performed after the real commit and reported externally, not written into a self-referential receipt.",
        "limits": "A clean merge-tree is not hosted integration CI, independent certification, review or merge approval. Final-tree integration recheck is an external exact-HEAD step.",
    }
    write_committed_receipt(MAIN_INTEGRATION_REL, receipt)
    print(json.dumps({"status": receipt["status"], "mergedTree": merged_tree, "mainHead": main_head, "leftRightCount": counts}, ensure_ascii=False, indent=2))
    return 0 if clean and receipt["mainMatchesExpected"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
