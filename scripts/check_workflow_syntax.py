#!/usr/bin/env python3
"""Offline GitHub workflow syntax, shape and immutable-action preflight."""

from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re
import sys
from typing import Iterable


ROOT = Path(__file__).resolve().parent.parent
WORKFLOW_ROOT = ROOT / ".github" / "workflows"
VENDOR_ROOT = ROOT / "scripts" / "vendor" / "pyyaml_6_0_3"
VENDOR_MANIFEST = ROOT / "scripts" / "vendor" / "pyyaml_6_0_3.manifest.json"
FULL_SHA = re.compile(r"^[0-9a-fA-F]{40}$")
ACTION_PATH = re.compile(
    r"^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+(?:/[A-Za-z0-9_.-]+)*$"
)
DOCKER_DIGEST = re.compile(r"^docker://[^@\s]+@sha256:[0-9a-fA-F]{64}$")
STRICT_HISTORY_COMMAND = "repository_history_forensic_audit.mjs --strict"
FETCH_DEPTH = re.compile(r"(?m)^\s+fetch-depth:\s*['\"]?([^'\"\s#]+)")
CLEAN_TREE_STEP = re.compile(
    r"(?i)^verify (?:clean tracked tree|tracked tree(?: is)? unchanged)$"
)


class DuplicateJSONKeyError(ValueError):
    """A duplicate member has parser-dependent meaning and is not trustworthy."""


def reject_duplicate_json_keys(pairs: list[tuple[str, object]]) -> dict[str, object]:
    result: dict[str, object] = {}
    for key, value in pairs:
        if key in result:
            raise DuplicateJSONKeyError(f"duplicate JSON object key {key!r}")
        result[key] = value
    return result


def verify_vendor(
    vendor_root: Path = VENDOR_ROOT,
    manifest_path: Path = VENDOR_MANIFEST,
) -> list[str]:
    errors: list[str] = []
    if manifest_path.is_symlink():
        return [f"{manifest_path}: pinned vendor manifest must not be a symbolic link"]
    if not manifest_path.is_file():
        return [f"{manifest_path}: pinned vendor manifest must be a regular file"]
    try:
        manifest = json.loads(
            manifest_path.read_text(encoding="utf-8"),
            object_pairs_hook=reject_duplicate_json_keys,
        )
    except (OSError, UnicodeError, json.JSONDecodeError, DuplicateJSONKeyError) as exc:
        return [f"{manifest_path}: cannot read vendor manifest: {exc}"]
    if not isinstance(manifest, dict):
        return [f"{manifest_path}: vendor manifest must be a JSON object"]

    if (
        manifest.get("package") != "PyYAML"
        or manifest.get("version") != "6.0.3"
        or manifest.get("license") != "MIT"
    ):
        errors.append(f"{manifest_path}: expected pinned PyYAML 6.0.3 MIT metadata")
    expected = manifest.get("files")
    if not isinstance(expected, dict) or not expected:
        return errors + [f"{manifest_path}: files must be a non-empty mapping"]

    if vendor_root.is_symlink():
        return errors + [f"{vendor_root}: pinned vendor root must not be a symbolic link"]
    actual_paths: set[str] = set()
    for path in vendor_root.rglob("*"):
        if path.is_symlink():
            errors.append(f"{path}: pinned vendor entries must not be symbolic links")
        elif path.is_file() and "__pycache__" not in path.parts:
            actual_paths.add(path.relative_to(vendor_root).as_posix())
    expected_paths = set(expected)
    for missing in sorted(expected_paths - actual_paths):
        errors.append(f"{vendor_root / missing}: pinned vendor file is missing")
    for unexpected in sorted(actual_paths - expected_paths):
        errors.append(f"{vendor_root / unexpected}: unmanifested vendor file")

    for relative, expected_sha in sorted(expected.items()):
        if not isinstance(relative, str) or not isinstance(expected_sha, str):
            errors.append(f"{manifest_path}: vendor paths and digests must be strings")
            continue
        relative_path = Path(relative)
        if relative_path.is_absolute() or ".." in relative_path.parts:
            errors.append(f"{manifest_path}: unsafe vendor path {relative!r}")
            continue
        if not re.fullmatch(r"[0-9a-f]{64}", expected_sha):
            errors.append(f"{manifest_path}: invalid SHA-256 digest for {relative!r}")
            continue
        candidate = vendor_root / relative_path
        if not candidate.is_file():
            continue
        observed = hashlib.sha256(candidate.read_bytes()).hexdigest()
        if observed != expected_sha:
            errors.append(
                f"{candidate}: checksum mismatch; expected {expected_sha}, observed {observed}"
            )
    return errors


VENDOR_ERRORS = verify_vendor()
if not VENDOR_ERRORS:
    sys.path.insert(0, str(VENDOR_ROOT))
    import yaml  # type: ignore[import-not-found]  # noqa: E402
    from yaml.error import MarkedYAMLError  # type: ignore[import-not-found]  # noqa: E402
    from yaml.nodes import MappingNode, ScalarNode  # type: ignore[import-not-found]  # noqa: E402
else:
    yaml = None
    MarkedYAMLError = Exception
    MappingNode = ScalarNode = object


def location(path: Path, node_or_mark: object) -> str:
    mark = getattr(node_or_mark, "start_mark", node_or_mark)
    line = getattr(mark, "line", 0) + 1
    column = getattr(mark, "column", 0) + 1
    return f"{path}:{line}:{column}"


def immutable_uses_error(value: str) -> str | None:
    if value.startswith("./"):
        return None
    if value.startswith("docker://"):
        if DOCKER_DIGEST.fullmatch(value):
            return None
        return "docker uses must be pinned to a full sha256 digest"
    action, separator, revision = value.rpartition("@")
    if separator and ACTION_PATH.fullmatch(action) and FULL_SHA.fullmatch(revision):
        return None
    return "external uses must be pinned to a full 40-hex commit SHA"


def strict_history_checkout_error(text: str) -> str | None:
    """Reject shallow checkouts in workflows that make ancestry claims."""
    if STRICT_HISTORY_COMMAND not in text:
        return None
    depths = FETCH_DEPTH.findall(text)
    if depths and all(depth == "0" for depth in depths):
        return None
    observed = ", ".join(depths) if depths else "missing"
    return (
        "strict repository-history audit requires every checkout fetch-depth to be 0; "
        f"observed {observed}"
    )


def clean_tree_step_errors(path: Path, root: MappingNode) -> list[str]:
    """Ensure named tracked-tree guards detect staged as well as unstaged changes."""
    errors: list[str] = []
    jobs = [
        value for key, value in root.value
        if isinstance(key, ScalarNode) and key.value == "jobs"
    ]
    for jobs_node in jobs:
        if not isinstance(jobs_node, MappingNode):
            continue
        for _job_name, job_node in jobs_node.value:
            if not isinstance(job_node, MappingNode):
                continue
            for key, steps_node in job_node.value:
                if not isinstance(key, ScalarNode) or key.value != "steps":
                    continue
                for step_node in getattr(steps_node, "value", []):
                    if not isinstance(step_node, MappingNode):
                        continue
                    step_fields = {
                        name.value: value
                        for name, value in step_node.value
                        if isinstance(name, ScalarNode)
                    }
                    name_node = step_fields.get("name")
                    if (
                        not isinstance(name_node, ScalarNode)
                        or not CLEAN_TREE_STEP.fullmatch(name_node.value.strip())
                    ):
                        continue
                    run_node = step_fields.get("run")
                    if not isinstance(run_node, ScalarNode) or not re.search(
                        r"(?m)^\s*git diff HEAD --exit-code\s*$", run_node.value,
                    ):
                        errors.append(
                            f"{location(path, step_node)}: tracked-tree guard must run "
                            "`git diff HEAD --exit-code` so staged tracked changes fail too"
                        )
    return errors


def inspect_node(path: Path, node: object, errors: list[str]) -> None:
    if isinstance(node, MappingNode):
        seen: dict[str, object] = {}
        for key, value in node.value:
            if isinstance(key, ScalarNode):
                if key.value in seen:
                    errors.append(
                        f"{location(path, key)}: duplicate mapping key {key.value!r}"
                    )
                else:
                    seen[key.value] = key
                if key.value == "uses":
                    if not isinstance(value, ScalarNode):
                        errors.append(f"{location(path, value)}: uses must be a scalar string")
                    else:
                        problem = immutable_uses_error(value.value)
                        if problem:
                            errors.append(
                                f"{location(path, value)}: {problem}; observed {value.value!r}"
                            )
            inspect_node(path, value, errors)
    else:
        for child in getattr(node, "value", []):
            if not isinstance(child, str):
                inspect_node(path, child, errors)


def check_workflow_file(path: Path) -> list[str]:
    if VENDOR_ERRORS:
        return list(VENDOR_ERRORS)
    try:
        text = path.read_text(encoding="utf-8")
    except OSError as exc:
        return [f"{path}: cannot read workflow: {exc}"]

    try:
        documents = list(yaml.compose_all(text, Loader=yaml.BaseLoader))
    except MarkedYAMLError as exc:
        mark = getattr(exc, "problem_mark", None) or getattr(exc, "context_mark", None)
        problem = getattr(exc, "problem", None) or str(exc).splitlines()[0]
        return [f"{location(path, mark)}: YAML parse error: {problem}"]

    errors: list[str] = []
    if len(documents) != 1:
        return [f"{path}: expected exactly one YAML document; observed {len(documents)}"]
    root = documents[0]
    if not isinstance(root, MappingNode):
        return [f"{location(path, root)}: workflow root must be a mapping"]

    jobs_values = [
        value
        for key, value in root.value
        if isinstance(key, ScalarNode) and key.value == "jobs"
    ]
    if len(jobs_values) != 1:
        errors.append(f"{path}: workflow must contain exactly one top-level jobs key")
    elif not isinstance(jobs_values[0], MappingNode) or not jobs_values[0].value:
        errors.append(f"{location(path, jobs_values[0])}: jobs must be a non-empty mapping")

    inspect_node(path, root, errors)
    errors.extend(clean_tree_step_errors(path, root))
    history_problem = strict_history_checkout_error(text)
    if history_problem:
        errors.append(f"{path}: {history_problem}")
    return errors


def workflow_paths(root: Path = WORKFLOW_ROOT) -> Iterable[Path]:
    return sorted({*root.rglob("*.yml"), *root.rglob("*.yaml")})


def main() -> int:
    errors = list(VENDOR_ERRORS)
    paths = list(workflow_paths())
    if not paths:
        errors.append(f"{WORKFLOW_ROOT}: no workflow files found")
    if not errors:
        for path in paths:
            errors.extend(check_workflow_file(path))

    if errors:
        print("AUDITREPO WORKFLOW PREFLIGHT: FAIL", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1
    print(
        f"AUDITREPO WORKFLOW PREFLIGHT: PASS "
        f"({len(paths)} workflows; PyYAML 6.0.3 checksum verified)"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
