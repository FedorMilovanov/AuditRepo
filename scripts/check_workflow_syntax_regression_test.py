#!/usr/bin/env python3
import hashlib
import json
import os
from pathlib import Path
import subprocess
import tempfile

from check_workflow_syntax import (
    check_workflow_file,
    immutable_uses_error,
    strict_history_checkout_error,
    verify_vendor,
)


PIN = "1" * 40


def write_fixture(root: Path, name: str, body: str) -> Path:
    path = root / name
    path.write_text(body, encoding="utf-8")
    return path


def expect_pass(path: Path) -> None:
    errors = check_workflow_file(path)
    assert not errors, f"{path.name} should pass: {errors}"


def expect_fail(path: Path, fragment: str) -> None:
    errors = check_workflow_file(path)
    assert errors, f"{path.name} should fail"
    assert any(fragment in error for error in errors), (fragment, errors)


with tempfile.TemporaryDirectory(prefix="auditrepo-workflow-preflight-") as temp:
    root = Path(temp)
    expect_pass(
        write_fixture(
            root,
            "valid.yml",
            f"""name: valid
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@{PIN}
      - uses: ./.github/actions/local
      - uses: docker://example.invalid/tool@sha256:{'2' * 64}
      - run: |
          python3 - <<'PY'
          replacement = '''
          quoted heredoc remains inside the YAML block
          '''
          PY
""",
        )
    )
    expect_fail(
        write_fixture(
            root,
            "deindented-heredoc.yml",
            """name: exact incident shape
on: push
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - run: |
          python3 - <<'PY'
          replacement = '''
this line escaped the run block
'''
          PY
""",
        ),
        "YAML parse error",
    )
    expect_fail(write_fixture(root, "missing-jobs.yml", "name: missing\non: push\n"), "jobs key")
    expect_fail(write_fixture(root, "empty-jobs.yml", "name: empty\non: push\njobs: {}\n"), "non-empty mapping")
    expect_fail(
        write_fixture(
            root,
            "staged-change-blind-spot.yml",
            """name: staged guard
on: push
jobs:
  check:
    steps:
      - name: Verify clean tracked tree
        run: git diff --exit-code
""",
        ),
        "git diff HEAD --exit-code",
    )
    expect_pass(
        write_fixture(
            root,
            "head-aware-tracked-guard.yml",
            """name: staged-aware guard
on: push
jobs:
  check:
    steps:
      - name: Verify clean tracked tree
        run: git diff HEAD --exit-code
""",
        )
    )
    expect_fail(
        write_fixture(root, "two-documents.yml", "name: one\njobs: {a: {}}\n---\nname: two\njobs: {b: {}}\n"),
        "exactly one YAML document",
    )
    expect_fail(
        write_fixture(root, "mutable-action.yml", "name: mutable\non: push\njobs:\n  test:\n    uses: actions/checkout@v4\n"),
        "full 40-hex commit SHA",
    )
    expect_fail(
        write_fixture(root, "duplicate-jobs.yml", "name: duplicate\non: push\njobs: {a: {}}\njobs: {b: {}}\n"),
        "duplicate mapping key 'jobs'",
    )
    expect_fail(
        write_fixture(
            root,
            "shallow-strict-history.yml",
            """name: shallow strict history
on: push
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@1111111111111111111111111111111111111111
        with:
          fetch-depth: 2
      - run: node scripts/repository_history_forensic_audit.mjs --strict
""",
        ),
        "requires every checkout fetch-depth to be 0",
    )
    expect_pass(
        write_fixture(
            root,
            "full-strict-history.yml",
            """name: full strict history
on: push
jobs:
  audit:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@1111111111111111111111111111111111111111
        with:
          fetch-depth: 0
      - run: node scripts/repository_history_forensic_audit.mjs --strict
""",
        )
    )

    vendor = root / "vendor"
    vendor.mkdir()
    vendored_file = vendor / "parser.py"
    vendored_file.write_text("PINNED = True\n", encoding="utf-8")
    digest = hashlib.sha256(vendored_file.read_bytes()).hexdigest()
    manifest = root / "manifest.json"
    manifest.write_text(
        json.dumps(
            {
                "package": "PyYAML",
                "version": "6.0.3",
                "license": "MIT",
                "files": {"parser.py": digest},
            }
        ),
        encoding="utf-8",
    )
    assert verify_vendor(vendor, manifest) == []
    if os.name != "nt":
        external_manifest = root / "external-manifest.json"
        external_manifest.write_text(manifest.read_text(encoding="utf-8"), encoding="utf-8")
        linked_manifest = root / "linked-manifest.json"
        linked_manifest.symlink_to(external_manifest)
        assert any("pinned vendor manifest must not be a symbolic link" in error
                   for error in verify_vendor(vendor, linked_manifest))
        linked_manifest.unlink()
        linked_manifest.write_bytes(external_manifest.read_bytes())
        assert verify_vendor(vendor, linked_manifest) == []
    vendored_file.write_text("PINNED = False\n", encoding="utf-8")
    assert any("checksum mismatch" in error for error in verify_vendor(vendor, manifest))

    duplicate_top_level = root / "duplicate-top-level.json"
    duplicate_top_level.write_text(
        '{"package":"Other","package":"PyYAML","version":"6.0.3",'
        '"license":"MIT","files":{"parser.py":"' + digest + '"}}',
        encoding="utf-8",
    )
    assert any("duplicate JSON object key 'package'" in error
               for error in verify_vendor(vendor, duplicate_top_level))

    duplicate_file_key = root / "duplicate-file-key.json"
    duplicate_file_key.write_text(
        '{"package":"PyYAML","version":"6.0.3","license":"MIT",'
        '"files":{"parser.py":"' + digest + '","parser.py":"' + digest + '"}}',
        encoding="utf-8",
    )
    assert any("duplicate JSON object key 'parser.py'" in error
               for error in verify_vendor(vendor, duplicate_file_key))

    non_object = root / "non-object.json"
    non_object.write_text("[]", encoding="utf-8")
    assert any("vendor manifest must be a JSON object" in error
               for error in verify_vendor(vendor, non_object))

with tempfile.TemporaryDirectory(prefix="auditrepo-workflow-vendor-symlink-") as temp:
    root = Path(temp)
    vendor = root / "vendor"
    vendor.mkdir()
    external = root / "outside.py"
    external.write_text("PINNED = True\\n", encoding="utf-8")
    link = vendor / "parser.py"
    link.symlink_to(external)
    digest = hashlib.sha256(external.read_bytes()).hexdigest()
    manifest = root / "manifest.json"
    manifest.write_text(json.dumps({
        "package": "PyYAML", "version": "6.0.3", "license": "MIT",
        "files": {"parser.py": digest},
    }), encoding="utf-8")
    assert any("must not be symbolic links" in error
               for error in verify_vendor(vendor, manifest))

    directory_target = root / "directory-target"
    directory_target.mkdir()
    (directory_target / "nested.py").write_text("PINNED = True\\n", encoding="utf-8")
    directory_link = vendor / "linked-directory"
    directory_link.symlink_to(directory_target, target_is_directory=True)
    assert any("must not be symbolic links" in error
               for error in verify_vendor(vendor, manifest))

with tempfile.TemporaryDirectory(prefix="auditrepo-staged-tree-guard-") as temp:
    root = Path(temp)
    subprocess.run(["git", "init", "--quiet"], cwd=root, check=True)
    subprocess.run(["git", "config", "user.name", "fixture"], cwd=root, check=True)
    subprocess.run(
        ["git", "config", "user.email", "fixture@example.invalid"], cwd=root, check=True
    )
    tracked = root / "tracked.txt"
    tracked.write_text("baseline\n", encoding="utf-8")
    subprocess.run(["git", "add", "tracked.txt"], cwd=root, check=True)
    subprocess.run(["git", "commit", "--quiet", "-m", "baseline"], cwd=root, check=True)
    tracked.write_text("staged mutation\n", encoding="utf-8")
    subprocess.run(["git", "add", "tracked.txt"], cwd=root, check=True)
    old_guard = subprocess.run(["git", "diff", "--exit-code"], cwd=root, capture_output=True)
    head_guard = subprocess.run(["git", "diff", "HEAD", "--exit-code"], cwd=root, capture_output=True)
    assert old_guard.returncode == 0, "unstaged-only guard unexpectedly observed staged content"
    assert head_guard.returncode == 1, "HEAD comparison missed a staged tracked mutation"

assert immutable_uses_error(f"actions/checkout@{PIN}") is None
assert immutable_uses_error("./.github/actions/local") is None
assert immutable_uses_error("actions/checkout@v4") is not None
assert immutable_uses_error("docker://alpine:latest") is not None
assert strict_history_checkout_error("run: node audit.mjs") is None
assert strict_history_checkout_error(
    "  fetch-depth: 0\nrun: node scripts/repository_history_forensic_audit.mjs --strict\n"
) is None

print("AUDITREPO WORKFLOW PREFLIGHT REGRESSION: PASS")
