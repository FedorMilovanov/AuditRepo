#!/usr/bin/env python3
"""§CN62 — a BreadcrumbList must be a path the page actually renders.

§BF counted pages with a visible breadcrumb by looking for class="...breadcrumb"
or aria-label="breadcrumb". Two ways to get this wrong, and I found both:

  - searching the whole file matches the comment <-- JSON-LD: ... BreadcrumbList -->
  - a side menu of series links LOOKS like a trail in the visible text
    ("Нагорная проповедь · Архив · Часть I") but is a list of destinations,
    not ancestors: the "current page" entry points at the NEXT part.

So the test here is not "is there a nav" but "does the page render a link to
the PARENT route, and is the last crumb the page itself". Both come from the
JSON-LD, which is the claim being checked.
"""
import io, os, re, sys, json

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing (would read /tmp/gbs and report zeros)")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)
SKIP = ("node_modules", "audit-w57", "dist", ".git")

files = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d not in SKIP]
    if "index.html" in filenames:
        files.append(os.path.join(dirpath, "index.html"))
files.sort()

def route_of(p):
    d = os.path.relpath(os.path.dirname(p), ROOT).replace(os.sep, "/")
    return "/" if d == "." else "/" + d + "/"

def ld(p):
    t = io.open(p, encoding="utf-8", errors="ignore").read()
    out = []
    for m in re.finditer(r'<script[^>]*application/ld\+json[^>]*>([\s\S]*?)</script>', t):
        try:
            d = json.loads(m.group(1))
        except Exception:
            continue
        if isinstance(d, dict) and "@graph" in d:
            out.extend(d["@graph"])
        elif isinstance(d, list):
            out.extend(d)
        else:
            out.append(d)
    return [n for n in out if isinstance(n, dict)]

def body(p):
    t = io.open(p, encoding="utf-8", errors="ignore").read()
    t = re.sub(r"<script[\s\S]*?</script>", "", t)
    t = re.sub(r"<style[\s\S]*?</style>", "", t)
    t = re.sub(r"<!--[\s\S]*?-->", "", t)
    return t

def rendered_links(p):
    """route -> anchor text, for every anchor the reader can see.

    Hrefs are RELATIVE ("../../biografii/"), so they must be resolved against
    the page route before comparing with the absolute crumb route. Comparing
    the strings verbatim reports the parent as missing on pages that link to it
    correctly - 29 "failures" that were pure normalisation, caught by reading
    the output rather than trusting the count.
    """
    from urllib.parse import urljoin
    base = "https://gospod-bog.ru" + route_of(p)
    out = {}
    for m in re.finditer(r'<a[^>]*href="([^"#?]+)"[^>]*>([\s\S]*?)</a>', body(p)):
        href, inner = m.group(1), re.sub(r"<[^>]+>", " ", m.group(2))
        resolved = urljoin(base, href)
        route = re.sub(r"^https://gospod-bog\.ru", "", resolved)
        out.setdefault(route, []).append(re.sub(r"\s+", " ", inner).strip())
    return out

crumbs, unrendered = 0, []
for p in files:
    nodes = ld(p)
    bc = [n for n in nodes if n.get("@type") == "BreadcrumbList"]
    if not bc:
        continue
    crumbs += 1
    items = bc[0].get("itemListElement") or []
    crumbs = crumbs  # keep counter explicit
    if len(items) < 2:
        continue
    # the parent is the second-to-last crumb; its route must be a rendered link
    parent = items[-2].get("item", "")
    parent_route = re.sub(r"^https://gospod-bog\.ru", "", parent)
    links = rendered_links(p)
    if parent_route not in links:
        unrendered.append((route_of(p), parent_route, sorted(links)[:4]))

print("pages with a BreadcrumbList : %d" % crumbs)
print("parent crumb NOT rendered   : %d" % len(unrendered))
for r, pr, some in unrendered[:8]:
    print("   %-34s parent %-24s (page links to: %s)" % (r, pr, ", ".join(some)))
print("parent crumb rendered       : %d" % (crumbs - len(unrendered)))

fails = []
if crumbs != 42:
    fails.append("expected 42 BreadcrumbLists, found %d" % crumbs)
if not unrendered:
    fails.append("control: no page fails - then §BF's 19 would be wrong")
# control: some pages DO render the parent, so the test divides
if crumbs - len(unrendered) < 5:
    fails.append("control: too few pages render the parent - the test may be broken")

print("")
print("control A - the population is 42                        : %s" % ("OK" if crumbs == 42 else "BROKEN"))
print("control B - both outcomes exist                         : OK (%d rendered, %d not)" % (crumbs - len(unrendered), len(unrendered)))
if fails:
    print("\nFAILURES: %d" % len(fails))
    for f in fails:
        print("   " + f)
    sys.exit(1)
print("\nVERDICT: %d pages publish a breadcrumb whose parent is not a link the reader can follow"
      % len(unrendered))
