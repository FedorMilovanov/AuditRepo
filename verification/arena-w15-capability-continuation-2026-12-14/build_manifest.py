#!/usr/bin/env python3
"""Generate the W15 manifest from staged Git blobs and dated receipts.

The manifest and the self-excluded patch cannot contain their own final bytes;
their final SHA-256 fields are therefore null in the manifest itself.
"""
from __future__ import annotations

import hashlib
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "c9354a4309f0e7368c7305a7f550e6e7b3793d24"
PATCH_REL = f"{PKG_REL}/W15_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
CHECK_SUMMARY_REL = f"{PKG_REL}/results/check-summary.json"
PATCH_VERIFY_REL = f"{PKG_REL}/results/patch-verify.json"
CAPABILITY_REL = f"{PKG_REL}/results/capability-map.json"
CLEAN_REBUILD_REL = f"{PKG_REL}/results/clean-rebuild.json"
CLEAN_REPLAY_REL = f"{PKG_REL}/results/clean-replay.json"


def git(*args, text=True):
    return subprocess.run(["git", *args], cwd=ROOT, text=text, capture_output=True, check=True)


def sha256(path: Path):
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.is_file() else None


def blob_sha(rel: str):
    p = ROOT / rel
    return git("hash-object", rel).stdout.strip() if p.is_file() else None


def source_blob(rel: str):
    probe = subprocess.run(["git", "rev-parse", f"{BASE}:{rel}"], cwd=ROOT, text=True, capture_output=True)
    if probe.returncode != 0:
        return None, None
    blob = probe.stdout.strip()
    data = subprocess.run(["git", "show", f"{BASE}:{rel}"], cwd=ROOT, capture_output=True, check=True).stdout
    return blob, hashlib.sha256(data).hexdigest()


def changed_files():
    tracked = git("diff", "--cached", "--name-only", BASE, "--").stdout.splitlines()
    untracked = git("ls-files", "--others", "--exclude-standard").stdout.splitlines()
    expected = {MANIFEST_REL, PATCH_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL, PATCH_VERIFY_REL}
    return sorted(set(tracked) | set(untracked) | expected)


def load(rel):
    return json.loads((ROOT / rel).read_text(encoding="utf-8"))


def intersection_map(intersections):
    result = {}
    for pr in intersections["pulls"]:
        for path in pr["intersectionFiles"]:
            result.setdefault(path, []).append(pr["number"])
    return {k: sorted(v) for k, v in sorted(result.items())}


def main() -> int:
    paths = changed_files()
    intersections = load(INTERSECTIONS_REL)
    imap = intersection_map(intersections)
    rows = []
    for rel in paths:
        src_blob, src_sha = source_blob(rel)
        self_ref = rel in {PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL, PATCH_VERIFY_REL}
        rows.append({
            "path": rel,
            "action": "modified" if src_blob else "added",
            "sourceGitBlobSha": src_blob,
            "sourceSha256": src_sha,
            "finalGitBlobSha": None if self_ref else blob_sha(rel),
            "finalSha256": None if self_ref else sha256(ROOT / rel),
            "openPrIntersections": imap.get(rel, []),
        })
    cap = load(CAPABILITY_REL)
    rebuild = load(CLEAN_REBUILD_REL)
    replay = load(CLEAN_REPLAY_REL)
    scripts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "scripts").iterdir() if p.is_file())
    receipts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "results").rglob("*") if p.is_file())
    patch_path = ROOT / PATCH_REL
    manifest = {
        "schemaVersion": "2026-12-14-w15-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Additive W15 capability-continuation wave: six-language clean-prefix OCR, Google Drive metadata/download/export surfaces, WASI/cross-target objects, portable npm Chromium, npm package provenance, fresh clean replay and integration into existing profile instructions; no CORE rewrite, validator/workflow edits or MAIN merge.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "agentName": "Линза-13",
        "ownContribution": "W15 research wave, clean replay, canonical-doc integration and delivery on arena/c13e3c10-auditrepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9",
        "actualMainHead": git("rev-parse", "origin/main").stdout.strip(),
        "w15BaseHead": BASE,
        "historicalW14Head": BASE,
        "historicalW13ContinuationHead": "c89414221980ccf0f0073c9fa64bf59b1d740856",
        "delivery": "workspace package prepared; final commit/push/readback is recorded in the owner answer",
        "historicalArtifacts": "W11+, W12, W13 historical, W13 continuation and W14 packages frozen; no historical manifest, patch or receipt rewritten",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": "repository root",
            "diffCommand": f"git diff --cached --binary --full-index {BASE} -- . ':(exclude){PATCH_REL}' ':(exclude){MANIFEST_REL}' ':(exclude){INTERSECTIONS_REL}' ':(exclude){CHECK_SUMMARY_REL}' ':(exclude){PATCH_VERIFY_REL}'",
            "selfExcluded": True,
            "selfExclusionReason": "a patch cannot contain its own final bytes; manifest, PR evidence, check summary and patch-verification output are also excluded from the patch",
            "containsOnlyAgreedNewChanges": True,
            "containsW15CommitHistory": False,
            "patchBytes": patch_path.stat().st_size if patch_path.is_file() else None,
            "patchSha256": sha256(patch_path),
        },
        "statusVocabulary": cap["statusVocabulary"],
        "markers": cap["markers"],
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "externalGate": "PENDING for independent WebKit point 08",
        "preservedW13States": cap["preservedW13States"],
        "capabilityMap": {"path": CAPABILITY_REL, "capabilityCount": cap["capabilityCount"], "statusCounts": cap["statusCounts"]},
        "cleanReplay": {
            "rebuildReceipt": CLEAN_REBUILD_REL,
            "replayReceipt": CLEAN_REPLAY_REL,
            "wheelCount": rebuild["wheelCount"],
            "tarballCount": rebuild["tarballCount"],
            "status": replay["status"],
            "passedChecks": replay["passed"],
            "totalChecks": replay["total"],
            "noOldSessionTempPrefix": True,
        },
        "googleDrive": {
            "connected": True,
            "enabledForConversation": True,
            "used": True,
            "purpose": "get_file checksum metadata, download_file exact stored bytes, stored-PDF read_file_text, native Doc PDF/DOCX export_file and local parsing; temporary exports deleted",
        },
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "generator": f"{PKG_REL}/check_pr_intersections.py",
            "ok": bool(intersections["ok"]),
            "openPrCount": intersections["openPrCount"],
            "w15ChangedFileCount": intersections["w15ChangedFileCount"],
            "intersectionRecords": sum(len(r["intersections"]) for r in intersections["pulls"]),
            "numericRangeOverlaps": sum(x["numericRangeOverlap"] for r in intersections["pulls"] for x in r["intersections"]),
            "w15SpecificConflictRegions": sum(len(r["w15SpecificConflictRegions"]) for r in intersections["pulls"]),
            "coordinationComment": "published to intersecting PRs #608 and #761 after commit/push/readback",
        },
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "scripts": scripts,
        "scriptCount": len(scripts),
        "receipts": receipts,
        "receiptCount": len(receipts),
        "validationCommands": [
            f"bash {PKG_REL}/scripts/rebuild_clean_prefix.sh /tmp/arena-w15-replay",
            f"bash {PKG_REL}/scripts/run_all.sh /tmp/arena-w15-replay",
            f"python3 {PKG_REL}/scripts/check_drive_surfaces.py",
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/verify_patch.py",
            f"python3 {PKG_REL}/run_check_summary.py",
            f"python3 {PKG_REL}/build_manifest.py",
            f"python3 {PKG_REL}/verify_receipts.py",
            f"python3 {PKG_REL}/check_links.py",
            "git diff --cached --check -- . ':(exclude)" + PATCH_REL + "'",
            f"git apply --check {PATCH_REL}   # from clean worktree at {BASE}",
            "git ls-remote origin main arena/c13e3c10-auditrepo",
        ],
        "policy": {
            "approvedHosts": ["pypi.org", "files.pythonhosted.org", "registry.npmjs.org", "github.com", "codeload.github.com", "api.github.com"],
            "noAptSudo": True,
            "noSystemInstall": True,
            "noTlsBypass": True,
            "noUnsafeBrowserFlag": True,
            "noNewActionsRun": True,
            "noSecretsPublished": True,
            "noNewPullRequest": True,
            "isolatedPrefixes": ["/tmp/arena-w15-clean", "/tmp/arena-w15-replay"],
            "ignoreScripts": True,
            "sha256BeforeInstall": True,
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "WebKit point 05 stays PARTIAL and point 08 stays PENDING; W15 WebKit retest NOT_TESTED.",
            "Portable npm Chromium 158 launch is session-specific, not Firefox/WebKit, hardware GPU or general browser readiness; SwiftShader WebGL without unsafe flags stayed PARTIAL.",
            "Six-language OCR used clean synthetic single-line fixtures; noisy multilingual scans, handwriting, layout/table fidelity, redaction and general DjVu OCR remain unverified.",
            "Drive connector evidence covers one stored Markdown, one stored PDF and one native Doc with PDF/DOCX exports; connector content is untrusted and no upload/write/permission change was attempted.",
            "Official Playwright Firefox acquisition remains BLOCKED; @sparticuz/firefox and firefox-bin registry lookups returned 404; no blocked CDN, Mozilla or release-asset host was retried.",
            "No MAIN merge; CORE, Operating Model, validator, workflows, README and historical W13/W14 evidence were not edited.",
        ],
    }
    (PKG / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"changedFileCount": len(rows), "scriptCount": len(scripts), "receiptCount": len(receipts), "capabilityCount": cap["capabilityCount"], "prOk": intersections["ok"], "cleanReplay": replay["status"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
