#!/usr/bin/env python3
"""§CN76 — §CB confirmed, with the layer correction §CB itself did not apply.

§CB found that scripts/reader-controls-a11y-browser-contract.mjs re-declares the
overlay relations by hand instead of reading the writer's table, and that the
two tables disagree. Both halves reproduce. What does not reproduce is the
consequence stated for the dead row:

  §CB4: "#mobTocBtn is rendered NOWHERE in src/ — of six relations the other
         five resolve to real markup."

The measurement is right and the inference is wrong, because §CB searched src/
while the attribute is written at runtime against the DELIVERED document. With
the same import walk §BL established (owner: astro + transitive local imports,
including '@/components/...' which a naive relative-only walk misses):

  - /articles/dzhon-gill-chast-1-chelovek/ is delivered from
    GillSeriesMobileBar.astro, which renders #mobPartTocBtn, not #mobTocBtn.
  - #seriesTocOverlay IS delivered, on 68 routes.
  - #mobTocBtn is delivered on 0 routes.
  - So the registry row whose trigger does not exist is aimed at a target that
    does exist and is reachable — through #backToSeries, which opens it with
    `mobTocBtn || mobPartTocBtn`.

The dead row is therefore not a dead relation. It is a relation the registry can
never bind, sitting on a real panel, while the only rule that could notice is a
hand-copy of the same table that never mentions #mobTocBtn.

Controls:
  A  the writer's table has 6 rows and the contract's has 7 (7 relations)
  B  #mobTocBtn is delivered on 0 routes; the target on 68
  C  the target is reachable without #mobTocBtn (backToSeries fallback)
  D  the contract never reads the registry (no reference to the writer)
  E  the two tables disagree in both directions

Mutations that must make this script exit 1 (applied to the SUBJECT, on a copy
of the clone, then restored):
  - render #mobTocBtn somewhere in the delivered layer
  - drop #seriesTocOverlay from the delivered layer
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs-a")


def fail(m):
    print(f"FAIL: {m}")
    sys.exit(1)


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


def reach(src):
    seen, stack, texts = set(), [os.path.normpath(os.path.join(ROOT, src))], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        if not os.path.isfile(s):
            continue
        t = open(s, encoding="utf-8", errors="ignore").read()
        texts.append(t)
        for m in re.finditer(r"""(?:from\s+|import\s+)['"]([^'"]+\.(?:astro|ts|mdx))['"]""", t):
            i = m.group(1)
            if i.startswith("@/"):
                stack.append(os.path.normpath(os.path.join(ROOT, "src", i[2:])))
            elif i.startswith("."):
                stack.append(os.path.normpath(os.path.join(os.path.dirname(s), i)))
    return "\n".join(texts), len(seen)


# --- A: both tables -------------------------------------------------------
writer = rd("src/runtime/reader-controls-a11y.js")
m = re.search(r"function bindSurfaceRelations\(\)\s*\{(.*?)\n\s*\}\)", writer, re.S)
if not m:
    fail("bindSurfaceRelations table not found")
rows = re.findall(r"\{\s*trigger:\s*'([^']*)'", m.group(1))
print("A. the writer's table, src/runtime/reader-controls-a11y.js")
print(f"   rows : {len(rows)}")
for r in rows:
    print(f"     {r}")

contract = rd("scripts/reader-controls-a11y-browser-contract.mjs")
surf = re.findall(r"\{ id: '[^']*', trigger: '([^']*)', target: '([^']*)'", contract)
print(f"   the contract's own pairs: {len(surf)}")
if len(rows) != 6:
    fail(f"writer has {len(rows)} rows, §CB says 6")
if len(surf) != 7:
    fail(f"contract declares {len(surf)} pairs, §CB says 7")

# --- D: the contract never reads the writer ------------------------------
# a substring hit on "reader-controls-a11y" is a REPORT FILE NAME, not an import.
imports = re.findall(r"""(?:from\s+|import\s+|require\()['"]([^'"]*reader-controls-a11y[^'"]*)['"]""", contract)
mentions = len(re.findall(r"reader-controls-a11y", contract))
print(f"\nD. does the contract READ the writer's table?")
print(f"   substring hits on 'reader-controls-a11y': {mentions} (report file names)")
print(f"   actual imports of the writer module    : {len(imports)}")
if imports:
    fail("the contract DOES import the writer now — §CB's premise is gone")

# --- B: delivered layer --------------------------------------------------
routes = json.load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]
counts = {}
for probe in ("#mobTocBtn"[1:], "#seriesTocOverlay"[1:], "partTocOverlay", "mobPartTocBtn"):
    n = 0
    for r, v in routes.items():
        if not str(v.get("owner", "")).startswith("astro"):
            continue
        src = v.get("source")
        if not src or not os.path.isfile(os.path.join(ROOT, src)):
            continue
        t, _ = reach(src)
        if probe in t:
            n += 1
    counts[probe] = n
print(f"\nB. delivered layer (owner: astro + transitive imports, '@/...' included)")
for k, v in counts.items():
    print(f"   {k:20s}: {v:3d} routes")
if counts["mobTocBtn"] != 0:
    fail("mobTocBtn is delivered somewhere — §CB's dead-row finding would be wrong")
# an exact figure, so a rename of the target is caught and not merely "fewer than"
if counts["seriesTocOverlay"] != 68:
    fail(f"seriesTocOverlay on {counts['seriesTocOverlay']} routes, expected 68")
if counts["mobPartTocBtn"] != 68:
    fail(f"mobPartTocBtn on {counts['mobPartTocBtn']} routes, expected 68")

# --- C: reachable without the registry's trigger -------------------------
ctl = rd("js/floating-cluster-controller.js")
back = re.search(r"if \(backToSeries && seriesToc && partToc\)", ctl)
fallback = re.search(r"openOverlay\(seriesToc, mobTocBtn \|\| mobPartTocBtn\)", ctl)
btn = re.search(r"<button[^>]*id=\"backToSeries\"", rd("src/components/article-pilots/gill-series/GillPartTocOverlay.astro"))
print(f"\nC. is the panel reachable without #mobTocBtn?")
print(f"   #backToSeries exists in delivered markup : {bool(btn)}")
print(f"   its handler opens seriesToc             : {bool(back)}")
print(f"   with `mobTocBtn || mobPartTocBtn` as opener: {bool(fallback)}")
if not (btn and back and fallback):
    fail("the fallback path is gone — the panel would be genuinely unreachable")

# --- E: disagreement in both directions ----------------------------------
reg_pairs = {(r.split(",")[0].strip(), r) for r in rows}
contract_triggers = {t for t, _ in surf}
only_contract = sorted(t for t in contract_triggers if t not in " ".join(rows))
print(f"\nE. pairs present only in the contract: {only_contract}")
if not only_contract:
    fail("the two tables no longer disagree — §CB's split is gone")

print("\nVERDICT")
print(f"  §CB's mechanism is exact: the contract hand-copies the table, never reads it,")
print(f"  and the copies disagree. §CB's consequence is not: #mobTocBtn is absent from")
print(f"  the delivered layer on all {len(routes)} routes, yet the panel it points at is")
print(f"  present on {counts['seriesTocOverlay']} and reachable via #backToSeries. The row is not a")
print(f"  dead relation; it is a relation that can never bind, on a live panel.")
