#!/usr/bin/env python3
"""Generate the W14 manifest from staged Git blobs and dated receipts.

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
BASE = "c89414221980ccf0f0073c9fa64bf59b1d740856"
PATCH_REL = f"{PKG_REL}/W14_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
FINAL_CHECKS_REL = f"{PKG_REL}/results/final-checks.json"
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
    expected = {MANIFEST_REL, PATCH_REL, INTERSECTIONS_REL, FINAL_CHECKS_REL, PATCH_VERIFY_REL}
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
        self_ref = rel in {PATCH_REL, MANIFEST_REL, FINAL_CHECKS_REL}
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
        "schemaVersion": "2026-12-13-w14-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Additive W14 capability-exhaustion wave: clean-prefix OCR/DjVu recovery, portable runtimes, software Vulkan, resource/parallel measurements, hidden GitHub/Drive surfaces and integration into existing profile instructions; no CORE rewrite, validator/workflow edits or MAIN merge.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "agentName": "Линза-13",
        "ownContribution": "W14 research wave, clean replay, canonical-doc integration and delivery on arena/c13e3c10-auditrepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9",
        "actualMainHead": git("rev-parse", "origin/main").stdout.strip(),
        "w14BaseHead": BASE,
        "historicalW13ContinuationHead": BASE,
        "delivery": "workspace package prepared; final commit/push/readback is recorded in the owner answer",
        "historicalArtifacts": "W11+, W12, W13 historical and W13 continuation packages frozen; no historical manifest, patch or receipt rewritten",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": "repository root",
            "diffCommand": f"git diff --cached --binary --full-index {BASE} -- . ':(exclude){PATCH_REL}' ':(exclude){MANIFEST_REL}' ':(exclude){INTERSECTIONS_REL}' ':(exclude){FINAL_CHECKS_REL}'",
            "selfExcluded": True,
            "selfExclusionReason": "a patch cannot contain its own final bytes; manifest, PR evidence and final checker output are also excluded from the patch",
            "containsOnlyAgreedNewChanges": True,
            "containsW14CommitHistory": False,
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
            "purpose": "agent-name uniqueness fullText probe and large native Doc export_file/read_file_text comparison",
        },
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "generator": f"{PKG_REL}/check_pr_intersections.py",
            "ok": bool(intersections["ok"]),
            "openPrCount": intersections["openPrCount"],
            "w14ChangedFileCount": intersections["w14ChangedFileCount"],
            "intersectionRecords": sum(len(r["intersections"]) for r in intersections["pulls"]),
            "numericRangeOverlaps": sum(x["numericRangeOverlap"] for r in intersections["pulls"] for x in r["intersections"]),
            "w14SpecificConflictRegions": sum(len(r["w14SpecificConflictRegions"]) for r in intersections["pulls"]),
            "coordinationComment": "published to PR #608 after commit/push/readback",
        },
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "scripts": scripts,
        "scriptCount": len(scripts),
        "receipts": receipts,
        "receiptCount": len(receipts),
        "validationCommands": [
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/verify_patch.py",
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
            "isolatedPrefixes": ["/tmp/arena-w14-clean", "/tmp/arena-w14-replay"],
            "ignoreScripts": True,
            "sha256BeforeInstall": True,
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "WebKit point 05 stays PARTIAL and point 08 stays PENDING; W14 WebKit retest NOT_TESTED.",
            "Software SwiftShader Vulkan is not hardware GPU or browser WebGPU.",
            "General noisy-scan/DjVu OCR, portable Firefox/WebKit, hardware GPU and .NET SDK readiness are not VERIFIED.",
            "No MAIN merge; CORE, Operating Model, validator, workflows, README and historical W13 evidence were not edited.",
        ],
    }
    (PKG / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"changedFileCount": len(rows), "scriptCount": len(scripts), "receiptCount": len(receipts), "capabilityCount": cap["capabilityCount"], "prOk": intersections["ok"], "cleanReplay": replay["status"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
