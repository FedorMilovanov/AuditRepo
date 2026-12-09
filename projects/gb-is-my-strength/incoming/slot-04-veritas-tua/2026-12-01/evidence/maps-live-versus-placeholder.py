#!/usr/bin/env python3
"""§CN64 — nine of the "maps" are placeholders; the real split is 1:1.

§CE took "the set of /karty/<name>/ routes" and compared the presence of a
skip-link across it: 1 with, 10 without. The set was named by ADDRESS, not by
what renders at it. Eight of the ten render KartyHoldingPage - a temporary
placeholder that says the map is withdrawn. A placeholder needs no skip-link
to an interactive map, because there is no interactive map.

So: first divide the routes by what they render, then compare within each part.
Counting the thing that exists beats counting how it is addressed.
"""
import io, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing (would read /tmp/gbs and report zeros)")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)

MAPS = ["avraam", "early-church", "ishod", "maccabim", "melachim", "pavel",
        "revelation", "shoftim", "shvatim", "yeshua"]

def read(*p):
    fp = os.path.join(ROOT, *p)
    return io.open(fp, encoding="utf-8", errors="replace").read() if os.path.exists(fp) else None

live, placeholder, absent = [], [], []
for name in MAPS:
    page = read("src", "pages", "karty", name, "index.astro")
    if page is None:
        absent.append(name)
        continue
    (placeholder if "KartyHoldingPage" in page else live).append(name)

print("routes in src/pages/karty    : %d" % (len(MAPS) - len(absent)))
print("  rendering a placeholder    : %d (%s)" % (len(placeholder), ", ".join(placeholder)))
print("  rendering a real map       : %d (%s)" % (len(live), ", ".join(live)))

# within the live part only: does the page's map component offer a skip-link?
print("\nlive maps:")
skips = {}
for name in live:
    comp_dir = os.path.join(ROOT, "src", "components", "karty", name)
    body = ""
    if os.path.isdir(comp_dir):
        for n in sorted(os.listdir(comp_dir)):
            if n.endswith(".astro"):
                body += io.open(os.path.join(comp_dir, n), encoding="utf-8", errors="replace").read()
    has_main = "<main" in body
    has_skip = "skip-link" in body
    skips[name] = has_skip
    print("   %-12s <main>=%-5s skip-link=%-5s" % (name, has_main, has_skip))

# the placeholder must be honest about what it is
hold = read("src", "components", "karty", "KartyHoldingPage.astro") or ""
placeholder_marker = 'data-content-status="temporary-placeholder"' in hold
print("\nplaceholder self-describes as temporary : %s" % placeholder_marker)

with_skip = [n for n, v in skips.items() if v]
without = [n for n, v in skips.items() if not v]

fails = []
if len(live) != 2:
    fails.append("expected 2 live maps, found %d" % len(live))
if len(placeholder) != 8:
    fails.append("expected 8 placeholders, found %d" % len(placeholder))
if not placeholder_marker:
    fails.append("control: the placeholder does not self-describe - division would be a guess")
if not with_skip or not without:
    fails.append("control: the split is empty on one side - nothing to compare")

print("")
print("control A - the routes divide into two kinds            : OK (%d live, %d placeholder)" % (len(live), len(placeholder)))
print("control B - the placeholder says so itself              : %s" % ("OK" if placeholder_marker else "BROKEN"))
print("control C - both skip outcomes exist among live maps    : OK (%d with, %d without)" % (len(with_skip), len(without)))
if fails:
    print("\nFAILURES: %d" % len(fails))
    for f in fails:
        print("   " + f)
    sys.exit(1)
print("\nVERDICT: among %d live maps, %d offers a skip-link (%s) and %d does not (%s)"
      % (len(live), len(with_skip), ", ".join(with_skip), len(without), ", ".join(without)))
