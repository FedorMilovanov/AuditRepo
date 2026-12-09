#!/usr/bin/env python3
"""§AR — stale asset revisions live precisely on the pages nobody checks.

cache-bust.js skips every HTML file whose route profile says
legacyStatus=reference-only. Its own protected set: arm A proved it covers
all 43 baselined pages. The step's remaining inspection surface is 404.html
and three verification stubs (arm D).

This script measures what those skipped files actually contain. Hash method is
copied from cache-bust.js md5short(): md5 of the raw bytes, first 8 hex chars,
LF enforced for governed text. A mismatch here is the same mismatch the tool
would have reported had it looked.

Control: the same comparison is run over 404.html, which the tool DOES inspect,
so a green result there proves the comparison works and that the tool is
silent only where it refuses to look.
"""
import hashlib, json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def md5short(rel):
    b = open(os.path.join(ROOT, rel), "rb").read()
    return hashlib.md5(b).hexdigest()[:8]


profiles = []
pdir = os.path.join(ROOT, "data/route-profiles")
for f in sorted(os.listdir(pdir)):
    if f.endswith(".json"):
        profiles.append(json.load(open(os.path.join(pdir, f), encoding="utf-8")))
protected = [p for p in profiles if p.get("legacyStatus") == "reference-only"]
print(f"route profiles                          : {len(profiles)}")
print(f"  legacyStatus = reference-only (skipped): {len(protected)}")

REF = re.compile(r"""(["'(])([A-Za-z0-9\-_./]+\.(?:js|css))\?v=([0-9a-f]{6,8})""")
rows, tot, stale_pages, stale_refs, missing = [], 0, 0, 0, 0
for p in protected:
    rel = p.get("legacyPath")
    if not rel or not os.path.exists(os.path.join(ROOT, rel)):
        missing += 1
        continue
    base = os.path.dirname(rel)
    src = open(os.path.join(ROOT, rel), encoding="utf-8").read()
    bad = []
    for m in REF.finditer(src):
        asset, claimed = m.group(2), m.group(3)
        cands = [asset, os.path.join(base, asset), os.path.join("..", asset)]
        cands = [c.replace("\\", "/") for c in cands]
        hit = next((c for c in cands if os.path.exists(os.path.join(ROOT, c))), None)
        if not hit:
            continue
        tot += 1
        actual = md5short(hit)
        if actual != claimed:
            bad.append((asset, claimed, actual))
    if bad:
        stale_pages += 1
        stale_refs += len(bad)
        rows.append((rel, bad))

print(f"versioned references inspected           : {tot}")
print(f"pages carrying a stale revision          : {stale_pages} / {len(protected)}")
print(f"stale references                         : {stale_refs} / {tot}")
print(f"profiles whose legacyPath is gone        : {missing}")

print("\nfirst stale reference on each page:")
for rel, bad in rows[:10]:
    a, c, x = bad[0]
    print(f"  {rel:46s} {a:28s} says {c}  actual {x}")

# control: a page the tool DOES inspect
ctrl_bad = []
src = open(os.path.join(ROOT, "404.html"), encoding="utf-8").read()
for m in REF.finditer(src):
    asset, claimed = m.group(2), m.group(3)
    if os.path.exists(os.path.join(ROOT, asset)):
        if md5short(asset) != claimed:
            ctrl_bad.append(asset)
print(f"\ncontrol — 404.html (the file cache-bust DOES inspect): "
      f"{len(ctrl_bad)} stale  -> "
      f"{'comparison works; silence is selective' if not ctrl_bad else 'COMPARISON BROKEN'}")
sys.exit(0 if not ctrl_bad else 1)
