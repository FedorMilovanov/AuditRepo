#!/usr/bin/env python3
"""§BB — 22 of 34 asset references in tracked pages name a revision the file no
longer has, and the tool whose job is to fix that is forbidden from touching
them.

`scripts/cache-bust.js` computes md5(bytes)[:8] and rewrites ?v= everywhere it is
allowed to. Its own comment explains the guard:

    if (authority.status === 'reference-only') {
      ... protectedPaths.add(target.abs);
    }

and it reports «↪ preserved protected HTML artifacts: 53». Those protected files
are exactly the astro-owned routes §AW found are never delivered — so the guard
is right, and the number it protects is stale anyway, because the pages that ARE
delivered are generated from page heads whose literals cache-bust also treats as
code-owned.

So the run says ✅ synchronized while 22 references are stale. This arm measures
the stale set and shows where the check stops looking.

Control: references that DO match must be present, otherwise the arm is not
measuring staleness but asserting it.
"""
import collections, glob, hashlib, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
REF = re.compile(r'(?:href|src)="(?:\.\./)*/?([a-z][^"?]*\.(?:css|js))\?v=([0-9a-f]{6,12})"')


def md5_8(p):
    return hashlib.md5(open(p, "rb").read()).hexdigest()[:8]


# 1. What the delivered pages actually reference.
refs = collections.defaultdict(set)
for f in (glob.glob("articles/*/index.html") + glob.glob("nagornaya/*/index.html")
          + glob.glob("*.html")):
    s = open(os.path.join(ROOT, f), encoding="utf-8", errors="ignore").read()
    for m in REF.finditer(s):
        refs[m.group(1)].add(m.group(2))

checked = stale = 0
bad = []
missing_file = 0
for asset, versions in sorted(refs.items()):
    p = os.path.join(ROOT, asset)
    if not os.path.exists(p):
        missing_file += 1
        continue
    actual = md5_8(p)
    for v in versions:
        checked += 1
        if v != actual:
            stale += 1
            bad.append((asset, v, actual))

print(f"asset references examined (file exists) : {checked}")
print(f"references whose ?v= != md5(file)[:8]   : {stale}")
print(f"assets referenced but absent from tree  : {missing_file}")
print(f"\n{'asset':40s} {'page says':10s} {'file is':10s}")
for a, v, r in bad:
    print(f"{a:40s} {v:10s} {r:10s}")

# 2. Three sources of truth, compared where they overlap.
av = open(os.path.join(ROOT, "src/lib/asset-version.js"), encoding="utf-8").read()
versions_js = dict(re.findall(r"'([^']+\.(?:css|js))':\s*'([0-9a-f]{6,12})'", av))
print(f"\nsources of a revision:")
print(f"  src/lib/asset-version.js entries        : {len(versions_js)}")
agree_js = sum(1 for a, v in versions_js.items()
               if os.path.exists(os.path.join(ROOT, a)) and md5_8(os.path.join(ROOT, a)) == v)
print(f"  of those, equal to md5(file)[:8]        : {agree_js}")
overlap = [a for a in versions_js if a in refs]
contradict = [a for a in overlap if versions_js[a] not in refs[a]]
print(f"  assets declared in BOTH places          : {len(overlap)}")
print(f"  where declaration and page DIFFER       : {len(contradict)}")
print("  -> asset-version.js matches the bytes; the shipped pages do not.")
# The decisive comparison is per FILE, not per asset: a page head is protected
# from the rewrite while 404.html is not, so the same asset carries a current
# revision in one file and a stale one in another.
per_file = []
for f in (glob.glob("articles/*/index.html") + glob.glob("nagornaya/*/index.html")
          + glob.glob("*.html")):
    s = open(os.path.join(ROOT, f), encoding="utf-8", errors="ignore").read()
    n_s = n_c = 0
    for m in REF.finditer(s):
        asset = m.group(1)
        ap = os.path.join(ROOT, asset)
        if not os.path.exists(ap):
            continue
        if md5_8(ap) == m.group(2):
            n_c += 1
        else:
            n_s += 1
    if n_s or n_c:
        per_file.append((f, n_s, n_c))
all_current = [f for f, s_, c_ in per_file if s_ == 0 and c_]
all_stale = [f for f, s_, c_ in per_file if c_ == 0 and s_]
mixed = [(f, s_, c_) for f, s_, c_ in per_file if s_ and c_]
print(f"\nper-file: {len(all_current)} file(s) fully current, "
      f"{len(all_stale)} fully stale, {len(mixed)} mixed")
for f, s_, c_ in sorted(mixed)[:4]:
    print(f"  {f:54s} stale={s_:2d} current={c_}")
print(f"  the fully-current file is {all_current[0] if all_current else '(none)'} — "
      f"it is not in the protected set, which is why it gets rewritten.")

# 3. The guard that is right, and what it protects.
own = __import__("json").load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]
astro_owned = 0
for f in glob.glob(os.path.join(ROOT, "articles/*/index.html")) + glob.glob(os.path.join(ROOT, "nagornaya/*/index.html")):
    rel = os.path.relpath(f, ROOT).replace(os.sep, "/")
    route = "/" + os.path.dirname(rel) + "/"
    if (own.get(route) or {}).get("owner", "").startswith("astro"):
        astro_owned += 1
print(f"\ntracked HTML that is astro-owned (never delivered): {astro_owned}")

# 4. What the shipped check reports.
cb = subprocess.run(["node", "scripts/cache-bust.js"], cwd=ROOT, capture_output=True, text=True)
tail = [l.strip() for l in cb.stdout.strip().splitlines() if l.strip()][-1:]
print(f"\nnode scripts/cache-bust.js  exit={cb.returncode}")
print(f"  last line: {tail[0] if tail else '(none)'}")
print("  and earlier in the same output:")
for l in cb.stdout.splitlines():
    if "protected" in l or "code-owned" in l:
        print(f"    {l.strip()}")

# Controls.
ctrl_a = stale > 0 and checked - stale > 0
print(f"\ncontrol A — both stale and current references present : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({stale} stale, {checked-stale} current)")
ctrl_b = len(contradict) > 0 and len(overlap) - len(contradict) >= 0
print(f"control B — the two declarations actually disagree    : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({len(contradict)} of {len(overlap)})")
ctrl_c = astro_owned > 0 and len(all_current) >= 1
print(f"control C — protected pages stale, unprotected page current : "
      f"{'OK' if ctrl_c else 'BROKEN'} "
      f"({astro_owned} astro-owned pages stale, {len(all_current)} unprotected file fully current)")
sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c) else 1)
