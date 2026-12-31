#!/usr/bin/env python3
"""Fail-closed admission for changed binary/archive evidence.

Historical evidence is not rescanned into failure. The gate applies to paths in the
current transaction and prevents new opaque archives, oversized unowned blobs and
exact binary duplication.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent.parent
ARTIFACT_EXTENSIONS = {
    '.7z', '.aac', '.aiff', '.bmp', '.flac', '.gif', '.gz', '.jpeg', '.jpg',
    '.m4a', '.mov', '.mp3', '.mp4', '.ogg', '.opus', '.patch', '.pdf', '.png',
    '.tar', '.tgz', '.wav', '.webm', '.webp', '.woff', '.woff2', '.zip',
}
ARCHIVE_EXTENSIONS = {'.7z', '.gz', '.tar', '.tgz', '.zip'}
LARGE_BYTES = 2 * 1024 * 1024


def sha256(path: Path) -> str:
    digest = hashlib.sha256()
    with path.open('rb') as source:
        for block in iter(lambda: source.read(1024 * 1024), b''):
            digest.update(block)
    return digest.hexdigest()


class DuplicateJSONKeyError(ValueError):
    """A sidecar object with repeated names has parser-dependent meaning."""


def reject_duplicate_json_keys(pairs: list[tuple[str, object]]) -> dict[str, object]:
    parsed: dict[str, object] = {}
    for key, value in pairs:
        if key in parsed:
            raise DuplicateJSONKeyError(f'duplicate JSON object key {key!r}')
        parsed[key] = value
    return parsed


def manifest_errors(root: Path, relative: str, size: int, digest: str) -> list[str]:
    sidecar = root / f'{relative}.artifact.json'
    if sidecar.is_symlink():
        return [f'{relative}: artifact sidecar must not be a symbolic link']
    if not sidecar.is_file():
        return [f'{relative}: requires sidecar {relative}.artifact.json']
    try:
        data = json.loads(
            sidecar.read_text(encoding='utf-8'),
            object_pairs_hook=reject_duplicate_json_keys,
        )
    except (OSError, UnicodeError, json.JSONDecodeError, DuplicateJSONKeyError) as error:
        return [f'{relative}: invalid artifact sidecar: {error}']
    if not isinstance(data, dict):
        return [f'{relative}: artifact sidecar must be a JSON object']
    expected = {'schemaVersion', 'path', 'sha256', 'sizeBytes', 'purpose', 'provenance', 'retention'}
    missing = sorted(expected - data.keys())
    errors = [f'{relative}: sidecar missing fields {missing}'] if missing else []
    version = data.get('schemaVersion')
    if type(version) is not int or version != 1:
        errors.append(f'{relative}: sidecar schemaVersion must be integer 1')
    manifest_path = data.get('path')
    manifest_digest = data.get('sha256')
    manifest_size = data.get('sizeBytes')
    if (
        not isinstance(manifest_path, str) or manifest_path != relative
        or not isinstance(manifest_digest, str) or manifest_digest != digest
        or type(manifest_size) is not int or manifest_size != size
    ):
        errors.append(f'{relative}: sidecar identity does not match path/hash/size')
    for field in ('purpose', 'provenance', 'retention'):
        if not isinstance(data.get(field), str) or not data[field].strip():
            errors.append(f'{relative}: sidecar {field} must be non-empty text')
    return errors


REGULAR_GIT_MODES = {'100644', '100755'}


def git_index_modes(root: Path) -> dict[str, str]:
    """Read literal tracked paths and modes, not checkout-dependent file types."""
    raw = subprocess.check_output(['git', 'ls-files', '--stage', '-z'], cwd=root)
    modes: dict[str, str] = {}
    for entry in raw.split(b'\0'):
        if not entry:
            continue
        metadata, name = entry.split(b'\t', 1)
        mode, _object, stage = metadata.decode('ascii').split()
        relative = name.decode('utf-8')
        if stage != '0' or relative in modes:
            raise ValueError(f'unmerged or ambiguous index entry: {relative}')
        modes[relative] = mode
    return modes


def audit_tracked_sidecars(
    root: Path, tracked_modes: dict[str, str],
) -> tuple[list[str], int]:
    """Verify every tracked artifact sidecar against its tracked sibling bytes.

    The regular admission gate intentionally ignores unchanged historical files.
    This read-only full-tree audit gives the scheduled deep audit a way to detect
    stale or malformed provenance without widening every ordinary PR check.
    """
    errors: list[str] = []
    sidecar_suffix = '.artifact.json'
    sidecars = sorted(path for path in tracked_modes if path.endswith(sidecar_suffix))
    checked = 0

    for sidecar_rel in sidecars:
        artifact_rel = sidecar_rel[:-len(sidecar_suffix)]
        if not artifact_rel:
            errors.append(f'{sidecar_rel}: sidecar has no sibling artifact path')
            continue
        sidecar_mode = tracked_modes[sidecar_rel]
        if sidecar_mode not in REGULAR_GIT_MODES:
            errors.append(f'{sidecar_rel}: artifact sidecar Git mode {sidecar_mode} is not a regular blob')
            continue
        artifact_mode = tracked_modes.get(artifact_rel)
        if artifact_mode is None:
            errors.append(f'{sidecar_rel}: artifact is not tracked: {artifact_rel}')
            continue
        if artifact_mode not in REGULAR_GIT_MODES:
            errors.append(f'{artifact_rel}: artifact Git mode {artifact_mode} is not a regular blob')
            continue

        artifact = root / artifact_rel
        sidecar = root / sidecar_rel
        if artifact.is_symlink() or sidecar.is_symlink():
            errors.append(f'{sidecar_rel}: artifact and sidecar must not be symbolic links')
            continue
        if not artifact.is_file():
            errors.append(f'{sidecar_rel}: tracked artifact is missing: {artifact_rel}')
            continue
        if not sidecar.is_file():
            errors.append(f'{sidecar_rel}: tracked sidecar is missing from the worktree')
            continue

        checked += 1
        errors.extend(manifest_errors(
            root, artifact_rel, artifact.stat().st_size, sha256(artifact),
        ))

    return errors, checked


def artifact_admission_errors(
    root: Path, changed: list[str], tracked: list[str],
    *, tracked_modes: dict[str, str] | None = None,
) -> list[str]:
    # Git stores a symbolic link's target string, not the referenced bytes.
    # Reject links before is_file()/hashing, including dangling links.
    errors: list[str] = []
    sidecar_suffix = '.artifact.json'
    sidecar_artifact_paths = {
        p[:-len(sidecar_suffix)] for p in changed if p.endswith(sidecar_suffix)
        and p[:-len(sidecar_suffix)]
    }
    candidates = {
        p for p in changed if Path(p).suffix.lower() in ARTIFACT_EXTENSIONS
    } | sidecar_artifact_paths | {
        p for p in changed if (root / f'{p}{sidecar_suffix}').is_file()
    }
    modes = tracked_modes or {}
    invalid_modes = {
        p for p in candidates if p in modes and modes[p] not in REGULAR_GIT_MODES
    }
    errors.extend(f'{p}: artifact Git mode {modes[p]} is not a regular blob'
                  for p in sorted(invalid_modes))
    linked = {p for p in candidates if (root / p).is_symlink()}
    errors.extend(f'{p}: artifact must not be a symbolic link' for p in sorted(linked))
    linked |= invalid_modes
    for relative in sorted(candidates - linked):
        sidecar = relative + sidecar_suffix
        if ((root / relative).is_file() or relative in modes) and (
            sidecar in modes and modes[sidecar] not in REGULAR_GIT_MODES
        ):
            errors.append(f'{relative}: artifact sidecar Git mode {modes[sidecar]} is not a regular blob')
        if (root / relative).is_file() and (root / f'{relative}{sidecar_suffix}').is_symlink():
            errors.append(f'{relative}: artifact sidecar must not be a symbolic link')
    changed_artifacts = sorted(({
        p for p in changed if Path(p).suffix.lower() in ARTIFACT_EXTENSIONS
        and (root / p).is_file()
    } | {
        p for p in changed if (root / p).is_file()
        and (root / f'{p}{sidecar_suffix}').is_file()
    } | {
        p[:-len(sidecar_suffix)] for p in changed if p.endswith(sidecar_suffix)
        and (root / p[:-len(sidecar_suffix)]).is_file()
    }) - linked)
    # A sidecar is part of the evidence identity. Editing or removing only
    # the sidecar must still validate its surviving artifact. Unchanged
    # historical artifacts otherwise remain outside the prospective gate.
    sidecar_artifacts = sorted({
        p[:-len(sidecar_suffix)] for p in changed if p.endswith(sidecar_suffix)
        and (root / p[:-len(sidecar_suffix)]).is_file()
    } - set(changed_artifacts) - linked)
    for relative in sidecar_artifacts:
        path = root / relative
        size = path.stat().st_size
        if path.suffix.lower() in ARCHIVE_EXTENSIONS or size > LARGE_BYTES or (root / f'{relative}{sidecar_suffix}').exists():
            errors.extend(manifest_errors(root, relative, size, sha256(path)))
    if not changed_artifacts:
        return errors

    hashes: dict[tuple[int, str], list[str]] = {}
    for relative in tracked:
        path = root / relative
        if (Path(relative).suffix.lower() not in ARTIFACT_EXTENSIONS
                or relative in modes and modes[relative] not in REGULAR_GIT_MODES
                or path.is_symlink() or not path.is_file()):
            continue
        size = path.stat().st_size
        digest = sha256(path)
        hashes.setdefault((size, digest), []).append(relative)

    for relative in changed_artifacts:
        path = root / relative
        size = path.stat().st_size
        digest = sha256(path)
        if any(character.isspace() for character in relative):
            errors.append(f'{relative}: artifact path must not contain whitespace')
        duplicates = sorted(item for item in hashes.get((size, digest), []) if item != relative)
        if duplicates:
            errors.append(f'{relative}: exact artifact duplicate of {duplicates}')
        # Optional metadata, when present, is still an identity assertion.
        if (path.suffix.lower() in ARCHIVE_EXTENSIONS or size > LARGE_BYTES
                or (root / f'{relative}{sidecar_suffix}').exists()):
            errors.extend(manifest_errors(root, relative, size, digest))
    return errors


def capture_changed_paths(root: Path, destination: Path, *, push_before: str | None = None) -> None:
    """Capture literal paths, including both sides of renames.

    The existing CI consumers share a UTF-8 line-oriented file. Refuse paths
    that cannot be represented in that format instead of silently losing them.
    """
    if push_before is not None:
        # A push may contain several commits. Use the event's previous tip,
        # not HEAD^1. A newly created ref has an all-zero previous tip.
        if not re.fullmatch(r'[0-9a-f]{40}', push_before):
            raise ValueError('push-before must be a full Git SHA')
        base = push_before
        if base == '0' * 40:
            base = subprocess.check_output(
                ['git', 'hash-object', '-t', 'tree', '--stdin'], input=b'', cwd=root,
            ).decode('ascii').strip()
        command = ['git', 'diff', '--no-renames', '--name-only', '-z', base, 'HEAD']
    else:
        # GitHub pull_request checkout is the synthetic merge commit; its
        # first parent is the PR base used for the integration test.
        has_parent = subprocess.run(
            ['git', 'rev-parse', '--verify', 'HEAD^1'], cwd=root,
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        ).returncode == 0
        if has_parent:
            command = ['git', 'diff', '--no-renames', '--name-only', '-z', 'HEAD^1', 'HEAD']
        else:
            command = ['git', 'diff-tree', '--root', '--no-commit-id', '--no-renames',
                       '--name-only', '-z', '-r', 'HEAD']
    raw = subprocess.check_output(command, cwd=root)
    if raw and not raw.endswith(b'\0'):
        raise ValueError('Git path list has no terminating NUL')
    paths = [entry.decode('utf-8') for entry in raw.split(b'\0') if entry]
    if any(path.splitlines() != [path] for path in paths):
        raise ValueError('Git path contains a line separator; cannot represent in CI path list')
    destination.write_bytes(''.join(f'{path}\n' for path in paths).encode('utf-8'))


def read_changed_paths(path: Path) -> list[str]:
    return [line for line in path.read_text(encoding='utf-8').split('\n') if line]


def main() -> int:
    parser = argparse.ArgumentParser()
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--changed-paths', type=Path)
    mode.add_argument('--capture-changed-paths', type=Path)
    mode.add_argument('--audit-tracked-sidecars', action='store_true')
    parser.add_argument('--push-before', help='Previous tip from a push event (capture only)')
    args = parser.parse_args()
    if args.push_before is not None and args.capture_changed_paths is None:
        parser.error('--push-before requires --capture-changed-paths')
    if args.capture_changed_paths is not None:
        try:
            capture_changed_paths(ROOT, args.capture_changed_paths, push_before=args.push_before)
        except (OSError, UnicodeError, ValueError, subprocess.CalledProcessError) as error:
            print(f'AUDITREPO CHANGED PATHS: FAIL: {error}', file=sys.stderr)
            return 1
        return 0
    try:
        modes = git_index_modes(ROOT)
    except (OSError, UnicodeError, ValueError, subprocess.CalledProcessError) as error:
        label = 'AUDITREPO ARTIFACT SIDECAR AUDIT' if args.audit_tracked_sidecars else 'AUDITREPO ARTIFACT ADMISSION'
        print(f'{label}: FAIL: {error}', file=sys.stderr)
        return 1
    if args.audit_tracked_sidecars:
        errors, checked = audit_tracked_sidecars(ROOT, modes)
        if errors:
            print('AUDITREPO ARTIFACT SIDECAR AUDIT: FAIL')
            for error in errors:
                print('-', error)
            return 1
        print(f'AUDITREPO ARTIFACT SIDECAR AUDIT: PASS ({checked} tracked sidecars)')
        return 0
    changed = read_changed_paths(args.changed_paths)
    errors = artifact_admission_errors(ROOT, changed, list(modes), tracked_modes=modes)
    if errors:
        print('AUDITREPO ARTIFACT ADMISSION: FAIL')
        for error in errors:
            print('-', error)
        return 1
    print('AUDITREPO ARTIFACT ADMISSION: PASS')
    return 0


if __name__ == '__main__':
    sys.exit(main())
