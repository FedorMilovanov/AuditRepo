#!/usr/bin/env python3
"""audit-refs.py — self-audit of arena-8533aa13 packages: broken evidence/tools refs,
identity markers, Evidence fields. Usage: python3 audit-refs.py (from repo root)."""
import os, re, subprocess, sys
base = 'projects/gb-is-my-strength/incoming/arena-8533aa13'
main_files = set(subprocess.check_output(['git','ls-tree','-r','--name-only','HEAD','--',base], text=True).split())
disk = set()
for root, dirs, files in os.walk(base):
    for f in files: disk.add(os.path.join(root, f))
known = main_files | disk
pkgs = sorted(set(f.split('/')[4] for f in known if f.count('/') >= 5 and f.split('/')[4].startswith('2026-')))
broken, noted, wid = [], [], []
for p in pkgs:
    for doc in ['README.md', 'REPORT.md']:
        fp = os.path.join(base, p, doc)
        if not os.path.exists(fp): continue
        txt = open(fp, encoding='utf-8').read()
        for m in re.finditer(r'`(evidence/[^`]+|tools/[^`]+)`', txt):
            ref = m.group(1)
            if '*' in ref or '{' in ref or '..' in ref or '…' in ref:
                wid.append(f"{p}/{doc}: {ref}"); continue
            full = f"{base}/{p}/{ref}"
            if full not in known:
                if 'волна 36' in txt: noted.append(f"{p}/{doc}: {ref}")
                else: broken.append(f"{p}/{doc}: {ref}")
print(f"packages: {len(pkgs)}")
print(f"wildcard refs (notation, not errors): {len(wid)}")
print(f"broken refs WITH explanatory note: {len(noted)}")
print(f"broken refs WITHOUT note: {len(broken)}")
for x in broken: print("  UNNOTED:", x)
sys.exit(1 if broken else 0)
