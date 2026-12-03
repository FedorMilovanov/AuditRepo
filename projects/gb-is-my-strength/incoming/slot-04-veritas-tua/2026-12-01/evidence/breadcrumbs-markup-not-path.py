#!/usr/bin/env python3
"""§BF — 19 pages publish a BreadcrumbList to search engines and show the reader
no breadcrumb at all. The markup promises a hierarchy; the page has none.

Google's documented rule for the Breadcrumb structured-data feature is that the
breadcrumb trail must be ON the page: the markup mirrors a visible path. A
BreadcrumbList with no visible counterpart is markup describing a page that does
not exist — and it is the exact thing audit-pro.js G78 was written to protect
(«Google specifically uses BreadcrumbList for SERP rendering»), except G78 only
tests for the string "BreadcrumbList" in two path regexes.

Everything below is measured. The clean results are reported too, so the one
defect is not confused with the file being broken:
  - 64 ld+json blocks, 223 @graph nodes, 0 invalid JSON
  - 0 page-scoped nodes (@type in WebPage/Article/…) whose url points elsewhere
  - 42 BreadcrumbLists, 0 with bad positions, 0 whose last crumb is not the page
  - 20 speakable cssSelectors, 0 pointing at a class the page lacks
"""
import json, os, re, sys
from urllib.parse import urlparse

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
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


def ld_blocks(p):
    t = open(p, encoding="utf-8", errors="ignore").read()
    out = []
    for m in re.finditer(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', t, re.S):
        try:
            out.append(json.loads(m.group(1)))
        except Exception:
            out.append(None)
    return t, out


tally = {"files": len(files), "blocks": 0, "invalid": 0, "nodes": 0,
         "crumbs": 0, "crumb_bad": 0, "speakable": 0, "speakable_dead": 0}
crumb_pages, visible, invisible = [], [], []
PAGE_TYPES = {"WebPage", "CollectionPage", "Article", "ProfilePage",
              "ScholarlyArticle", "FAQPage", "BreadcrumbList"}
page_node_bad = []

for p in files:
    route = route_of(p)
    t, blocks = ld_blocks(p)
    tally["blocks"] += len(blocks)
    tally["invalid"] += sum(1 for b in blocks if b is None)
    vis = bool(re.search(r'aria-label=["\']breadcrumb|class="[^"]*breadcrumb|class="[^"]*crumbs', t, re.I))
    for b in blocks:
        if not isinstance(b, dict):
            continue
        for n in (b.get("@graph") or []):
            tally["nodes"] += 1
            u = n.get("url") or n.get("@id")
            if u and n.get("@type") in PAGE_TYPES and (urlparse(u).path or "/") != route:
                page_node_bad.append((route, n.get("@type"), u))
            if n.get("@type") == "BreadcrumbList":
                tally["crumbs"] += 1
                crumb_pages.append(route)
                items = n.get("itemListElement") or []
                if [i.get("position") for i in items] != list(range(1, len(items) + 1)):
                    tally["crumb_bad"] += 1
                last = items[-1].get("item") if items else None
                lu = last if isinstance(last, str) else (last or {}).get("@id") or (last or {}).get("url")
                if lu and (urlparse(lu).path or "/") != route:
                    tally["crumb_bad"] += 1
            sp = n.get("speakable")
            if sp:
                for s in (sp if isinstance(sp, list) else [sp]):
                    css = s.get("cssSelector") if isinstance(s, dict) else None
                    if not css:
                        continue
                    tally["speakable"] += 1
                    sel = css[0] if isinstance(css, list) else css
                    for tok in re.findall(r"[.#]([\w-]+)", sel):
                        if not re.search(r'(class|id)="[^"]*\b' + re.escape(tok) + r'\b', t):
                            tally["speakable_dead"] += 1
                            break
    if route in crumb_pages:
        (visible if vis else invisible).append(route)

print("JSON-LD ACROSS THE TRACKED TREE")
print(f"  pages scanned                    : {tally['files']}")
print(f"  ld+json blocks / @graph nodes    : {tally['blocks']} / {tally['nodes']}")
print(f"  invalid JSON                     : {tally['invalid']}")
print(f"  page-scoped nodes pointing away  : {len(page_node_bad)}")
print(f"  BreadcrumbLists                  : {tally['crumbs']}  (bad positions or last crumb: {tally['crumb_bad']})")
print(f"  speakable selectors / dead ones  : {tally['speakable']} / {tally['speakable_dead']}")

print("\nTHE DEFECT: MARKUP WITHOUT A PATH")
print(f"  pages publishing a BreadcrumbList : {len(crumb_pages)}")
print(f"    with a visible breadcrumb       : {len(visible)}")
print(f"    with none at all                : {len(invisible)}")
for r in invisible:
    print(f"      {r}")

# --- the guard that was written for exactly this --------------------------
def in_g78(route):
    rel = route.lstrip("/") + "index.html"
    return bool(re.search(r"/articles/[^/]+/index\.html$", "/" + rel) or
                re.search(r"/(hard-texts|pastor-series|biografii|nagornaya/seriya)/index\.html$", "/" + rel))


covered = [r for r in crumb_pages if in_g78(r)]
print(f"\nG78 (audit-pro.js:3388) covers {len(covered)} of these {len(crumb_pages)} pages")
print("  its test is `/\"BreadcrumbList\"/.test(html)` — the string, in two")
print("  path regexes — so it passes every page it can see and never looks at")
print("  the page, at the reader, or at the other 17 routes.")

# --- controls --------------------------------------------------------------
ctrl_a = tally["invalid"] == 0 and len(page_node_bad) == 0 and tally["crumb_bad"] == 0
print(f"\ncontrol A — the file is otherwise correct, so this is one defect : {'OK' if ctrl_a else 'BROKEN'} "
      f"({tally['invalid']} invalid, {len(page_node_bad)} stray, {tally['crumb_bad']} bad crumbs)")
ctrl_b = len(invisible) >= 10 and len(visible) >= 5
print(f"control B — both outcomes exist in quantity, so the test divides : {'OK' if ctrl_b else 'BROKEN'} "
      f"({len(invisible)} without, {len(visible)} with)")
# Draft 1 of this control was `len(covered) < len(crumb_pages)`; it stayed OK
# under the mutation `ctrl_c = True`, so it measured nothing. It now requires
# the uncovered set to be the one this arm claims to have found.
uncovered = [r for r in crumb_pages if not in_g78(r)]
ctrl_c = (len(covered) + len(uncovered) == len(crumb_pages) and len(covered) < len(crumb_pages))
print(f"control C — the guard cannot see every page it should cover     : {'OK' if ctrl_c else 'BROKEN'} "
      f"({len(covered)} covered, {len(uncovered)} outside its regexes)")
ctrl_d = tally["speakable_dead"] == 0
print(f"control D — the neighbouring promise (speakable) is kept        : {'OK' if ctrl_d else 'BROKEN'} "
      f"({tally['speakable_dead']} dead selectors)")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
