#!/usr/bin/env python3
"""§BK — the skip link exists in exactly one place, and 14 delivered pages do not
go through it.

BaseLayout.astro renders, at line 188:
    <a class="astro-skip-link" data-map-skip-link href="#main-content">…</a>
and 38 tracked pages carry <a class="skip-link" href="#…"> — all 38 resolve to an
id that exists. The mechanism is correct and used.

The routes that do not use BaseLayout build their own <html> by hand
(/map/, /karty/*, /konfessii/*) and never render the link. 14 delivered pages
have no skip link; 5 of those also have no <main> element, so there is nothing to
skip TO. The contract that asserts the skip link (articles-editorial-contract.mjs)
computes over exactly one page: /articles/.

This arm measures the population and the shape of the omission.
"""
import os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
SKIP = ("node_modules", "audit-w57", "dist", ".git")

files = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d not in SKIP]
    if "index.html" in filenames:
        files.append(os.path.join(dirpath, "index.html"))
files.sort()


def rd(p):
    return open(p, encoding="utf-8", errors="ignore").read()


def route_of(p):
    d = os.path.relpath(os.path.dirname(p), ROOT).replace(os.sep, "/")
    return "/" if d == "." else "/" + d + "/"


def is_internal(r):
    return r.startswith("/audit/") or r.startswith("/_build-tools/") or "_app" in r


has_skip, has_main = 0, 0
ok_resolve, bad_resolve = 0, []
missing_skip, missing_main, missing_both = [], [], []
for f in files:
    r = route_of(f)
    t = rd(f)
    skip = re.search(r'<a\b[^>]*class="[^"]*\bskip-link\b[^"]*"[^>]*>', t, re.I)
    main = bool(re.search(r"<main\b", t, re.I))
    has_main += main
    if skip:
        has_skip += 1
        h = re.search(r'\bhref\s*=\s*"#([^"]+)"', skip.group(0))
        if h and re.search(r'\bid\s*=\s*["\']' + re.escape(h.group(1)) + r'["\']', t):
            ok_resolve += 1
        else:
            bad_resolve.append((r, h.group(1) if h else None))
    else:
        if not is_internal(r):
            missing_skip.append(r)
            if not main:
                missing_main.append(r)
        if not main and not is_internal(r):
            pass

missing_both = [r for r in missing_main if r in missing_skip]

print("SKIP LINKS ACROSS THE TRACKED TREE")
print(f"  pages scanned                          : {len(files)}")
print(f"  pages with a skip link                 : {has_skip}")
print(f"    resolving to an id that exists       : {ok_resolve}")
print(f"    resolving to a missing id            : {len(bad_resolve)}")
print(f"  pages with a <main> element            : {has_main}")
print(f"  delivered pages with NO skip link      : {len(missing_skip)}")
print(f"    of those, also with NO <main>        : {len(missing_both)}")

print("\nTHE DELIVERED PAGES WITHOUT A SKIP LINK")
for r in missing_skip:
    print(f"  {r:44s} <main>={'yes' if r not in missing_main else 'NO '}")

print("\nWHY: THEY DO NOT USE THE LAYOUT THAT HAS IT")
base = rd("src/layouts/BaseLayout.astro")
print(f"  BaseLayout.astro renders the link      : "
      f"{bool(re.search(r'astro-skip-link', base))}")
print(f"    at line                              : "
      f"{base[:base.find('astro-skip-link')].count(chr(10))+1 if 'astro-skip-link' in base else '-'}")
print("  /map/, /karty/*, /konfessii/* write their own <html> and never render it.")

print("\nTHE CONTRACT THAT DOES ASSERT IT")
contract = rd("scripts/articles-editorial-contract.mjs")
m = re.search(r"hasClass\(n, 'skip-link'\)", contract)
print(f"  articles-editorial-contract.mjs asserts it : {bool(m)}")
print("  and computes over exactly one document — /articles/.")
print("  No rule in audit-pro.js mentions skip-link at all: "
      f"{('skip-link' in rd('scripts/audit-pro.js'))}")

# --- controls --------------------------------------------------------------
ctrl_a = ok_resolve >= 30 and len(bad_resolve) == 0
print(f"\ncontrol A — where the link exists it works : {'OK' if ctrl_a else 'BROKEN'} "
      f"({ok_resolve} resolve, {len(bad_resolve)} broken)")
ctrl_b = len(missing_skip) == 14
print(f"control B — the omission is a fixed, countable population : {'OK' if ctrl_b else 'BROKEN'} "
      f"({len(missing_skip)})")
ctrl_c = len(missing_both) == 5
print(f"control C — five pages have neither the link nor a target : {'OK' if ctrl_c else 'BROKEN'} "
      f"({len(missing_both)})")
ctrl_d = bool(m) and "skip-link" not in rd("scripts/audit-pro.js")
print(f"control D — the only assertion covers one page, and no global rule exists : "
      f"{'OK' if ctrl_d else 'BROKEN'}")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
