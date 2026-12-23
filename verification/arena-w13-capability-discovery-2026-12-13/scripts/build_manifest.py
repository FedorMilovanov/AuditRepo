#!/usr/bin/env python3
"""Generate the W13 integration manifest from Git blobs and dated receipts.

Read-only with respect to GitHub and the environment: it computes SHA-256 and
Git blob IDs from local files, reads hunk evidence, capability/tool catalogs and
CI metadata, and writes only ``manifest.json``. It deliberately leaves the final
SHA-256 of the manifest and W13 patch null because neither artifact can contain
its own final bytes reproducibly.
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = ROOT / "verification/arena-w13-capability-discovery-2026-12-13"
BASE = "8808ca9aaf2cb49670c22f130fb8c5702351a917"
PATCH_REL = "verification/arena-w13-capability-discovery-2026-12-13/W13_CHANGES.patch"
INTERSECTIONS_REL = "verification/arena-w13-capability-discovery-2026-12-13/pr-intersections.json"
MANIFEST_REL = "verification/arena-w13-capability-discovery-2026-12-13/manifest.json"


def git(*args: str, text: bool = True) -> subprocess.CompletedProcess:
    return subprocess.run(["git", *args], cwd=ROOT, text=text, capture_output=True, check=True)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str | None:
    return sha256_bytes(path.read_bytes()) if path.is_file() else None


def blob_sha(path: str) -> str | None:
    return git("hash-object", path).stdout.strip() or None


def source_blob(path: str) -> tuple[str | None, str | None]:
    probe = subprocess.run(
        ["git", "rev-parse", f"{BASE}:{path}"], cwd=ROOT, text=True, capture_output=True
    )
    if probe.returncode != 0:
        return None, None
    blob = probe.stdout.strip()
    data = subprocess.run(
        ["git", "show", f"{BASE}:{path}"], cwd=ROOT, capture_output=True, check=True
    ).stdout
    return blob, sha256_bytes(data)


def load(rel: str) -> dict:
    return json.loads((PKG / rel).read_text(encoding="utf-8"))


def changed_files(intersections: dict) -> list[str]:
    files = set(intersections["w13ChangedFiles"])
    files.add(PATCH_REL)
    files.add(INTERSECTIONS_REL)
    files.add(MANIFEST_REL)
    return sorted(files)


def open_pr_map(intersections: dict) -> dict[str, list[int]]:
    result: dict[str, list[int]] = {}
    for pr in intersections["pulls"]:
        for path in pr["intersectionFiles"]:
            result.setdefault(path, []).append(pr["number"])
    return {k: sorted(set(v)) for k, v in result.items()}


def changed_file_rows(paths: list[str], pr_map: dict[str, list[int]]) -> list[dict]:
    rows = []
    for path in paths:
        source_git_blob, source_sha = source_blob(path)
        final_path = ROOT / path
        if path in {PATCH_REL, MANIFEST_REL}:
            final_git_blob = None
            final_sha = None
        else:
            final_git_blob = blob_sha(path) if final_path.is_file() else None
            final_sha = sha256_file(final_path)
        rows.append(
            {
                "path": path,
                "action": "modified" if source_git_blob else "added",
                "sourceGitBlobSha": source_git_blob,
                "sourceSha256": source_sha,
                "finalGitBlobSha": final_git_blob,
                "finalSha256": final_sha,
                "openPrIntersections": pr_map.get(path, []),
                "owner": "see hunkOwnership / open PR intersections",
            }
        )
    return rows


def readme_lines() -> dict[str, int]:
    lines = (ROOT / "README.md").read_text(encoding="utf-8").splitlines()
    out = {}
    for key, needle in {
        "w11LinkLine": "Arena W11+ Capability Expansion (2026-12-13)",
        "w12LinkLine": "Arena W12 Operational Instructions Upgrade (2026-12-13)",
        "w13LinkLine": "Arena W13 Autonomous Capability Discovery (2026-12-13)",
    }.items():
        out[key] = next(i for i, line in enumerate(lines, 1) if needle in line)
    return out


def pr_view(intersections: dict, number: int) -> dict:
    return next(p for p in intersections["pulls"] if p["number"] == number)


def ownership(intersections: dict, cumulative_count: int) -> dict:
    pr608 = pr_view(intersections, 608)
    pr747 = pr_view(intersections, 747)
    pr544 = pr_view(intersections, 544)
    pr761 = pr_view(intersections, 761)
    exact = {
        x["file"]: [h["header"] for h in x["prHunks"]]
        for x in pr608["intersections"]
        if x["file"].startswith("references/")
    }
    implemented = []
    for item in pr608["intersections"]:
        implemented.append(
            {
                "file": item["file"],
                "section": {
                    "references/CAPABILITY_MATRIX.md": "1f",
                    "references/ARENA_DOCUMENTS_PDF_OCR.md": "10",
                    "references/ARENA_HOST_TOOLS_NETWORK.md": "9",
                }.get(item["file"], "appendix"),
                "w13Hunks": item["w13Hunks"],
                "overlap": item["numericRangeOverlap"],
            }
        )
    return {
        "evidence": INTERSECTIONS_REL,
        "generator": "verification/arena-w13-capability-discovery-2026-12-13/check_pr_intersections.py",
        "ok": bool(intersections["ok"]),
        "openPrCount": intersections["openPrCount"],
        "w13ChangedFileCount": intersections["w13ChangedFileCount"],
        "cumulativeW13FileCount": cumulative_count,
        "hunkComparedW13FileCount": intersections["w13ChangedFileCount"],
        "selfReferentialExclusions": [PATCH_REL, INTERSECTIONS_REL],
        "allNumericRangeOverlapsFalse": all(
            not x["numericRangeOverlap"] for p in intersections["pulls"] for x in p["intersections"]
        ),
        "allConflictWithinW13HunksFalse": all(
            not p["conflictWithinW13Hunks"] for p in intersections["pulls"]
        ),
        "threeWayApplyRcInterpretation": "Rc=1 for some PRs reflects conflict regions already present at the W12 base. The checker applies each intersecting PR patch twice with --3way: once without W13 changes and once with the W13 patch staged. PR #544's README region 97-122 exists before W13; with the W13 link it becomes 97-123 but creates no W13-specific conflict. PR #608's host-tools region 10-14 is outside W13 hunk 91-99. Authoritative W13 check: numericRangeOverlap=false and zero w13SpecificConflictRegions.",
        "baselineConflictComparison": {
            "method": "two-pass three-way application from exact W13 base; baseline without W13 patch vs W13 tree with W13 patch staged",
            "preExistingConflictRegionOverlaps": sum(
                len(p.get("preExistingConflictRegionOverlap", [])) for p in intersections["pulls"]
            ),
            "w13SpecificConflictRegions": sum(
                len(p.get("w13SpecificConflictRegions", [])) for p in intersections["pulls"]
            ),
            "pr544": {
                "baselineConflictRegions": pr544["baselineConflictRegions"],
                "w13ConflictRegions": pr544["conflictRegions"],
                "preExistingOverlap": pr544["preExistingConflictRegionOverlap"],
                "w13SpecificConflictRegions": pr544["w13SpecificConflictRegions"],
            },
            "pr608HostToolsConflictOutsideW13Hunk": True,
        },
        "pr608": {
            "baseSha": "f7d8b98cf8d289c349c2b9cb9dde8565ed6db9e8",
            "headSha": "b0e09962dada180a2416d974a1cc6cd0844949cd",
            "exactHunks": exact,
            "implementedNonOverlappingSections": implemented,
            "untouchedPr608Files": [
                "references/ARENA_GIT_WORKFLOW.md",
                "references/ARENA_COLLABORATIVE_WORKFLOW.md",
            ],
            "coordinationComment": "https://github.com/FedorMilovanov/AuditRepo/pull/608#issuecomment-7688796996",
            "w13Scope": "Append-only sections outside exact PR #608 hunks; no workflow proposal was edited.",
        },
        "readme": {
            "pr747Hunks": [h["header"] for x in pr747["intersections"] if x["file"] == "README.md" for h in x["prHunks"]],
            "pr544Hunks": [h["header"] for x in pr544["intersections"] if x["file"] == "README.md" for h in x["prHunks"]],
            **readme_lines(),
            "independent": True,
        },
        "pr761": {
            "title": pr761["title"],
            "headRef": pr761["headRef"],
            "baseRef": pr761["baseRef"],
            "exactHunks": {
                x["file"]: [h["header"] for h in x["prHunks"]]
                for x in pr761["intersections"]
            },
            "w13Scope": "W13 §14 is an append after W12 §13, outside PR #761 hunk @@ -243,19 +243,11 @@; no CORE or VISUAL_LOOP_PROTOCOL.md edit.",
            "untouchedPr761Files": [
                "references/ARENA_CORE_PROMPT.md",
                "references/VISUAL_LOOP_PROTOCOL.md",
            ],
            "threeWayApplyRc": pr761["threeWayApplyRc"],
            "conflictWithinW13Hunks": pr761["conflictWithinW13Hunks"],
        },
    }


def main() -> int:
    intersections = load("pr-intersections.json")
    capability_map = load("results/capability-map.json")
    tool_catalog = load("results/tool-catalog.json")
    ci = load("results/ci.json")
    env = load("results/environment.json")
    paths = changed_files(intersections)
    pr_map = open_pr_map(intersections)
    rows = changed_file_rows(paths, pr_map)

    scripts = sorted(
        str(p.relative_to(ROOT)) for p in (PKG / "scripts").iterdir() if p.is_file()
    )
    receipts = sorted(
        str(p.relative_to(ROOT)) for p in (PKG / "results").rglob("*") if p.is_file()
    )
    json_receipts = [p for p in receipts if p.endswith(".json")]
    latest_run = ci["latestRuns"][0]

    manifest = {
        "schemaVersion": "2026-12-13-w13-1",
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "purpose": "Minimal W13-only integration package after autonomous environment capability discovery; no CORE rewrite, no validator/workflow edits, no 81-commit wholesale merge and no new PR.",
        "repository": "FedorMilovanov/AuditRepo",
        "repositoryOwner": "FedorMilovanov",
        "ownerSource": "OWNER.md",
        "branch": "arena/c13e3c10-auditrepo",
        "branchStatus": "active",
        "baseCommitFromBranchNote": "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9",
        "actualMainHead": "d2f77cbcff483f6c1e547b9bdcccdf037a5f56b9",
        "sourceHead": BASE,
        "w13BaseHead": BASE,
        "delivery": "workspace package prepared; final commit/push/readback is recorded in the W13 final answer",
        "patch": {
            "path": PATCH_REL,
            "relativeTo": BASE,
            "diffCommand": "git diff --binary --full-index 8808ca9aaf2cb49670c22f130fb8c5702351a917 -- . ':(exclude)verification/arena-w13-capability-discovery-2026-12-13/W13_CHANGES.patch'",
            "selfExcluded": True,
            "selfExclusionReason": "A patch cannot reproducibly contain its own final bytes; applying the patch and copying this one artifact recreates the full W13 package.",
            "containsOnlyAgreedNewChanges": True,
            "contains81CommitHistory": False,
        },
        "statusReconciliation": {
            "currentCapabilityStatus": "PARTIAL",
            "applicabilityMarker": "NOT_REQUIRED",
            "externalGateMarker": "PENDING",
            "rule": "Individual session receipts use VERIFIED | VERIFIED_SESSION_SPECIFIC | PARTIAL | BLOCKED | NOT_TESTED | UNSAFE; NOT_REQUIRED is applicability, PENDING is an external owner/second-agent/integrator gate; NOT_REPRODUCIBLE is a failed/contradicted attempt, never automatically BLOCKED.",
            "canonicalSource": "references/ARENA_AGENT_MASTER_PROMPT.md §0.1",
            "generations": ["2026-12-01 Capability Matrix", "Environment Guide readiness/evidence states", "W11+ receipts and strict re-audit", "W12 integration", "W13 dated session research"],
        },
        "capabilityStatus": "PARTIAL",
        "capabilityMap": {
            "path": "verification/arena-w13-capability-discovery-2026-12-13/results/capability-map.json",
            "capabilityCount": capability_map["capabilityCount"],
            "statusCounts": capability_map["statusCounts"],
        },
        "toolCatalog": {
            "path": "verification/arena-w13-capability-discovery-2026-12-13/results/tool-catalog.json",
            "runtimeManagerArtifacts": len(tool_catalog["runtimeManagerArtifacts"]),
            "w13Wheels": len(tool_catalog["w13Wheels"]),
            "w13NpmPackages": len(tool_catalog["w13NpmPackages"]),
            "webkitArchives": len(tool_catalog["webkitArchives"]),
        },
        "externalGate": "PENDING for PR #608 integrator review and independent WebKit point 08",
        "projectAcceptanceScope": "NOT_REQUIRED",
        "googleDrive": {
            "connected": True,
            "enabledForConversation": False,
            "used": False,
            "instruction": "Turn the app on before using connector data; W13 used no connector.",
        },
        "openPrRecheck": {
            "count": intersections["openPrCount"],
            "pulls": [
                {
                    "number": p["number"],
                    "title": p["title"],
                    "headRef": p["headRef"],
                    "baseRef": p["baseRef"],
                    "intersectionFiles": p["intersectionFiles"],
                    "baselineThreeWayApplyRc": p.get("baselineThreeWayApplyRc"),
                    "threeWayApplyRc": p["threeWayApplyRc"],
                    "preExistingConflictRegionOverlapCount": len(p.get("preExistingConflictRegionOverlap", [])),
                    "w13SpecificConflictRegionCount": len(p.get("w13SpecificConflictRegions", [])),
                    "conflictWithinW13Hunks": p["conflictWithinW13Hunks"],
                }
                for p in intersections["pulls"]
            ],
        },
        "hunkOwnership": ownership(intersections, len(paths)),
        "changedFiles": rows,
        "deepAuditMain": {
            "runId": latest_run["id"],
            "workflowName": latest_run["name"],
            "headBranch": latest_run["headBranch"],
            "headSha": latest_run["headSha"],
            "conclusion": latest_run["conclusion"],
            "createdAt": latest_run["createdAt"],
            "updatedAt": latest_run["updatedAt"],
            "jobs": [j["name"] for j in ci["latestRunJobs"]],
            "artifactSizes": {a["name"]: a["sizeInBytes"] for a in ci["latestRunArtifacts"]},
            "rawLogAndArtifactBytes": "BLOCKED",
            "separateInterpretation": "Separate CI event at actual MAIN, not W11+/W12/W13 capability validation or WebKit certification.",
            "evidence": "verification/arena-w13-capability-discovery-2026-12-13/results/ci.json",
        },
        "separations": {
            "constantInstructions": [
                "references/ARENA_AGENT_MASTER_PROMPT.md §0.1",
                "verification/arena-capability-expansion-2026-12-13/RUNTIME_MANAGER.md",
                "focused reference modules",
            ],
            "sessionSpecificFacts": [
                "verification/arena-w13-capability-discovery-2026-12-13/results/environment.json",
                "verification/arena-w13-capability-discovery-2026-12-13/results/hidden-capabilities.json",
                "/tmp/arena-w13-runtime",
                "/home/user/arena-w13-webkit",
                "/home/user/.cache/ms-playwright/ffmpeg-1013/ffmpeg-linux",
            ],
            "datedObservations": json_receipts,
            "experimentalScripts": scripts,
            "evidenceReceipts": receipts,
        },
        "validationCommands": [
            "python3 verification/arena-w13-capability-discovery-2026-12-13/scripts/open_pr_file_map.py",
            "python3 verification/arena-w13-capability-discovery-2026-12-13/check_pr_intersections.py",
            "python3 verification/arena-w13-capability-discovery-2026-12-13/check_links.py",
            "python3 verification/arena-w13-capability-discovery-2026-12-13/scripts/compile_deliverables.py",
            "python3 -m json.tool verification/arena-w13-capability-discovery-2026-12-13/manifest.json >/dev/null",
            "python3 -m json.tool verification/arena-w13-capability-discovery-2026-12-13/results/capability-map.json >/dev/null",
            "python3 -m json.tool verification/arena-w13-capability-discovery-2026-12-13/results/tool-catalog.json >/dev/null",
            "git diff --check 8808ca9aaf2cb49670c22f130fb8c5702351a917..HEAD -- . ':(exclude)verification/arena-w13-capability-discovery-2026-12-13/W13_CHANGES.patch'",
            "git apply --check verification/arena-w13-capability-discovery-2026-12-13/W13_CHANGES.patch   # from clean worktree at W13 base",
            "sha256sum scripts/arena-runtime-manager/runtime-catalog.json",
            "gh api 'repos/FedorMilovanov/AuditRepo/pulls?state=open&per_page=100'",
            "git ls-remote origin main arena/c13e3c10-auditrepo",
            "python3 scripts/validate_audit_repo.py   # expected pre-existing branch FAIL: tools/ not in ALLOWED_ROOT_DIRS; PR #747 owns validator",
        ],
        "policy": {
            "approvedHosts": ["api.github.com", "codeload.github.com", "github.com", "pypi.org", "files.pythonhosted.org", "registry.npmjs.org"],
            "noAptSudo": True,
            "noSystemInstall": True,
            "noTlsBypass": True,
            "noUnsafeBrowserFlag": True,
            "noNewActionsRun": True,
            "noSecretsPublished": True,
            "isolatedPrefixes": True,
            "ignoreScripts": True,
            "sha256BeforeInstall": True,
        },
        "environmentSnapshot": {
            "platform": env["platform"]["system"],
            "kernel": env["platform"]["release"],
            "cpuCount": env["process"]["cpuCount"],
            "cgroupMemoryMax": env["memory"]["cgroupMemoryMax"],
            "uid": env["user"]["uid"],
            "gid": env["user"]["gid"],
        },
        "finalLimitations": [
            "General Arena readiness remains PARTIAL; dated receipts are not a platform guarantee.",
            "Official Playwright Firefox r1572/159.0 remains BLOCKED; vanilla Firefox 60.7 is not a Juggler substitute.",
            "Python C extension remains BLOCKED by missing Python.h; Rust/Go/JVM/.NET and portable debuggers are NOT_TESTED.",
            "WebGPU API was absent in both headless engines; WebGPU compute is NOT_TESTED, not BLOCKED.",
            "No GPU, physical device, headful, screen-reader, print parity, camera/microphone or real-device playback coverage.",
            "DjVu, LibreOffice headless, Poppler CLI, arbitrary scan/handwriting/table OCR, PDF table extraction and connector raw PDF remain NOT_TESTED.",
            "Raw CI job logs and artifact bytes remain BLOCKED; CI metadata was read-only and no new workflow/run was created.",
            "Strict WebKit point 05 remains PARTIAL; point 08 remains an external-gate PENDING. External bwrap is not the browser internal sandbox.",
            "Runtime prefixes, wheelhouse, npm cache, Playwright FFmpeg shim and /home/user/arena-w13-webkit are reconstructible session state, not durable.",
            "Google Drive is connected but off; no connector was used. Turn it on before connector work.",
            "PR #544 has a pre-existing W12-base README conflict region; W13 adds one line inside its 'ours' side and creates no W13-specific conflict, but integrators must still resolve that older PR separately.",
        ],
    }
    (PKG / "manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps({
        "ok": True,
        "changedFiles": len(rows),
        "hunkCompared": intersections["w13ChangedFileCount"],
        "scripts": len(scripts),
        "receipts": len(receipts),
        "capabilityCount": capability_map["capabilityCount"],
    }, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
