#!/usr/bin/env python3
"""Apply the self-excluded W17 patch to a clean W16 base worktree and compare bytes."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w17_common import (  # noqa: E402
    BASE, PATCH_REL, ROOT, SELF_EXCLUDED, changed_files, sha256, write_receipt,
)


def main() -> int:
    patch = ROOT / PATCH_REL
    if not patch.is_file():
        raise SystemExit(f"missing patch: {patch}")
    changed = changed_files()
    comparable = [p for p in changed if p not in SELF_EXCLUDED]
    problems, mismatches = [], []
    with tempfile.TemporaryDirectory(prefix="arena-w17-patch-") as td:
        wt = Path(td) / "wt"
        subprocess.run(["git", "-C", str(ROOT), "worktree", "add", "--detach", str(wt), BASE], capture_output=True, check=False)
        check = subprocess.run(["git", "-C", str(wt), "apply", "--check", str(patch)], text=True, capture_output=True, check=False)
        applied = subprocess.run(["git", "-C", str(wt), "apply", str(patch)], text=True, capture_output=True, check=False) if check.returncode == 0 else None
        for rel in comparable:
            a, b = ROOT / rel, wt / rel
            if not a.is_file() and not b.is_file():
                continue
            if not a.is_file() or not b.is_file() or a.read_bytes() != b.read_bytes():
                mismatches.append({"file": rel, "sourceSha256": sha256(a), "appliedSha256": sha256(b)})
        subprocess.run(["git", "-C", str(ROOT), "worktree", "remove", "--force", str(wt)], capture_output=True, check=False)
    if check.returncode != 0:
        problems.append("git apply --check failed: " + check.stderr.strip()[-500:])
    if applied and applied.returncode != 0:
        problems.append("git apply failed: " + applied.stderr.strip()[-500:])
    if mismatches:
        problems.append(f"{len(mismatches)} byte mismatches after clean-base apply")
    result = {
        "schemaVersion": "2026-12-14-w17-patch-verify-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if not problems else "PARTIAL",
        "baseHead": BASE,
        "patch": PATCH_REL,
        "patchSha256": sha256(patch),
        "patchBytes": patch.stat().st_size,
        "changedFileCount": len(changed),
        "comparableFileCount": len(comparable),
        "selfExcluded": sorted(SELF_EXCLUDED),
        "applyCheckReturnCode": check.returncode,
        "applyReturnCode": applied.returncode if applied else None,
        "mismatches": mismatches,
        "problems": problems,
    }
    write_receipt("patch-verify.json", result)
    print(json.dumps({"status": result["status"], "comparableFileCount": len(comparable), "mismatches": len(mismatches), "patchBytes": result["patchBytes"]}, ensure_ascii=False))
    return 0 if not problems else 1


if __name__ == "__main__":
    raise SystemExit(main())
