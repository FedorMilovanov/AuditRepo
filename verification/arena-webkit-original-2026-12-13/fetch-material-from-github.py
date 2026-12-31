#!/usr/bin/env python3
"""Rebuild the pinned WebKit install material from repository history via GitHub API.

This is the PERMITTED network path for a clean reinstall in restricted Arena:

  * host: api.github.com only (raw Contents API);
  * no GitHub Actions run, no workflow, no artifact route;
  * no cdn.playwright.dev, no apt/deb.debian.org, no raw/release hosts;
  * every chunk is checked against the SHA256SUMS stored in the same tree;
  * each reassembled archive is checked against an independently pinned SHA-256.

The chunks were produced by the HISTORICAL temporary mirror in Dec 2026 and are
still present in the branch's Git history.  This script READS those immutable
blobs; it does not repeat the old download and does not use session-local
hidden trees.  Owner permission is still required before treating the retained
local copies as the install source.

Usage:
  python3 fetch-material-from-github.py --out <fresh material dir>
"""
import argparse
import concurrent.futures
import hashlib
import os
import sys
import urllib.request

OWNER = 'FedorMilovanov'
REPO = 'AuditRepo'
BASE = f'https://api.github.com/repos/{OWNER}/{REPO}/contents'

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

def sha256(b):
    return hashlib.sha256(b).digest().hex()

def get(ref, path):
    url = f'{BASE}/{path}?ref={ref}'
    req = urllib.request.Request(url, headers={
        'Accept': 'application/vnd.github.raw',
        'User-Agent': 'arena-webkit-audit/1.0',
    })
    with urllib.request.urlopen(req, timeout=180) as r:
        if r.status != 200:
            raise RuntimeError(f'HTTP {r.status} for {path}')
        return r.read()

def main():
    p = argparse.ArgumentParser()
    p.add_argument('--out', required=True)
    a = p.parse_args()
    out = os.path.realpath(a.out)
    os.makedirs(out, exist_ok=True)
    jobs = []
    for arc, meta in SOURCES.items():
        for name in [meta['sums'], meta['manifest']] + meta['chunks']:
            jobs.append((arc, meta['ref'], meta['prefix'] + name, name))
    print(f'fetching {len(jobs)} immutable blobs from api.github.com ...')
    with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
        fut = {ex.submit(get, ref, path): (arc, name) for arc, ref, path, name in jobs}
        data = {}
        for f in concurrent.futures.as_completed(fut):
            arc, name = fut[f]
            b = f.result()
            data[(arc, name)] = b
            print(f'  {arc}: {name}: {len(b)} B')

    for arc, meta in SOURCES.items():
        sums = {}
        for line in data[(arc, meta['sums'])].decode().splitlines():
            h, n = line.split()
            sums[n] = h
        for n in meta['chunks']:
            h = sha256(data[(arc, n)])
            if h != sums[n]:
                sys.exit(f'chunk checksum mismatch {arc}/{n}: {h} != {sums[n]}')
        blob = b''.join(data[(arc, n)] for n in meta['chunks'])
        if len(blob) != meta['finalBytes']:
            sys.exit(f'archive size mismatch {arc}: {len(blob)}')
        h = sha256(blob)
        if h != meta['finalSha256']:
            sys.exit(f'archive checksum mismatch {arc}: {h}')
        path = os.path.join(out, arc)
        with open(path, 'wb') as f:
            f.write(blob)
        with open(path + '.sha256', 'w') as f:
            f.write(f'{h}  {arc}\n')
        print(f'  OK {arc}: {len(blob)} B sha256={h}')
        # Keep the provenance manifests next to the archives.
        for n in [meta['sums'], meta['manifest']]:
            with open(os.path.join(out, arc.replace('.tar.gz', '').replace('.zip', '') + '-' + n), 'wb') as f:
                f.write(data[(arc, n)])

    with open(os.path.join(out, 'SHA256SUMS.txt'), 'w') as f:
        for arc, meta in SOURCES.items():
            f.write(f"{meta['finalSha256']}  {arc}\n")
    print('fetch-material-from-github: OK ->', out)

if __name__ == '__main__':
    main()
