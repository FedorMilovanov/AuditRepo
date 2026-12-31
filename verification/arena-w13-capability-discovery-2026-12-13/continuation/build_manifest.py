#!/usr/bin/env python3
"""Generate the W13 continuation manifest from Git blobs and dated receipts.

The final SHA-256 of the manifest and its self-excluded patch is deliberately
null: neither artifact can contain its own final bytes reproducibly.
"""
from __future__ import annotations
import hashlib
import json
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parent
PKG_REL = PKG.relative_to(ROOT).as_posix()
BASE = "0efb1d3d126837c02f0d351f8d0d4d986bc3edfd"
PATCH_REL = f"{PKG_REL}/CONTINUATION_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"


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
    tracked = git("diff", "--name-only", BASE, "--", PKG_REL).stdout.splitlines()
    untracked = git("ls-files", "--others", "--exclude-standard", "--", PKG_REL).stdout.splitlines()
    # The manifest and the self-excluded patch are part of the delivery even
    # when one or both do not exist yet at manifest-generation time.
    return sorted(set(tracked) | set(untracked) | {MANIFEST_REL, PATCH_REL, INTERSECTIONS_REL})


def load(rel):
    return json.loads((PKG / rel).read_text(encoding="utf-8"))


def main():
    paths = changed_files()
    rows = []
    for rel in paths:
        src_blob, src_sha = source_blob(rel)
        self_ref = rel in {PATCH_REL, MANIFEST_REL}
        rows.append({
            "path": rel,
            "action": "modified" if src_blob else "added",
            "sourceGitBlobSha": src_blob,
            "sourceSha256": src_sha,
            "finalGitBlobSha": None if self_ref else blob_sha(rel),
            "finalSha256": None if self_ref else sha256(ROOT / rel),
            "openPrIntersections": [],
        })
    cap = load("results/capability-map.json")
    prov = load("results/provenance.json")
    intersections = load("results/pr-intersections.json")
    scripts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "scripts").iterdir() if p.is_file())
    receipts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "results").rglob("*") if p.is_file())
    manifest = {
        "schemaVersion": "2026-12-13-w13-cont-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Additive W13 continuation: approved-source portable toolchains, WebGPU/DjVu/PDF/Pandoc smokes, CPython header recovery and provenance; no CORE rewrite, no validator/workflow edits and no new PR.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9",
        "actualMainHead": git("rev-parse", "origin/main").stdout.strip(),
        "w13FinalHead": BASE,
        "continuationBaseHead": BASE,
        "delivery": "workspace package prepared; final commit/push/readback is recorded in the continuation answer",
        "historicalW13Artifacts": "frozen; manifest.json and W13_CHANGES.patch from the W13 commit are unchanged",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": "repository root",
            "diffCommand": f"git diff --binary --full-index {BASE} -- {PKG_REL} ':(exclude){PATCH_REL}'",
            "selfExcluded": True,
            "selfExclusionReason": "a patch cannot contain its own final bytes",
            "containsOnlyAgreedNewChanges": True,
            "containsW13CommitHistory": False,
            "patchSha256": None,
        },
        "statusVocabulary": cap["statusVocabulary"],
        "markers": cap["markers"],
        "generalReadiness": "PARTIAL",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "externalGate": "PENDING for independent WebKit point 08",
        "preservedW13States": cap["preservedW13States"],
        "capabilityMap": {
            "path": f"{PKG_REL}/results/capability-map.json",
            "capabilityCount": cap["capabilityCount"],
            "statusCounts": cap["statusCounts"],
        },
        "provenance": {
            "path": f"{PKG_REL}/results/provenance.json",
            "pypiWheelCount": len(prov["pypiWheels"]),
            "npmTarballCount": len(prov["npmTarballs"]),
            "fixtureCount": len(prov["fixtures"]),
            "sessionArtifactsNotDurable": prov["sessionArtifactsNotDurable"],
        },
        "googleDrive": {
            "connected": True,
            "enabledForConversation": False,
            "used": False,
            "instruction": "Turn the app on before use; no new connection needed.",
        },
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "generator": f"{PKG_REL}/check_pr_intersections.py",
            "ok": bool(intersections["ok"]),
            "openPrCount": intersections["openPrCount"],
            "continuationChangedFileCount": intersections["continuationChangedFileCount"],
            "intersectionCount": intersections["intersectionCount"],
        },
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "scripts": scripts,
        "scriptCount": len(scripts),
        "receipts": receipts,
        "receiptCount": len(receipts),
        "validationCommands": [
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/build_manifest.py",
            f"python3 {PKG_REL}/verify_receipts.py",
            "python3 verification/arena-w13-capability-discovery-2026-12-13/check_links.py",
            f"git diff --check {BASE} -- {PKG_REL} ':(exclude){PATCH_REL}'",
            f"git apply --check {PATCH_REL}   # from clean worktree at {BASE}",
            f"git ls-remote origin main arena/c13e3c10-auditrepo",
        ],
        "policy": {
            "approvedHosts": prov["allowedHosts"],
            "noAptSudo": True,
            "noSystemInstall": True,
            "noTlsBypass": True,
            "noUnsafeBrowserFlag": True,
            "noNewActionsRun": True,
            "noSecretsPublished": True,
            "noNewPullRequest": True,
            "isolatedPrefixes": ["/tmp/arena-w13-cont", "/tmp/arena-w13-runtime", "/tmp/arena-w13-smoke"],
            "ignoreScripts": True,
            "sha256BeforeInstall": True,
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "WebKit point 05 stays PARTIAL and point 08 stays PENDING.",
            "Software SwiftShader Vulkan is not hardware GPU or browser WebGPU.",
            "No scanned OCR, DjVu encoding, .NET host, Java compiler, LibreOffice or Poppler CLI was established.",
            "No new PR; CORE, Operating Model, validator, workflows and historical W13 evidence were not edited.",
        ],
    }
    (PKG / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"changedFileCount": len(rows), "scriptCount": len(scripts), "receiptCount": len(receipts), "capabilityCount": cap["capabilityCount"], "prOk": intersections["ok"]}, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
