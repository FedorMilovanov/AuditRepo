#!/usr/bin/env python3
"""Aggregate W15 checker outputs into one compact, self-excluded summary.

This runs before the manifest exists. verify_receipts.py is run separately
after build_manifest.py, because it validates the manifest itself.
"""
from __future__ import annotations

import json
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "c9354a4309f0e7368c7305a7f550e6e7b3793d24"


def run(args, cwd=ROOT):
    return subprocess.run(args, cwd=cwd, text=True, capture_output=True)


def load(rel):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def main() -> int:
    # check_links.py resolves the Master Prompt link to this file before the
    # final manifest is generated. A temporary placeholder keeps that link
    # valid; build_manifest.py replaces it later in the same wave.
    manifest_path = PKG / "manifest.json"
    if not manifest_path.exists():
        manifest_path.write_text(json.dumps({"schemaVersion": "2026-12-14-w15-manifest-placeholder", "status": "PENDING", "note": "placeholder before build_manifest.py"}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    pr = load(f"{PKG_REL}/results/pr-intersections.json")
    patch = load(f"{PKG_REL}/results/patch-verify.json")
    replay = load(f"{PKG_REL}/results/clean-replay.json")
    provenance = load(f"{PKG_REL}/results/package-provenance.json")
    drive = load(f"{PKG_REL}/results/drive-surfaces.json")
    links = run(["python3", f"{PKG_REL}/check_links.py"])
    drive_check = run(["python3", f"{PKG_REL}/scripts/check_drive_surfaces.py"])
    validator = run(["python3", "scripts/validate_audit_repo.py"])
    whitespace = run(["git", "diff", "--cached", "--check", "--", ".", f":(exclude){PKG_REL}/W15_CHANGES.patch"])
    status = run(["git", "status", "--short"])
    patch_file = ROOT / PKG_REL / "W15_CHANGES.patch"
    checks = {
        "pr_hunk_ownership": bool(pr.get("ok")) and sum(x["numericRangeOverlap"] for r in pr["pulls"] for x in r["intersections"]) == 0 and sum(len(r["w15SpecificConflictRegions"]) for r in pr["pulls"]) == 0,
        "patch_apply": patch.get("status") == "VERIFIED_SESSION_SPECIFIC" and not patch.get("mismatches") and patch_file.is_file(),
        "clean_replay": replay.get("status") == "VERIFIED_SESSION_SPECIFIC" and replay.get("passed") == replay.get("total") and replay.get("total", 0) >= 20,
        "package_provenance": provenance.get("findings", {}).get("fullChromiumHasBinMembers") is True and provenance.get("findings", {}).get("sixLanguageDataPackages") == 6,
        "drive_evidence": drive.get("status") == "VERIFIED_SESSION_SPECIFIC" and drive_check.returncode == 0 and not (ROOT / "google_drive").exists(),
        "documentation_links": links.returncode == 0,
        "validator_expected_fail": validator.returncode != 0 and "unexpected root directory: tools/" in (validator.stdout + validator.stderr),
        "staged_whitespace": whitespace.returncode == 0,
        "no_drive_content_committed": not (ROOT / "google_drive").exists(),
    }
    summary = {
        "schemaVersion": "2026-12-14-w15-check-summary-1",
        "baseHead": BASE,
        "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
        "ok": all(checks.values()),
        "checks": checks,
        "verifyReceipts": "deferred until manifest exists; run verify_receipts.py after build_manifest.py",
        "validator": {"returnCode": validator.returncode, "outputTail": (validator.stdout + validator.stderr)[-500:]},
        "checkLinks": {"returnCode": links.returncode, "outputTail": links.stdout[-500:]},
        "driveOfflineChecker": {"returnCode": drive_check.returncode, "outputTail": drive_check.stdout[-500:]},
        "gitDiffCheck": {"returnCode": whitespace.returncode, "outputTail": whitespace.stdout[-500:]},
        "gitStatusLines": len(status.stdout.splitlines()),
        "limits": "Local static and replay checks only; connector calls, remote delivery and PR comments are recorded separately.",
    }
    out = PKG / "results" / "check-summary.json"
    out.write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary["ok"] else 1


if __name__ == "__main__":
    raise SystemExit(main())
