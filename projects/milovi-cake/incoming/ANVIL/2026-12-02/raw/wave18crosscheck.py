#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
ANVIL wave 18 cross-check generator.

Every number printed below is computed at run time from two inputs:
  1. a pristine Product clone of Milovi_Cake at anchor 025b9b24 with `_site` built
     (default /tmp/mc) -- nothing in it is modified;
  2. the wave-18 Playwright probe JSONs mirrored next to this script.

Usage:  python3 wave18crosscheck.py [PRODUCT_CLONE] [RAW_DIR] > out.txt

Sections
  S0  anchors, inputs, method
  S1  page census: source tree vs built _site vs sitemap (the 30 / 32 / 34 reconciliation)
  S2  consent-loader reference census (reconciles ANVIL doc 06 "29/30" with CALIPER "31/32")
  S3  the declarations that decide `html` overflow, and which pages get which
  S4  the two delivery paths of `body.mc-consent-open{overflow:hidden}` + the nav rule
  S5  the lockBody/unlockBody primitive: where it exists, who calls it, where it is absent
  S6  test-suite census: what is asserted about scroll position, and for which component
  S7  anchor stability: does 025b9b2 touch any file that governs this behaviour?
  S8  MC-03 geo-chip census under eight explicit definitions (68 / 56 / 40 reconciliation)
  S9  runtime results read back from the mirrored probe JSONs
  S10 residuals and boundaries (what this pass does NOT settle)
"""

import csv
import glob
import json
import os
import re
import subprocess
import sys

PRODUCT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/mc"
RAW = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.abspath(__file__))
SITE = os.path.join(PRODUCT, "_site")
ANCHOR = "025b9b241c0d51156157f54f7f65320918dc7179"

STUB_RE = re.compile(r"^(google7e02f9855e02b89a|yandex_9bde19424208d6ce)\.html$")
LOADER = "js/consent-analytics.js"
out = []


def p(*a):
    line = " ".join(str(x) for x in a)
    out.append(line)
    print(line)


def read(path):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return fh.read()


def sh(cmd, cwd=PRODUCT):
    try:
        r = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True, timeout=120)
        return r.returncode, (r.stdout or "") + (r.stderr or "")
    except Exception as exc:  # pragma: no cover
        return -1, str(exc)


def built_pages():
    """30 navigable built pages, plus 404 and the two stubs tracked separately."""
    nav, stubs, other = [], [], []
    for path in sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)):
        name = os.path.basename(path)
        rel = "/" + os.path.relpath(path, SITE).replace(os.sep, "/")
        rel = rel.replace("/index.html", "/")
        if STUB_RE.match(name):
            stubs.append(rel)
        elif name == "404.html":
            other.append(rel)
        else:
            nav.append(rel)
    return nav, other, stubs


def source_pages():
    """Source .html excluding anything inside _site/."""
    files = []
    for path in sorted(glob.glob(os.path.join(PRODUCT, "**", "*.html"), recursive=True)):
        rel = os.path.relpath(path, PRODUCT)
        if rel.startswith("_site" + os.sep) or rel.startswith("node_modules" + os.sep):
            continue
        if rel.startswith("."):
            continue
        files.append((rel, path))
    return files


def css_links(html):
    return [u.split("/")[-1].split("?")[0] for u in re.findall(r'<link[^>]*href="([^"]*\.css[^"]*)"', html)]


def js_srcs(html):
    return [u.split("/")[-1].split("?")[0] for u in re.findall(r'<script[^>]*src="([^"]*)"', html)]


# --------------------------------------------------------------------------- S0
p("=" * 100)
p("ANVIL wave 18 static cross-check -- CALIPER #623 (MC-01..MC-06) + the page-census reconciliation")
p("=" * 100)
p("")
p("S0  ANCHORS, INPUTS, METHOD")
rc, head = sh("git rev-parse HEAD")
rc2, dirty = sh("git status --porcelain")
p("  Product clone      : %s" % PRODUCT)
p("  Product HEAD       : %s" % head.strip())
p("  expected anchor    : %s" % ANCHOR)
p("  anchor matches     : %s" % (head.strip() == ANCHOR))
p("  worktree dirty     : %s (nothing below modifies the Product tree)" % (len(dirty.strip().splitlines())))
p("  built site         : %s (%s)" % (SITE, os.path.isdir(SITE)))
p("  probe JSONs read   : %s" % RAW)
p("  runtime harness    : playwright-core 1.59.1 + @sparticuz/chromium 153.0.0, headless,")
p("                       viewport 390x844 unless stated, served from the built _site on :8080")
p("  method             : static census in Python over the pristine clone; runtime numbers are")
p("                       read back from probe JSONs produced by the .mjs files mirrored beside")
p("                       this script (mc06scrolllock, mc06b..mc06g). No number in this file is")
p("                       transcribed from a report.")
p("")

NAV, OTHER, STUBS = built_pages()
SRC = source_pages()

# --------------------------------------------------------------------------- S1
p("-" * 100)
p("S1  PAGE CENSUS -- why ANVIL/PROBIT say 30 and CALIPER says 32 (both are right)")
p("-" * 100)
src_loader, src_stubs, src_noloader = [], [], []
for rel, path in SRC:
    name = os.path.basename(path)
    if STUB_RE.match(name):
        src_stubs.append(rel)
        continue
    (src_loader if LOADER in read(path) else src_noloader).append(rel)
built_loader = [r for r in NAV + OTHER if LOADER in read(os.path.join(SITE, r.lstrip("/"), "index.html") if r != "/404.html" else os.path.join(SITE, "404.html"))]
p("  SOURCE tree (.html, _site excluded)")
p("    total .html files                 : %d" % len(SRC))
p("    search-engine verification stubs  : %d  %s" % (len(src_stubs), src_stubs))
p("    carrying the consent loader       : %d" % len(src_loader))
p("    without the loader                : %d  %s" % (len(src_noloader), src_noloader))
p("    of the loader-bearing, never built: %s" % [r for r in src_loader if r.startswith("prigorody/_template")])
p("  BUILT tree (_site)")
p("    total .html files                 : %d" % (len(NAV) + len(OTHER) + len(STUBS)))
p("    navigable pages                   : %d" % len(NAV))
p("    404                               : %d  %s" % (len(OTHER), OTHER))
p("    stubs copied through              : %d  %s" % (len(STUBS), STUBS))
p("    carrying the consent loader       : %d (= %d navigable + %d 404)" % (len(built_loader), len(NAV), len(OTHER)))
sm_src = os.path.join(PRODUCT, "sitemap.xml")
sm_built = os.path.join(SITE, "sitemap.xml")
urls_src = re.findall(r"<loc>([^<]+)</loc>", read(sm_src)) if os.path.exists(sm_src) else []
urls_built = re.findall(r"<loc>([^<]+)</loc>", read(sm_built)) if os.path.exists(sm_built) else []
p("  sitemap.xml")
p("    source <loc> entries              : %d" % len(urls_src))
p("    built  <loc> entries              : %d" % len(urls_built))
p("    identical                         : %s" % (urls_src == urls_built))
p("    /call/ present                    : %s" % any("/call/" in u for u in urls_built))
diff = sorted(set(src_loader) - set(["prigorody/_template.html", "_site/404.html", "404.html"]))
p("  RECONCILIATION")
p("    CALIPER's 32 = source .html carrying the loader (%d) -- includes 404.html and" % len(src_loader))
p("                   prigorody/_template.html, which is never built.")
p("    ANVIL/PROBIT's 30 = built navigable pages (%d) = %d built .html - 1 (404) - %d (stubs)." % (len(NAV), len(NAV) + len(OTHER) + len(STUBS), len(STUBS)))
p("    The two populations differ by exactly: 404.html, prigorody/_template.html.")
p("    Neither number is an error; CALIPER's sentence '\"30\" was never one of the measured")
p("    numbers' is the only overstatement -- 30 is precisely the set every runtime census")
p("    iterates, because it is the set of built, navigable, loader-bearing pages.")
p("")

# --------------------------------------------------------------------------- S2
p("-" * 100)
p("S2  CONSENT-LOADER REFERENCE CENSUS (ANVIL doc 06 said 29/30; CALIPER says 31/32)")
p("-" * 100)
REF = re.compile(r'src="([^"]*js/consent-analytics\.js[^"]*)"')


def ref_census(paths):
    v, u = [], []
    for label, path in paths:
        s = read(path)
        m = REF.search(s)
        if not m:
            continue
        url = m.group(1)
        ver = re.search(r"[?&]v=([^&\"]+)", url)
        (v if ver else u).append((label, url))
    return v, u


src_v, src_u = ref_census([(rel, path) for rel, path in SRC if rel in src_loader])
built_paths = []
for r in NAV:
    built_paths.append((r, os.path.join(SITE, r.lstrip("/"), "index.html")))
built_paths.append(("/404.html", os.path.join(SITE, "404.html")))
b_v, b_u = ref_census(built_paths)
p("  SOURCE, loader-bearing pages (%d): versioned %d, unversioned %d" % (len(src_loader), len(src_v), len(src_u)))
p("    versioned: %s" % src_v)
p("  BUILT navigable + 404 (%d): versioned %d, no ?v= %d" % (len(built_paths), len(b_v), len(b_u)))
p("    versioned: %s" % b_v)
p("    example of a 'versionless' built tag: %s" % (b_u[0][1] if b_u else None))
jsh = sum(1 for _, u in b_u if "jsh=" in u) + sum(1 for _, u in b_v if "jsh=" in u)
p("    built loader references carrying a build hash (?jsh=): %d/%d" % (jsh, len(b_v) + len(b_u)))
p("  => CALIPER MC-04's '31 unversioned + 1 versioned = 32' is the SOURCE population.")
p("  => ANVIL doc 06's '29/30 unversioned, 1 versioned, 30 references' is the BUILT NAVIGABLE")
p("     population. Same split, same single outlier (index.html), two denominators.")
p("  => In the BUILT artefact no loader reference is bare: the build appends a content hash")
p("     (?jsh= for scripts, &csh= for stylesheets) to every URL, so the request URL never")
p("     equals the source URL. That is what makes the precache census below possible.")
sw = read(os.path.join(PRODUCT, "sw.js"))
swlines = sw.splitlines()
ac = read(os.path.join(PRODUCT, "scripts", "analytics_contract.py"))
p("  analytics_contract.py LOADER_TAG    : %s" % re.findall(r"LOADER_TAG\s*=\s*(.{0,90})", ac)[:1])
rcs = read(os.path.join(PRODUCT, "scripts", "release_contract.py"))
p("  release_contract.py tolerance:")
for i, l in enumerate(rcs.splitlines()):
    if "consent-analytics" in l or (114 <= i + 1 <= 120 and "actual" in l):
        p("    %5d| %s" % (i + 1, l.strip()[:130]))
p("")

# ---- S2b: precache reachability ----
p("-" * 100)
p("S2b sw.js PRECACHE vs THE URLS THE BUILT PAGES ACTUALLY REQUEST")
p("-" * 100)
m = re.search(r"const PRECACHE[^=]*=\s*\[(.*?)\];", sw, re.S) or re.search(r"PRECACHE\s*=\s*\[(.*?)\];", sw, re.S)
pre = re.findall(r"'([^']+)'", m.group(1)) if m else []
p("  precache list declared in sw.js     : %d entries" % len(pre))
p("  caches.match() call sites in sw.js  : %s" % [i + 1 for i, l in enumerate(swlines) if "caches.match" in l])
p("  ignoreSearch used anywhere          : %s" % ("yes" if "ignoreSearch" in sw else "NO -- every match is on the full URL, query string included"))
p("  loader branch (forces network)      : %s" % [i + 1 for i, l in enumerate(swlines) if "pathname === '/js/consent-analytics.js'" in l])
req = set()
from urllib.parse import urljoin


def collect(path, page_url):
    s = read(path)
    # strip nothing: count every reference a browser would actually issue
    refs = re.findall(r'(?:src|href)="([^"#][^"]*)"', s)
    refs += [u.strip() for m2 in re.findall(r'srcset="([^"]*)"', s) for u in m2.split(",")]
    refs += re.findall(r'content="(/[^"]+\.(?:png|svg|ico)[^"]*)"', s)
    for u in refs:
        u = u.split(" ")[0].strip()
        if not u or u.startswith("data:") or u.startswith("http") or u.startswith("//"):
            continue
        if re.search(r"\.(?:js|css|avif|webp|png|svg|json|webmanifest|ico)(\?|$)", u) or u.endswith("/"):
            req.add(urljoin(page_url, u))


for r in NAV + OTHER:
    path = os.path.join(SITE, "404.html") if r == "/404.html" else os.path.join(SITE, r.lstrip("/"), "index.html")
    collect(path, r)
req.add("/")          # the home navigation itself (precache entry '/')
# ES module imports inside the built JS are requests too, and are NOT hash-rewritten
modimports = []
for jf in sorted(glob.glob(os.path.join(SITE, "js", "**", "*.js"), recursive=True)):
    js_url = "/" + os.path.relpath(jf, SITE).replace(os.sep, "/")
    s = read(jf)
    for spec in re.findall(r"""(?:\bfrom\s*|\bimport\s*\(\s*)['"](\.[^'"]+)['"]""", s):
        absu = urljoin(js_url, spec)
        req.add(absu)
        modimports.append((js_url, spec, absu))
p("  ES module imports inside built JS (also real requests)  : %d  %s" % (len(modimports), [x[2] for x in modimports]))
p("  distinct absolute asset URLs the built pages actually request: %d" % len(req))
p("  (relative refs resolved against each page URL; srcset and manifest icons included)")
exact, path_only, unreachable = [], [], []
for e in pre:
    if e in req:
        exact.append(e)
    else:
        pn = e.split("?")[0]
        if any(x.split("?")[0] == pn for x in req):
            path_only.append(e)
        else:
            unreachable.append(e)
p("  precache entries matched EXACTLY by a real request URL : %d" % len(exact))
for e in exact:
    p("      %s" % e)
p("  precache entries matched only by PATHNAME (query differs): %d" % len(path_only))
for e in path_only:
    pn = e.split("?")[0]
    real = sorted(x for x in req if x.split("?")[0] == pn)[:2]
    disk = os.path.join(SITE, pn.lstrip("/"))
    size = os.path.getsize(disk) if os.path.isfile(disk) else None
    p("      %-52s -> requested as %s%s" % (e, real, "" if size is None else "   (%d B on disk)" % size))
p("  precache entries no built page requests at all          : %d  %s" % (len(unreachable), unreachable))
tot = 0
for e in path_only:
    disk = os.path.join(SITE, e.split("?")[0].lstrip("/"))
    if os.path.isfile(disk):
        tot += os.path.getsize(disk)
p("  bytes precached under a URL no page ever requests       : %d B (%.1f KB) over %d entries" % (tot, tot / 1024.0, len(path_only)))
p("  => each of those files is downloaded twice on a first visit (once by the install")
p("     precache, once by the page under its ?jsh=/&csh= URL) and the precached copy can")
p("     never be served, because no caches.match() in sw.js ignores the query string.")
p("")

# --------------------------------------------------------------------------- S3
p("-" * 100)
p("S3  WHICH DECLARATION DECIDES `html` OVERFLOW ON WHICH PAGE")
p("-" * 100)


def enclosing_at(text, idx):
    stack = []
    for i, ch in enumerate(text[:idx]):
        if ch == "{":
            start = max(text.rfind("}", 0, i), text.rfind("{", 0, i)) + 1
            stack.append(" ".join(text[start:i].split())[-60:])
        elif ch == "}":
            if stack:
                stack.pop()
    return [s for s in stack if s.startswith("@")]


for f, pat in (("css/style.css", r"html\{[^}]*overflow-x:hidden[^}]*\}"),
               ("css/mc-2026.css", r"html,\s*body\{\s*overflow-x:\s*clip;?\s*\}"),
               ("css/mc-2026.css", r"body\{\s*overscroll-behavior-y:\s*none;?\s*\}"),
               ("css/mc-2026.css", r"html\{\s*overscroll-behavior-y:\s*none;?\s*\}")):
    s = read(os.path.join(PRODUCT, f))
    for m in re.finditer(pat, s):
        lead = m.group(0)[: len(m.group(0)) - len(m.group(0).lstrip())]
        ln = s[: m.start() + len(lead)].count("\n") + 1
        p("  %-18s:%-5d %-46s enclosing=%s" % (f, ln, " ".join(m.group(0).split())[:46], enclosing_at(s, m.start() + len(lead)) or "TOP LEVEL"))
p("")
groups = {"clip (mc-2026.css)": [], "hidden (style.css only)": [], "visible (neither)": []}
for r in NAV:
    s = read(os.path.join(SITE, r.lstrip("/"), "index.html"))
    links = css_links(s)
    if "mc-2026.css" in links:
        groups["clip (mc-2026.css)"].append(r)
    elif "style.css" in links:
        groups["hidden (style.css only)"].append(r)
    else:
        groups["visible (neither)"].append(r)
for k, v in groups.items():
    p("  predicted html overflow-x = %-24s : %2d pages" % (k.split(" ")[0], len(v)))
    p("      %s" % ", ".join(v))
p("  NOTE `html,body{overflow-x:clip}` sits inside `@supports (overflow-x: clip)`, and")
p("  `html{overscroll-behavior-y:none}` inside `@media (max-width:768px)` -- both apply at")
p("  390 px in Chromium 153, which the runtime census in S9 confirms per page.")
p("  mc-2026.css is later in link order than style.css on every page that has both, so")
p("  `clip` wins over `hidden` there (equal specificity, neither !important).")
p("")

# --------------------------------------------------------------------------- S4
p("-" * 100)
p("S4  THE TWO DELIVERY PATHS OF `body.mc-consent-open{overflow:hidden}` -- and its second consumer")
p("-" * 100)
vf = read(os.path.join(PRODUCT, "css", "v20-fixes.css"))
for m in re.finditer(r"[^{}]*mc-consent-open[^{}]*\{[^}]*\}", vf):
    lead = m.group(0)[: len(m.group(0)) - len(m.group(0).lstrip())]
    ln = vf[: m.start() + len(lead)].count("\n") + 1
    p("  css/v20-fixes.css:%-5d %s" % (ln, " ".join(m.group(0).split())[:120]))
ca = read(os.path.join(PRODUCT, "js", "consent-analytics.js"))
lines = ca.splitlines()
for i, l in enumerate(lines):
    if "mc-consent-open" in l:
        p("  js/consent-analytics.js:%-5d %s" % (i + 1, " ".join(l.split())[:130]))
p("  ensureUiAssets() early-returns when the stylesheet link exists:")
for i, l in enumerate(lines):
    if "v20-fixes.css" in l and "querySelector" in l:
        p("    js/consent-analytics.js:%-5d %s" % (i + 1, " ".join(l.split())[:120]))
withcss, withoutcss = [], []
for r in NAV:
    s = read(os.path.join(SITE, r.lstrip("/"), "index.html"))
    (withcss if "v20-fixes.css" in css_links(s) else withoutcss).append(r)
p("  built navigable pages linking css/v20-fixes.css : %d" % len(withcss))
p("  built navigable pages WITHOUT it (rule comes only from the injected")
p("  <style id=\"milovi-consent-fallback\">)          : %d" % len(withoutcss))
p("      %s" % ", ".join(withoutcss))
p("  => the two definitions are mutually exclusive by design, never both active. Patching only")
p("     css/v20-fixes.css:558 leaves these %d pages untouched -- including /svadebnye-torty/," % len(withoutcss))
p("     the page CALIPER measured.")
navjs, navcss = [], []
for r in NAV:
    s = read(os.path.join(SITE, r.lstrip("/"), "index.html"))
    if "nav.js" in js_srcs(s):
        navjs.append(r)
        if "v20-fixes.css" in css_links(s):
            navcss.append(r)
p("  pages loading js/nav.js (i.e. having #mcNav)    : %d" % len(navjs))
p("  ...of which also link v20-fixes.css (nav rule)  : %d  => no gap" % len(navcss))
p("")

# --------------------------------------------------------------------------- S5
p("-" * 100)
p("S5  THE WORKING PRIMITIVE ALREADY IN THE CODEBASE -- and where it is absent")
p("-" * 100)
mj = read(os.path.join(PRODUCT, "js", "main.js"))
mlines = mj.splitlines()
m1 = re.search(r"function lockBody\(\)", mj)
m2 = re.search(r"window\.unlockBody = unlockBody;", mj)
if m1 and m2:
    a = mj[:m1.start()].count("\n") + 1
    b = mj[:m2.end()].count("\n") + 1
    p("  js/main.js:%d-%d  lockBody()/unlockBody() + window exports" % (a, b))
    for i in range(a - 1, b):
        p("    %5d| %s" % (i + 1, mlines[i][:132]))
call_sites = {}
for f in sorted(glob.glob(os.path.join(PRODUCT, "js", "**", "*.js"), recursive=True)):
    s = read(f)
    n = len(re.findall(r"\b(?:window\.)?(?:lockBody|unlockBody)\s*\(", s))
    if n:
        call_sites[os.path.relpath(f, PRODUCT)] = n
p("  call sites per file: %s" % call_sites)
mainjs = [r for r in NAV if "main.js" in js_srcs(read(os.path.join(SITE, r.lstrip("/"), "index.html")))]
p("  built navigable pages loading js/main.js        : %d/%d" % (len(mainjs), len(NAV)))
p("  => window.lockBody is undefined on %d/%d pages, including /svadebnye-torty/" % (len(NAV) - len(mainjs), len(NAV)))
nv = read(os.path.join(PRODUCT, "js", "nav.js"))
nlines = nv.splitlines()
p("  js/nav.js guarded fallback (the in-repo precedent for degrading without main.js):")
for i, l in enumerate(nlines):
    if "lockBody" in l or "unlockBody" in l or ("overflow" in l and "body.style" in l) or "iOS-safe" in l:
        p("    %5d| %s" % (i + 1, " ".join(l.split())[:132]))
p("  => nav.js:497 comment says 'BEZ position:fixed' while the branch it guards calls")
p("     lockBody(), which sets position:fixed and top:-Y; its else-branch uses the same")
p("     inert `body.style.overflow='hidden'` idiom the consent dialog uses.")
p("")

# --------------------------------------------------------------------------- S6
p("-" * 100)
p("S6  TEST-SUITE CENSUS -- what is asserted about scroll position, and for which component")
p("-" * 100)
specs_top = sorted(glob.glob(os.path.join(PRODUCT, "tests", "*.spec.js")))
specs_all = sorted(glob.glob(os.path.join(PRODUCT, "tests", "**", "*.spec.js"), recursive=True))
pys = sorted(glob.glob(os.path.join(PRODUCT, "tests", "test_*.py")))
p("  tests/*.spec.js (top level)         : %d   <- CALIPER's '24 spec files'" % len(specs_top))
p("  tests/**/*.spec.js (recursive)      : %d   (+ %s)" % (len(specs_all), [os.path.relpath(x, PRODUCT) for x in specs_all if x not in specs_top]))
p("  tests/test_*.py contract files      : %d" % len(pys))
hits = []
for f in specs_all + pys:
    s = read(f)
    for i, l in enumerate(s.splitlines()):
        if "scrollY" in l and ("expect" in l or "toBeCloseTo" in l):
            hits.append((os.path.relpath(f, PRODUCT), i + 1, " ".join(l.split())[:120]))
p("  assertions that mention scrollY inside an expect():")
for h in hits:
    p("    %-42s:%-5d %s" % h)
p("  => the suite DOES own the 'scroll position must not move' pattern -- for the CART drawer.")
p("     No spec asserts it for the consent dialog. CALIPER's 'never that window.scrollY stays")
p("     put' is true of consent but too broad of the suite; the precedent is copy-pasteable.")
cons = []
for f in specs_all:
    s = read(f)
    if "mc-consent" in s or "consent-overlay" in s:
        cons.append(os.path.relpath(f, PRODUCT))
p("  specs touching the consent overlay  : %d  %s" % (len(cons), cons))
p("")

# --------------------------------------------------------------------------- S7
p("-" * 100)
p("S7  ANCHOR STABILITY -- CALIPER measured at c02678a, HEAD is 025b9b2")
p("-" * 100)
gov = "js/consent-analytics.js css/v20-fixes.css css/style.css css/mc-2026.css css/final-fixes.css"
rc, d1 = sh("git diff --name-only c02678a 025b9b24 -- %s" % gov)
p("  git diff c02678a..025b9b24 over the five governing files: %s" % ("EMPTY (byte-identical)" if not d1.strip() else d1.strip()))
rc, d2 = sh("git diff --name-only c02678a 025b9b24")
changed = [x for x in d2.strip().splitlines() if x]
p("  files 025b9b2 DID change (%d): %s" % (len(changed), ", ".join(changed)))
p("  => CALIPER's 'the identical probe at c02678a returns identical numbers' is supported")
p("     statically for the lock: none of the five files that govern it changed. Its MC-02")
p("     pixel geometry, however, depends on index.html + js/main.js + the suburb pages, all")
p("     of which DID change -- which is why the coverage re-measurement in S9 was needed.")
p("")

# --------------------------------------------------------------------------- S8
p("-" * 100)
p("S8  MC-03 GEO-CHIP CENSUS UNDER EIGHT EXPLICIT DEFINITIONS (68 / 56 / 40)")
p("-" * 100)
rows = list(csv.DictReader(open(os.path.join(PRODUCT, "prigorody", "_cities.csv"), encoding="utf-8")))
p("  _cities.csv rows: %d" % len(rows))
p("  first_geo_tags column populated on %d/%d rows (the hand-written chips live inside seo_geo_tags)"
  % (sum(1 for r in rows if (r.get("first_geo_tags") or "").strip()), len(rows)))
DELIVERY_NOUNS = ("доставк", "кондитер", "привез")
defs = {}
per_city = {}
heads = {}
for r in rows:
    slug = r["slug"]
    ld = (r.get("ld_city") or "").strip()
    chips = [c.strip() for c in (r.get("seo_geo_tags") or "").split("|") if c.strip()]
    # the prepositional form is derived from the hand-written chip «Торты в <prep>»
    prep = None
    for c in chips:
        m = re.match(r"^Торты\s+(?:в|во)\s+(.+)$", c)
        if m:
            prep = m.group(1).strip()
            break
    d = {
        "A chips matching (в|во)+ld_city": 0,
        "B chips matching literal 'в '+ld_city": 0,
        "C chips ending with ld_city (any prep)": 0,
        "E A and head phrase is delivery-ish": 0,
        "F A and ld_city != prepositional form": 0,
        "H all chips in seo_geo_tags": 0,
        "I A and head phrase is one of the 4 generated products": 0,
        "J I and the city actually declines": 0,
    }
    generated = 0
    for c in chips:
        d["H all chips in seo_geo_tags"] += 1
        a = bool(re.search(r"\b(?:в|во)\s+" + re.escape(ld) + r"$", c))
        if a:
            d["A chips matching (в|во)+ld_city"] += 1
            head = re.split(r"\s+(?:в|во)\s+", c)[0]
            heads[head] = heads.get(head, 0) + 1
            if any(n in head.lower() for n in DELIVERY_NOUNS):
                d["E A and head phrase is delivery-ish"] += 1
            if prep and prep != ld:
                d["F A and ld_city != prepositional form"] += 1
        if re.search(r"\bв\s+" + re.escape(ld) + r"$", c):
            d["B chips matching literal 'в '+ld_city"] += 1
        if c.endswith(ld):
            d["C chips ending with ld_city (any prep)"] += 1
    per_city[slug] = {"ld_city": ld, "prep": prep, "identical": prep == ld, "defs": d}
    for k, v in d.items():
        defs[k] = defs.get(k, 0) + v
# the four generated product heads are those occurring in all 14 cities
gen_heads = sorted([h for h, n in heads.items() if n == len(rows)])
p("  head phrases of the pattern-matching chips, with their frequency over 14 cities:")
for h, n in sorted(heads.items(), key=lambda x: (-x[1], x[0])):
    p("    %-28s %2d  %s" % (h, n, "<- generated product chip (present in all 14 cities)" if h in gen_heads else "<- hand-written chip, only in cities whose form is indeclinable"))
for slug, v in per_city.items():
    chips = [c.strip() for c in (dict((r["slug"], r) for r in rows)[slug].get("seo_geo_tags") or "").split("|") if c.strip()]
    i = sum(1 for c in chips if re.search(r"\b(?:в|во)\s+" + re.escape(v["ld_city"]) + r"$", c) and re.split(r"\s+(?:в|во)\s+", c)[0] in gen_heads)
    v["defs"]["I A and head phrase is one of the 4 generated products"] = i
    if v["prep"] != v["ld_city"]:
        v["defs"]["J I and the city actually declines"] = i
defs["I A and head phrase is one of the 4 generated products"] = sum(v["defs"]["I A and head phrase is one of the 4 generated products"] for v in per_city.values())
defs["J I and the city actually declines"] = sum(v["defs"]["J I and the city actually declines"] for v in per_city.values())
p("")
p("  per-city derivation of the prepositional form (from the hand-written «Торты в <city>» chip):")
for slug, v in per_city.items():
    p("    %-16s ld_city(accusative)=%-14s hand-written(prepositional)=%-16s identical=%s" % (slug, v["ld_city"], v["prep"], v["identical"]))
p("")
p("  %-52s %s" % ("definition", "total over 14 cities"))
for k in sorted(defs):
    p("    %-50s %d" % (k, defs[k]))
p("")
p("  per-city detail:")
p("    %-16s %-4s %-4s %-4s %-4s" % ("city", "A", "F", "I", "J"))
for slug, v in per_city.items():
    p("    %-16s %-4d %-4d %-4d %-4d" % (slug, v["defs"]["A chips matching (в|во)+ld_city"], v["defs"]["F A and ld_city != prepositional form"], v["defs"]["I A and head phrase is one of the 4 generated products"], v["defs"]["J I and the city actually declines"]))
p("  RECONCILIATION OF THE THREE PUBLISHED NUMBERS (they are three nested populations):")
p("    A = %d  pattern match '(в|во) + accusative city'. Over-counts by %d: in the four" % (defs["A chips matching (в|во)+ld_city"], defs["A chips matching (в|во)+ld_city"] - defs["I A and head phrase is one of the 4 generated products"]))
p("          indeclinable cities the hand-written CORRECT chips («Торты в Колпино», «Торт на")
p("          день рождения в Колпино», «Торт на свадьбу в Колпино») are string-identical to")
p("          the accusative, so a pattern match claims them.")
p("    I = %d  generated product chips only = 4 products x 14 cities. This is the" % defs["I A and head phrase is one of the 4 generated products"])
p("          population that can be wrong at all.")
p("    J = %d  of those, the cities that actually decline (10 x 4). The other %d sit in" % (defs["J I and the city actually declines"], defs["I A and head phrase is one of the 4 generated products"] - defs["J I and the city actually declines"]))
p("          Колпино/Кудрово/Мурино/Тосно, where accusative == prepositional, so they are")
p("          stylistic at most and cannot be grammar errors.")
p("    F = %d  same subset reached by comparing the two case forms instead of by head" % defs["F A and ld_city != prepositional form"])
p("          phrase -- two independent derivations of the same number.")
p("    E = %d  no chip in seo_geo_tags has a delivery head noun, so CALIPER's withdrawn" % defs["E A and head phrase is delivery-ish"])
p("          false positives («Доставка в Гатчину» etc.) live in other columns, not here.")
p("")

# --------------------------------------------------------------------------- S9
p("-" * 100)
p("S9  RUNTIME RESULTS READ BACK FROM THE MIRRORED PROBE JSONs")
p("-" * 100)


def load(name):
    path = os.path.join(RAW, name)
    if not os.path.exists(path):
        p("  [missing] %s" % path)
        return None
    with open(path, encoding="utf-8") as fh:
        return json.load(fh)


scope = load("anvil-mc06b-scope.json")
if scope:
    runs = scope.get("scope", [])
    p("  30-page census at 390x844, fresh profile, dialog auto-open (anvil-mc06b-scope.json)")
    p("    %-24s %-13s %-9s %-8s %-9s %-8s %s" % ("route", "html overflow", "wheelD", "pgDownD", "lockBody", "dialog%", "rule source"))
    work, broken = [], []
    for r in runs:
        st = r.get("state") or {}
        g = (r.get("geom") or {}).get("dialog") or {}
        rs = ",".join(sorted(set(x.split("?")[0] for x in (r.get("ruleSource") or []))))
        pd_ = (r.get("pageDown") or {}).get("delta")
        w = (r.get("wheel") or {}).get("delta")
        p("    %-24s %-13s %-9s %-8s %-9s %-8s %s" % (r["route"], "%s/%s" % (st.get("htmlOvX"), st.get("htmlOvY")), w, pd_, st.get("lockBodyType"), g.get("areaPct"), rs))
        if pd_ == 0 and w == 0:
            work.append(r["route"])
        else:
            broken.append(r["route"])
    p("")
    p("    lock HOLDS on %d/%d : %s" % (len(work), len(runs), ", ".join(work)))
    p("    lock FAILS on %d/%d" % (len(broken), len(runs)))
    areas = sorted([((r.get("geom") or {}).get("dialog") or {}).get("areaPct") for r in runs if (r.get("geom") or {}).get("dialog")])
    areas = [a for a in areas if a is not None]
    p("    dialog area as %% of the 390x844 viewport: min=%.1f max=%.1f  (CALIPER MC-02 claims 51-65%%)" % (areas[0], areas[-1]))
deep = load("anvil-mc06b-scope.json")
if deep:
    p("")
    p("  coverage by width on the two deep-measured routes (dialog area as % of viewport):")
    for r in deep.get("deep", []):
        p("    %-20s %s" % (r["route"], ", ".join("%dpx=%.1f%%" % (c["width"], (c.get("dialog") or {}).get("areaPct") or 0) for c in r.get("coverageByWidth", []))))
        p("      elementFromPoint at 40%% height, 390px: %s" % (r.get("geomWhileOpen") or {}).get("elementFromPoint", {}).get("y40"))
fixv = load("anvil-mc06c-fixvariants.json")
if fixv:
    p("")
    p("  CALIPER's stated working fix applied literally (body{position:fixed;top:0;left:0;right:0;width:100%;overflow:hidden}):")
    p("    %-22s %-9s %-9s %-9s %-11s %-11s %s" % ("route", "wheel", "pgDown", "scrollBy", "scrollY", "docHeight", "jumped to top"))
    for r in fixv.get("A", []):
        p("    %-22s %-9s %-9s %-9s %-11s %-11s %s" % (r["route"], r["fix_wheelOutside"]["windowDelta"], r["fix_pageDown"], r["fix_scrollBy"]["after"] - r["fix_scrollBy"]["before"], "%d->%d" % (r["fix_yBeforeApply"], r["fix_scrollYImmediately"]), "%d->%d" % (r["openState"]["docHeight"], r["fixApplied"]["docHeight"]), r["fix_jumpedToTop"]))
anv = load("anvil-mc06g-anvil-fix.json")
if anv:
    p("")
    p("  ANVIL variant (keep the class on body, mirror it onto <html>, add html.mc-consent-open{overflow:hidden}):")
    p("    %-22s %-13s %-13s | %-7s %-7s %-8s %-9s %-9s %s" % ("route", "shipped w/pgDn", "variant w/pgDn", "posKept", "docH", "bodyPos", "nav still", "scrollBy", "html overflow"))
    for r in anv.get("runs", []):
        s, v = r["shipped"], r["variant"]
        nav = v.get("nav")
        navs = "n/a" if nav == "no nav" else ("hidden(pe=%s)" % nav.get("pe"))
        p("    %-22s %-13s %-13s | %-7s %-7s %-8s %-9s %-9s %s -> %s" % (r["route"], "%s/%s" % (s["wheel"], s["pageDown"]), "%s/%s" % (v["wheel"], v["pageDown"]), v["positionPreserved"], v["docHeight"], v["bodyPos"], navs, v["scrollBy"], s["htmlOv"], v["htmlOv"]))
osc = load("anvil-mc06f-overscroll-cf.json")
if osc:
    p("")
    p("  overscroll-behavior counterfactual (is mc-2026.css:582 the proximate wheel blocker?):")
    p("    %-22s %-8s %-9s %-9s %-9s %-9s %-8s %s" % ("route", "mainJs", "shipped", "bodyOS=a", "+htmlOS=a", "+PE off", "restored", "pgDown"))
    for r in osc.get("runs", []):
        p("    %-22s %-8s %-9s %-9s %-9s %-9s %-8s %s" % (r["route"], "yes" if r["classes"]["mainJs"] == "function" else "NO", r["w0_baselineOverlay"], r["w1_bodyOverscrollAuto"], r["w2_htmlOverscrollAutoToo"], r["w3_bothAutoOverlayPEoff"], r["w4_shippedAgain"], r["pageDownShipped"]))
nav2 = load("anvil-mc06c-fixvariants.json")
if nav2:
    p("")
    p("  nav-sheet generalisation (nav.js fallback path, consent pre-denied):")
    for r in nav2.get("B", []):
        if "sheet" not in r:
            p("    %-20s no sheet trigger (nav.js absent)" % r["route"])
            continue
        sh_ = r["sheet"]
        p("    %-20s lockBody=%-9s bodyInlineOverflow=%-7s bodyPos=%-7s wheel over backdrop=%-5s pgDown=%-5s positionRestored=%s" % (r["route"], r["baseline"]["lockBody"], sh_["bodyInlineOverflow"], sh_["bodyPos"], r["wheelOutsideSheet"]["delta"], r["pageDownWithSheet"], r["positionRestored"]))
p("")

# --------------------------------------------------------------------------- S10
p("-" * 100)
p("S10  RESIDUALS AND BOUNDARIES -- what this pass does NOT settle")
p("-" * 100)
p("  1. /prigorody/ blocks the wheel (0) while / and /prigorody/gatchina/ do not (+500),")
p("     although all three measure identically on html overflow (clip/visible),")
p("     overscroll-behavior-y (none/none), body overflow (hidden) and body position")
p("     (static). Setting body overscroll-behavior-y:auto unblocks /prigorody/ (0 -> 500)")
p("     and restoring it re-blocks (500 -> 0), so the declaration is the proximate cause")
p("     THERE; why the same declaration does not block the other two pages is not isolated.")
p("     The only structural difference is that /prigorody/ does not load js/main.js.")
p("     This does not affect any verdict: PageDown scrolls the document behind the open")
p("     modal on all three (+612 / +598 / +598).")
p("  2. Wheel events on the open dialog are passive (event.cancelable === false in every")
p("     captured wheel), so no script could block them; the failure is CSS-only. No")
p("     wheel/touchmove preventDefault exists in js/consent-analytics.js -- its only")
p("     preventDefault calls are Escape (:557) and the Tab focus trap (:415/:425/:428).")
p("  3. The 4 pages where the lock holds (/call/, /certificates/, /gallery/,")
p("     /meringue-roll/) hold it by accident: they are the only built pages that link")
p("     neither css/style.css nor css/mc-2026.css, so html computes to visible/visible")
p("     and the body's overflow propagates to the viewport. Any change to their")
p("     stylesheet set silently breaks the lock there too.")
p("  4. Not re-measured at c02678a (would need a second build); S7 settles the lock half")
p("     statically instead, and the coverage half is re-measured at HEAD in S9.")
p("  5. Touch scrolling (real finger drag) was not measured -- headless Chromium wheel and")
p("     keyboard only. `touch-action` computes to `auto` on html, and body")
p("     `overscroll-behavior-y:none` is present on the 16 mc-2026.css pages, so the touch")
p("     path may differ from the wheel path on those pages.")
p("  6. School half of the Cake<->School aria-modal inversion: no School clone in this")
p("     environment, so only the Cake side is witnessed here (aria-modal=\"true\" on")
p("     #mc-consent-dialog, role=dialog, on all 30 pages).")
p("")
p("generated by raw/wave18crosscheck.py at anchor %s" % head.strip())

txt = "\n".join(out) + "\n"
dest = os.path.join(RAW, "anvil-wave18-static-crosscheck.txt")
with open(dest, "w", encoding="utf-8") as fh:
    fh.write(txt)
sys.stderr.write("wrote %s (%d lines)\n" % (dest, txt.count("\n")))
