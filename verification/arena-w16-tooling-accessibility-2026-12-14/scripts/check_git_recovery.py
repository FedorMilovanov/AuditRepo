#!/usr/bin/env python3
"""W16 reset-recovery boundary probe in an owned temporary Git repository.

A staged-but-uncommitted blob is recovered after `git reset --hard`; an
unstaged untracked file is shown not to be recoverable from the object store.
The probe never touches the AuditRepo working tree or remote refs.
"""
from __future__ import annotations

import json
import subprocess
import tempfile
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
PKG = Path(__file__).resolve().parents[1]
RESULTS = PKG / "results"
STAGED_CONTENT = "w16-staged-recovered\n"
UNSTAGED_CONTENT = "w16-unstaged-not-recoverable\n"


def now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def git(repo: Path, *args: str) -> subprocess.CompletedProcess[str]:
    return subprocess.run(["git", "-C", str(repo), *args], text=True, capture_output=True)


def main() -> int:
    with tempfile.TemporaryDirectory(prefix="arena-w16-git-recovery-") as td:
        repo = Path(td) / "repo"
        repo.mkdir()
        steps = []
        def step(label, *args, check=True):
            p = git(repo, *args)
            steps.append({"label": label, "args": list(args), "returncode": p.returncode,
                           "stdoutTail": p.stdout[-500:], "stderrTail": p.stderr[-500:]})
            if check and p.returncode != 0:
                raise SystemExit(f"git step failed: {label}: {p.stderr}")
            return p

        step("init", "init", "-q")
        step("config-name", "config", "user.name", "W16 Probe")
        step("config-email", "config", "user.email", "w16-probe@example.invalid")
        (repo / "base.txt").write_text("base\n", encoding="utf-8")
        step("add-base", "add", "base.txt")
        step("commit-base", "commit", "-q", "-m", "base")
        base_sha = step("rev-parse", "rev-parse", "HEAD").stdout.strip()

        (repo / "staged-lost.txt").write_text(STAGED_CONTENT, encoding="utf-8")
        step("add-staged", "add", "staged-lost.txt")
        blob_sha = step("hash-object", "hash-object", "staged-lost.txt").stdout.strip()
        (repo / "unstaged-lost.txt").write_text(UNSTAGED_CONTENT, encoding="utf-8")
        unstaged_blob_sha = step("hash-object", "hash-object", "unstaged-lost.txt").stdout.strip()

        step("reset-hard", "reset", "--hard", base_sha)
        # `reset --hard` does not delete untracked files; remove this one
        # explicitly to model a genuinely lost untracked file.
        (repo / "unstaged-lost.txt").unlink()
        steps.append({"label": "remove-untracked", "args": ["rm", "unstaged-lost.txt"], "returncode": 0,
                       "stdoutTail": "", "stderrTail": ""})
        fsck = step("fsck", "fsck", "--unreachable", "--no-reflogs", check=False)
        recovered = step("cat-file", "cat-file", "-p", blob_sha, check=False)
        unstaged_probe = step("cat-file-unstaged", "cat-file", "-e", unstaged_blob_sha, check=False)

        staged_visible = blob_sha in fsck.stdout
        content_match = recovered.returncode == 0 and recovered.stdout == STAGED_CONTENT
        unstaged_absent = unstaged_probe.returncode != 0
        checks = {
            "stagedBlobListedByFsck": staged_visible,
            "stagedBytesRecovered": content_match,
            "unstagedBlobAbsentFromObjectStore": unstaged_absent,
            "stagedFileRemovedFromWorktree": not (repo / "staged-lost.txt").exists(),
            "unstagedFileRemovedFromWorktree": not (repo / "unstaged-lost.txt").exists(),
        }
        receipt = {
            "schemaVersion": "2026-12-14-w16-git-recovery-1",
            "status": "VERIFIED_SESSION_SPECIFIC" if all(checks.values()) else "PARTIAL",
            "generatedAt": now(),
            "scope": "temporary local Git repository; no AuditRepo mutation, remote ref, force-push or global clean",
            "gitVersion": step("version", "--version").stdout.strip(),
            "baseCommit": base_sha,
            "stagedBlobSha": blob_sha,
            "unstagedBlobShaProbe": unstaged_blob_sha,
            "recoveredContent": recovered.stdout,
            "checks": checks,
            "steps": steps,
            "limits": "Staged-but-uncommitted blobs can be recovered only while they remain in the local object store; garbage collection, a fresh clone or an unstaged untracked file remove that route. Prefer verified remote refs and exact patch transfer.",
        }
    RESULTS.mkdir(parents=True, exist_ok=True)
    (RESULTS / "git-recovery.json").write_text(
        json.dumps(receipt, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print(json.dumps({"status": receipt["status"], "checks": checks}, ensure_ascii=False))
    return 0 if receipt["status"] == "VERIFIED_SESSION_SPECIFIC" else 1


if __name__ == "__main__":
    raise SystemExit(main())
