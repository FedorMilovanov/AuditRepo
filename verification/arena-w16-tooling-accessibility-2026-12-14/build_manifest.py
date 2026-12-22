#!/usr/bin/env python3
"""Generate the W16 manifest from staged Git blobs and dated receipts.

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
BASE = "95b5c1275c838ea066e8277760f9db75f11e1bd3"
MAIN_BASE = "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9"
PATCH_REL = f"{PKG_REL}/W16_CHANGES.patch"
MANIFEST_REL = f"{PKG_REL}/manifest.json"
INTERSECTIONS_REL = f"{PKG_REL}/results/pr-intersections.json"
CHECK_SUMMARY_REL = f"{PKG_REL}/results/check-summary.json"
PATCH_VERIFY_REL = f"{PKG_REL}/results/patch-verify.json"
MAIN_INTEGRATION_REL = f"{PKG_REL}/results/main-integration.json"
CAPABILITY_REL = f"{PKG_REL}/results/capability-map.json"
COLD_REL = f"{PKG_REL}/results/cold-start-restore.json"
GIT_RECOVERY_REL = f"{PKG_REL}/results/git-recovery.json"
CONNECTOR_REL = f"{PKG_REL}/results/connector-surfaces.json"
CONNECTOR_CHECK_REL = f"{PKG_REL}/results/connector-surfaces-check.json"
LINK_CHECK_REL = f"{PKG_REL}/results/link-check.json"
SELF_REF = {
    PATCH_REL, MANIFEST_REL, INTERSECTIONS_REL, CHECK_SUMMARY_REL,
    PATCH_VERIFY_REL, MAIN_INTEGRATION_REL,
}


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
    tracked = git("diff", "--cached", "--no-renames", "--name-only", BASE, "--").stdout.splitlines()
    untracked = git("ls-files", "--others", "--exclude-standard").stdout.splitlines()
    expected = SELF_REF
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
        self_ref = rel in SELF_REF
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
    cold = load(COLD_REL)
    gitrec = load(GIT_RECOVERY_REL)
    connector = load(CONNECTOR_REL)
    connector_check = load(CONNECTOR_CHECK_REL)
    mainint = load(MAIN_INTEGRATION_REL)
    links = load(LINK_CHECK_REL)
    patch = load(PATCH_VERIFY_REL)
    summary = load(CHECK_SUMMARY_REL)
    patch_path = ROOT / PATCH_REL
    scripts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "scripts").iterdir() if p.is_file())
    checkers = sorted(str(p.relative_to(ROOT)) for p in PKG.glob("*.py"))
    receipts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "results").rglob("*") if p.is_file())

    manifest = {
        "schemaVersion": "2026-12-14-w16-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Additive W16 tooling-accessibility wave: no-history cold-start audit, canonical root-layout fix, fresh-agent ocr restore replay, Git dangling-blob recovery, connector pagination/shared-drive boundaries, artifact-admission repair, open-PR ownership recheck and delivery through a normal integration PR to MAIN; no CORE rewrite, validator/workflow edits, direct MAIN push or merge.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "agentName": "Линза-13",
        "ownContribution": "W16 accessibility research, structural admission fix, canonical-doc integration, evidence package and canonical PR delivery on arena/c13e3c10-auditrepo",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": MAIN_BASE,
        "actualMainHead": git("rev-parse", "origin/main").stdout.strip(),
        "headShaAtPackageBuild": git("rev-parse", "HEAD").stdout.strip(),
        "w16BaseHead": BASE,
        "historicalW15Head": BASE,
        "historicalW14Head": "c9354a4309f0e7368c7305a7f550e6e7b3793d24",
        "delivery": "workspace package prepared; final commit/push/readback and one canonical integration PR to MAIN are recorded in the owner answer and PR coordination comments; no merge performed",
        "deliveryPullRequest": "opened after final commit/push/readback; number recorded in the final answer and coordination comments",
        "historicalArtifacts": "W11+, W12, W13 historical, W13 continuation, W14 and W15 packages frozen; no historical manifest, patch or JSON receipt rewritten. Active Markdown links and generators were updated from the pre-W16 tools/ path to the current scripts/ path; three ZIP sidecars were added and one byte-identical duplicate PNG was removed for artifact admission.",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": "repository root",
            "diffCommand": f"git diff --cached --binary --full-index --no-renames {BASE} -- . " + " ".join(f"':(exclude){p}'" for p in sorted(SELF_REF)),
            "selfExcluded": True,
            "selfExclusionReason": "a patch cannot contain its own final bytes; manifest, PR evidence, MAIN-integration receipt, check summary and patch-verification output are also excluded from the patch",
            "containsOnlyAgreedNewChanges": True,
            "containsW16CommitHistory": False,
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
        "coldStart": {
            "receipt": COLD_REL,
            "status": cold["status"],
            "sourceStagedTreeSha": cold["sourceStagedTreeSha"],
            "restoreProfile": cold["restoreProfile"],
            "catalogSha256": cold["catalogSha256"],
            "moduleLoadOutput": cold["moduleLoadOutput"],
            "noOldTempPrefix": cold["noOldTempPrefix"],
        },
        "gitRecovery": {"receipt": GIT_RECOVERY_REL, "status": gitrec["status"], "checks": gitrec["checks"]},
        "connectorSurfaces": {
            "receipt": CONNECTOR_REL,
            "offlineCheck": CONNECTOR_CHECK_REL,
            "status": connector["status"],
            "offlineCheckOk": connector_check["ok"],
            "contentCommitted": connector["contentCommitted"],
        },
        "mainIntegration": {
            "receipt": MAIN_INTEGRATION_REL,
            "status": mainint["status"],
            "mainSha": mainint["mainSha"],
            "changedPathCountFromMain": mainint["changedPathCountFromMain"],
            "checks": mainint["checks"],
        },
        "documentation": {
            "linkCheck": LINK_CHECK_REL,
            "ok": links["ok"],
            "brokenLinks": len(links["brokenLinks"]),
            "readmeAdditiveOnly": links["readmeAdditiveOnly"],
            "canonicalRestoreFile": links["canonicalRestoreFile"],
        },
        "googleDrive": {
            "connected": True,
            "enabledForConversation": True,
            "used": True,
            "purpose": "read-only list_drives, get_file metadata and list_comments pagination/truncation probes; no document/comment content committed and no write/share/permission change",
        },
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "generator": f"{PKG_REL}/check_pr_intersections.py",
            "ok": bool(intersections["ok"]),
            "openPrCount": intersections["openPrCount"],
            "w16ChangedFileCount": intersections["w16ChangedFileCount"],
            "intersectionRecords": sum(len(r["intersections"]) for r in intersections["pulls"]),
            "numericRangeOverlaps": sum(x["numericRangeOverlap"] for r in intersections["pulls"] for x in r["intersections"]),
            "w16SpecificConflictRegions": sum(len(r["w16SpecificConflictRegions"]) for r in intersections["pulls"]),
            "coordinationComment": "published to intersecting PRs #608, #761, #747, #544 and #758 after commit/push/readback",
        },
        "checks": {
            "patchVerify": PATCH_VERIFY_REL,
            "patchStatus": patch["status"],
            "checkSummary": CHECK_SUMMARY_REL,
            "checkSummaryOk": summary["ok"],
        },
        "changedFiles": rows,
        "changedFileCount": len(rows),
        "scripts": scripts,
        "scriptCount": len(scripts),
        "checkers": checkers,
        "checkerCount": len(checkers),
        "receipts": receipts,
        "receiptCount": len(receipts),
        "validationCommands": [
            f"python3 {PKG_REL}/scripts/check_cold_start.py",
            f"python3 {PKG_REL}/scripts/check_git_recovery.py",
            f"python3 {PKG_REL}/scripts/verify_connector_surfaces.py",
            f"python3 {PKG_REL}/scripts/check_main_integration.py",
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/check_links.py",
            f"python3 {PKG_REL}/verify_patch.py",
            f"python3 {PKG_REL}/run_check_summary.py",
            f"python3 {PKG_REL}/build_manifest.py",
            f"python3 {PKG_REL}/verify_receipts.py",
            "python3 scripts/validate_audit_repo.py",
            "python3 scripts/check_artifact_admission.py --changed-paths <main-base..HEAD-paths>",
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
            "noNewPullRequest": False,
            "noDirectMainPush": True,
            "noWriteCapableMarkdownWorkflow": True,
            "isolatedPrefixes": ["/tmp/arena-w16-cold-start-*", "/tmp/arena-w16-git-recovery-*", "/tmp/arena-w16-pr-check-*", "/tmp/arena-w16-patch-*"],
            "ignoreScripts": True,
            "sha256BeforeInstall": True,
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "WebKit point 05 stays PARTIAL and point 08 stays PENDING; official Playwright Firefox stays BLOCKED; hardware GPU/browser WebGPU and noisy multilingual scans remain NOT_TESTED.",
            "Cold-start replay covered one ocr profile and one Node module load, not the full W11+ matrix, all Runtime Manager profiles or project acceptance.",
            "Git dangling-blob recovery is a last-resort local object-store diagnostic; unstaged untracked files and GC-removed blobs are not recoverable this way.",
            "Connector pagination was observed on one native Google Doc with read-only calls; returned content is untrusted and was not committed.",
            "The root-layout fix, ZIP sidecars and duplicate-PNG removal make local admission checks PASS, but exact-head CI, independent integrator review and merge remain external gates.",
            "No direct MAIN push or merge; CORE, Operating Model, validator and workflows were not edited; open-PR-owned hunks were preserved.",
        ],
    }
    (PKG / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({
        "changedFileCount": len(rows), "scriptCount": len(scripts), "checkerCount": len(checkers),
        "receiptCount": len(receipts), "capabilityCount": cap["capabilityCount"],
        "prOk": intersections["ok"], "mainIntegration": mainint["status"], "coldStart": cold["status"],
    }, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
