#!/usr/bin/env python3
"""Apply the self-excluded W16 patch to a clean W15 base worktree and compare bytes."""
from __future__ import annotations

import hashlib
import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "95b5c1275c838ea066e8277760f9db75f11e1bd3"
PATCH_REL = f"{PKG_REL}/W16_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
CHECK_SUMMARY_REL = f"{PKG_REL}/results/check-summary.json"
PATCH_VERIFY_REL = f"{PKG_REL}/results/patch-verify.json"
MAIN_INTEGRATION_REL = f"{PKG_REL}/results/main-integration.json"
SELF_EXCLUDED = {
    PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL,
    PATCH_VERIFY_REL, MAIN_INTEGRATION_REL,
}


def run(*args, cwd=ROOT, check=True):
    return subprocess.run(args, cwd=cwd, text=True, capture_output=True, check=check)


def sha256(path: Path) -> str | None:
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


def main() -> int:
    patch = ROOT / PATCH_REL
    if not patch.is_file():
        raise SystemExit(f"missing patch: {patch}")
    changed = sorted(
        set(run("git", "diff", "--cached", "--no-renames", "--name-only", BASE, "--").stdout.splitlines())
        | set(run("git", "ls-files", "--others", "--exclude-standard").stdout.splitlines())
    )
    comparable = [p for p in changed if p not in SELF_EXCLUDED]
    problems = []
    with tempfile.TemporaryDirectory(prefix="arena-w16-patch-") as td:
        wt = Path(td) / "wt"
        run("git", "worktree", "add", "--detach", str(wt), BASE, check=False)
        check = run("git", "-C", str(wt), "apply", "--check", str(patch), check=False)
        applied = run("git", "-C", str(wt), "apply", str(patch), check=False) if check.returncode == 0 else None
        mismatches = []
        for rel in comparable:
            a = ROOT / rel
            b = wt / rel
            if not a.is_file() and not b.is_file():
                continue  # both sides deleted: a clean-base apply preserved the deletion
            if not a.is_file() or not b.is_file() or a.read_bytes() != b.read_bytes():
                mismatches.append({"file": rel, "sourceSha256": sha256(a), "appliedSha256": sha256(b)})
        run("git", "worktree", "remove", "--force", str(wt), check=False)
    if check.returncode != 0:
        problems.append("git apply --check failed: " + check.stderr.strip()[-500:])
    if applied and applied.returncode != 0:
        problems.append("git apply failed: " + applied.stderr.strip()[-500:])
    if mismatches:
        problems.append(f"{len(mismatches)} byte mismatches after clean-base apply")
    result = {
        "schemaVersion": "2026-12-14-w16-patch-verify-1",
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
    (PKG / "results/patch-verify.json").write_text(
        json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps({"status": result["status"], "comparableFileCount": len(comparable), "mismatches": len(mismatches), "patchBytes": result["patchBytes"]}, ensure_ascii=False))
    return 0 if not problems else 1


if __name__ == "__main__":
    raise SystemExit(main())
