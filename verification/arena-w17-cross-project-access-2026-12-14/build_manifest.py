#!/usr/bin/env python3
"""Generate the W17 manifest from staged Git blobs and dated receipts."""
from __future__ import annotations

import hashlib
import json
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from w17_common import (  # noqa: E402
    BASE, CHECK_SUMMARY_REL, INTERSECTIONS_REL, MAIN_INTEGRATION_REL, MAIN_SHA,
    MANIFEST_REL, OWN_DELIVERY_PR, PATCH_REL, PATCH_VERIFY_REL, PKG, PKG_REL,
    ROOT, SELF_EXCLUDED, changed_files, git, load, sha256,
)

CAPABILITY_REL = f"{PKG_REL}/results/capability-map.json"
COLD_REL = f"{PKG_REL}/results/cross-project-cold-start.json"
DOC_REL = f"{PKG_REL}/results/doc-map-links.json"
LINK_CHECK_REL = f"{PKG_REL}/results/link-check.json"


def source_blob(rel: str):
    probe = subprocess.run(["git", "-C", str(ROOT), "rev-parse", f"{BASE}:{rel}"], text=True, capture_output=True)
    if probe.returncode != 0:
        return None, None
    data = subprocess.check_output(["git", "-C", str(ROOT), "show", f"{BASE}:{rel}"])
    return probe.stdout.strip(), hashlib.sha256(data).hexdigest()


def blob_sha(rel: str):
    return git("hash-object", rel) if (ROOT / rel).is_file() else None


def intersection_map(data):
    result = {}
    for pr in data["pulls"]:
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
        self_ref = rel in SELF_EXCLUDED
        rows.append({
            "path": rel,
            "action": "modified" if src_blob else "added",
            "sourceGitBlobSha": src_blob,
            "sourceSha256": src_sha,
            "finalGitBlobSha": None if self_ref else blob_sha(rel),
            "finalSha256": None if self_ref else sha256(ROOT / rel),
            "externalOpenPrIntersections": imap.get(rel, []),
        })
    cap = load(CAPABILITY_REL)
    cold = load(COLD_REL)
    doc = load(DOC_REL)
    mainint = load(MAIN_INTEGRATION_REL)
    links = load(LINK_CHECK_REL)
    patch = load(PATCH_VERIFY_REL)
    summary = load(CHECK_SUMMARY_REL)
    patch_path = ROOT / PATCH_REL
    scripts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "scripts").iterdir() if p.is_file())
    checkers = sorted(str(p.relative_to(ROOT)) for p in PKG.glob("*.py"))
    receipts = sorted(str(p.relative_to(ROOT)) for p in (PKG / "results").rglob("*") if p.is_file())

    manifest = {
        "schemaVersion": "2026-12-14-w17-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Additive W17 cross-project accessibility wave: one minimal central-tooling pointer in every project DOC_MAP, a fresh project-entrypoint ocr replay, project registry/Guide/README/PROJECT_VALUE navigation, external open-PR ownership recheck and delivery by updating the existing integration PR #762; no CORE/Operating Model/validator/workflow edits, no second PR, no direct MAIN push and no merge.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "agentName": "Линза-13",
        "ownContribution": "W17 cross-project discoverability research, ten minimal DOC_MAP pointers, fresh project-entrypoint replay, evidence package, external PR ownership recheck and one W17 commit updating the existing PR #762",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": MAIN_SHA,
        "actualMainHead": git("rev-parse", "origin/main"),
        "headShaAtPackageBuild": git("rev-parse", "HEAD"),
        "w17BaseHead": BASE,
        "historicalW16Head": BASE,
        "historicalW15Head": "95b5c1275c838ea066e8277760f9db75f11e1bd3",
        "delivery": "same existing delivery PR #762 updated after final W17 commit/push/remote-readback; no second PR, no direct MAIN push, no merge",
        "deliveryPullRequest": OWN_DELIVERY_PR,
        "newPullRequestOpened": False,
        "pullRequestUpdated": True,
        "historicalArtifacts": "W11+, W12, W13 historical, W13 continuation, W14, W15 and W16 packages frozen; no historical manifest, patch or JSON receipt rewritten. W17 only added one W17 section to W11 PROJECT_VALUE.md and minimal pointers to project DOC_MAP files.",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": "repository root",
            "diffCommand": f"git diff --cached --binary --full-index --no-renames {BASE} -- . " + " ".join(f"':(exclude){p}'" for p in sorted(SELF_EXCLUDED)),
            "selfExcluded": True,
            "selfExclusionReason": "a patch cannot contain its own final bytes; manifest, PR evidence, MAIN-integration receipt, check summary and patch-verification output are also excluded",
            "containsOnlyAgreedNewChanges": True,
            "containsW17CommitHistory": False,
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
        "projectDocMapLinks": {"receipt": DOC_REL, "status": doc["status"], "docMapCount": doc["docMapCount"], "ok": doc["ok"]},
        "crossProjectColdStart": {
            "receipt": COLD_REL,
            "status": cold["status"],
            "sourceStagedTreeSha": cold["sourceStagedTreeSha"],
            "entrypoint": cold["entrypoint"],
            "restoreProfile": cold["restoreProfile"],
            "catalogSha256": cold["catalogSha256"],
            "moduleLoadOutput": cold["moduleLoadOutput"],
            "noOldTempPrefix": cold["noOldTempPrefix"],
        },
        "mainIntegration": {
            "receipt": MAIN_INTEGRATION_REL,
            "status": mainint["status"],
            "mainSha": mainint["mainSha"],
            "changedPathCountFromMain": mainint["changedPathCountFromMain"],
            "openDeliveryPrNumbersAtCheck": mainint["openDeliveryPrNumbersAtCheck"],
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
            "enabledForConversation": False,
            "used": False,
            "purpose": "connector was off in this conversation; no Drive call, content or write was used",
        },
        "openPrRecheck": {
            "evidence": INTERSECTIONS_REL,
            "generator": f"{PKG_REL}/check_pr_intersections.py",
            "ok": bool(intersections["ok"]),
            "openPrCount": intersections["openPrCount"],
            "externalOpenPrCount": intersections["externalOpenPrCount"],
            "excludedPrNumbers": intersections["excludedPrNumbers"],
            "w17ChangedFileCount": intersections["w17ChangedFileCount"],
            "intersectionRecords": sum(len(r["intersections"]) for r in intersections["pulls"]),
            "numericRangeOverlaps": sum(x["numericRangeOverlap"] for r in intersections["pulls"] for x in r["intersections"]),
            "w17SpecificConflictRegions": sum(len(r["w17SpecificConflictRegions"]) for r in intersections["pulls"]),
            "coordinationComment": "published to intersecting PRs #544 and #747; PR #608 receives a no-intersection continuity note; PR #762 receives the exact new HEAD readback",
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
            f"python3 {PKG_REL}/scripts/check_doc_map_links.py",
            f"python3 {PKG_REL}/scripts/check_cross_project_cold_start.py",
            f"python3 {PKG_REL}/check_pr_intersections.py",
            f"python3 {PKG_REL}/check_links.py",
            f"python3 {PKG_REL}/scripts/check_main_integration.py",
            f"python3 {PKG_REL}/verify_patch.py",
            f"python3 {PKG_REL}/run_check_summary.py",
            f"python3 {PKG_REL}/build_manifest.py",
            f"python3 {PKG_REL}/verify_receipts.py",
            "python3 scripts/validate_audit_repo.py",
            "python3 scripts/check_artifact_admission.py --changed-paths <main-base..HEAD-paths>",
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
            "noDirectMainPush": True,
            "noWriteCapableMarkdownWorkflow": True,
            "isolatedPrefixes": ["/tmp/arena-w17-cross-project-*", "/tmp/arena-w17-pr-check-*", "/tmp/arena-w17-patch-*"],
            "ignoreScripts": True,
            "sha256BeforeInstall": True,
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not platform guarantees.",
            "WebKit point 05 stays PARTIAL and point 08 stays PENDING; official Playwright Firefox stays BLOCKED; hardware GPU/browser WebGPU and noisy multilingual scans remain NOT_TESTED.",
            "Cross-project replay covered one representative active project DOC_MAP, one ocr profile and one Node module load; the other nine project DOC_MAP files were checked for links and boundaries only.",
            "No project source repository, CI configuration, backlog row, product artifact or acceptance gate was modified.",
            "Exact-head CI and independent integrator review must be repeated after PR #762 receives the W17 HEAD; no merge was performed.",
            "Google Drive was connected but off and was not used; no connector content was committed.",
            "No direct MAIN push, second PR, CORE/Operating Model/validator/workflow edit or write-capable Markdown workflow; open-PR-owned hunks were preserved.",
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
