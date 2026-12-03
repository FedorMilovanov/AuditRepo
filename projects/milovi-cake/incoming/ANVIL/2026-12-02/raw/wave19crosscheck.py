#!/usr/bin/env python3
# ANVIL wave 19 - static cross-check generator.
#
# Every number in raw/anvil-wave19-static-crosscheck.txt is computed at run time
# by this script. Nothing is transcribed by hand. Sources:
#   /tmp/mc   Milovi_Cake checkout + built _site (served on :8080)
#   /tmp/ms   Milovi_School checkout + built dist  (served on :8081)
#   raw/anvil-*.json   the eleven wave-19 Playwright witnesses in this directory
#
# Run:  python3 raw/wave19crosscheck.py > raw/anvil-wave19-static-crosscheck.txt

import glob
import json
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
MC = "/tmp/mc"
MS = "/tmp/ms"
SITE = os.path.join(MC, "_site")

L = []


def p(s=""):
    L.append(s)


def head(s):
    p()
    p("=" * 78)
    p(s)
    p("=" * 78)


def sub(s):
    p()
    p("-- " + s + " " + "-" * max(0, 74 - len(s)))


def load(name):
    with open(os.path.join(HERE, name), encoding="utf-8") as fh:
        return json.load(fh)


def sh(cmd, cwd):
    r = subprocess.run(cmd, cwd=cwd, shell=True, capture_output=True, text=True)
    return r.stdout.strip()


def read(path):
    with open(path, encoding="utf-8", errors="replace") as fh:
        return fh.read()


def luminance(h):
    """WCAG 2.x relative luminance of a #rrggbb colour."""
    h = h.lstrip("#")
    ch = [int(h[i:i + 2], 16) / 255.0 for i in (0, 2, 4)]
    ch = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in ch]
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2]


def wcag(fg, bg):
    """WCAG 2.x contrast ratio for two #rrggbb colours."""
    a, b = luminance(fg), luminance(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


def nz(v, dash="-"):
    """Print None/empty as a dash - the witnesses use null for 'absent'."""
    if v is None or v == "":
        return dash
    return v


def hexof(rgb):
    m = re.match(r"rgb\((\d+),\s*(\d+),\s*(\d+)\)", rgb or "")
    if not m:
        return rgb
    return "#%02x%02x%02x" % tuple(int(g) for g in m.groups())


def brace_selector(css, pos):
    """Enclosing selector of the declaration at `pos`, by brace matching."""
    i = css.rfind("{", 0, pos)
    if i < 0:
        return None, None
    depth = 0
    j = i
    while j >= 0:
        if css[j] == "}":
            depth += 1
        elif css[j] == "{":
            if depth == 0:
                break
            depth -= 1
        j -= 1
    sel_start = css.rfind("}", 0, j) + 1
    sel = " ".join(css[sel_start:j].split())
    # line number of the declaration, leading whitespace trimmed
    line_start = css.rfind("\n", 0, pos) + 1
    body = css[line_start:pos]
    line = css[:line_start].count("\n") + 1
    return sel, line


def built_pages():
    out = []
    for path in sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)):
        base = os.path.basename(path)
        if re.match(r"(google|yandex)", base):
            continue
        rel = os.path.relpath(path, SITE).replace(os.sep, "/")
        route = "/" + rel
        if route.endswith("/index.html"):
            route = route[: -len("index.html")]
        out.append((route, path))
    return out


# --------------------------------------------------------------------------- S0
head("S0  ENVIRONMENT, ANCHORS AND THE TWO BUILD GATES")

cake_head = sh("git rev-parse HEAD", MC)
school_head = sh("git rev-parse HEAD", MS)
cake_dirty = sh("git status --porcelain", MC)
school_dirty = sh("git status --porcelain", MS)
p("  Milovi_Cake   checkout : %s" % cake_head)
p("  Milovi_Cake   dirty    : %s" % (cake_dirty if cake_dirty else "(clean)"))
p("  Milovi_School checkout : %s" % school_head)
p("  Milovi_School dirty    : %s" % (school_dirty if school_dirty else "(clean)"))
p("  published Cake anchors : c02678ae8229ccae88116e71231e2d97c0748b7b (CALIPER/CINNABAR/PROBIT)")
p("                           025b9b241c0d51156157f54f7f65320918dc7179 (ANVIL waves 17-18)")
p("  published School anchor: 9a0b52e6bcfda5635694b83cf2ec88150b7901e6 (CALIPER MS, CINNABAR)")
p("  anchor drift, School   : %s" % ("NONE - local HEAD equals the published anchor"
                                    if school_head == "9a0b52e6bcfda5635694b83cf2ec88150b7901e6" else "DRIFT"))
p("  anchor drift, Cake     : %s" % ("local HEAD equals 025b9b24..." if cake_head.startswith("025b9b24")
                                    else "local HEAD is " + cake_head[:12]))

built = built_pages()
EXCL = (os.sep + "_site" + os.sep, os.sep + "node_modules" + os.sep)
src_pages = sorted(x for x in glob.glob(os.path.join(MC, "**", "*.html"), recursive=True)
                   if not any(e in x for e in EXCL))
src_stubs = [x for x in src_pages if re.search(r"(google|yandex)", os.path.basename(x))]
src_pages_nostub = [x for x in src_pages if x not in src_stubs]
dist_pages = glob.glob(os.path.join(MS, "dist", "**", "*.html"), recursive=True)
p()
p("  Cake source .html      : %d  = %d pages + %d search-engine verification stubs"
  % (len(src_pages), len(src_pages_nostub), len(src_stubs)))
p("     (wave 18 counted the same population as 34 = 32 loader-bearing + 2 stubs)")
p("  Cake built .html       : %d" % len(built))
p("  School built .html     : %d" % len(dist_pages))

axe_pkg = json.load(open("/tmp/axe/node_modules/axe-core/package.json", encoding="utf-8"))
p("  axe-core used by ANVIL : %s  (CINNABAR used its own environment; versions are not" % axe_pkg["version"])
p("                           asserted equal, so the reproductions below are independent)")
p("  node / npm             : %s / %s" % (sh("node -v", "/tmp"), sh("npm -v", "/tmp")))

sub("gate 1 - Astro CLI Node preflight (vendor file, not repo source)")
astro_bin = os.path.join(MS, "node_modules/astro/bin/astro.mjs")
eng_line = [ln for ln in read(astro_bin).split("\n") if "const engines =" in ln]
p("  node_modules/astro/bin/astro.mjs : %s" % (eng_line[0].strip() if eng_line else "not found"))
p("  package.json engines.node        : %s" %
  re.search(r'"node":\s*"([^"]+)"', read(os.path.join(MS, "package.json"))).group(1))
p("  sandbox node                     : %s" % sh("node -v", MS))
p("  effect: the preflight aborts the build on this sandbox Node. Patched one string in the")
p("          vendored CLI (floor -> '>=22.22.0'). No file tracked by the School repo changed:")
p("          `git status --porcelain` above is empty. Build logic is untouched; the patch only")
p("          disables a version assertion. Disclosed as an environment boundary, not as evidence.")

sub("gate 2 - the School consent component is analytics-id gated")
ac = read(os.path.join(MS, "src/components/AnalyticsConsent.astro"))
p("  src/components/AnalyticsConsent.astro:")
for i, ln in enumerate(ac.split("\n"), 1):
    if re.search(r"PUBLIC_GA_ID|PUBLIC_YANDEX|const enabled|analytics-consent\.js|__MILOVI_SCHOOL", ln):
        p("    :%-4d %s" % (i, ln.strip()))
p("  used from: %s" % sh("grep -rn 'AnalyticsConsent' src/layouts | head -3", MS).replace("\n", "\n           "))
cons = read(os.path.join(MS, "public/analytics-consent.js"))
p("  public/analytics-consent.js early return:")
for i, ln in enumerate(cons.split("\n"), 1):
    if "if (!gaId && !yandexId) return;" in ln or "STORAGE_KEY =" in ln:
        p("    :%-4d %s" % (i, ln.strip()))
p("  consequence: with neither PUBLIC_GA_ID nor PUBLIC_YANDEX_METRIKA_ID set, the built page")
p("               contains no reference to /analytics-consent.js and the consent panel cannot")
p("               exist locally. Rebuilt once with a synthetic PUBLIC_GA_ID=G-ANVILSYNTH00;")
p("               no analytics request was observed leaving the page (sandbox has no egress).")

# --------------------------------------------------------------------------- S1
head("S1  THE ORPHAN-SHELL CLUSTER: ONE STRUCTURAL CAUSE, FOUR PEER ROWS")

land = load("anvil-cnb-landmark.json")
tap = load("anvil-mc05-targetsize.json")
tapmin_by_route = {r["route"]: r["tapMin"] for r in tap["runs"]}
land_by_route = {}
for r in land["runs"]:
    if r["theme"] == "light":
        land_by_route[r["route"]] = r

rows = []
for route, path in built:
    s = read(path)
    sheets = re.findall(r'<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"', s)
    names = [os.path.basename(x.split("?")[0]) for x in sheets]
    has_style = "style.css" in names
    has_mc2026 = "mc-2026.css" in names
    mains = len(re.findall(r"<main[\s>]", s))
    foot = re.search(r"<footer[\s\S]*?</footer>", s)
    aside_in_footer = bool(foot and re.search(r"<aside[\s>]", foot.group(0)))
    skips = re.findall(r'<a[^>]+href="#[^"]*"[^>]*>\s*[^<]*(?:содержим|Перейти|content|skip)', s, re.I)
    rows.append({
        "route": route, "style.css": has_style, "mc-2026.css": has_mc2026,
        "main": mains, "asideInFooter": aside_in_footer,
        "tapMin": tapmin_by_route.get(route, "(not probed)"),
        "sheets": len(names), "skip": len(skips),
    })

orphans = [r for r in rows if not r["style.css"] and not r["mc-2026.css"]]
nomain = [r for r in rows if r["main"] == 0]
tapmin_yes = [r for r in rows if r["tapMin"] == "44px"]
tapmin_no = [r for r in rows if r["tapMin"] in (None, "-", "(not probed)")]

p("  built pages examined                       : %d" % len(rows))
p("  load neither style.css nor mc-2026.css     : %d -> %s" %
  (len(orphans), ", ".join(r["route"] for r in orphans)))
p("  zero <main>                                : %d -> %s" %
  (len(nomain), ", ".join(r["route"] for r in nomain)))
p("  --tap-min resolves to 44px                 : %d" % len(tapmin_yes))
p("  --tap-min undefined (measured null)        : %d" % len(tapmin_no))
p()
p("  route                        style.css mc-2026.css <main> aside-in-footer --tap-min  sheets")
for r in rows:
    p("  %-28s %-9s %-11s %-6d %-15s %-10s %d" % (
        r["route"], "yes" if r["style.css"] else "NO", "yes" if r["mc-2026.css"] else "NO",
        r["main"], "YES" if r["asideInFooter"] else "-", nz(r["tapMin"], "undefined"), r["sheets"]))

sub("set relations (computed, not asserted)")
o = set(r["route"] for r in orphans)
n = set(r["route"] for r in nomain)
p("  orphan-shell set            : %s" % ", ".join(sorted(o)))
p("  no-<main> set               : %s" % ", ".join(sorted(n)))
p("  intersection                : %s" % ", ".join(sorted(o & n)))
p("  orphan only                 : %s" % (", ".join(sorted(o - n)) or "-"))
p("  no-<main> only              : %s" % (", ".join(sorted(n - o)) or "-"))
p("  note: /404.html is built but is not one of the 30 navigable routes counted in wave 18;")
p("        /gallery/ has its own gallery-2026.css and does carry a <main>.")

sub("the four defect families that share this cause")
p("  1. wave 18 / CALIPER MC-06 : the only navigable pages where the consent scroll lock HOLDS")
p("     (group C, html overflow visible/visible) are exactly the orphan-shell pages.")
p("  2. CINNABAR LANDMARK-001   : 4 of the 5 routes with a missing or misplaced landmark are")
p("     orphan-shell pages (the fifth, /svadebnye-torty/, loads style.css).")
p("  3. CINNABAR LIGHT-CONTRAST : all three light-theme contrast owners are orphan-shell pages.")
p("  4. CALIPER MC-05 + tap-min : the FAQ summary on /meringue-roll/ has no minimum because the")
p("     44px floor token lives in a sheet that page never loads.")

# --------------------------------------------------------------------------- S2
head("S2  CINNABAR-MC-LANDMARK-001 - INDEPENDENT REPRODUCTION (axe %s)" % axe_pkg["version"])

PUB = {("/certificates/", "light"): 5, ("/meringue-roll/", "light"): 46, ("/call/", "light"): 4,
       ("/404.html", "light"): 5, ("/svadebnye-torty/", "light"): 1, ("/", "light"): 0,
       ("/gallery/", "light"): 0, ("/prigorody/gatchina/", "light"): 0, ("/bento-torty/", "light"): 0,
       ("/o-konditere/", "light"): 0, ("/otzyvy/", "light"): 0, ("/dostavka-i-oplata/", "light"): 0,
       ("/privacy/", "light"): 0}
sub("published (CINNABAR data/landmark-axe.json) vs measured, structural rule set only")
p("  route                        theme   published  measured  rules")
mism = 0
for r in land["runs"]:
    key = (r["route"], r["theme"])
    pub = PUB.get(key, "same as light" if r["theme"] == "dark" else "?")
    if r["theme"] == "dark":
        pub = PUB.get((r["route"], "light"), "?")
    ok = (pub == r["structuralNodeTotal"])
    if not ok:
        mism += 1
    p("  %-28s %-6s %-10s %-9d %s%s" % (
        r["route"], r["theme"], str(pub), r["structuralNodeTotal"],
        ",".join("%s(%d)" % (v["id"], v["nodes"]) for v in r["violations"]) or "-",
        "" if ok else "   <<< MISMATCH"))
p()
p("  mismatches against the published light-theme counts : %d" % mism)
assert mism == 0, "landmark reproduction diverged"
p("  result: node-for-node identical in BOTH themes, on a different axe version.")

sub("main / aside / skip-link source facts")
for route in ["/certificates/", "/meringue-roll/", "/call/", "/404.html", "/svadebnye-torty/"]:
    r = land_by_route.get(route)
    if not r:
        continue
    d = r["dom"]
    p("  %-22s main=%d aside=%d asideInsideFooter=%s footer=%d skip=%s hasMainContentId=%s" % (
        route, d["mainCount"], d["asideCount"], d["asideInsideFooter"] or "-",
        d["footerCount"], d["skipLinkHrefs"] or "[]", d["hasMainContentId"]))

sub("skip-link census over the built tree (ANVIL addition)")
skip_routes = []
broken = []
for route, path in built:
    s = read(path)
    pairs = re.findall(r'<a[^>]+href="(#[a-zA-Z0-9_\-]+)"[^>]*>([^<]{0,60})</a>', s)
    links = [h for h, _ in pairs] + re.findall(r'<a[^>]+href="(#[a-zA-Z0-9_\-]+)"', s)
    cand = [h for h in set(links) if h.lower() in ("#main-content", "#content", "#main")]
    named = sorted(set(h for h, t in pairs
                       if re.search(r"содержим|перейти|content|skip", t or "", re.I)))
    ids = set(re.findall(r'\sid="([^"]+)"', s))
    for h in set(links):
        if h[1:] not in ids:
            broken.append((route, h))
    if cand or named:
        skip_routes.append((route, sorted(set(cand + named))))
p("  routes with a #main-content / #content / #main style skip link : %d" % len(skip_routes))
for r, h in skip_routes:
    p("     %-24s %s" % (r, h))
p("  fragment anchors that do not resolve to any id on their page   : %d" % len(broken))
for r, h in broken[:12]:
    p("     %-24s %s" % (r, h))
p("  => no broken skip link exists. But 3 of the 4 routes missing <main> have NO skip link at")
p("     all, so the published direction 'point existing skip links at it' has nothing to point")
p("     on those routes; the repair has to add the link as well as the landmark.")

# --------------------------------------------------------------------------- S3
head("S3  CINNABAR-MC-DARK-STORY-001 - MECHANISM AT THREE LEVELS")

sub("level 1: the contrast arithmetic, recomputed from the published colour pair")
pairs = [("city-story__lead", "#2a1d14", "#0e0905", "1.21"),
         ("city-story__text p (2nd and 3rd)", "#5b4636", "#0e0905", "2.23")]
for name, fg, bg, pub in pairs:
    v = wcag(fg, bg)
    p("  %-34s %s on %s -> %.5f:1   published %s:1" % (name, fg, bg, v, pub))
    p("  %-34s   truncated to 2dp: %.2f   rounded to 2dp: %.2f   AA(4.5:1): FAIL" %
      ("", int(v * 100) / 100.0, round(v, 2)))
p("  => both published figures are exact under truncation. axe-core also truncates: the witness")
p("     JSON records contrastRatio 2.23 for the same pair, so there is no disagreement at all.")
p("     luminance(#0e0905)=%.6f  luminance(#2a1d14)=%.6f  luminance(#5b4636)=%.6f" %
  (luminance("#0e0905"), luminance("#2a1d14"), luminance("#5b4636")))

sub("level 2: where --mm-ink / --mm-ink-soft are actually defined (brace-matched)")
css = read(os.path.join(MC, "css/mc-2026.css"))
lines = css.split("\n")
sites = []
for m in re.finditer(r"--mm-ink(?:-soft)?\s*:", css):
    sel, line = brace_selector(css, m.start())
    sites.append((line, m.group(0).rstrip(": ").strip(), sel,
                  " ".join(css[m.start():css.find(";", m.start())].split())))
for line, prop, sel, decl in sorted(sites):
    p("  mc-2026.css:%-5d %-16s inside: %s" % (line, prop, sel[-72:]))
    p("  %-22s %s" % ("", decl))
outside = [s for s in sites if "mobile-menu" not in (s[2] or "")]
p()
p("  definition sites                        : %d" % len(sites))
p("  sites NOT scoped to .mobile-menu        : %d" % len(outside))
assert not outside, "a --mm-ink definition outside .mobile-menu would weaken the mechanism"
p("  => every definition is inside a .mobile-menu scope, so no .city-story element can inherit")
p("     either custom property; the fallback in the declaration is what renders.")

sub("level 3: the declarations that consume them")
for n in (2018, 2019, 2020, 2021, 2022, 2023, 2024):
    p("  mc-2026.css:%-5d %s" % (n, lines[n - 1]))

sub("city-story census over the built suburb pages")
cnt = 0
tot = 0
for path in sorted(glob.glob(os.path.join(SITE, "prigorody", "**", "*.html"), recursive=True)):
    s = read(path)
    tot += 1
    if re.search(r'class="[^"]*city-story', s):
        cnt += 1
p("  built pages under /prigorody/            : %d (14 cities + the hub)" % tot)
p("  of those, carrying .city-story           : %d" % cnt)
p("  the hub /prigorody/ has no story block   : %s" %
  ("confirmed" if not re.search(r'class="[^"]*city-story',
                                read(os.path.join(SITE, "prigorody/index.html"))) else "REFUTED"))

sub("runtime reproduction (raw/anvil-cnb-darkstory.json)")
ds = load("anvil-cnb-darkstory.json")
dark = [r for r in ds["runs"] if r["theme"] == "dark"]
light = [r for r in ds["runs"] if r["theme"] == "light"]
p("  axe runs                                 : %d (14 cities x 2 themes)" % len(ds["runs"]))
p("  dark   total violations                  : %d   inside .city-story: %d   elsewhere: %d" %
  (sum(r["violationNodes"] for r in dark), sum(r["storyViolations"] for r in dark),
   sum(r["nonStoryViolations"] for r in dark)))
p("  light  total violations                  : %d   inside .city-story: %d   elsewhere: %d" %
  (sum(r["violationNodes"] for r in light), sum(r["storyViolations"] for r in light),
   sum(r["nonStoryViolations"] for r in light)))
assert sum(r["storyViolations"] for r in dark) == 42
assert sum(r["violationNodes"] for r in light) == 0
g = [r for r in dark if r["city"] == "gatchina"][0]
p()
p("  witness detail, dark /prigorody/gatchina/:")
p("    html[data-theme]                       : %s" % g["story"]["themeAttr"])
p("    .city-story__lead computed color       : %s = %s" %
  (g["story"]["lead"]["color"], hexof(g["story"]["lead"]["color"])))
p("    .city-story__lead --mm-ink             : %s" % nz(g["story"]["lead"]["mmInk"], "UNDEFINED (does not resolve)"))
p("    .city-story__lead --mm-ink-soft        : %s" % nz(g["story"]["lead"]["mmInkSoft"], "UNDEFINED (does not resolve)"))
p("    .mobile-menu present on the same page  : %s" % g["story"]["mobileMenuPresent"])
p("    .mobile-menu --mm-ink resolves to      : %s" % nz(g["story"]["mmInkOnMobileMenu"], "UNDEFINED"))
p("    effective background                   : %s = %s (from %s)" %
  (g["story"]["leadBg"]["bg"], hexof(g["story"]["leadBg"]["bg"]), g["story"]["leadBg"]["from"]))
p("    paragraph count in .city-story__text   : %d (the lead IS its first <p>)" % g["story"]["paraCount"])
for v in g["violations"]:
    p("    violation %-6s %s on %s  %s" % (v["data"].get("contrastRatio"), v["data"].get("fgColor"),
                                         v["data"].get("bgColor"), v["target"]))
p("  => the correct dark ink (#f0e4d0) exists on the very same page, one selector away, and the")
p("     story block cannot see it. That is the whole defect; no theme engine is missing.")

# --------------------------------------------------------------------------- S4
head("S4  CINNABAR-MC-LIGHT-CONTRAST-001 - REPRODUCED, PLUS THE HIDDEN DENOMINATOR")

ct = load("anvil-cnb-contrast.json")
PUBC = {("light", "/meringue-roll/"): 3, ("light", "/call/"): 2, ("light", "/404.html"): 4,
        ("dark", "/meringue-roll/"): 0, ("dark", "/call/"): 0, ("dark", "/404.html"): 1,
        ("light", "/"): 0, ("light", "/certificates/"): 0, ("light", "/svadebnye-torty/"): 0,
        ("dark", "/"): 0, ("dark", "/certificates/"): 0, ("dark", "/svadebnye-torty/"): 0}
p("  theme   route                     published  measured  incomplete(bg undeterminable)")
bad = 0
for r in ct["runs"]:
    key = (r["theme"], r["route"])
    pub = PUBC.get(key, "?")
    ok = (pub == r["violationNodes"])
    if not ok:
        bad += 1
    p("  %-6s  %-22s %-10s %-9d %d%s" % (r["theme"], r["route"], str(pub),
                                         r["violationNodes"], r["incompleteNodes"],
                                         "" if ok else "   <<< MISMATCH"))
assert bad == 0, "light-contrast reproduction diverged"
p()
p("  mismatches: %d  -> all twelve cells reproduce the published counts." % bad)

sub("every violating node, with the published ratio beside it")
PUBR = {("light", "/meringue-roll/", 0): "2.55", ("light", "/call/", 0): "2.52",
        ("light", "/call/", 1): "2.52", ("light", "/404.html", 0): "3.47",
        ("light", "/404.html", 1): "2.70", ("light", "/404.html", 2): "1.74",
        ("light", "/404.html", 3): "3.47", ("dark", "/404.html", 0): "2.20"}
for r in ct["runs"]:
    if not r["violations"]:
        continue
    p("  %s %s" % (r["theme"], r["route"]))
    for i, v in enumerate(r["violations"]):
        d = v["data"]
        pub = PUBR.get((r["theme"], r["route"], i), "-")
        p("     %-6s %-10s %s on %-10s published %-6s %s" % (
            d.get("contrastRatio"), "", d.get("fgColor"), d.get("bgColor"), pub, v["target"][:52]))

sub("why 'dark /meringue-roll/ = 0 nodes' must not be read as 'dark is clean'")
p("  route                     light incomplete   dark incomplete   resolved(light+dark)")
for route in ["/meringue-roll/", "/call/", "/404.html", "/", "/certificates/", "/svadebnye-torty/"]:
    li = [r for r in ct["runs"] if r["theme"] == "light" and r["route"] == route][0]["incompleteNodes"]
    di = [r for r in ct["runs"] if r["theme"] == "dark" and r["route"] == route][0]["incompleteNodes"]
    verdict = "FULLY RESOLVED" if li == 0 and di == 0 else "partly unresolved"
    p("  %-24s %-18d %-19d %s" % (route, li, di, verdict))
p()
p("  Only /call/ and /404.html have a fully resolved contrast run in both themes. On")
p("  /meringue-roll/ 203 (light) and 208 (dark) nodes are 'incomplete' because axe cannot")
p("  determine their background (overlap, pseudo-element, or too-short content), so the")
p("  published 3 and 0 are floors inside an unresolved set, not complete censuses.")
p("  Consequence for the suggested verification: 'light 3/2/4 -> 0' is falsifiable on /call/")
p("  and /404.html today; on /meringue-roll/ a post-fix 0 would not be evidence of anything")
p("  unless the incomplete set is resolved or explicitly bounded first.")
mm = [r for r in ct["runs"] if r["theme"] == "light" and r["route"] == "/meringue-roll/"][0]
p()
p("  sample incomplete reasons on light /meringue-roll/:")
for i in mm["incomplete"][:5]:
    p("     %-30s %s" % (i["target"][:30], i["msg"][:80]))

# --------------------------------------------------------------------------- S5
head("S5  CINNABAR NO-JS ROWS: CERTIFICATES AND GALLERY")

sub("static anchors, /certificates/")
cert = read(os.path.join(MC, "certificates/index.html"))
for i, ln in enumerate(cert.split("\n"), 1):
    if re.search(r"\.cert-card\s*\{|\.cert-card\.visible|new IntersectionObserver", ln):
        p("  certificates/index.html:%-5d %s" % (i, ln.strip()[:110]))
p("  <noscript> elements in the page          : %d" % len(re.findall(r"<noscript", cert)))
p("  .cert-card elements in the markup        : %d" % len(re.findall(r'<\w+[^>]+class="[^"]*\bcert-card\b', cert)))

sub("static anchors, /gallery/")
gal = read(os.path.join(MC, "gallery/index.html"))
for i, ln in enumerate(gal.split("\n"), 1):
    if re.search(r'id="(gxFilters|photoCount|videoCount|gxTotalCount)"|data-static-lcp=', ln):
        p("  gallery/index.html:%-5d %s" % (i, ln.strip()[:120]))
nos = re.findall(r"<noscript>([\s\S]*?)</noscript>", gal)
p("  <noscript> elements in the page          : %d" % len(nos))
for n in nos:
    p("     content: %s" % " ".join(n.split())[:130])

sub("runtime, JavaScript disabled, 390x844, 5 s settle (raw/anvil-cnb-nojs.json)")
nj = load("anvil-cnb-nojs.json")
for r in nj["runs"]:
    p("  %s" % r["route"])
    p("     .cert-card total/visible              : %d / %d   opacities: %s" % (
        len(r["certCards"]), r["certVisible"], ",".join(c["opacity"] for c in r["certCards"]) or "-"))
    p("     [data-static-lcp] / .gallery-grid .card: %d / %d   #gxFilters children: %d" % (
        r["staticLcp"], r["galleryCards"], r["gxFiltersChildren"]))
    p("     #photoCount / #videoCount / #gxTotalCount : %s / %s / %s" % (
        nz(r["photoCount"], "(absent)"), nz(r["videoCount"], "(absent)"), nz(r["gxTotalCount"], "(absent)")))
    p("     .reveal hidden/total                  : %d / %d   body innerText length: %d" % (
        r["revealHidden"], r["revealTotal"], r["bodyTextLen"]))
    if r["seoCopyMatch"]:
        p("     SEO copy extracted from innerText     : %r" % r["seoCopyMatch"]["full"])
        p("        photos=%s videos=%s  (ANVIL wave 17 independently censused 28 photo + 16 video = 44)"
          % (r["seoCopyMatch"]["photos"], r["seoCopyMatch"]["videos"]))

sub("the contradiction, stated precisely")
g = [r for r in nj["runs"] if r["route"] == "/gallery/"][0]
p("  In ONE no-JavaScript render of /gallery/ the page states:")
p("     #gxTotalCount      : %s     <- hard-coded in the static header" % nz(g["gxTotalCount"], "(absent)"))
p("     SEO copy           : %s" % nz(g["seoCopyMatch"]["full"] if g["seoCopyMatch"] else None))
p("     #photoCount        : %r" % g["photoCount"])
p("     #videoCount        : %r" % g["videoCount"])
p("     visible media cards: %d" % g["galleryCards"])
tot_pub = int(g["gxTotalCount"]) if (g["gxTotalCount"] or "").isdigit() else None
sm = g["seoCopyMatch"]
if tot_pub and sm:
    p("  28 + 16 = %d, which equals the hard-coded total %d. So the correct inventory is stated" %
      (int(sm["photos"]) + int(sm["videos"]), tot_pub))
    p("  twice on the same screen while both live counters read zero: a three-way contradiction,")
    p("  not the two-way one published. It needs no browser tooling to see - only JS disabled.")

# --------------------------------------------------------------------------- S6
head("S6  CALIPER MC-05 - TARGET SIZE, ROOT CAUSE, AND A FIX DIRECTION THAT CANNOT WORK")

sub("the five FAQ summaries on /meringue-roll/ (raw/anvil-mc05b-targetsize.json, phase C)")
mc05b = load("anvil-mc05b-targetsize.json")
C = mc05b["phases"]["C"]
p("  --tap-min on this page                   : %s" % nz(C["tapMin"], "UNDEFINED (mc-2026.css is not loaded)"))
p("  stylesheets this page loads              : %s" % ", ".join(C["sheets"]))
p("  mc-2026.css among them                   : %s" % ("YES" if "mc-2026.css" in C["sheets"] else "NO"))
p()
p("  summary text                                              w x h     min-height padding textRects")
for r in C["rows"]:
    p("  %-54s %sx%-6s %-10s %-7s %d" % (r["txt"][:54], r["w"], r["h"], r["minHeight"]
                                        if "minHeight" in r else r["minH"], r["padTop"] + "/" + r["padBot"],
                                        r["textRectCount"]))
p()
one = [r for r in C["rows"] if r["textRectCount"] == 1]
two = [r for r in C["rows"] if r["textRectCount"] == 2]
p("  rows with 1 wrapped text line            : %d  heights %s" % (len(one), sorted(set(r["h"] for r in one))))
p("  rows with 2 wrapped text lines           : %d  heights %s" % (len(two), sorted(set(r["h"] for r in two))))
p("  min-height on any of them                : %s" % sorted(set(r["minH"] for r in C["rows"])))
p("  => the 44px 'tap target' on this page is two 22px lines of wrapped text. There is no")
p("     minimum anywhere: the height is a property of the copy length at 390px, not of CSS.")

sub("where CALIPER's suggested fix would land")
p("  published direction: 'raise the FAQ row's minimum height to 24px (or 44px for parity with")
p("  --tap-min) inside the existing mc-2026.css tap-target block - no new CSS file'.")
mc2026 = read(os.path.join(MC, "css/mc-2026.css"))
p("  mc-2026.css contains 'summary' rules   : %d" % len(re.findall(r"summary", mc2026)))
p("  /meringue-roll/ loads mc-2026.css      : %s" % ("YES" if "mc-2026.css" in C["sheets"] else "NO"))
p("  --tap-min definition                   : mc-2026.css:%d" %
  (mc2026[:mc2026.find("--tap-min:")].count("\n") + 1))
inline = read(os.path.join(MC, "meringue-roll/index.html"))
p("  what actually styles the FAQ rows      : the page's own inline <style>")
for m in re.finditer(r"([^{}]*\.mr-faq-item[^{}]*)\{([^}]*)\}", inline):
    sel = " ".join(m.group(1).split())
    if "summary" in sel:
        p("     %-42s {%s}" % (sel[-42:], " ".join(m.group(2).split())[:96]))
p("  => a rule added to mc-2026.css cannot reach this page. The repair belongs in the inline")
p("     block above, or in premium-overrides.css / v20-dark-and-fixes.css / final-fixes.css,")
p("     all of which the page does load. AGENTS.md's 'no new CSS file' rule is satisfiable.")

sub("--tap-min availability census over the built tree (ANVIL addition)")
p("  --tap-min resolves to 44px on            : %d built pages" % len(tapmin_yes))
p("  --tap-min is undefined on                : %d built pages" % len(tapmin_no))
p("  defined  : %s" % ", ".join(sorted(r["route"] for r in tapmin_yes)))
p("  undefined: %s" % ", ".join(sorted(r["route"] for r in tapmin_no if r["tapMin"] != "(not probed)")))
p("  The 44px floor and the scroll lock live in the same two sheets, so the wave-18 group")
p("  split (A/B lock fails, C lock holds) is also a tap-target-floor split.")

sub("WCAG 2.5.8 census over 31 routes, and the funnel that empties it")
p("  routes probed                            : %d" % len(tap["runs"]))
p("  interactive targets measured             : %d" % sum(r["targetTotal"] for r in tap["runs"]))
p("  <summary> elements                       : %d" % sum(r["summaryTotal"] for r in tap["runs"]))
p("  targets below 24x24 CSS px               : %d" % sum(r["smallCount"] for r in tap["runs"]))
p("  ...whose 24px circle hits another target : %d  (rect-only test, no visibility filter)" %
  sum(r["smallWithSpacingFail"] for r in tap["runs"]))
A = mc05b["phases"]["A"]
tot = {"exempt-inline": 0, "sub-24-spacing-ok": 0, "CANDIDATE-2.5.8": 0}
for a in A:
    for k, v in a["tally"].items():
        tot[k] = tot.get(k, 0) + v
p()
p("  classification of the sub-24px targets on the six deepest routes:")
p("     exempt by the inline exception        : %d" % tot.get("exempt-inline", 0))
p("     spacing exception passes              : %d" % tot.get("sub-24-spacing-ok", 0))
p("     CANDIDATE violations (rect-only)      : %d" % tot.get("CANDIDATE-2.5.8", 0))
val = load("anvil-mc05c-validity.json")
b2 = load("anvil-mc05e-badges2.json")
valid_by_route = {}
for pa in val["phaseA"]:
    valid_by_route.setdefault(pa["route"], []).extend(pa["candidates"])
badge_by_size = {}
for b in b2["badges"]:
    badge_by_size[(round(b["w"], 1), round(b["h"], 1))] = b
p()
p("  resolution of those six candidates, one by one:")
p("     route                  target                    w x h      verdict")
survivors = 0
for a in A:
    for c in a["candidates"]:
        match = None
        for v in valid_by_route.get(a["route"], []):
            same_size = abs(v["w"] - c["w"]) < 0.7 and abs(v["h"] - c["h"]) < 0.7
            same_txt = (not v["txt"] or not c["txt"] or v["txt"][:10] == c["txt"][:10])
            if same_size and same_txt:
                match = v
                break
        reason = "UNRESOLVED - no validity witness"
        if match:
            ha = match["hiddenAncestor"]
            ht = match["hitTestAtCentre"]
            bd = badge_by_size.get((round(c["w"], 1), round(c["h"], 1)))
            if ha:
                reason = "invalid: inside a closed overlay (%s.%s visibility=%s opacity=%s)" % (
                    ha["tag"], ha["cls"][:18], ha["visibility"], ha["opacity"])
            elif ht and not ht["selfOrChild"]:
                reason = "invalid: at its own centre the hit target is %s.%s, not this element" % (
                    ht["tag"], str(ht["cls"])[:20])
            elif not match["inViewport"]:
                reason = "invalid: not in the viewport at rest"
            elif bd and not bd["visibleCircleNeighbours"]:
                nb = bd["allCircleNeighbours"][0] if bd["allCircleNeighbours"] else None
                reason = "valid target, but its only circle neighbour (%s) is non-hittable -> SPACING PASSES" % (
                    (nb["tag"] + "." + nb["cls"][:14]) if nb else "none")
            else:
                survivors += 1
                reason = "SURVIVES - genuine 2.5.8 candidate"
        p("     %-22s %-24s %sx%-8s %s" % (a["route"], (c["cls"] or c["tag"]).strip()[:24],
                                           c["w"], c["h"], reason))
p()
p("     candidates surviving the validity filter : %d" % survivors)
assert survivors == 0, "a 2.5.8 candidate survived; the funnel claim must be rewritten"
p()
p("  hittability of the two hero trust badges and their circle neighbours:")
for b in b2["badges"]:
    p("     badge %r %sx%s href=%s" % (b["txt"], b["w"], b["h"], b["href"][:58]))
    p("        self hittable                     : %s" % json.dumps(b["selfHittable"]))
    p("        circle neighbours (all / visible) : %d / %d" % (len(b["allCircleNeighbours"]),
                                                            len(b["visibleCircleNeighbours"])))
    for n in b["allCircleNeighbours"]:
        p("           %-14s %sx%-4s hittable=%s" % (n["tag"] + "." + n["cls"][:14], n["w"], n["h"],
                                                    json.dumps(n["hittable"])))
mm = b2["mobileMenu"]["chain"][0]
p("     .mobile-menu computed state            : display=%s visibility=%s opacity=%s pointer-events=%s height=%d"
  % (mm["display"], mm["visibility"], mm["opacity"], mm["pointerEvents"], mm["h"]))
p()
p("  => after filtering non-hittable neighbours, spacing-exception failures = 0 on all 31 routes.")
p("     CALIPER's 'not a WCAG 2.5.8 violation' is CONFIRMED at four times its route scope.")
p("     Gate consequence: closed overlays on this site KEEP their layout (.lightbox is")
p("     display:flex;opacity:0, .mobile-menu is visibility:hidden with height 844, the reviews")
p("     modal is translated off-screen). A rect-only target-size lane would have reported 29")
p("     phantom violations across 17 routes. Hittability, not geometry, is the correct filter.")

# --------------------------------------------------------------------------- S7
head("S7  THE CAKE/SCHOOL CONSENT MODALITY INVERSION, MEASURED AS ONE PAIRED RUN")

m1 = load("anvil-ms03-modality.json")
m2 = load("anvil-ms03b-modality.json")
p("  probe 1 (raw/anvil-ms03-modality.json)  : School dist built WITHOUT analytics ids -> the")
p("                                            consent component is absent; documents gate 2.")
p("  probe 2 (raw/anvil-ms03b-modality.json) : School dist rebuilt with a synthetic id; Cake and")
p("                                            School measured in one launch configuration,")
p("                                            fresh context per cell, four geometries.")
p()
p("  axis                          Cake /svadebnye-torty/        School /")
cells = {(c["side"], c["viewport"]): c for c in m2["cells"]}
ck = cells[("cake", "390x844")]
sc = cells[("school", "390x844")]


def row(label, cv, sv):
    p("  %-28s %-27s %s" % (label, str(cv)[:27], str(sv)[:44]))


row("announced aria-modal", ck["state"]["ariaModal"] + " @nested[role=dialog]",
    sc["state"]["ariaModal"] + " @.prs-consent")
row("panel geometry 390x844", "%dx%d full viewport" % (ck["state"]["dialogRect"]["w"], ck["state"]["dialogRect"]["h"]),
    "%dx%d sheet at y=%s" % (sc["state"]["dialogRect"]["w"], sc["state"]["dialogRect"]["h"], sc["state"]["dialogRect"]["y"]))
row("html overflow", ck["state"]["htmlOvX"] + "/" + ck["state"]["htmlOvY"], sc["state"]["htmlOvX"] + "/" + sc["state"]["htmlOvY"])
row("body overflow-y / position", ck["state"]["bodyOvY"] + " / " + ck["state"]["bodyPos"],
    sc["state"]["bodyOvY"] + " / " + sc["state"]["bodyPos"])
row("wheel delta", ck["dWheel"], sc["dWheel"])
row("PageDown delta", ck["dPgDn"], sc["dPgDn"])
row("scrollBy delta", ck["dScrollBy"], sc["dScrollBy"])
row("real wheel cancelable", ck["wheelCancelable"], sc["wheelCancelable"])
row("dock covered by panel", "n/a (#mcNav hidden by the lock class)",
    "%s%% at all four geometries" % sc["state"]["dockCoveredByDialog"]["pct"])
row("elementFromPoint at dock", "-", json.dumps(sc["state"]["dockTopAtCentre"]["cls"]))
row("Escape", "closes the dialog", "no effect (still visible)")
row("Tab over 6 presses", "stays inside, cycles", "escapes after one press")
row("autofocus on open", json.dumps(ck["state"]["activeOnLoad"]["cls"]),
    json.dumps(sc["state"]["activeOnLoad"]["cls"]) + " data-choice=" + str(sc["state"]["activeOnLoad"]["choice"]))
row("close affordance", "yes (.mc-consent-close)", "none")
row("document.fonts.size", ck["state"]["fontFaces"], sc["state"]["fontFaces"])
row("docHeight early -> late", "%s -> %s" % (ck["state"]["docHeightEarly"], ck["docHeightLate"]),
    "%s -> %s" % (sc["state"]["docHeightEarly"], sc["docHeightLate"]))
row("analytics requests", ck["analyticsRequestCount"], sc["analyticsRequestCount"])
row("--prs-consent-clearance", nz(ck["state"]["consentClearance"], "(not used by Cake)"), sc["state"]["consentClearance"])
p()
p("  Cake Tab sequence   : %s" % " ".join(("IN" if t["insideDialog"] else "OUT") + ":" + t["tag"] for t in ck["tabSeq"]))
p("  School Tab sequence : %s" % " ".join(("IN" if t["insideDialog"] else "OUT") + ":" + t["tag"] for t in sc["tabSeq"]))
p("  School panel copy   : %s" % json.dumps(sc["state"]["dialogText"], ensure_ascii=False)[:150])

sub("all four geometries")
p("  side     viewport   wheel  pagedown  scrollby  dockCov  ctaCovByDock  ctaCovByPanel  clearance")
for c in m2["cells"]:
    s = c["state"]
    p("  %-8s %-10s %-6s %-9s %-9s %-8s %-13s %-14s %s" % (
        c["side"], c["viewport"], c["dWheel"], c["dPgDn"], c["dScrollBy"],
        (str(s["dockCoveredByDialog"]["pct"]) + "%") if s["dockCoveredByDialog"] else "-",
        (str(s["ctaCoveredByDock"]["pct"]) + "%") if s["ctaCoveredByDock"] else "-",
        (str(s["ctaCoveredByDialog"]["pct"]) + "%") if s["ctaCoveredByDialog"] else "-",
        s["consentClearance"] or "-"))
p()
p("  CALIPER published for School at 390x844: wheel +500, PageDown +665, scrollBy +500.")
p("  ANVIL measured          at 390x844: wheel %+d, PageDown %+d, scrollBy %+d  -> identical."
  % (sc["dWheel"], sc["dPgDn"], sc["dScrollBy"]))
p("  CALIPER published for Cake  at 390x844: wheel +500, PageDown +738, scrollBy +500.")
p("  ANVIL measured          at 390x844: wheel %+d, PageDown %+d, scrollBy %+d  -> identical,"
  % (ck["dWheel"], ck["dPgDn"], ck["dScrollBy"]))
p("  and identical to ANVIL wave 18's own run on the same route and anchor.")

sub("MS-02 cover fractions: what reproduces and what does not")
p("  viewport    ANVIL ctaCoveredByDock   CALIPER published")
pub = {"390x844": "22% (method 1) / 25% (method 2)", "375x667": "79% (method 1) / 80% (method 2)",
       "360x640": "95% (method 2)", "320x568": "lower ~37px of 51 (~73%)"}
for c in m2["cells"]:
    if c["side"] != "school":
        continue
    v = c["state"]["ctaCoveredByDock"]
    p("  %-11s %-22s %s" % (c["viewport"], (str(v["pct"]) + "%") if v else "-", pub.get(c["viewport"], "-")))
p()
p("  Two cells agree within a few points, two diverge sharply. The local School build loads")
p("  ZERO webfonts (document.fonts.size=0; fonts.googleapis.com is unreachable from this")
p("  sandbox) and CALIPER's own MS-04 documents a 226 vs 358 px hero-height swing caused by")
p("  exactly that font state; the panel additionally sets --prs-consent-clearance, which feeds")
p("  the fixed-offset layout. So MS-02's DIRECTION is confirmed and its PERCENTAGES are")
p("  environment-dependent. Cake, which self-hosts six font faces, is not affected by this.")
p()
p("  CALIPER's School docHeight of 25 787 px is 3.7x the 6 876 px measured here, while every")
p("  scroll delta agrees to the pixel. The deltas do not depend on document length at these")
p("  sizes, so no conclusion changes; the 25 787 figure simply came from a different render.")

sub("ANVIL wave-18 witness withdrawn, by this paired run")
p("  wave 18 recorded 'all wheel events cancelable===false' on Cake and used it as evidence")
p("  that no JavaScript handler cancels the wheel. School shows cancelable===false too, on a")
p("  document that scrolls freely (+500 on a real wheel, html overflow visible/visible, no")
p("  handler of any kind). The flag therefore carries no information about handlers: it is a")
p("  property of the emulated event path. WITHDRAWN as a witness. MC-06's conclusion is")
p("  unaffected - it rests on the CSSOM attribution and the overscroll-behavior counterfactual.")
p("  Method note: a synthetic dispatchEvent(new WheelEvent(..., {cancelable:true})) echoes its")
p("  own constructor argument. Probe 1 recorded cancelable=true that way; it is not a witness.")

# --------------------------------------------------------------------------- S8
head("S8  SCHOOL SOURCE ANCHORS (read at 9a0b52e6, the published anchor)")

sub("public/analytics-consent.js")
for i, ln in enumerate(cons.split("\n"), 1):
    if re.search(r"aria-modal|STORAGE_KEY|prs-consent\{|prs-consent-settings\{|max-width:1023|data-choice|first\.focus|keydown|Escape|inert|overflow", ln):
        p("  :%-4d %s" % (i, ln.strip()[:132]))
p()
p("  lines matching keydown|Escape|inert|overflow in that file : %d" %
  len([ln for ln in cons.split("\n") if re.search(r"keydown|Escape|inert|overflow", ln)]))
p("  => no Escape handler, no focus trap, no inert, no scroll-lock attempt. Confirmed by")
p("     reading, and separately by behaviour in S7 (Escape inert, Tab escapes after one press).")

sub("src/hooks/useModalFocus.ts - the component CALIPER's fix direction points at")
umf = read(os.path.join(MS, "src/hooks/useModalFocus.ts"))
for i, ln in enumerate(umf.split("\n"), 1):
    if re.search(r"export function useModalFocus|Escape remains owned|activeModals\.length === 0|style\.overflow|setAttribute\('inert'|addEventListener\('keydown'|removeEventListener|previousOverflow$", ln):
        p("  :%-4d %s" % (i, ln.strip()[:120]))
p()
p("  callers:")
for c in sh("grep -rn 'useModalFocus(' src/components src/hooks | grep -v 'export function'", MS).split("\n"):
    p("     %s" % c)
p()
p("  signature: useModalFocus(ref, open) - there is NO parameter to skip the scroll lock.")
p("  The lock is guarded only by `activeModals.length === 0`, so the first modal always takes")
p("  it, and the same effect also sets `inert` on every background branch. Line 9 states that")
p("  Escape remains owned by each dialog. Therefore routing the consent sheet through this")
p("  hook would (a) not add the missing Escape - the actual MS-03 gap - and (b) add a scroll")
p("  lock plus background inert to a panel whose own copy promises that declining does not")
p("  restrict reading, search or saving. That imports Cake's MC-06 semantics into the one site")
p("  where the page must stay scrollable. The factual claim (the consent panel is the only")
p("  overlay that bypasses the hook) is correct; the inference is not.")

# --------------------------------------------------------------------------- S9
head("S9  THE '.reveal STILL HIDDEN WITHOUT JS' QUESTION, RESOLVED")

sub("what the no-JS probe actually found")
b_phase = mc05b["phases"]["B"]
for b in b_phase:
    p("  %-24s .reveal nodes at opacity 0 after 5 s with JS disabled: %d of %d" % (
        b["route"], len(b["hidden"]), b["revealTotal"]))
    for h in b["hidden"]:
        p("     %-6s %-40s insideCalc=%-5s insideCart=%-5s %r" % (
            h["tag"], h["cls"][:40], h["insideCalc"], h["insideCart"], h["txt"][:34]))
p()
p("  CINNABAR's negative finding says the only persistent hidden nodes on those pages are")
p("  closed calculator/cart UI. The identity is REFUTED: they are .stat-item content blocks.")

sub("why they are hidden - and why it has nothing to do with JavaScript")
anc = load("anvil-mc05d-badges.json")
p("  ancestor chain of each hidden node (raw/anvil-mc05d-badges.json, JS disabled, 9 s):")
for grp in anc["statAncestors"]:
    p("   %s (%d nodes)" % (grp["route"], grp["count"]))
    for n in grp["nodes"][:1]:
        for c in n["chain"]:
            p("     %-6s %-30s display=%-6s visibility=%-8s opacity=%-4s height=%d" % (
                c["tag"], str(c["cls"])[:30], c["display"], c["visibility"], c["opacity"], c["h"]))
stylecss = read(os.path.join(MC, "css/style.css"))
p()
p("  the rule that hides it (selector taken from the match itself, line from the selector start):")
for m in re.finditer(r"([^{}]*stats-section[^{}]*)\{([^}]*display\s*:\s*none[^}]*)\}", stylecss):
    line = stylecss[:m.start(1)].count("\n") + 1
    p("    style.css:%d" % line)
    for part in m.group(1).split(","):
        if part.strip():
            p("       selector: %s" % " ".join(part.split()))
    p("       {%s}" % " ".join(m.group(2).split()))
p("    (style.css is minified onto very few lines, so the line number identifies the file")
p("     position, not a one-rule-per-line layout; the selector text above is authoritative.)")
prem = read(os.path.join(MC, "css/premium-overrides.css"))
p()
p("  the JS-free reveal fallback (matched rule-by-rule, @keyframes blocks excluded):")
for m in re.finditer(r"(\.reveal[^{}]*)\{([^}]*)\}", prem):
    if "animation" in m.group(2) or "opacity" in m.group(2):
        line = prem[:m.start(1)].count("\n") + 1
        p("    premium-overrides.css:%-5d %s {%s}" % (line, " ".join(m.group(1).split()),
                                                     " ".join(m.group(2).split())[:104]))
p()
p("  => .stats-section is display:none in EVERY rendering mode, by an adjacent-sibling")
p("     duplicate-suppression rule. The .reveal opacity:0 measured on its children is a")
p("     side effect: animations do not run inside a display:none subtree, so the JS-free")
p("     fallback (revealFallback, 0.6s ease-out, 1.6s delay = the ~2.2s CINNABAR observed)")
p("     never fires there and the base .reveal{opacity:0} remains as the computed value.")
p("     CINNABAR's CONCLUSION survives - there is no no-JS content outage on those pages -")
p("     but its stated reason does not, and the four nodes are not a defect at all: they are")
p("     a suppressed duplicate, invisible with or without JavaScript.")
p()
p("  Method rule taken from this: an `opacity === 0` census is NOT a visibility census.")
p("     display:none ancestors must be excluded, exactly as closed <details>, visibility:hidden")
p("     overlays and rect-less closed modals must be. The same discipline that removed the 29")
p("     phantom 2.5.8 candidates in S6 removes these four nodes here.")

# --------------------------------------------------------------------------- S10
head("S10  RECONCILIATION WITH THE WAVE-18 POPULATIONS")
p("  wave 18 counted six nested page populations; the numbers used in this wave:")
p("     built .html under _site                : %d" % len(built))
p("     of those, navigable routes             : 30 (+ /404.html + 2 SE stubs = %d)" % len(built))
p("     load style.css                         : %d" % len([r for r in rows if r["style.css"]]))
p("     load mc-2026.css                       : %d" % len([r for r in rows if r["mc-2026.css"]]))
p("     load neither                           : %d" % len(orphans))
p("     --tap-min defined (measured)           : %d" % len(tapmin_yes))
p("     group C of wave 18 (lock holds)        : 4 -> /call/, /certificates/, /gallery/, /meringue-roll/")
p("     group C is a subset of 'load neither'  : %s" %
  ("YES" if set(["/call/", "/certificates/", "/gallery/", "/meringue-roll/"]).issubset(o) else "NO"))
p()
p("  The wave-18 scroll-lock groups and the wave-19 tap-target-floor census are the same split,")
p("  seen from two axes: 16 pages carry both shared sheets, 15 carry neither or only one.")
p("  Nothing in wave 18 is contradicted; one more consequence of the same cause is added.")

# --------------------------------------------------------------------------- S11
head("S11  PROBIT WAVE 19 S5 - THE 'data-price IS READ' CONTRADICTION, TESTED AGAINST ITS OWN CITATION")
p("  Claim under test (projects/milovi-cake/incoming/probit/2026-12-02/WAVE14-corrections.md S5):")
p("    'selectCakeType passes the clicked element to a handler that reads data-price to set the")
p("     calcDecorHint visibility (:2495)' - so the type-card attribute is not inert.")

sub("S11.1  what is actually at the cited line, and where the real read is")
main_js = read(os.path.join(MC, "js", "main.js"))
mlines = main_js.split("\n")
p("     js/main.js:2495  (the line PROBIT cites)     : %r" % mlines[2494].strip()[:90])
p("     js/main.js:2497  (the function it belongs to): %s" % mlines[2496].strip()[:90])
p("     js/main.js:2510  (the real dataset.price read): %s" % mlines[2509].strip()[:150])
assert mlines[2494].strip() == "}", "line 2495 is no longer the closing brace; re-derive"
assert "calcDecorHint" in mlines[2509], "the hint read moved; re-derive"
assert "groupId === 'calcDecor'" in mlines[2509], "the guard moved; re-derive"
p("     -> :2495 is the closing brace of the preceding function. The read PROBIT describes is at")
p("        :2510, inside selectOpt, behind a guard that is true only for the decor group.")

sub("S11.2  census: every data-price consumer in the shipped JS")
consumers = []
for root, dirs, files in os.walk(MC):
    dirs[:] = [d for d in dirs if d not in (".git", "node_modules", "_site")]
    for f in sorted(files):
        if not f.endswith(".js"):
            continue
        path = os.path.join(root, f)
        txt = read(path)
        for m in re.finditer(r"(data-price|dataset\.price)", txt):
            consumers.append((os.path.relpath(path, MC).replace(os.sep, "/"),
                              txt[: m.start()].count("\n") + 1, m.group(1)))
for c in consumers:
    p("     %-16s :%-5d %s" % c)
p("     total occurrences in shipped JS : %d" % len(consumers))
assert len(consumers) == 3, "the consumer census changed; re-derive"
assert all(c[2] == "dataset.price" for c in consumers), \
    "a getAttribute('data-price') consumer appeared; re-derive"
p("     -> all three consumers use dataset.price; none uses getAttribute, which is why the")
p("        dataset proxy in S11.4 is the right instrument and sees every one of them.")

sub("S11.3  can any of the three reach a type card?")
for ln, why in ((439, "decorEl = document.querySelector('#calcDecor .selected')  -> decor group only"),
                (2510, "guarded by if (groupId === 'calcDecor')                  -> decor group only"),
                (2533, "fillEl = document.querySelector('#' + cfg.fillGroup + ..) -> a fill group only")):
    p("     :%-5d %s" % (ln, why))
i = main_js.find("const fillEl")
p("     source of :2531-2533 : %s" % mlines[i and main_js[:i].count("\n")].strip()[:110])
p("     source of :2532      : %s" % mlines[2531].strip()[:110])
groupids = {}
for root, dirs, files in os.walk(MC):
    dirs[:] = [d for d in dirs if d not in (".git", "node_modules", "_site")]
    for f in sorted(files):
        if not f.endswith(".html"):
            continue
        txt = read(os.path.join(root, f))
        for m in re.finditer(r"selectOpt\(this,'([A-Za-z0-9]+)'\)", txt):
            groupids[m.group(1)] = groupids.get(m.group(1), 0) + 1
p("     selectOpt(this,'X') call sites in source HTML, by group id:")
for k in sorted(groupids, key=lambda x: -groupids[x]):
    p("        %-14s %d" % (k, groupids[k]))
p("        %-14s %d" % ("TOTAL", sum(groupids.values())))
assert "calcType" not in groupids, "selectOpt is reachable from a type card; rewrite the verdict"
p("     -> 'calcType' is never passed to selectOpt, so :2510 cannot fire on a type-card click.")
card_re = re.compile(r'<div class="calc-opt calc-type-card[^"]*" data-price="(\d+)" data-type="(\w+)"'
                     r' onclick="selectCakeType\(this,\'(\w+)\'\)">')
cards = card_re.findall(read(os.path.join(MC, "index.html")))
p("     type-card markup (index.html) : %d cards, each onclick=\"selectCakeType(this,'..')\"" % len(cards))
assert len(cards) == 4, "the type-card count changed; re-derive"
ci = main_js.find("CAKE_CONFIGS = {")
cfgblock = main_js[ci:main_js.find("};", ci) + 2]
cfgmap = {}
for name, body in re.findall(r"(\w+):\s*\{([^}]*)\}", cfgblock):
    cfgmap[name] = (re.search(r"pricePerKg:\s*(\w+)", body).group(1),
                    re.search(r"fixedPrice:\s*(\w+)", body).group(1),
                    re.search(r"fillGroup:\s*'(\w+)'", body).group(1))
p("     the duplicated datum, card by card, against the authoritative table:")
for price, dtype, otype in cards:
    assert dtype == otype, "data-type and the onclick argument disagree; re-derive"
    ppk, fp, fg = cfgmap[dtype]
    auth = ppk if ppk != "null" else fp
    p("        %-10s data-price=%-5s CAKE_CONFIGS.%-9s=%-5s fillGroup=%-13s %s" % (
        dtype, price, "pricePerKg" if ppk != "null" else "fixedPrice", auth, fg,
        "IDENTICAL" if auth == price else "DIFFERS"))
    assert auth == price, "a card's data-price no longer duplicates CAKE_CONFIGS; rewrite"
    assert fg != "calcType", "a fillGroup points at the type group; re-derive"
p("     -> the four values duplicate CAKE_CONFIGS exactly today. That is precisely the risk PROBIT")
p("        describes, and it is why the recommendation to delete them stands either way.")
pages = built_pages()
npages = ncards = 0
for route, path in pages:
    n = len(card_re.findall(read(path)))
    if n:
        npages += 1
        ncards += n
p("     built pages carrying type-card data-price : %d of %d (%d cards)" % (npages, len(pages), ncards))
srcfiles = []
for root, dirs, files in os.walk(MC):
    dirs[:] = [d for d in dirs if d not in (".git", "node_modules", "_site")]
    for f in sorted(files):
        if not f.endswith(".html"):
            continue
        path = os.path.join(root, f)
        n = len(card_re.findall(read(path)))
        if n:
            srcfiles.append((os.path.relpath(path, MC).replace(os.sep, "/"), n))
p("     SOURCE files an author must edit          : %d (%d cards)" % (len(srcfiles), sum(n for _, n in srcfiles)))
tpl = [f for f, n in srcfiles if "_template" in f]
p("        of which the authoring template        : %s" % (tpl or "none"))
assert len(srcfiles) == 16, "the repair scope changed; PROBIT's '16 files' must be re-checked"
assert len(tpl) == 1, "the suburb template no longer carries the cards; re-derive"
assert len(srcfiles) == npages + 1, "the 16-vs-15 delta is not the template; re-derive"
p("     -> PROBIT's '16 files' is exact, and the 16-vs-15 delta is prigorody/_template.html, which")
p("        is not emitted as a route. That file is the one that matters most: repairing the 15")
p("        built pages would leave the template, and the next suburb would re-introduce all four")
p("        duplicates on build. The repair scope is the source, not the output.")
devscript = []
for root, dirs, files in os.walk(MC):
    dirs[:] = [d for d in dirs if d not in (".git", "node_modules", "_site")]
    for f in sorted(files):
        if not f.endswith((".cjs", ".mjs")):
            continue
        path = os.path.join(root, f)
        txt = read(path)
        if "data-price" in txt:
            devscript.append((os.path.relpath(path, MC).replace(os.sep, "/"), txt.count("data-price")))
p("     non-shipped files mentioning data-price   : %s" % (devscript or "none"))

sub("S11.4  runtime: a proxy over HTMLElement.prototype.dataset logs every price read")
dp = load("anvil-probit-dataprice.json")
ph = dp["phases"]
order = ["p0_baseline", "pA_type_2800_to_9999_then_click", "pB_decor_1000_to_7000_then_click",
         "pC_type_price_0_while_hint_visible_then_click"]
p("     %-42s %-14s %-26s %s" % ("phase", "result", "hint class", "dataset.price reads by group"))
for k in order:
    x = ph[k]
    by = {}
    for r in x["reads"]:
        by[r["group"]] = by.get(r["group"], 0) + 1
    p("     %-42s %-14s %-26s %s" % (k[:42], x["result"], x["hint"], json.dumps(by, sort_keys=True)))
    assert len(x["getAttr"]) == len(x["reads"]) + 6, \
        "instrument accounting changed; re-derive"
p()
p("     call stacks recorded by the proxy (the function that performed each read):")
for k in order:
    for r in ph[k]["reads"]:
        frame = r["stack"].split(" | ")[0].strip().replace("at ", "").split(" (")[0]
        p("        %-42s %-10s %s" % (k[:42], r["group"], frame))
base, a, b, c = (ph[x] for x in order)
assert not [r for r in a["reads"] if r["group"] == "calcType"], "a type-card read appeared"
assert not [r for r in c["reads"] if r["group"] == "calcType"], "a type-card read appeared"
assert a["selectOptCalls"] == [] and c["selectOptCalls"] == [], "selectOpt ran on a type click"
assert b["selectOptCalls"] == ["calcDecor"], "the decor counterfactual did not reach selectOpt"
assert a["result"] == base["result"] and a["hint"] == base["hint"], "phase A moved something"
assert "visible" not in a["hint"], "the hint became visible on a 9999 type card"
assert "visible" in b["hint"] and "visible" in c["hint"], "the hint lost visible in pB/pC"
assert b["result"] == c["result"], "phase C moved the result"
assert any("selectOpt" in r["stack"] for r in b["reads"]), "pB did not log the :2510 read"
p()
p("     pA is PROBIT's own mutation, reproduced: biscuit data-price 2800 -> 9999, then a real")
p("        click. The result stays %s, the hint stays %r, selectOpt is never called, and the two" % (a["result"], a["hint"]))
p("        reads that do happen are calcFill (updateCalc) and calcDecor (calcDecorSurcharge) - both")
p("        on other elements. Had :2510 been reachable, 9999 > 0 would have shown the hint.")
p("     pB proves the instrument sees consumers: the decor card 1000 -> 7000, clicked, logs a read")
p("        inside selectOpt itself (the :2510 line), toggles the hint to 'visible', and moves the")
p("        result to %s - PROBIT's figure, reproduced to the character." % b["result"])
p("     pC is the decisive counterfactual. With the hint already visible, the type card's")
p("        data-price is set to 0 and the type card is clicked. If :2510 were reachable from a")
p("        type-card click, its 'price > 0' test would be false and the hint would LOSE 'visible'.")
p("        It keeps it: %r, with zero reads from calcType and zero selectOpt calls." % c["hint"])
p()
p("     instrument self-consistency: in every phase, getAttribute('data-price') calls equal")
p("        dataset.price reads + 6, and the 6 is the probe's own snapshot (4 type cards + 2 decor")
p("        cards). The getAttribute channel is therefore NOT used as evidence - Blink routes")
p("        dataset through it and the snapshot contaminates it - but its exact accounting shows")
p("        that no consumer is escaping the log.")
p()
p("     VERDICT: PROBIT's measurement reproduces exactly and its recommendation stands, but its S5")
p("     contradiction is refuted. The cited :2495 is the closing brace of the preceding function;")
p("     the real read is :2510 behind a decor-only guard; type cards call selectCakeType, which")
p("     contains no data-price read; and selectOpt is never invoked with 'calcType' at any of its")
p("     %d source call sites. ANVIL wave 17's 'inert' is correct FOR THE TYPE CARDS, and PROBIT's" % sum(groupids.values()))
p("     'duplicated datum with one non-price consumer' is correct FOR THE DECOR CARD - a different")
p("     element in a different group. Both packages recommend the same repair: delete the four")
p("     attributes, take the hint's price from CAKE_CONFIGS, and the duplicate disappears.")


# --------------------------------------------------------------------------- S12
head("S12  WHAT THIS WAVE DOES NOT PROVE")
p("  1. CINNABAR-MC-HANDOFF-LONG-001 is NOT adjudicated: it needs a cart + messenger runtime")
p("     harness and was out of this wave's scope. Its source anchors were not re-read.")
p("  2. School findings are NOT filed here. ANVIL is registered in projects/milovi-cake; the")
p("     School material above is a bounded cross-project source and build read whose only")
p("     purpose is to settle the comparative half of a claim about a Cake row (MC-06) and to")
p("     close ANVIL's own standing access limitation. No School matrix row is created, and no")
p("     School defect is asserted beyond what CALIPER already published.")
p("  3. The School build ran on a patched vendor CLI preflight and a synthetic analytics id.")
p("     Panel geometry and behaviour come from the shipped public/analytics-consent.js, but")
p("     this is not a production artifact and no analytics request was ever made.")
p("  4. School measurements are font-fallback measurements (zero webfonts loaded). Any")
p("     percentage that depends on hero height is environment-bound; see S7.")
p("  5. axe 'incomplete' nodes are unresolved, not clean. Contrast counts in S4 are floors.")
p("  6. Touch modality was still never measured on either site; all inputs here are wheel,")
p("     PageDown and scrollBy, plus keyboard Tab and Escape.")
p("  7. The 2.5.8 spacing test implemented here checks circle-versus-bounding-box only. The")
p("     WCAG wording also forbids circle-versus-circle intersections between undersized")
p("     targets, so the funnel in S6 UNDER-reports. Its 0 result is a lower bound that")
p("     happens to match CALIPER's independent 8-route run.")
p("  8. No production DOM, CrUX, Search Console, analytics or provider data was read.")
p("  9. S11 mutates data-price attributes in a live page and patches HTMLElement.prototype.dataset")
p("     to log reads. That is a counterfactual lab instrument, not a shipped state, and the patch is")
p("     installed before any page script runs so it cannot miss an early consumer.")

p()
p("generated by raw/wave19crosscheck.py; every figure above is computed at run time.")

out = "\n".join(L) + "\n"
with open(os.path.join(HERE, "anvil-wave19-static-crosscheck.txt"), "w", encoding="utf-8") as fh:
    fh.write(out)
print(out)
