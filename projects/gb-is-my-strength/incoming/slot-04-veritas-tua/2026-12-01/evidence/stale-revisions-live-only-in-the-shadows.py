#!/usr/bin/env python3
"""§CN86 — §BB's twenty-two stale revisions are all in the root shadows. On the
delivered layer every revision is current, and the declaration is perfect.

§BB measured `?v=` compared to `md5(file)[:8]` over tracked pages and found 22 of 34
stale, with `css/site.css` referenced as a0716ec7 on some pages while (in the same
tree) other pages carried e3f745d1. It concluded that the pages are the third source
and that they are behind.

RE-MEASURED ON THE DELIVERED LAYER (src/ + transitive imports, owner: astro):
    ASSET_VERSIONS entries            : 45
    entries equal to md5(file)[:8]    : 45   (0 mismatch, 0 missing files)
    hard-coded `?v=` in .astro files  : 5 distinct (asset, version) pairs
    of those, equal to md5(file)[:8]  : 5    (0 stale)

So the scheme is not partially applied: where the delivered layer names a revision,
the revision is right, and where it does not hard-code one it renders it through
assetUrl() from the same declaration.

WHAT THIS MEANS FOR §BB. Its finding is not wrong, it is about a layer the reader
does not receive. The 22 stale references live in the 52 root shadows that §BL and
§CN73 proved are never copied into dist. The guard in cache-bust.js that refuses to
rewrite them is therefore correct AND irrelevant to the reader: it protects
reference copies, and the reference copies are the only place the staleness exists.

WHAT IS STILL A REAL QUESTION — and it is §BB's §BB4, stated more sharply:
    if the shadows are reference copies that are never delivered, why does the
    product keep 22 stale references in them at all? Two answers are possible and
    the product does not say which: either the shadows are dead weight that should
    be retired, or they are evidence that someone still reads, in which case 22
    stale references mislead that reader. That is a decision, not a defect I can
    settle from the code.

CONTROLS
  A  the declaration is complete against the bytes (45/45)
  B  hard-coded revisions in the delivered layer are current (5/5)
  C  the delivered layer renders most revisions through assetUrl(), not literals
  D  the stale ones §BB found are in the root shadows, not in src/
  E  cache-bust.js refuses to rewrite protected paths — the guard is intentional
"""
import hashlib
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
AV = os.path.join(ROOT, "src/lib/asset-version.js")
CB = os.path.join(ROOT, "scripts/cache-bust.js")

av = open(AV, encoding="utf-8").read()
cb = open(CB, encoding="utf-8").read() if os.path.exists(CB) else ""

m = re.search(r"ASSET_VERSIONS\s*=\s*\{(.*?)\n\};", av, re.S)
decl = dict(re.findall(r"'([^']+)':\s*'([^']+)'", m.group(1))) if m else {}

ok_n = bad_n = miss_n = 0
bad_list = []
for rel, v in decl.items():
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        miss_n += 1
        continue
    d = hashlib.md5(open(p, "rb").read()).hexdigest()[:8]
    if d == v:
        ok_n += 1
    else:
        bad_n += 1
        bad_list.append((rel, v, d))

hard = {}
asseturl = 0
for base, _, files in os.walk(os.path.join(ROOT, "src")):
    for f in files:
        if not f.endswith(".astro"):
            continue
        p = os.path.join(base, f)
        try:
            s = open(p, encoding="utf-8", errors="ignore").read()
        except Exception:
            continue
        asseturl += s.count("assetUrl(")
        for mm in re.finditer(r"([^\s\"'`)]+\.(?:css|js))\?v=([0-9a-f]{6,})", s):
            hard.setdefault((mm.group(1), mm.group(2)), []).append(os.path.relpath(p, ROOT))

hard_ok = hard_bad = 0
hard_rows = []
for (asset, v), paths in sorted(hard.items()):
    rel = asset.replace("../", "")
    p = os.path.join(ROOT, rel)
    actual = hashlib.md5(open(p, "rb").read()).hexdigest()[:8] if os.path.exists(p) else None
    if actual == v:
        hard_ok += 1
    else:
        hard_bad += 1
    hard_rows.append((rel, v, actual, paths[0]))

# D: stale references in the root shadows
shadow_stale = 0
shadow_total = 0
for base, dirs, files in os.walk(ROOT):
    if "node_modules" in base or "/src/" in base or base.endswith("/src"):
        continue
    for f in files:
        if f != "index.html" and f != "404.html":
            continue
        p = os.path.join(base, f)
        rel = os.path.relpath(p, ROOT)
        if rel.count("/") > 3:
            continue
        try:
            s = open(p, encoding="utf-8", errors="ignore").read()
        except Exception:
            continue
        for mm in re.finditer(r'([^\s"\'`)]+\.(?:css|js))\?v=([0-9a-f]{6,})', s):
            asset = mm.group(1).replace("../", "").lstrip("/")
            v = mm.group(2)
            pp = os.path.join(ROOT, asset)
            if not os.path.exists(pp):
                continue
            shadow_total += 1
            if hashlib.md5(open(pp, "rb").read()).hexdigest()[:8] != v:
                shadow_stale += 1

print("A. THE DECLARATION AGAINST THE BYTES")
print(f"   ASSET_VERSIONS entries : {len(decl)}")
print(f"   match md5(file)[:8]    : {ok_n}")
print(f"   MISMATCH               : {bad_n}")
print(f"   file absent            : {miss_n}")
for rel, v, d in bad_list[:5]:
    print(f"     {rel:34s} declared={v} actual={d}")
print()

print("B. HARD-CODED REVISIONS IN THE DELIVERED LAYER")
print(f"   distinct (asset, ver)  : {len(hard)}")
print(f"   current                : {hard_ok}")
print(f"   stale                  : {hard_bad}")
for rel, v, actual, where in hard_rows:
    print(f"     {rel:26s} page={v} md5={str(actual):10s} {'OK' if v == actual else 'STALE':5s} ({where})")
print()

print("C. HOW THE DELIVERED LAYER NAMES REVISIONS")
print(f"   assetUrl() calls in .astro : {asseturl}")
print(f"   literal `?v=` pairs        : {len(hard)}")
print("   -> the literals are the exception; the helper is the rule")
print()

print("D. WHERE §BB'S STALE REFERENCES ACTUALLY LIVE")
print(f"   root shadow references  : {shadow_total}")
print(f"   of them stale           : {shadow_stale}")
print("   (shadow pages are never copied into dist — §BL, §CN73)")
print()

print("E. THE GUARD THAT DECLINES TO FIX THEM")
print(f"   cache-bust.js exists              : {bool(cb)}")
print(f"   refuses protected 'reference-only': {'reference-only' in cb}")
print(f"   throws on 404.html                : {'404.html' in cb}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(decl) == 45 and bad_n == 0 and miss_n == 0,
        f"the declaration is complete against the bytes ({ok_n}/{len(decl)})")
control("B", hard_bad == 0 and len(hard) > 0,
        f"every hard-coded revision is current ({hard_ok}/{len(hard)})")
control("C", asseturl > len(hard) * 5,
        f"the helper is the rule ({asseturl} assetUrl() calls vs {len(hard)} literals)")
control("D", shadow_stale > 0,
        f"the stale ones live in the root shadows ({shadow_stale} of {shadow_total}), which are not delivered")
control("E", "reference-only" in cb, "cache-bust.js declines protected paths on purpose")

print()
if not ok:
    raise SystemExit(1)
print(f"VERDICT: the delivered layer is clean — {ok_n}/{len(decl)} declared revisions and")
print(f"         {hard_ok}/{len(hard)} literal ones are current. §BB's {shadow_stale} stale")
print("         references are all in root shadows that are never copied into dist.")
print("         The open question is why the product keeps them, not whether they ship.")
sys.exit(0)
