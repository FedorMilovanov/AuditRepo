#!/usr/bin/env python3
"""Offline integrity check for the exact W57 b9 evidence package.

This reads Git objects only. It performs no network requests, does not launch a
browser, does not need a Product checkout, and writes no files.

Example (use immutable refs from the reconciliation report):
  python3 projects/gb-is-my-strength/reverify/tools/verify_w57_evidence.py \
    --main 951e8c590e468d401fd2b0b128e3b997e92968ba \
    --candidate 3ffbe1c6d7ba200e278faf5678b2474b225f485d
"""
from __future__ import annotations

import argparse
import collections
import hashlib
import json
import subprocess
import sys
from pathlib import PurePosixPath

BUNDLE = "projects/gb-is-my-strength/reverify/evidence/2026-12-10-reader-w57-b9"
MANIFEST = f"{BUNDLE}/evidence-manifest.json"


def git(*args: str) -> bytes:
    return subprocess.check_output(["git", *args])


def commit(ref: str) -> str:
    return git("rev-parse", f"{ref}^{{commit}}").decode().strip()


def tree_blobs(ref: str) -> dict[str, str]:
    result: dict[str, str] = {}
    for row in git("ls-tree", "-r", "-z", "--full-tree", ref).split(b"\0"):
        if not row:
            continue
        header, raw_path = row.split(b"\t", 1)
        fields = header.decode("ascii").split()
        if len(fields) == 3 and fields[1] == "blob":
            result[raw_path.decode("utf-8", "surrogateescape")] = fields[2]
    return result


def blob(ref: str, path: str) -> bytes:
    return git("cat-file", "blob", f"{ref}:{path}")


def checked_report(ref: str, name: str) -> dict:
    value = json.loads(blob(ref, f"{BUNDLE}/{name}"))
    if not isinstance(value, dict):
        raise ValueError(f"Expected JSON object: {name}")
    return value


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--main", required=True, help="immutable AuditRepo main commit/ref")
    parser.add_argument("--candidate", required=True, help="immutable PR #786 commit/ref")
    args = parser.parse_args()
    main_sha = commit(args.main)
    candidate_sha = commit(args.candidate)
    base = git("merge-base", main_sha, candidate_sha).decode().strip()
    ahead_behind = [int(x) for x in git("rev-list", "--left-right", "--count", f"{main_sha}...{candidate_sha}").split()]

    main_tree = tree_blobs(main_sha)
    candidate_tree = tree_blobs(candidate_sha)
    changed = set(git("diff", "--name-only", base, candidate_sha).decode().splitlines())
    main_delta = set(git("diff", "--name-only", base, main_sha).decode().splitlines())
    overlap = sorted(changed & main_delta)
    present = sorted(changed & set(main_tree))
    identical_paths = sorted(p for p in present if candidate_tree[p] == main_tree[p])
    main_blob_paths: dict[str, list[str]] = collections.defaultdict(list)
    for path, oid in main_tree.items():
        main_blob_paths[oid].append(path)
    same_blob_elsewhere = {
        path: main_blob_paths[candidate_tree[path]]
        for path in sorted(changed)
        if candidate_tree[path] in main_blob_paths
    }

    manifest = json.loads(blob(candidate_sha, MANIFEST))
    records = manifest.get("files") if isinstance(manifest, dict) else None
    if not isinstance(records, list):
        raise ValueError("evidence-manifest.json must contain a files array")
    record_paths = [entry.get("path") for entry in records if isinstance(entry, dict)]
    if len(record_paths) != len(records) or len(record_paths) != len(set(record_paths)):
        raise ValueError("manifest paths must be present and unique")
    actual = {
        path[len(BUNDLE) + 1 :]
        for path in candidate_tree
        if path.startswith(BUNDLE + "/") and path != MANIFEST
    }
    missing = sorted(set(record_paths) - actual)
    unlisted = sorted(actual - set(record_paths))
    bad_hashes = []
    total_bytes = 0
    for entry in records:
        rel = entry["path"]
        posix = PurePosixPath(rel)
        if posix.is_absolute() or ".." in posix.parts:
            bad_hashes.append({"path": rel, "error": "unsafe manifest path"})
            continue
        data = blob(candidate_sha, f"{BUNDLE}/{rel}")
        actual_sha = hashlib.sha256(data).hexdigest()
        total_bytes += len(data)
        if len(data) != entry.get("bytes") or actual_sha != entry.get("sha256"):
            bad_hashes.append({"path": rel, "bytes": len(data), "sha256": actual_sha})

    json_paths = sorted(p for p in actual if p.endswith(".json"))
    json_errors = []
    for rel in ["evidence-manifest.json", *json_paths]:
        try:
            json.loads(blob(candidate_sha, f"{BUNDLE}/{rel}"))
        except Exception as exc:  # include parser diagnostics in output
            json_errors.append({"path": rel, "error": str(exc)})

    jpeg_paths = sorted(p for p in actual if p.lower().endswith(".jpg"))
    jpeg_sha: dict[str, list[str]] = collections.defaultdict(list)
    jpeg_signature_errors = []
    for rel in jpeg_paths:
        data = blob(candidate_sha, f"{BUNDLE}/{rel}")
        digest = hashlib.sha256(data).hexdigest()
        jpeg_sha[digest].append(rel)
        if not (data.startswith(b"\xff\xd8") and data.endswith(b"\xff\xd9")):
            jpeg_signature_errors.append(rel)
    duplicate_jpegs = [paths for paths in jpeg_sha.values() if len(paths) > 1]
    snapshot_shape_errors = []
    if len(records) != 87 or len(actual) != 87:
        snapshot_shape_errors.append("expected 87 manifest records and 87 actual non-manifest files")
    if len(json_paths) != 19:
        snapshot_shape_errors.append("expected 19 package JSON files plus the manifest")
    if len(jpeg_paths) != 55 or len(jpeg_sha) != 55:
        snapshot_shape_errors.append("expected 55 unique packaged JPEGs")

    controls = checked_report(candidate_sha, "reader-controls-a11y-browser-contract.json")["summary"]
    series = checked_report(candidate_sha, "series-layout-browser-summary.json")
    targeted = checked_report(candidate_sha, "targeted-breakpoint-quiz-audit.json")["summary"]
    quiz = checked_report(candidate_sha, "series-quiz-handoff-chromium.json")
    visual = checked_report(candidate_sha, "w57-chromium-visual-qa-report.json")
    primary_results = {
        "reader_controls": controls,
        "series_layout": {k: series.get(k) for k in ("total", "passed", "failed")},
        "targeted_audit": targeted,
        "quiz_handoff": {"checks": len(quiz.get("checks", [])), "failures": len(quiz.get("failures", []))},
        "w57_visual": {
            "scenes": len(visual.get("scenes", [])),
            "original_capture_labels": visual.get("captureNormalization", {}).get("originalCaptureLabels"),
            "retained_screenshots": len(visual.get("screenshots", [])),
            "findings": len(visual.get("findings", [])),
            "failures": len(visual.get("failures", [])),
        },
    }

    merge_tree = subprocess.run(
        ["git", "merge-tree", "--write-tree", main_sha, candidate_sha],
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    merge_tree_oid = merge_tree.stdout.decode(errors="replace").splitlines()[0] if merge_tree.returncode == 0 else None
    report = {
        "schema": 1,
        "anchors": {"auditrepo_main": main_sha, "pr786_candidate": candidate_sha, "merge_base": base},
        "ancestry": {"main_ahead": ahead_behind[0], "candidate_ahead": ahead_behind[1]},
        "integration": {
            "candidate_changed_paths": len(changed),
            "main_changed_paths_since_base": len(main_delta),
            "path_overlap": overlap,
            "changed_paths_already_in_main": present,
            "same_path_same_blob": identical_paths,
            "candidate_blobs_found_anywhere_in_main": same_blob_elsewhere,
            "merge_tree_exit": merge_tree.returncode,
            "predicted_merge_tree": merge_tree_oid,
        },
        "bundle": {
            "manifest_records": len(records),
            "actual_non_manifest_files": len(actual),
            "manifest_total_bytes": total_bytes,
            "missing_manifest_paths": missing,
            "unlisted_files": unlisted,
            "hash_or_size_errors": bad_hashes,
            "json_files_including_manifest": len(json_paths) + 1,
            "json_parse_errors": json_errors,
            "jpeg_count": len(jpeg_paths),
            "jpeg_unique_sha256": len(jpeg_sha),
            "snapshot_shape_errors": snapshot_shape_errors,
            "duplicate_jpeg_groups": duplicate_jpegs,
            "jpeg_signature_errors": jpeg_signature_errors,
        },
        "primary_result_summaries": primary_results,
    }
    print(json.dumps(report, ensure_ascii=False, indent=2, sort_keys=True))
    integrity_errors = (
        missing or unlisted or bad_hashes or json_errors or jpeg_signature_errors
        or duplicate_jpegs or snapshot_shape_errors or merge_tree.returncode != 0
    )
    expected_summary_errors = (
        controls.get("checks") != 597 or controls.get("pass") != 597 or controls.get("failures") != 0
        or series.get("total") != 98 or series.get("passed") != 98 or series.get("failed") != 0
        or targeted.get("checks") != 47 or targeted.get("failures") != 0
        or len(quiz.get("checks", [])) != 42 or len(quiz.get("failures", [])) != 0
        or len(visual.get("scenes", [])) != 20 or len(visual.get("screenshots", [])) != 21
        or len(visual.get("findings", [])) != 0 or len(visual.get("failures", [])) != 0
    )
    return 1 if integrity_errors or expected_summary_errors else 0


if __name__ == "__main__":
    sys.exit(main())
