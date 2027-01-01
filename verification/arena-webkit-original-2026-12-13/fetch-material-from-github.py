#!/usr/bin/env python3
"""Rebuild pinned WebKit install material from immutable GitHub API blobs.

Only api.github.com is contacted. Redirects to every other host are refused;
no browser CDN, apt, Actions run, raw.githubusercontent.com, or release asset is
used. Each chunk is checked against the tree's SHA256SUMS and each assembled
archive against an independent SHA-256/size pin before a fresh material folder
is published. Existing paths and symlinked path components are never reused.

Usage:
  python3 fetch-material-from-github.py --out <fresh directory outside the repo>
"""
from __future__ import annotations

import argparse
import concurrent.futures
import datetime as dt
import hashlib
import json
import os
import pathlib
import shutil
import sys
import tempfile
import urllib.error
import urllib.parse
import urllib.request

OWNER = 'FedorMilovanov'
REPO = 'AuditRepo'
API_HOST = 'api.github.com'
BASE = f'https://{API_HOST}/repos/{OWNER}/{REPO}/contents'
REPO_ROOT = pathlib.Path(__file__).resolve().parents[2]

SOURCES = {
    'webkit-debian-12.zip': {
        'ref': '2225d7b45ccb006285d330de9dd377c7106f02a0',
        'prefix': '.webkit-mirror-tmp/',
        'sums': 'SHA256SUMS',
        'manifest': 'MANIFEST.txt',
        'chunks': [f'webkit.zip.part-{i:03d}' for i in range(5)],
        'finalSha256': 'b4bd04ad50de9b41b755e4c25112ac34e7d13a8a7d2fdb5e63fa913aa52c90ba',
        'finalBytes': 106290873,
    },
    'webkit-debian12-libs.tar.gz': {
        'ref': '5bb1f0d27294e9c253a4c0d012d82d45f45d8e51',
        'prefix': '.webkit-libs-tmp/',
        'sums': 'SHA256SUMS',
        'manifest': 'MANIFEST.txt',
        'chunks': [f'libs.tar.gz.part-{i:03d}' for i in range(10)],
        'finalSha256': 'fe63a97e08cf59d1a135d4ae996109125fc94332d115f58fd7c91f1f50a234a4',
        'finalBytes': 198511693,
    },
}


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def lexical_absolute(raw: str | pathlib.Path) -> pathlib.Path:
    p = pathlib.Path(os.path.expanduser(os.fspath(raw)))
    if '..' in p.parts:
        raise RuntimeError(f'parent traversal is not allowed in output path: {p}')
    if not p.is_absolute():
        p = pathlib.Path.cwd() / p
    p = pathlib.Path(os.path.abspath(os.fspath(p)))
    current = p
    while True:
        if current.is_symlink():
            raise RuntimeError(f'symlink component in original output path: {current}')
        if current.parent == current:
            break
        current = current.parent
    return p


def validate_fresh_output(raw: str | pathlib.Path) -> pathlib.Path:
    out = lexical_absolute(raw)
    repo = REPO_ROOT.resolve()
    if out == repo or repo in out.parents:
        raise RuntimeError(f'material output must be outside the repository: {out}')
    if os.path.lexists(out):
        raise RuntimeError(f'material output must be fresh and nonexistent: {out}')
    return out


class RejectRedirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise RuntimeError(f'redirect refused by API-only policy: HTTP {code} {req.full_url} -> {newurl}')


def get(ref: str, path: str) -> bytes:
    url = f'{BASE}/{path}?ref={ref}'
    parsed = urllib.parse.urlsplit(url)
    if parsed.scheme != 'https' or parsed.hostname != API_HOST:
        raise RuntimeError(f'request outside api.github.com HTTPS policy: {url}')
    req = urllib.request.Request(url, headers={
        'Accept': 'application/vnd.github.raw',
        'User-Agent': 'arena-webkit-audit/2.0',
    })
    opener = urllib.request.build_opener(RejectRedirects())
    try:
        with opener.open(req, timeout=180) as response:
            final = urllib.parse.urlsplit(response.geturl())
            if response.status != 200:
                raise RuntimeError(f'HTTP {response.status} for API content {path}')
            if final.scheme != 'https' or final.hostname != API_HOST:
                raise RuntimeError(f'final response escaped API-only policy: {response.geturl()}')
            return response.read()
    except urllib.error.HTTPError as e:
        if 300 <= e.code < 400:
            raise RuntimeError(f'redirect refused by API-only policy: HTTP {e.code} for {path}') from e
        raise RuntimeError(f'GitHub API HTTP {e.code} for {path}') from e
    except urllib.error.URLError as e:
        raise RuntimeError(f'GitHub API transport/TLS failure for {path}: {e.reason}') from e


def fetch_all() -> dict[tuple[str, str], bytes]:
    jobs = []
    for archive, meta in SOURCES.items():
        for name in [meta['sums'], meta['manifest']] + meta['chunks']:
            jobs.append((archive, meta['ref'], meta['prefix'] + name, name))
    print(f'fetching {len(jobs)} immutable blobs from https://{API_HOST} only ...', flush=True)
    data: dict[tuple[str, str], bytes] = {}
    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as executor:
        futures = {executor.submit(get, ref, remote_path): (archive, name) for archive, ref, remote_path, name in jobs}
        for future in concurrent.futures.as_completed(futures):
            archive, name = futures[future]
            try:
                blob = future.result()
            except Exception as e:
                failures.append(f'{archive}/{name}: {type(e).__name__}: {e}')
                for pending in futures:
                    pending.cancel()
                continue
            data[(archive, name)] = blob
            print(f'  {archive}: {name}: {len(blob)} B', flush=True)
    if failures:
        raise RuntimeError('one or more API-only source reads failed:\n' + '\n'.join(failures))
    return data


def assemble(data: dict[tuple[str, str], bytes], staging: pathlib.Path) -> dict[str, dict[str, object]]:
    summary: dict[str, dict[str, object]] = {}
    sums_lines = []
    for archive, meta in SOURCES.items():
        sums = {}
        for line in data[(archive, meta['sums'])].decode('utf-8').splitlines():
            fields = line.split()
            if len(fields) != 2:
                raise RuntimeError(f'malformed SHA256SUMS entry for {archive}: {line!r}')
            digest, name = fields
            sums[name.lstrip('*')] = digest.lower()
        expected_names = set(meta['chunks'])
        if not expected_names.issubset(sums):
            raise RuntimeError(f'SHA256SUMS omits chunks for {archive}: {sorted(expected_names-set(sums))}')
        chunks = []
        for name in meta['chunks']:
            blob = data[(archive, name)]
            digest = sha256(blob)
            if digest != sums[name]:
                raise RuntimeError(f'chunk checksum mismatch {archive}/{name}: {digest} != {sums[name]}')
            chunks.append(blob)
        combined = b''.join(chunks)
        if len(combined) != meta['finalBytes']:
            raise RuntimeError(f'archive size mismatch {archive}: {len(combined)} != {meta["finalBytes"]}')
        digest = sha256(combined)
        if digest != meta['finalSha256']:
            raise RuntimeError(f'archive checksum mismatch {archive}: {digest} != {meta["finalSha256"]}')
        path = staging / archive
        with path.open('xb') as f:
            f.write(combined)
            f.flush()
            os.fsync(f.fileno())
        sidecar_name = archive.replace('.tar.gz', '').replace('.zip', '')
        for key in ('sums', 'manifest'):
            sidecar = staging / f'{sidecar_name}-{meta[key]}'
            with sidecar.open('xb') as f:
                f.write(data[(archive, meta[key])])
        sidecar = staging / f'{archive}.sha256'
        with sidecar.open('x', encoding='utf-8') as f:
            f.write(f'{digest}  {archive}\n')
        summary[archive] = {
            'bytes': len(combined), 'sha256': digest,
            'ref': meta['ref'], 'chunkCount': len(meta['chunks']),
            'chunkSha256': {name: sums[name] for name in meta['chunks']},
        }
        sums_lines.append(f'{digest}  {archive}')
        print(f'  VERIFIED {archive}: {len(combined)} B sha256={digest}', flush=True)
    with (staging / 'SHA256SUMS.txt').open('x', encoding='utf-8') as f:
        f.write('\n'.join(sums_lines) + '\n')
    marker = {
        'generatedAt': dt.datetime.now(dt.timezone.utc).replace(microsecond=0).isoformat().replace('+00:00', 'Z'),
        'status': 'VERIFIED_SESSION_SPECIFIC',
        'sourceHost': API_HOST,
        'redirectsFollowed': False,
        'actionsRunCreated': False,
        'archives': summary,
    }
    with (staging / '.arena-webkit-material-ready.json').open('x', encoding='utf-8') as f:
        json.dump(marker, f, indent=2, sort_keys=True)
        f.write('\n')
    return summary


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument('--out', required=True)
    args = parser.parse_args()
    out = validate_fresh_output(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    # The stage is private and sibling to the requested target. The target name
    # appears only after all API reads and every independent hash has passed.
    staging = pathlib.Path(tempfile.mkdtemp(prefix='.arena-webkit-material-stage-', dir=out.parent))
    try:
        data = fetch_all()
        summary = assemble(data, staging)
        if os.path.lexists(out):
            raise RuntimeError(f'material output appeared during fetch; refusing to overwrite: {out}')
        os.rename(staging, out)
        print(json.dumps({'ok': True, 'status': 'VERIFIED_SESSION_SPECIFIC', 'out': str(out), 'archives': summary}, indent=2))
        return 0
    except Exception as e:
        shutil.rmtree(staging, ignore_errors=True)
        print(f'fetch-material: BLOCKED ({type(e).__name__}): {e}', file=sys.stderr)
        return 1


if __name__ == '__main__':
    raise SystemExit(main())
