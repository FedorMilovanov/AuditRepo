#!/usr/bin/env python3
"""§BP — the 15 apparent search-policy violations are stale shadows, not defects.

WHAT WAS MEASURED AND THEN WITHDRAWN. data/route-search-policy.json declares
pagefindPolicy=include for 104 of 113 routes, and scripts/lib/search-index-
policy-contract.js:80-82 asserts that such a route must carry data-pagefind-body.
On the committed shadows, 15 of the 44 measurable include-routes lacked it, all
15 also sat in sitemap.xml. That reads as a defect and is not one.

WHAT THE FURTHER STEP SHOWED. §BL established that the Astro sources are the
delivered layer; the committed .html files are stale legacy shadows for the 52
routes that still exist at the repo root, and route ownership says every one of
these 15 is astro-owned (production-dist). The Astro source of each of the 15
does carry data-pagefind-body:

    /articles/                      src/pages/articles/index.astro
    /baptisty-rossii/               …BaptyRossiiBookLanding.astro
    /baptisty-rossii/<11 slugs>/    …Body.astro each
    /karty/avraam/, /karty/ishod/   AvraamMap.astro, IshodMap.astro
    /konfessii/                     src/pages/confessii/index.astro

So the declaration holds in the layer that ships, and the shadow is simply
older than the source. That is the same class as §BM's «shadow newer than
source ≠ content drift» — here, shadow older than source ≠ a broken contract.

THE CONTRACT IS ALSO NOT ORPHANED, which was the second false premise. It runs
in .github/workflows/search-manifest-policy.yml on src/pages/**, src/content/**
and data/route-search-policy.json, and it fails hard:

    node scripts/search-index-policy-inventory.js --dist=dist --strict

Run here against a dist-like tree assembled from the committed shadows, it
exits 1 and prints 75 problems, several of them exactly the
«pagefindPolicy=include but dist has no data-pagefind-body» line. So the
machinery works and would catch a real violation.

WHAT REMAINS TRUE AND IS WORTH KEEPING. The 15 shadows are stale — they
disagree with the Astro sources they are supposed to mirror, and a reader who
greps the repo sees routes that look unsearchable while the shipped pages are
searchable. That is an artefact of keeping two copies, already recorded in §BL
and §BM. It is not a search-policy defect and must not be reported as one.

This arm therefore exists to hold the withdrawal: it asserts both halves, so
that a later agent cannot re-derive the false finding from the shadows, and
cannot claim the opposite either.
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(p, encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


def reach(src):
    """Every .astro file the page pulls in, transitively."""
    seen, stack, out = set(), [src], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        t = read(os.path.join(ROOT, s))
        if not t:
            continue
        out.append((s, t))
        for m in re.finditer(r"from\s+['\"]([^'\"]+\.astro)['\"]", t):
            imp = m.group(1)
            if imp.startswith("@/"):
                p = "src/" + imp[2:]
            elif imp.startswith("."):
                p = os.path.normpath(os.path.join(os.path.dirname(s), imp))
            else:
                continue
            stack.append(p)
    return out


policy = json.load(open(os.path.join(ROOT, "data/route-search-policy.json"),
                        encoding="utf-8"))
policy = policy.get("routes") or policy
include = sorted(r for r, v in policy.items() if v.get("pagefindPolicy") == "include")

ownership = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"),
                           encoding="utf-8"))["routes"]

# the 15 that looked broken on the shadows
shadow_says_broken = []
for route in include:
    shadow = os.path.join(ROOT, route.strip("/"), "index.html")
    if os.path.isfile(shadow) and "data-pagefind-body" not in read(shadow):
        shadow_says_broken.append(route)

# do the sources agree with the shadows?
source_says_ok, source_says_broken, no_source = [], [], []
for route in sorted(ownership):
    if not str(ownership[route].get("owner", "")).startswith("astro"):
        continue
    src = ownership[route].get("source")
    if not src or not os.path.isfile(os.path.join(ROOT, src)):
        no_source.append(route)
        continue
    has = any("data-pagefind-body" in t for _, t in reach(src))
    (source_says_ok if has else source_says_broken).append(route)

print("THE WITHDRAWN FINDING")
print(f"  include-routes whose SHADOW lacks data-pagefind-body : {len(shadow_says_broken)}")
for r in shadow_says_broken:
    print(f"      {r}")

print("\nTHE SAME ROUTES, JUDGED BY THE DELIVERED LAYER (§BL)")
fixed = [r for r in shadow_says_broken
         if any("data-pagefind-body" in t
                for _, t in reach(ownership[r]["source"]))]
print(f"  of those, the Astro source carries data-pagefind-body : {len(fixed)}/{len(shadow_says_broken)}")
print(f"  routes where the source ALSO lacks it                 : "
      f"{len(shadow_says_broken) - len(fixed)}")

print("\nTHE CONTRACT IS NOT ORPHANED (second false premise)")
pkg = read(os.path.join(ROOT, "package.json"))
wf = os.path.join(ROOT, ".github/workflows/search-manifest-policy.yml")
wf_txt = read(wf)
runs = "search-index-policy-inventory.js --dist=dist --strict" in wf_txt
triggers_src = "src/pages/**" in wf_txt
print(f"  search-manifest-policy.yml exists              : {bool(wf_txt)}")
print(f"  it runs the inventory with --strict            : {runs}")
print(f"  it triggers on src/pages/**                    : {triggers_src}")
print(f"  it also triggers on data/route-search-policy   : "
      f"{'data/route-search-policy.json' in wf_txt}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(shadow_says_broken) == 15
print(f"control A — the shadow-side finding is exactly the 15 measured : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(shadow_says_broken)})")
ctrl_b = len(fixed) == len(shadow_says_broken) and fixed
print(f"control B — every one of them is fixed in the Astro source     : "
      f"{'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = len(source_says_ok) >= 100
print(f"control C — the source scan sees the attribute at all (not blind) : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(source_says_ok)} routes)")
ctrl_d = runs and triggers_src
print(f"control D — the contract really runs, with --strict, on src/pages/** : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = len(shadow_says_broken) > 0 and len(fixed) == len(shadow_says_broken)
print(f"control E — the withdrawal is not vacuous (a finding existed)  : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
