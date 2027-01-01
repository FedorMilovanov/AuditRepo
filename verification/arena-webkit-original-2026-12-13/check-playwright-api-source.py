#!/usr/bin/env python3
"""Fail-closed gate for the WebKit Playwright package source.

WebKit package bytes may be staged only from a reviewed immutable GitHub
Contents API capture. This checker performs no network access and never invokes
npm/pip. Until an immutable commit, source receipt, and independent package-tree
hashes are present in playwright-api-source-policy.json, both install drivers
stop before fetching WebKit archives or creating/modifying a target.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import pathlib
import re
import stat
import sys

HERE = pathlib.Path(__file__).resolve().parent
POLICY_PATH = HERE / 'playwright-api-source-policy.json'
EXPECTED_PACKAGES = {'playwright': '1.65.2', 'playwright-core': '1.65.2'}
MAX_ENTRIES = 100_000
MAX_TOTAL_BYTES = 512 * 1024 * 1024


def fail(message: str) -> int:
    print(f'playwright-api-source: BLOCKED: {message}', file=sys.stderr)
    return 3


def lexical_absolute(raw: str | pathlib.Path) -> pathlib.Path:
    p = pathlib.Path(os.path.expanduser(os.fspath(raw)))
    if '..' in p.parts:
        raise ValueError(f'parent traversal is not allowed: {p}')
    if not p.is_absolute():
        p = pathlib.Path.cwd() / p
    p = pathlib.Path(os.path.abspath(os.fspath(p)))
    current = p
    while True:
        if current.is_symlink():
            raise ValueError(f'symlink in original path chain: {current}')
        if current.parent == current:
            break
        current = current.parent
    return p


def load_policy() -> dict:
    try:
        policy = json.loads(POLICY_PATH.read_text(encoding='utf-8'))
    except Exception as exc:
        raise ValueError(f'cannot read source policy: {type(exc).__name__}: {exc}') from exc
    if policy.get('schemaVersion') != 1:
        raise ValueError('unsupported Playwright API source policy schema')
    if policy.get('requiredSourceHost') != 'api.github.com' or policy.get('repository') != 'microsoft/playwright':
        raise ValueError('policy source must be microsoft/playwright through api.github.com')
    if policy.get('redirectsFollowed') is not False:
        raise ValueError('policy must explicitly forbid redirects')
    if policy.get('webkitRevision') != 2388 or policy.get('browserVersion') != '27.2':
        raise ValueError('policy WebKit revision/version does not match 2388/27.2')
    if policy.get('packages') != {
        name: {'version': version, 'treeSha256': policy.get('packages', {}).get(name, {}).get('treeSha256')}
        for name, version in EXPECTED_PACKAGES.items()
    }:
        raise ValueError('policy must pin exactly playwright and playwright-core at 1.65.2')
    if policy.get('status') != 'VERIFIED_SESSION_SPECIFIC':
        raise ValueError(str(policy.get('blocker') or 'policy is not independently reviewed'))
    commit = policy.get('immutableCommit')
    if not isinstance(commit, str) or not re.fullmatch(r'[0-9a-f]{40}', commit):
        raise ValueError('policy has no immutable 40-hex Git commit pin')
    for name in EXPECTED_PACKAGES:
        digest = policy['packages'][name].get('treeSha256')
        if not isinstance(digest, str) or not re.fullmatch(r'[0-9a-f]{64}', digest):
            raise ValueError(f'policy has no independent tree SHA-256 pin for {name}')
    return policy


def hash_package_tree(root: pathlib.Path) -> tuple[str, int, int]:
    if root.is_symlink() or not root.is_dir():
        raise ValueError(f'package root must be a real directory: {root}')
    entries: list[tuple[str, pathlib.Path, os.stat_result]] = []
    total_bytes = 0
    for current, dirs, files in os.walk(root, topdown=True, followlinks=False):
        current_path = pathlib.Path(current)
        current_stat = current_path.lstat()
        if not stat.S_ISDIR(current_stat.st_mode):
            raise ValueError(f'package path changed to a non-directory: {current_path}')
        for name in sorted(dirs):
            p = current_path / name
            st = p.lstat()
            if not stat.S_ISDIR(st.st_mode) or stat.S_ISLNK(st.st_mode):
                raise ValueError(f'package tree contains symlink/non-directory entry: {p}')
            entries.append((p.relative_to(root).as_posix() + '/', p, st))
        for name in sorted(files):
            p = current_path / name
            st = p.lstat()
            if not stat.S_ISREG(st.st_mode) or stat.S_ISLNK(st.st_mode):
                raise ValueError(f'package tree contains symlink/non-regular entry: {p}')
            total_bytes += st.st_size
            if total_bytes > MAX_TOTAL_BYTES:
                raise ValueError(f'package trees exceed {MAX_TOTAL_BYTES} bytes')
            entries.append((p.relative_to(root).as_posix(), p, st))
        if len(entries) > MAX_ENTRIES:
            raise ValueError(f'package trees exceed {MAX_ENTRIES} entries')
    h = hashlib.sha256()
    root_stat = root.lstat()
    h.update(f'D\0.\0{root_stat.st_mode & 0o777:o}\n'.encode())
    for rel, path, st in sorted(entries, key=lambda item: item[0]):
        mode = st.st_mode & 0o777
        if stat.S_ISDIR(st.st_mode):
            h.update(f'D\0{rel}\0{mode:o}\n'.encode())
        else:
            file_hash = hashlib.sha256()
            with path.open('rb') as stream:
                for block in iter(lambda: stream.read(1024 * 1024), b''):
                    file_hash.update(block)
            h.update(f'F\0{rel}\0{mode:o}\0{st.st_size}\0{file_hash.hexdigest()}\n'.encode())
    return h.hexdigest(), len(entries), total_bytes


def package_identity(node_modules: pathlib.Path, name: str, expected_version: str, expected_tree: str) -> dict:
    root = node_modules / name
    tree_sha, entries, size = hash_package_tree(root)
    if tree_sha != expected_tree:
        raise ValueError(f'{name} tree SHA-256 mismatch: {tree_sha} != {expected_tree}')
    package_json = json.loads((root / 'package.json').read_text(encoding='utf-8'))
    if package_json.get('name') != name or package_json.get('version') != expected_version:
        raise ValueError(f'{name} package identity mismatch: {package_json.get("name")}@{package_json.get("version")}')
    return {'path': str(root), 'version': expected_version, 'treeSha256': tree_sha, 'entries': entries, 'bytes': size}


def validate_browser_manifest(node_modules: pathlib.Path) -> None:
    core_package = json.loads((node_modules / 'playwright-core' / 'package.json').read_text(encoding='utf-8'))
    browsers = json.loads((node_modules / 'playwright-core' / 'browsers.json').read_text(encoding='utf-8'))
    webkit = next((item for item in browsers.get('browsers', []) if item.get('name') == 'webkit'), None)
    if not webkit or str(webkit.get('revision')) != '2388' or str(webkit.get('browserVersion')) != '27.2':
        raise ValueError('Playwright browser manifest does not pin WebKit 2388 / 27.2')
    if core_package.get('version') != '1.65.2':
        raise ValueError('playwright-core version mismatch')


def verify_material(material: pathlib.Path, policy: dict) -> dict:
    material = lexical_absolute(material)
    if material.is_symlink() or not material.is_dir():
        raise ValueError(f'material directory must exist and be real: {material}')
    node_modules = material / 'playwright-api-node-modules' / 'node_modules'
    lexical_absolute(node_modules)
    receipt_path = material / 'playwright-api-source-receipt.json'
    lexical_absolute(receipt_path)
    receipt = json.loads(receipt_path.read_text(encoding='utf-8'))
    expected_receipt = {
        'status': 'VERIFIED_SESSION_SPECIFIC',
        'sourceHost': 'api.github.com',
        'repository': 'microsoft/playwright',
        'immutableCommit': policy['immutableCommit'],
        'redirectsFollowed': False,
        'webkitRevision': 2388,
        'browserVersion': '27.2',
        'packageTreeSha256': {name: policy['packages'][name]['treeSha256'] for name in EXPECTED_PACKAGES},
    }
    for key, value in expected_receipt.items():
        if receipt.get(key) != value:
            raise ValueError(f'API source receipt field {key!r} does not match the reviewed policy')
    packages = {
        name: package_identity(node_modules, name, version, policy['packages'][name]['treeSha256'])
        for name, version in EXPECTED_PACKAGES.items()
    }
    entries = sorted(p.name for p in node_modules.iterdir())
    if entries != sorted(EXPECTED_PACKAGES):
        raise ValueError(f'API material node_modules has unexpected roots: {entries}')
    playwright_package = json.loads((node_modules / 'playwright' / 'package.json').read_text(encoding='utf-8'))
    if playwright_package.get('dependencies', {}).get('playwright-core') != '1.65.2':
        raise ValueError('playwright package does not declare exact playwright-core@1.65.2 dependency')
    validate_browser_manifest(node_modules)
    return {'status': 'VERIFIED_SESSION_SPECIFIC', 'sourceReceipt': str(receipt_path), 'packages': packages}


def main() -> int:
    parser = argparse.ArgumentParser()
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument('--policy-only', action='store_true')
    group.add_argument('--material', type=pathlib.Path)
    group.add_argument('--node-modules', type=pathlib.Path)
    args = parser.parse_args()
    try:
        policy = load_policy()
        if args.policy_only:
            print(json.dumps({'status': policy['status'], 'immutableCommit': policy['immutableCommit']}, indent=2))
            return 0
        if args.material is not None:
            result = verify_material(args.material, policy)
        else:
            node_modules = lexical_absolute(args.node_modules)
            if node_modules.is_symlink() or not node_modules.is_dir():
                raise ValueError(f'installed node_modules must be a real directory: {node_modules}')
            entries = sorted(p.name for p in node_modules.iterdir())
            if entries != sorted(EXPECTED_PACKAGES):
                raise ValueError(f'installed node_modules has unexpected roots: {entries}')
            packages = {
                name: package_identity(node_modules, name, version, policy['packages'][name]['treeSha256'])
                for name, version in EXPECTED_PACKAGES.items()
            }
            playwright_package = json.loads((node_modules / 'playwright' / 'package.json').read_text(encoding='utf-8'))
            if playwright_package.get('dependencies', {}).get('playwright-core') != '1.65.2':
                raise ValueError('installed playwright package does not declare exact playwright-core@1.65.2 dependency')
            validate_browser_manifest(node_modules)
            result = {'status': 'VERIFIED_SESSION_SPECIFIC', 'packages': packages}
        print(json.dumps(result, indent=2, sort_keys=True))
        return 0
    except Exception as exc:
        return fail(f'{type(exc).__name__}: {exc}')


if __name__ == '__main__':
    raise SystemExit(main())
