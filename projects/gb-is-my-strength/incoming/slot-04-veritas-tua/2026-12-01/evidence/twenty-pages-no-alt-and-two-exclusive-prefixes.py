#!/usr/bin/env python3
"""§CN75 — §CD confirmed on components, wrong on the unit, and the product has
a second rule with the same shape but a different exclusive prefix.

§CD says: 51 components render og:image, 38 render og:image:alt, 13 do not (11
of them baptisty-rossii); the only rule that requires alt is G111 in audit-pro.js
and it reads 404.html alone.

Measured here, from the delivered layer (owner: astro + transitive local
imports), the picture is the same defect counted in the unit that matters:

  1. §CD's 51/38/13 is exact — as COMPONENTS. Routes are 113: every one renders
     og:image, 93 render og:image:alt, 20 do not. §CD understates by counting
     files instead of pages, so "one page out of 51" is really "20 of 113".

  2. §CD's claim that the rule exists only for 404.html is incomplete. There is
     a second, route-registry-driven rule — scripts/lib/seo-route-contract.js —
     that requires og:image:alt and twitter:image:alt, but only when the route
     starts with '/journal/': three routes. audit-pro's G111 covers 404.html:
     one file. Between the two, four of 113 routes carry a requirement.

  3. The 20 without alt split cleanly by whether their image is unique:
       11 baptisty-rossii — eleven DIFFERENT archival photographs, one per page
        9 karty            — the SAME og-karty-1200x630.webp, ten times
     §CD's argument from "their cards carry archival photos" holds for the 11 and
     does not hold for the 9.

Controls:
  A  the component count reproduces §CD exactly (51 / 38 / 13)
  B  the delivered-route count is different and larger (113 / 93 / 20)
  C  G111 really is scoped to 404.html
  D  seo-route-contract really is scoped to /journal/ (3 routes)
  E  the 20 split by image identity as stated for the defect argument

Mutations that must make this script exit 1:
  - claim the component count is not 51/38/13
  - claim the route count equals the component count
  - claim seo-route-contract applies to all routes
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs-a")


def fail(m):
    print(f"FAIL: {m}")
    sys.exit(1)


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


def walk(exts):
    for dp, dns, fs in os.walk(os.path.join(ROOT, "src")):
        for f in fs:
            if f.endswith(exts):
                yield os.path.join(dp, f)


OG = re.compile(r"""property=["']og:image["']""")
ALT = re.compile(r"og:image:alt")

# --- A: components, as §CD counted them -----------------------------------
astro = list(walk((".astro",)))
c_og = [p for p in astro if OG.search(rd(os.path.relpath(p, ROOT)))]
c_alt = [p for p in astro if ALT.search(rd(os.path.relpath(p, ROOT)))]
c_missing = [p for p in c_og if p not in c_alt]
print("A. components (.astro), the unit §CD used")
print(f"   og:image            : {len(c_og)}")
print(f"   og:image:alt        : {len(c_alt)}")
print(f"   og:image w/o alt    : {len(c_missing)}")
if (len(c_og), len(c_alt), len(c_missing)) != (51, 38, 13):
    fail(f"§CD's 51/38/13 does not reproduce: {len(c_og)}/{len(c_alt)}/{len(c_missing)}")

by_dir = {}
for p in c_missing:
    d = os.path.relpath(p, os.path.join(ROOT, "src")).split("/")[1]
    by_dir[d] = by_dir.get(d, 0) + 1
print(f"   by family           : {by_dir}")
if by_dir.get("baptisty-rossii") != 11:
    fail("the baptisty-rossii family is not the 11 §CD reports")

# --- B: delivered routes -------------------------------------------------
routes = json.load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]


def reach(src):
    seen, stack, texts = set(), [src], []
    while stack:
        s = stack.pop()
        if s in seen or not os.path.isfile(os.path.join(ROOT, s)):
            continue
        seen.add(s)
        t = rd(s)
        texts.append(t)
        for m in re.finditer(r"""from\s+['"](@/[^'"]+\.(?:astro|ts))['"]""", t):
            stack.append("src/" + m.group(1)[2:])
    return "\n".join(texts)


og_routes, alt_routes, missing = 0, 0, []
for r, v in routes.items():
    if not str(v.get("owner", "")).startswith("astro"):
        continue
    src = v.get("source")
    if not src or not os.path.isfile(os.path.join(ROOT, src)):
        continue
    t = reach(src)
    if OG.search(t):
        og_routes += 1
        if not ALT.search(t):
            missing.append(r)
    if ALT.search(t):
        alt_routes += 1

print(f"\nB. delivered astro routes (owner: astro + transitive imports)")
print(f"   routes              : {len([1 for v in routes.values() if str(v.get('owner','')).startswith('astro')])}")
print(f"   render og:image     : {og_routes}")
print(f"   render og:image:alt : {alt_routes}")
print(f"   og:image w/o alt    : {len(missing)}")
if og_routes != 113:
    fail(f"expected 113 routes rendering og:image, measured {og_routes}")
if len(missing) != 20:
    fail(f"expected 20 routes without alt, measured {len(missing)}")
if len(missing) == len(c_missing):
    fail("route count equals component count — the two units would be the same here")

# --- C: G111 scope -------------------------------------------------------
ap = rd("scripts/audit-pro.js")
g111 = re.search(r"function notFoundMetaHygieneGuard\(\)\s*\{[^}]*?path\.join\(ROOT, '404\.html'\)", ap, re.S)
print(f"\nC. audit-pro.js G111")
print(f"   reads exactly 404.html : {bool(g111)}")
if not g111:
    fail("G111 is not scoped to 404.html any more")

# --- D: the second rule --------------------------------------------------
seo = rd("scripts/lib/seo-route-contract.js")
pfx = re.search(r"const JOURNAL_ROUTE_PREFIX = '([^']+)'", seo)
cond = re.search(r"requiredMeta = normalizedRoute\.startsWith\(JOURNAL_ROUTE_PREFIX\)", seo)
journal_routes = [r for r, v in routes.items()
                  if str(v.get("owner", "")).startswith("astro") and r.startswith("/journal/")]
print(f"\nD. scripts/lib/seo-route-contract.js — a second rule of the same shape")
print(f"   prefix constant        : {pfx.group(1) if pfx else '(none)'}")
print(f"   alt required only then : {bool(cond)}")
print(f"   routes it covers       : {len(journal_routes)} -> {journal_routes}")
if not (cond and pfx):
    fail("the /journal/ condition is gone — re-measure before claiming §CD is incomplete")
if pfx.group(1) != "/journal/":
    fail(f"the prefix is {pfx.group(1)}, not /journal/ — the coverage claim is wrong")
if len(journal_routes) != 3:
    fail(f"expected 3 journal routes, measured {len(journal_routes)}")
print(f"   so four of 113 routes carry an alt requirement: 3 journal + 404.html")

# --- E: the 20, split by image identity ----------------------------------
def og_image(t):
    for m in re.finditer(r"<meta\b([^>]*)>", t, re.I):
        a = m.group(1)
        if re.search(r"""property\s*=\s*["']og:image["']""", a, re.I):
            c = re.search(r"""content\s*=\s*(?:"([^"]*)"|'([^']*)'|\{([^}]*)\})""", a)
            if c:
                return c.group(1) or c.group(2) or "{" + c.group(3) + "}"
    return None


imgs = {}
for r, v in routes.items():
    if not str(v.get("owner", "")).startswith("astro"):
        continue
    src = v.get("source")
    if not src or not os.path.isfile(os.path.join(ROOT, src)):
        continue
    t = reach(src)
    if ALT.search(t):
        continue
    imgs[r] = og_image(t)

import collections
counts = collections.Counter(imgs.values())
unique = [r for r in imgs if counts[imgs[r]] == 1]
shared = [r for r in imgs if counts[imgs[r]] > 1]
print(f"\nE. the {len(imgs)} routes without alt, by whether their image is theirs alone")
print(f"   unique image  : {len(unique)}  ({', '.join(sorted(set(r.split('/')[1] for r in unique)))})")
print(f"   shared image  : {len(shared)}  ({', '.join(sorted(set(r.split('/')[1] for r in shared)))})")
print(f"   shared value  : {[u for u, n in counts.items() if n > 1]}")
if len(unique) != 11 or len(shared) != 9:
    fail(f"expected 11 unique / 9 shared, measured {len(unique)} / {len(shared)}")

print("\nVERDICT")
print(f"  §CD's defect is real and reproduced, but its unit is components: 13 files.")
print(f"  In pages it is {len(missing)} of 113. The rule §CD found is not the only one —")
print(f"  seo-route-contract requires the same attribute for /journal/ and nothing")
print(f"  else, so the product holds the requirement in two places, each for one")
print(f"  prefix. {len(unique)} of the {len(missing)} carry an image that belongs to that page alone;")
print(f"  for those the missing description is the whole point of the attribute.")
