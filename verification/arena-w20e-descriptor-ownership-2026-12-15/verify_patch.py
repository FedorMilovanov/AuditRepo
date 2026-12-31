#!/usr/bin/env python3
"""Apply the self-excluded W20E patch to a clean W20D-base worktree."""
from __future__ import annotations

import json
import subprocess
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w20e_common import (  # noqa: E402
    BASE, PATCH_REL, PATCH_VERIFY_REL, ROOT, SELF_EXCLUDED, sha256,
    write_committed_receipt,
)


def index_entries(repo: Path):
    out = subprocess.check_output(["git", "-C", str(repo), "ls-files", "-s"], text=True)
    entries = {}
    for line in out.splitlines():
        meta, path = line.split("\t", 1)
        mode, blob, stage = meta.split()
        if stage == "0":
            entries[path] = (mode, blob)
    return entries


def main() -> int:
    patch = ROOT / PATCH_REL
    if not patch.is_file():
        raise SystemExit(f"missing patch: {patch}")
    expected = {k: v for k, v in index_entries(ROOT).items() if k not in SELF_EXCLUDED}
    problems, mismatches = [], []
    with tempfile.TemporaryDirectory(prefix="arena-w20e-patch-") as td:
        wt = Path(td) / "wt"
        subprocess.run(["git", "-C", str(ROOT), "worktree", "add", "--detach", str(wt), BASE], capture_output=True, check=False)
        check = subprocess.run(["git", "-C", str(wt), "apply", "--check", str(patch)], text=True, capture_output=True, check=False)
        applied = subprocess.run(["git", "-C", str(wt), "apply", str(patch)], text=True, capture_output=True, check=False) if check.returncode == 0 else None
        if applied and applied.returncode == 0:
            subprocess.run(["git", "-C", str(wt), "add", "-A"], capture_output=True, check=False)
            actual = index_entries(wt)
            for path in sorted(set(expected) | set(actual)):
                if expected.get(path) != actual.get(path):
                    mismatches.append({"file": path, "expected": expected.get(path), "actual": actual.get(path)})
        subprocess.run(["git", "-C", str(ROOT), "worktree", "remove", "--force", str(wt)], capture_output=True, check=False)
    if check.returncode != 0:
        problems.append("git apply --check failed: " + check.stderr.strip()[-500:])
    if applied and applied.returncode != 0:
        problems.append("git apply failed: " + applied.stderr.strip()[-500:])
    if mismatches:
        problems.append(f"{len(mismatches)} full-index mismatches after clean-base apply")
    result = {
        "schemaVersion": "2026-12-15-w20e-patch-verify-1",
        "status": "VERIFIED_SESSION_SPECIFIC" if not problems else "PARTIAL",
        "baseHead": BASE,
        "patch": PATCH_REL,
        "patchSha256": sha256(patch),
        "patchBytes": patch.stat().st_size,
        "expectedIndexEntries": len(expected),
        "selfExcluded": sorted(SELF_EXCLUDED),
        "applyCheckReturnCode": check.returncode,
        "applyReturnCode": applied.returncode if applied else None,
        "mismatches": mismatches,
        "problems": problems,
    }
    write_committed_receipt(PATCH_VERIFY_REL, result)
    print(json.dumps({"status": result["status"], "mismatches": len(mismatches), "patchBytes": result["patchBytes"]}, ensure_ascii=False))
    return 0 if not problems else 1


if __name__ == "__main__":
    raise SystemExit(main())
