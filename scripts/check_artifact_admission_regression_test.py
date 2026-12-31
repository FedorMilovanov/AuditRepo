#!/usr/bin/env python3
import hashlib
import json
from pathlib import Path
import tempfile
import subprocess

from check_artifact_admission import (
    artifact_admission_errors, audit_tracked_sidecars, capture_changed_paths,
    git_index_modes, read_changed_paths,
)

with tempfile.TemporaryDirectory(prefix='auditrepo-artifacts-') as temp:
    root = Path(temp)
    (root / 'evidence').mkdir()
    original = root / 'evidence/original.png'
    duplicate = root / 'evidence/copy.png'
    original.write_bytes(b'png fixture')
    duplicate.write_bytes(original.read_bytes())
    errors = artifact_admission_errors(
        root,
        ['evidence/copy.png'],
        ['evidence/original.png', 'evidence/copy.png'],
    )
    assert any('exact artifact duplicate' in error for error in errors)

    archive = root / 'evidence/package.zip'
    archive.write_bytes(b'unique archive fixture')
    errors = artifact_admission_errors(root, ['evidence/package.zip'], ['evidence/package.zip'])
    assert any('requires sidecar' in error for error in errors)

    payload = archive.read_bytes()
    sidecar = root / 'evidence/package.zip.artifact.json'
    sidecar.write_text(json.dumps({
        'schemaVersion': 1,
        'path': 'evidence/package.zip',
        'sha256': hashlib.sha256(payload).hexdigest(),
        'sizeBytes': len(payload),
        'purpose': 'regression fixture',
        'provenance': 'generated locally',
        'retention': 'test only',
    }), encoding='utf-8')
    assert artifact_admission_errors(root, ['evidence/package.zip'], ['evidence/package.zip']) == []

    # Sidecar-only mutations must not bypass admission for a retained archive.
    sidecar_rel = 'evidence/package.zip.artifact.json'
    archive_rel = 'evidence/package.zip'
    valid_manifest = sidecar.read_text(encoding='utf-8')
    tracked = [archive_rel, sidecar_rel]
    assert artifact_admission_errors(root, [sidecar_rel], tracked) == []

    sidecar.unlink()
    assert any('requires sidecar' in error for error in
               artifact_admission_errors(root, [sidecar_rel], [archive_rel]))
    # No retrospective failure when neither the artifact nor its sidecar changed.
    assert artifact_admission_errors(root, [], [archive_rel]) == []

    sidecar.write_text(valid_manifest.replace(hashlib.sha256(payload).hexdigest(), '0' * 64), encoding='utf-8')
    assert any('identity does not match' in error for error in
               artifact_admission_errors(root, [sidecar_rel], tracked))
    sidecar.write_text('[]', encoding='utf-8')
    assert any('JSON object' in error for error in
               artifact_admission_errors(root, [sidecar_rel], tracked))
    sidecar.write_bytes(b'\xff')
    assert any('invalid artifact sidecar' in error for error in
               artifact_admission_errors(root, [sidecar_rel], tracked))
    duplicate_manifest = valid_manifest.replace(
        '"schemaVersion": 1,', '"schemaVersion": 0, "schemaVersion": 1,', 1,
    )
    assert duplicate_manifest != valid_manifest
    sidecar.write_text(duplicate_manifest, encoding='utf-8')
    assert any('duplicate JSON object key' in error for error in
               artifact_admission_errors(root, [sidecar_rel], tracked))
    sidecar.write_text(valid_manifest, encoding='utf-8')
    assert artifact_admission_errors(root, [sidecar_rel], tracked) == []

    # Removing both files is not an admission of a surviving artifact.
    archive.unlink()
    sidecar.unlink()
    assert artifact_admission_errors(root, [archive_rel, sidecar_rel], []) == []

    # A small artifact does not require metadata, but a surviving optional
    # sidecar must not make a false identity assertion after an artifact edit.
    small_rel = 'evidence/optional.png'
    small = root / small_rel
    small_sidecar_rel = small_rel + '.artifact.json'
    small_sidecar = root / small_sidecar_rel
    small.write_bytes(b'old small fixture')
    small_manifest = {
        'schemaVersion': 1, 'path': small_rel,
        'sha256': hashlib.sha256(small.read_bytes()).hexdigest(),
        'sizeBytes': small.stat().st_size,
        'purpose': 'fixture', 'provenance': 'fixture', 'retention': 'fixture',
    }
    small_sidecar.write_text(json.dumps(small_manifest), encoding='utf-8')
    small_tracked = [small_rel, small_sidecar_rel]
    assert artifact_admission_errors(root, [small_rel], small_tracked) == []
    small.write_bytes(b'new small fixture')
    for changed in ([small_rel], small_tracked):
        assert any('identity does not match' in error for error in
                   artifact_admission_errors(root, changed, small_tracked))
    small_manifest['sha256'] = hashlib.sha256(small.read_bytes()).hexdigest()
    small_manifest['sizeBytes'] = small.stat().st_size
    small_sidecar.write_text(json.dumps(small_manifest), encoding='utf-8')
    assert artifact_admission_errors(root, small_tracked, small_tracked) == []
    small_sidecar.unlink()
    assert artifact_admission_errors(root, small_tracked, [small_rel]) == []

    spaced = root / 'evidence/bad name.webp'
    spaced.write_bytes(b'unique image fixture')
    errors = artifact_admission_errors(root, ['evidence/bad name.webp'], ['evidence/bad name.webp'])
    assert any('must not contain whitespace' in error for error in errors)

# Git symlinks are locators, not retained artifact bytes or sidecar identity.
with tempfile.TemporaryDirectory(prefix='auditrepo-artifact-links-') as temp:
    root = Path(temp)
    import os
    if os.name != 'nt':
        dangling = root / 'missing.zip'
        dangling.symlink_to('absent.bin')
        payload = root / 'payload.bin'
        payload.write_bytes(b'fixture payload')
        linked = root / 'linked.png'
        linked.symlink_to(payload.name)
        archive = root / 'normal.zip'
        archive.write_bytes(b'unique archive bytes')
        manifest = root / 'identity.json'
        manifest.write_text(json.dumps({
            'schemaVersion': 1, 'path': archive.name,
            'sha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
            'sizeBytes': archive.stat().st_size,
            'purpose': 'fixture', 'provenance': 'fixture', 'retention': 'fixture',
        }), encoding='utf-8')
        sidecar = root / 'normal.zip.artifact.json'
        sidecar.symlink_to(manifest.name)
        tracked = [p.name for p in root.iterdir()]
        for rel in (dangling.name, linked.name):
            assert any('artifact must not be a symbolic link' in error for error in
                       artifact_admission_errors(root, [rel], tracked))
        for changed in ([archive.name, sidecar.name], [sidecar.name]):
            assert any('artifact sidecar must not be a symbolic link' in error for error in
                       artifact_admission_errors(root, changed, tracked))
        # Unchanged historical symlinks and their deletion remain out of scope.
        assert artifact_admission_errors(root, [], tracked) == []
        dangling.unlink()
        assert artifact_admission_errors(root, [dangling.name], tracked) == []
        # Replacing a linked sidecar by its real bytes restores admission.
        sidecar.unlink()
        sidecar.write_bytes(manifest.read_bytes())
        assert artifact_admission_errors(root, [archive.name, sidecar.name], tracked) == []

# Exercise the exact Git capture used by the workflow, not a synthetic list.
with tempfile.TemporaryDirectory(prefix='auditrepo-git-paths-') as temp:
    root = Path(temp)
    repo = root / 'repo'
    repo.mkdir()
    output = root / 'changed.txt'

    def git(*args):
        return subprocess.check_output(['git', '-c', 'user.name=fixture',
                                        '-c', 'user.email=fixture@example.invalid',
                                        *args], cwd=repo)

    git('init', '-q')
    (repo / 'initial.md').write_text('root', encoding='utf-8')
    git('add', '.')
    git('commit', '-qm', 'initial')
    capture_changed_paths(repo, output)
    assert read_changed_paths(output) == ['initial.md']

    archive_rel = 'архив.zip'
    archive = repo / archive_rel
    archive.write_bytes(b'archive fixture')
    spaced_rel = ' leading.png'
    (repo / spaced_rel).write_bytes(b'image fixture')
    git('add', '.')
    git('commit', '-qm', 'literal paths')
    capture_changed_paths(repo, output)
    changed = read_changed_paths(output)
    assert set(changed) == {archive_rel, spaced_rel}
    errors = artifact_admission_errors(repo, changed, changed)
    assert any(archive_rel in error and 'requires sidecar' in error for error in errors)
    assert any(spaced_rel in error and 'whitespace' in error for error in errors)

    old_rel = archive_rel + '.artifact.json'
    new_rel = 'renamed.artifact.json'
    (repo / old_rel).write_text(json.dumps({
        'schemaVersion': 1, 'path': archive_rel,
        'sha256': hashlib.sha256(archive.read_bytes()).hexdigest(),
        'sizeBytes': archive.stat().st_size,
        'purpose': 'fixture', 'provenance': 'fixture', 'retention': 'fixture',
    }), encoding='utf-8')
    git('add', '.')
    git('commit', '-qm', 'manifest')
    (repo / old_rel).rename(repo / new_rel)
    git('add', '-A')
    git('commit', '-qm', 'rename manifest')
    capture_changed_paths(repo, output)
    changed = read_changed_paths(output)
    assert set(changed) == {old_rel, new_rel}
    assert any(archive_rel in error and 'requires sidecar' in error for error in
               artifact_admission_errors(repo, changed, [archive_rel, new_rel]))

    # The first commit of a multi-commit push must not escape admission.
    before = git('rev-parse', 'HEAD').decode('ascii').strip()
    (repo / 'first-commit.zip').write_bytes(b'new archive')
    git('add', '.')
    git('commit', '-qm', 'push first')
    (repo / 'last-commit.md').write_text('later commit', encoding='utf-8')
    git('add', '.')
    git('commit', '-qm', 'push last')
    capture_changed_paths(repo, output, push_before=before)
    changed = read_changed_paths(output)
    assert set(changed) == {'first-commit.zip', 'last-commit.md'}
    assert any('first-commit.zip' in error and 'requires sidecar' in error for error in
               artifact_admission_errors(repo, changed, changed))
    capture_changed_paths(repo, output, push_before='0' * 40)
    assert {'initial.md', 'first-commit.zip', 'last-commit.md'} <= set(read_changed_paths(output))
    for invalid in ('HEAD', 'f' * 40):
        try:
            capture_changed_paths(repo, output, push_before=invalid)
        except (ValueError, subprocess.CalledProcessError):
            pass
        else:
            raise AssertionError('unresolved push base silently accepted')

    # A line-oriented consumer cannot represent this path without ambiguity.
    # This fixture is valid on the Linux CI host, not on Windows.
    import os
    if os.name != 'nt':
        (repo / 'bad\nname.md').write_text('fixture', encoding='utf-8')
        git('add', '.')
        git('commit', '-qm', 'unrepresentable path')
        try:
            capture_changed_paths(repo, output)
        except ValueError as error:
            assert 'line separator' in str(error)
        else:
            raise AssertionError('unrepresentable Git path silently accepted')

# With core.symlinks=false a Git symlink materializes as a regular text file.
# The index type, not the checkout representation, owns the admission decision.
with tempfile.TemporaryDirectory(prefix='auditrepo-git-artifact-modes-') as temp:
    root = Path(temp)

    def git(*args):
        return subprocess.check_output(['git', '-c', 'user.name=fixture',
                                        '-c', 'user.email=fixture@example.invalid',
                                        *args], cwd=root)

    git('init', '-q')
    git('config', 'core.symlinks', 'false')
    # Write actual Git symlink entries without needing OS symlink privileges.
    oid = subprocess.check_output(['git', 'hash-object', '-w', '--stdin'],
                                  input=b'payload.bin', cwd=root).decode().strip()
    for name in ('image.png', 'normal.zip.artifact.json'):
        git('update-index', '--add', '--cacheinfo', f'120000,{oid},{name}')
    (root / 'normal.zip').write_bytes(b'archive fixture')
    git('add', 'normal.zip')
    git('checkout-index', '-a', '-f')
    git('commit', '-qm', 'nonregular artifact entries')
    modes = git_index_modes(root)
    assert modes['image.png'] == modes['normal.zip.artifact.json'] == '120000'
    assert (root / 'image.png').is_file() and not (root / 'image.png').is_symlink()
    assert any('artifact Git mode 120000' in error for error in
               artifact_admission_errors(root, ['image.png'], list(modes), tracked_modes=modes))
    assert any('artifact sidecar Git mode 120000' in error for error in
               artifact_admission_errors(root, ['normal.zip.artifact.json'], list(modes), tracked_modes=modes))
    # A Gitlink is not a retained archive, even with no checked-out submodule.
    commit = git('rev-parse', 'HEAD').decode().strip()
    git('update-index', '--add', '--cacheinfo', f'160000,{commit},external.zip')
    modes = git_index_modes(root)
    assert any('artifact Git mode 160000' in error for error in
               artifact_admission_errors(root, ['external.zip'], list(modes), tracked_modes=modes))
    assert artifact_admission_errors(root, [], list(modes), tracked_modes=modes) == []
    git('rm', '--cached', 'image.png')
    (root / 'image.png').unlink()
    modes = git_index_modes(root)
    assert artifact_admission_errors(root, ['image.png'], list(modes), tracked_modes=modes) == []

# Scheduled full-tree audit checks unchanged, tracked evidence too; untracked
# scratch does not enter the canonical evidence inventory.
with tempfile.TemporaryDirectory(prefix='auditrepo-sidecar-audit-') as temp:
    root = Path(temp)
    artifact_rel = 'evidence/reference.png'
    sidecar_rel = artifact_rel + '.artifact.json'
    artifact = root / artifact_rel
    sidecar = root / sidecar_rel
    artifact.parent.mkdir(parents=True)
    artifact.write_bytes(b'canonical evidence')
    manifest = {
        'schemaVersion': 1,
        'path': artifact_rel,
        'sha256': hashlib.sha256(artifact.read_bytes()).hexdigest(),
        'sizeBytes': artifact.stat().st_size,
        'purpose': 'regression fixture',
        'provenance': 'synthetic test bytes',
        'retention': 'test only',
    }
    sidecar.write_text(json.dumps(manifest), encoding='utf-8')
    modes = {artifact_rel: '100644', sidecar_rel: '100644'}
    errors, checked = audit_tracked_sidecars(root, modes)
    assert errors == [] and checked == 1

    # A sidecar makes a JSON witness an admitted artifact even though .json is
    # not a binary-artifact extension; changes to either side must verify it.
    json_rel = 'evidence/readback.json'
    json_sidecar_rel = json_rel + '.artifact.json'
    json_artifact = root / json_rel
    json_sidecar = root / json_sidecar_rel
    json_artifact.write_text('{"witness": true}', encoding='utf-8')
    json_manifest = {
        'schemaVersion': 1,
        'path': json_rel,
        'sha256': hashlib.sha256(json_artifact.read_bytes()).hexdigest(),
        'sizeBytes': json_artifact.stat().st_size,
        'purpose': 'readback fixture',
        'provenance': 'synthetic test bytes',
        'retention': 'test only',
    }
    json_sidecar.write_text(json.dumps(json_manifest), encoding='utf-8')
    json_tracked = [json_rel, json_sidecar_rel]
    assert artifact_admission_errors(root, json_tracked, json_tracked) == []
    json_modes = {**modes, json_rel: '100644', json_sidecar_rel: '100644'}
    errors, checked = audit_tracked_sidecars(root, json_modes)
    assert errors == [] and checked == 2

    json_artifact.write_text('{"witness": false}', encoding='utf-8')
    assert any('identity does not match' in error for error in
               artifact_admission_errors(root, [json_rel], json_tracked))
    errors, checked = audit_tracked_sidecars(root, json_modes)
    assert checked == 2 and any('identity does not match' in error for error in errors)

    json_artifact.write_text('{"witness": true}', encoding='utf-8')
    json_manifest['sha256'] = '0' * 64
    json_sidecar.write_text(json.dumps(json_manifest), encoding='utf-8')
    assert any('identity does not match' in error for error in
               artifact_admission_errors(root, [json_sidecar_rel], json_tracked))

    # JSON's bool/int and number coercions must not let malformed manifest types
    # masquerade as schemaVersion 1 or a one-byte size.
    one_byte_rel = 'evidence/one-byte.png'
    one_byte_sidecar_rel = one_byte_rel + '.artifact.json'
    one_byte = root / one_byte_rel
    one_byte_sidecar = root / one_byte_sidecar_rel
    one_byte.write_bytes(b'x')
    strict_manifest = {
        'schemaVersion': 1,
        'path': one_byte_rel,
        'sha256': hashlib.sha256(b'x').hexdigest(),
        'sizeBytes': 1,
        'purpose': 'type check fixture',
        'provenance': 'synthetic test bytes',
        'retention': 'test only',
    }
    strict_tracked = [one_byte_rel, one_byte_sidecar_rel]
    for bad_version in (True, 1.0):
        strict_manifest['schemaVersion'] = bad_version
        one_byte_sidecar.write_text(json.dumps(strict_manifest), encoding='utf-8')
        errors = artifact_admission_errors(root, strict_tracked, strict_tracked)
        assert any('schemaVersion must be integer 1' in error for error in errors)
    strict_manifest['schemaVersion'] = 1
    for bad_size in (True, 1.0):
        strict_manifest['sizeBytes'] = bad_size
        one_byte_sidecar.write_text(json.dumps(strict_manifest), encoding='utf-8')
        errors = artifact_admission_errors(root, strict_tracked, strict_tracked)
        assert any('identity does not match' in error for error in errors)
    strict_manifest['sizeBytes'] = 1
    one_byte_sidecar.write_text(json.dumps(strict_manifest), encoding='utf-8')
    errors, checked = audit_tracked_sidecars(
        root, {one_byte_rel: '100644', one_byte_sidecar_rel: '100644'},
    )
    assert errors == [] and checked == 1

    # A malformed untracked evidence pair is deliberately out of scope.
    untracked = root / 'evidence/untracked.zip.artifact.json'
    untracked.write_text('not-json', encoding='utf-8')
    errors, checked = audit_tracked_sidecars(root, modes)
    assert errors == [] and checked == 1

    artifact.write_bytes(b'changed bytes, stale sidecar')
    errors, checked = audit_tracked_sidecars(root, modes)
    assert checked == 1 and any('identity does not match' in error for error in errors)

    artifact.write_bytes(b'canonical evidence')
    manifest['path'] = 'evidence/elsewhere.png'
    sidecar.write_text(json.dumps(manifest), encoding='utf-8')
    errors, checked = audit_tracked_sidecars(root, modes)
    assert checked == 1 and any('identity does not match' in error for error in errors)

    manifest['path'] = artifact_rel
    manifest['sha256'] = hashlib.sha256(artifact.read_bytes()).hexdigest()
    sidecar.write_text(json.dumps(manifest), encoding='utf-8')
    errors, checked = audit_tracked_sidecars(root, {sidecar_rel: '100644'})
    assert checked == 0 and any('artifact is not tracked' in error for error in errors)

    errors, checked = audit_tracked_sidecars(
        root, {artifact_rel: '100644', sidecar_rel: '120000'},
    )
    assert checked == 0 and any('artifact sidecar Git mode 120000' in error for error in errors)

print('AUDITREPO ARTIFACT ADMISSION REGRESSION: PASS')
