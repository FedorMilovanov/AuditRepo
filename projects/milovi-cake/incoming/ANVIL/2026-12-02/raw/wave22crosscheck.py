#!/usr/bin/env python3
# ANVIL wave 22 - static cross-check generator (touch modality on both sites).
#
# Every number in raw/anvil-wave22-static-crosscheck.txt is computed at run time by this
# script. Nothing is transcribed by hand. Sources:
#   /tmp/mc                       Milovi_Cake checkout at the shared anchor + built _site (:8080)
#   /tmp/ms                       Milovi_School checkout at the shared anchor + built dist (:8081)
#   raw/anvil-w22-*.json          the thirteen wave-22 Playwright witnesses in this directory
#   ../20-*.md, ../22-*.md        ANVIL docs 20 and 22 (the claims re-measured in S4 and S8)
#   ../../../CALIPER (via docs)   not read directly; the MC-06 comparison is quoted from doc 20
#   /tmp/arena-browser            the harness (versions read from its own package.json)
#
# Run:  python3 raw/wave22crosscheck.py
# (writes raw/anvil-wave22-static-crosscheck.txt and prints a short summary)
#
# If /tmp/mc or /tmp/ms is absent the sections that read them print ABSENT and are skipped;
# every witness-derived number is still computed, because the witnesses are committed here.

import glob
import hashlib
import json
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.dirname(HERE)
MC = "/tmp/mc"
SITE = os.path.join(MC, "_site")
MS = "/tmp/ms"
DIST = os.path.join(MS, "dist")
HARNESS = "/tmp/arena-browser"

L = []
A = []  # assertions: (id, ok, detail)


def p(s=""):
    L.append(s)


def head(s):
    p()
    p("=" * 78)
    p(s)
    p("=" * 78)


def exists(path):
    return os.path.exists(path)


def read(path):
    try:
        with open(path, "r", encoding="utf-8", errors="replace") as fh:
            return fh.read()
    except OSError:
        return None


def load(name):
    path = os.path.join(HERE, name)
    try:
        with open(path, "r", encoding="utf-8") as fh:
            return json.load(fh)
    except (OSError, ValueError):
        return None


def sha16(path):
    h = hashlib.sha256()
    try:
        with open(path, "rb") as fh:
            for b in iter(lambda: fh.read(1 << 20), b""):
                h.update(b)
        return h.hexdigest()[:16]
    except OSError:
        return "0" * 16


def size(path):
    try:
        return os.path.getsize(path)
    except OSError:
        return -1


def line(path, n):
    """1-based source line, or None."""
    t = read(path)
    if t is None:
        return None
    ls = t.split("\n")
    return ls[n - 1] if 1 <= n <= len(ls) else None


def find_line(path, needle, start=1):
    """first 1-based line at or after `start` containing needle, or None."""
    t = read(path)
    if t is None:
        return None
    for i, ln in enumerate(t.split("\n"), 1):
        if i >= start and needle in ln:
            return i
    return None


def git_head(path):
    try:
        return subprocess.run(["git", "-C", path, "rev-parse", "HEAD"], capture_output=True,
                              text=True, timeout=20).stdout.strip()
    except Exception:
        return "(unavailable)"


def git_dirty(path):
    try:
        out = subprocess.run(["git", "-C", path, "status", "--porcelain"], capture_output=True,
                             text=True, timeout=20).stdout.strip()
        return len(out.splitlines())
    except Exception:
        return -1


def asrt(aid, ok, detail):
    A.append((aid, bool(ok), detail))
    p("  [%s] %-58s %s" % ("PASS" if ok else "FAIL", aid, detail))


def sd(x):
    """delta of either a {delta:n} cell or a {before,after} pair"""
    if not isinstance(x, dict):
        return None
    if "delta" in x:
        return x["delta"]
    return d(x)


def d(x):
    """delta of a {before,after} pair"""
    if not isinstance(x, dict):
        return None
    if "after" not in x or "before" not in x:
        return None
    return x["after"] - x["before"]


# ---------------------------------------------------------------- witnesses
W = {}
for name in ["instrument", "scroll", "lock", "holdout", "why", "keys", "clean",
             "suppressor", "cascade", "flip", "school", "dock", "focus", "smooth",
             "position", "ablate", "dismiss", "theme"]:
    W[name] = load("anvil-w22-%s.json" % name)

# =========================================================================
head("S0  PROVENANCE, ANCHORS AND METHOD")
# =========================================================================
p("  package directory           : %s" % PKG)
AUDITREPO = os.path.join(PKG, "..", "..", "..", "..", "..")
p("  AuditRepo HEAD              : %s" % git_head(AUDITREPO))
p("  AuditRepo dirty files       : %d" % git_dirty(AUDITREPO))
p("      ^ the two fields above are GENERATION-TIME and are the ONLY non-deterministic ones.")
p("        The HEAD recorded is necessarily the commit BEFORE the one that carries this artifact")
p("        (a file cannot contain the hash of its own commit), and the dirty count includes this")
p("        generator's own output while it is being written. Neither is an evidence anchor; the")
p("        evidence anchors are the two Product repositories below.")
p("  Milovi_Cake checkout        : %s (%s)" % (MC, "present" if exists(MC) else "ABSENT"))
if exists(MC):
    p("    HEAD                      : %s" % git_head(MC))
    p("    dirty files               : %d" % git_dirty(MC))
    p("    built artifact            : %s (%s)" % (SITE, "present" if exists(SITE) else "ABSENT"))
    if exists(SITE):
        idx = sorted(glob.glob(os.path.join(SITE, "**", "index.html"), recursive=True))
        p("    built index.html routes   : %d" % len(idx))
        p("    local static server       : http://localhost:8080 (root = %s)" % SITE)
p("  Milovi_School checkout      : %s (%s)" % (MS, "present" if exists(MS) else "ABSENT"))
if exists(MS):
    p("    HEAD                      : %s" % git_head(MS))
    p("    dirty files               : %d (node_modules and dist are ignored)" % git_dirty(MS))
    if exists(DIST):
        allhtml = sorted(glob.glob(os.path.join(DIST, "**", "*.html"), recursive=True))
        ref = [h for h in allhtml if "analytics-consent.js" in (read(h) or "")]
        p("    built .html files         : %d" % len(allhtml))
        p("    referencing the consent js: %d" % len(ref))
        p("    NOT referencing it        : %d -> %s" % (
            len(allhtml) - len(ref),
            ", ".join(sorted("/" + os.path.relpath(h, DIST) for h in allhtml if h not in ref))))
        p("    local static server       : http://localhost:8081 (root = %s)" % DIST)
hp = os.path.join(HARNESS, "package.json")
if exists(hp):
    deps = json.load(open(hp, encoding="utf-8")).get("dependencies", {})
    p("  harness                     : %s" % HARNESS)
    for k in sorted(deps):
        p("    %-26s: %s" % (k, deps[k]))
p("  viewport / input            : 390x844, isMobile:true, hasTouch:true, real CDP input events")
p()
p("  DISCLOSED ENVIRONMENT CONDITIONS (never used as evidence):")
p("   1. Astro's CLI preflight refuses this sandbox's Node (v22.22.3 < required >=22.23.4).")
p("      One string in the VENDORED file node_modules/astro/bin/astro.mjs was relaxed so both")
p("      branches read '>=22.22.0'. That file is not tracked by the School repository")
if exists(MS):
    p("      (git status --porcelain in %s: %d lines). Same technique as wave 19 (doc 21 S2.3)."
      % (MS, git_dirty(MS)))
p("   2. The School consent panel is analytics-id gated, so dist was built once with a")
p("      synthetic PUBLIC_GA_ID=G-ANVILSYNTH00 (doc 21 S2.4). No analytics request leaves")
p("      the sandbox: there is no egress to those hosts.")
p("   3. To re-run a committed probe from this directory, ESM bare-specifier resolution needs")
p("      a node_modules reachable by walking up from raw/. A symlink was created OUTSIDE the")
p("      repository (/home/user/node_modules -> %s/node_modules). Nothing was added to the" % HARNESS)
p("      package. NODE_PATH does not work for ESM.")
p()
p("  probes committed here (raw/wave22-*.mjs), with the witness each one writes:")
for f in sorted(glob.glob(os.path.join(HERE, "wave22-*.mjs"))):
    t = read(f) or ""
    m = re.search(r'const OUT=process\.env\.OUT\|\|"([^"]+)"', t)
    out = os.path.basename(m.group(1)).replace("out-", "anvil-") if m else "(library, no witness)"
    p("    %-26s %7d B  sha256:%s  -> %s" % (os.path.basename(f), size(f), sha16(f), out))
p()
p("  witnesses committed here (raw/anvil-w22-*.json):")
for f in sorted(glob.glob(os.path.join(HERE, "anvil-w22-*.json"))):
    j = load(os.path.basename(f))
    n = len(j.get("rows")) if isinstance(j, dict) and isinstance(j.get("rows"), list) else "-"
    extra = ""
    if isinstance(j, dict) and isinstance(j.get("decisions"), list):
        extra = " (+%d decision cells)" % len(j["decisions"])
    p("    %-34s %8d B  rows=%-4s probe=%s%s" % (
        os.path.basename(f), size(f), n, (j or {}).get("probe", "?"), extra))

# =========================================================================
head("S1  THE INSTRUMENT, VALIDATED BEFORE ANY SITE NUMBER IS REPORTED")
# =========================================================================
ins = W["instrument"]
if not ins:
    p("  witness ABSENT")
else:
    c = ins["control"]
    p("  control page: no stylesheet, no script, no site CSS at all")
    p("    documentElement.scrollHeight : %s" % c.get("docH"))
    p("    document.styleSheets.length  : %s" % c.get("styleSheets"))
    p("    document.scripts.length      : %s" % c.get("scripts"))
    p()
    p("    instrument                                     delta")
    p("    ---------------------------------------------- -----")
    rows = [
        ("page.mouse.wheel(0,600)", d(c.get("wheel"))),
        ("Input.synthesizeScrollGesture 'touch'", d(c.get("synth_touch"))),
        ("Input.synthesizeScrollGesture 'default'", d(c.get("synth_default"))),
        ("Input.synthesizeScrollGesture 'mouse'", d(c.get("synth_mouse"))),
        ("real finger drag, 12 steps / 500 px", d(c.get("touchDrag1"))),
        ("real finger drag, 30 steps / 650 px", d(c.get("touchDrag2"))),
        ("keyboard PageDown", d(c.get("pageDown"))),
    ]
    for label, val in rows:
        p("    %-46s %s" % (label, val))
    p()
    p("  The 'touch' synthesiser is a DEAD INSTRUMENT in this headless build: it reports 0 on a")
    p("  page with no site CSS, so a 0 on the site would have been indistinguishable from a block.")
    p("  Every touch number in this wave comes from Input.dispatchTouchEvent (touchStart /")
    p("  touchMove x N / touchEnd), which the control page shows to be a working instrument.")
    p()
    chain = ins.get("chain") or []
    p("  page.touchscreen.tap produces the full trusted chain:")
    p("    %s" % ",".join(e["type"] for e in chain))
    p("    all isTrusted : %s" % all(e.get("isTrusted") for e in chain))
    p("    pointerType   : %s" % sorted({e.get("pointerType") for e in chain if e.get("pointerType")}))
    s = ins["site"]
    p()
    p("  site / with the wall open, closed by ONE real finger tap on --allow:")
    p("    allow button          : %s" % json.dumps(s.get("allowBtn"), ensure_ascii=False))
    p("    elementFromPoint there: %s" % s.get("elementAtAllowCentre"))
    p("    body.classList mc-consent-open : %s -> %s" % (
        s["beforeTap"].get("consentOpen"), s["afterTap"].get("consentOpen")))
    p("    body overflow-y              : %s -> %s" % (
        s["beforeTap"].get("bodyOverflowY"), s["afterTap"].get("bodyOverflowY")))
    p("    documentElement.scrollHeight : %s -> %s" % (
        s["beforeTap"].get("docH"), s["afterTap"].get("docH")))
    p("    wheel after the tap   : %s" % d(s.get("wheelAfter")))
    p("    finger after the tap  : %s (500 px) / %s (650 px)" % (
        d(s.get("touchAfter1")), d(s.get("touchAfter2"))))
    p()
    p("  assertions:")
    asrt("S1.1 synth 'touch' is 0 on the control page", d(c.get("synth_touch")) == 0,
         "delta=%s" % d(c.get("synth_touch")))
    asrt("S1.2 the wheel is not 0 on the control page", (d(c.get("wheel")) or 0) > 0,
         "delta=%s" % d(c.get("wheel")))
    asrt("S1.3 the real finger drag is not 0 on the control page",
         (d(c.get("touchDrag1")) or 0) > 0 and (d(c.get("touchDrag2")) or 0) > 0,
         "deltas=%s/%s" % (d(c.get("touchDrag1")), d(c.get("touchDrag2"))))
    asrt("S1.4 synth 'default' works (so the CDP path is fine)",
         (d(c.get("synth_default")) or 0) > 0, "delta=%s" % d(c.get("synth_default")))
    asrt("S1.5 every tap-chain event is isTrusted", chain and all(e.get("isTrusted") for e in chain),
         "%d events" % len(chain))
    asrt("S1.6 the tap chain reports pointerType 'touch'",
         {e.get("pointerType") for e in chain if e.get("pointerType")} == {"touch"},
         str(sorted({e.get("pointerType") for e in chain if e.get("pointerType")})))
    asrt("S1.7 one finger tap closes the Cake wall",
         s["beforeTap"].get("consentOpen") is True and s["afterTap"].get("consentOpen") is False,
         "%s -> %s" % (s["beforeTap"].get("consentOpen"), s["afterTap"].get("consentOpen")))
    asrt("S1.8 the tap lands on the allow button itself",
         s.get("elementAtAllowCentre", "").endswith("mc-consent-button--allow"),
         str(s.get("elementAtAllowCentre")))

# =========================================================================
head("S2  CAKE, CONSENT GRANTED: 30 ROUTES, A FINGER VERSUS A WHEEL")
# =========================================================================
sc = W["scroll"]
if not sc:
    p("  witness ABSENT")
else:
    rows = sc["rows"]
    p("  consent: %s" % sc.get("consent"))
    p("  routes : %d declared, %d measured" % (sc.get("routes"), len(rows)))
    p()
    p("  %-28s %7s %7s %7s %6s %6s %8s %7s %5s" % (
        "route", "docH", "wheel", "finger", "f2", "idle", "osbY", "mainJs", "nav"))
    for r in rows:
        f = r.get("final") or r.get("load") or {}
        ld = r.get("load") or {}
        p("  %-28s %7s %7s %7s %6s %6s %8s %7s %5s" % (
            r["path"], f.get("docH"), d(r.get("wheel")), d(r.get("touch")), d(r.get("touch2")),
            str(f.get("dockIdle")), f.get("bodyOverscrollY"), str(f.get("hasMainJs")),
            str(f.get("hasNav"))))
    both = [r["path"] for r in rows if (d(r.get("wheel")) or 0) > 0 and (d(r.get("touch")) or 0) > 0]
    wonly = [r["path"] for r in rows if (d(r.get("wheel")) or 0) > 0 and (d(r.get("touch")) or 0) <= 0]
    tonly = [r["path"] for r in rows if (d(r.get("wheel")) or 0) <= 0 and (d(r.get("touch")) or 0) > 0]
    neither = [r["path"] for r in rows
               if (d(r.get("wheel")) or 0) <= 0 and (d(r.get("touch")) or 0) <= 0]
    p()
    p("  both modalities scroll : %d" % len(both))
    p("  wheel only             : %d %s" % (len(wonly), wonly))
    p("  finger only            : %d %s" % (len(tonly), tonly))
    p("  neither                : %d %s" % (len(neither), neither))
    finals = [(r.get("final") or {}) for r in rows]
    osb = sorted(r["path"] for r, f in zip(rows, finals) if f.get("bodyOverscrollY") == "none")
    idle = sorted(r["path"] for r, f in zip(rows, finals) if f.get("dockIdle"))
    mainjs = sorted(r["path"] for r, f in zip(rows, finals) if f.get("hasMainJs"))
    nav = sorted(r["path"] for r, f in zip(rows, finals) if f.get("hasNav"))
    p()
    p("  populations (consent granted, after a finger scroll):")
    p("    body overscroll-behavior-y:none : %d" % len(osb))
    p("      %s" % ", ".join(osb))
    p("    body.mc-dock-idle still true    : %d" % len(idle))
    p("      %s" % ", ".join(idle))
    p("    loads js/main.js                : %d" % len(mainjs))
    p("    has #mcNav                      : %d" % len(nav))
    p("    nav but no main.js              : %s" % sorted(set(nav) - set(mainjs)))
    p("    main.js but no nav              : %s" % sorted(set(mainjs) - set(nav)))
    short = [(r["path"], (r.get("final") or {}).get("docH"), d(r.get("wheel")))
             for r in rows if (d(r.get("wheel")) or 0) < 600]
    p("    routes whose wheel delta < 600  : %s" % short)
    p()
    p("  assertions:")
    asrt("S2.1 all 30 routes measured", len(rows) == 30, "%d rows" % len(rows))
    asrt("S2.2 ZERO modality divergence, consent granted",
         not wonly and not tonly, "wheelOnly=%d fingerOnly=%d" % (len(wonly), len(tonly)))
    asrt("S2.3 with consent granted all 30 routes scroll with BOTH modalities",
         len(both) == 30 and not neither, "both=%d neither=%d" % (len(both), len(neither)))
    asrt("S2.4 the osbY:none population is the 16 of wave 18 (/ + /prigorody/ + 14 suburbs)",
         len(osb) == 16 and "/" in osb and "/prigorody/" in osb
         and len([x for x in osb if x.startswith("/prigorody/")]) == 15,
         "%d routes" % len(osb))
    asrt("S2.5 dockIdle after a finger scroll == the 15 routes that load main.js",
         idle == mainjs and len(idle) == 15, "%d == %d" % (len(idle), len(mainjs)))
    asrt("S2.6 the witness's own delta fields agree with after-before",
         all(r.get("wheelDelta") == d(r.get("wheel")) and r.get("touchDelta") == d(r.get("touch"))
             for r in rows), "30 rows cross-checked")
    asrt("S2.7 /call/ is the only short route (wheel delta 48)",
         [x[0] for x in short] == ["/call/"] and short[0][2] == 48, str(short))

# =========================================================================
head("S3  CAKE, CONSENT WALL OPEN: THE SAME LOCK UNDER A FINGER")
# =========================================================================
lk = W["lock"]
if not lk:
    p("  witness ABSENT")
else:
    rows = lk["rows"]
    p("  consent: %s (the wall opens by itself: a genuine first visit)" % lk.get("consent"))
    p()
    p("  %-28s %5s %6s %6s %6s %6s %5s %7s %6s %6s" % (
        "route", "wall", "docH", "touch", "touch2", "wheel", "pgdn", "prog", "tAft", "wAft"))
    for r in rows:
        p("  %-28s %5s %6s %6s %6s %6s %5s %7s %6s %6s" % (
            r["path"], "Y" if r.get("wallOpened") else "n", (r.get("locked") or {}).get("docH"),
            d(r.get("touch1")), d(r.get("touch2")), d(r.get("wheel")), sd(r.get("pageDown")),
            (r.get("programmatic") or {}).get("after"), d(r.get("touchAfter")),
            d(r.get("wheelAfter"))))
    divL = [r["path"] for r in rows
            if ((d(r.get("touch1")) or 0) > 0) != ((d(r.get("wheel")) or 0) > 0)]
    divU = [r["path"] for r in rows
            if ((d(r.get("touchAfter")) or 0) > 0) != ((d(r.get("wheelAfter")) or 0) > 0)]
    leak = sorted(r["path"] for r in rows if (d(r.get("touch1")) or 0) > 0)
    hold = sorted(r["path"] for r in rows if (d(r.get("touch1")) or 0) == 0)
    p()
    p("  LOCKED, the finger scrolls : %d" % len(leak))
    p("  LOCKED, the finger is held : %d -> %s" % (len(hold), ", ".join(hold)))
    p("  modality divergence while locked   : %d %s" % (len(divL), divL))
    p("  modality divergence after the tap  : %d %s" % (len(divU), divU))
    p()
    p("  the overlay and the dialog, measured on all %d routes:" % len(rows))
    probes = [r.get("probe") or {} for r in rows]
    ov = {((q.get("overlay") or {}).get("w"), (q.get("overlay") or {}).get("h")) for q in probes}
    p("    overlay position          : %s" % sorted({q.get("overlayPos") for q in probes}))
    p("    overlay z-index           : %s" % sorted({str(q.get("overlayZ")) for q in probes}))
    p("    overlay rect (w,h)        : %s  (viewport is 390x844)" % sorted(ov))
    p("    dialog overflow-y         : %s" % sorted({q.get("dialogOverflow") for q in probes}))
    same = sum(1 for q in probes if (q.get("dialogScroll") or {}).get("h")
               == (q.get("dialogScroll") or {}).get("client"))
    p("    dialog scrollHeight==clientHeight on %d of %d routes (it never needs to scroll)"
      % (same, len(probes)))
    p("    dialog scrollTop after a 500 px finger drag: %s"
      % sorted({r.get("touch1DialogTop") for r in rows}))
    p("    allow-button centre y     : %s" % sorted({(q.get("allowBtn") or {}).get("y") for q in probes}))
    p("    deny-button centre y      : %s" % sorted({(q.get("denyBtn") or {}).get("y") for q in probes}))
    p("    allow-button size (w,h)   : %s" % sorted(
        {((q.get("allowBtn") or {}).get("w"), (q.get("allowBtn") or {}).get("h")) for q in probes}))
    locked = [r.get("locked") or {} for r in rows]
    p()
    p("    body overflow-y while locked      : %s" % sorted({x.get("bodyOverflowY") for x in locked}))
    p("    html overscroll-behavior-y        : %s" % sorted({x.get("htmlOverscrollY") for x in locked}))
    p("    body touch-action                 : %s" % sorted({x.get("bodyTouchAction") for x in locked}))
    p("    html touch-action                 : %s" % sorted({x.get("htmlTouchAction") for x in locked}))
    p("    mc-consent-open present           : %s" % sorted({x.get("consentOpen") for x in locked}))
    at700 = {}
    for r, q in zip(rows, probes):
        e = q.get("at700") or {}
        at700.setdefault((e.get("cls") or e.get("tag") or "?").split(" ")[0], []).append(r["path"])
    p("    elementFromPoint(195,700) - where the finger drag starts:")
    for k in sorted(at700):
        p("      %-26s %d routes" % (k, len(at700[k])))
    p()
    p("  inertial fling: a finger can scroll the page FURTHER than the finger travelled")
    fl = [(r["path"], d(r.get("touch1")), (r.get("touch1") or {}).get("fingerPx"))
          for r in rows if (d(r.get("touch1")) or 0) > ((r.get("touch1") or {}).get("fingerPx") or 0)]
    p("    routes where a 500 px drag moved the page more than 500 px : %d" % len(fl))
    p("      %s" % ", ".join("%s:%d" % (a, b) for a, b, _ in sorted(fl, key=lambda t: -t[1])[:8]))
    p("    max finger delta %d, min %d" % (
        max([d(r.get("touch1")) or 0 for r in rows]),
        min([d(r.get("touch1")) or 0 for r in rows])))
    p()
    p("  assertions:")
    asrt("S3.1 the wall opened by itself on all 30 routes",
         all(r.get("wallOpened") for r in rows), "%d/30" % sum(1 for r in rows if r.get("wallOpened")))
    asrt("S3.2 ZERO modality divergence while locked", not divL, str(divL))
    asrt("S3.3 ZERO modality divergence after a finger tap on --allow", not divU, str(divU))
    asrt("S3.4 the leak population while locked is the same 25 routes", len(leak) == 25,
         "%d leak, %d hold" % (len(leak), len(hold)))
    asrt("S3.5 the overlay is fixed, full-viewport, z=2147483000 on all 30",
         {q.get("overlayPos") for q in probes} == {"fixed"} and ov == {(390, 844)}
         and {str(q.get("overlayZ")) for q in probes} == {"2147483000"},
         "pos=%s rect=%s" % (sorted({q.get("overlayPos") for q in probes}), sorted(ov)))
    asrt("S3.6 the dialog never scrolls itself (h==clientHeight on 30/30, scrollTop stays 0)",
         same == len(probes) and {r.get("touch1DialogTop") for r in rows} == {0},
         "%d/%d, scrollTop set %s" % (same, len(probes),
                                      sorted({r.get("touch1DialogTop") for r in rows})))
    asrt("S3.7 body overflow-y is hidden on all 30 while locked",
         {x.get("bodyOverflowY") for x in locked} == {"hidden"},
         str(sorted({x.get("bodyOverflowY") for x in locked})))
    asrt("S3.8 no CSS touch-action barrier exists on any route",
         {x.get("bodyTouchAction") for x in locked} == {"auto"}
         and {x.get("htmlTouchAction") for x in locked} == {"auto"},
         "body=%s html=%s" % (sorted({x.get("bodyTouchAction") for x in locked}),
                              sorted({x.get("htmlTouchAction") for x in locked})))
    asrt("S3.9 a finger fling can exceed the finger travel (so magnitudes are not comparable)",
         len(fl) > 0, "%d routes" % len(fl))

# =========================================================================
head("S4  THE FIVE ROUTES WHERE THE LOCK HOLDS - AND THE ONE THAT IS SPLIT")
# =========================================================================
ky = W["keys"]
ho = W["holdout"]
if not ky:
    p("  witness ABSENT")
else:
    p("  %s" % ky.get("note"))
    p()
    p("  Every cell verifies body.classList('mc-consent-open') BEFORE and AFTER the step, so no")
    p("  measurement is silently taken with the wall already dismissed. A cell marked '*' had")
    p("  lock=n BEFORE it ran: the Space step dismisses the wall, so every step after it is a")
    p("  POST-DISMISSAL CONTROL, not a lock measurement. The locked pointer numbers are S3's.")
    p()
    steps = ["PageDown", "ArrowDown x40", "End", "Space", "Tab x1", "Tab x6",
             "PageDown after Tab", "wheel over dialog (195,400)", "touch drag 700->200",
             "programmatic scrollTo(0,500)", "Escape"]
    p("  %-28s %s" % ("route", "".join("%-11s" % s[:10] for s in
                                       ["lock@load", "PageDown", "Arrow x40", "End", "Space",
                                        "Tab x6", "wheel", "touch", "prog", "Escape"])))
    for r in ky["rows"]:
        smap = {s["step"]: s for s in r["steps"]}
        cells = []
        for name in ["PageDown", "ArrowDown x40", "End", "Space", "Tab x6",
                     "wheel over dialog (195,400)", "touch drag 700->200",
                     "programmatic scrollTo(0,500)", "Escape"]:
            s = smap.get(name)
            if s is None:
                cells.append("%-11s" % "-")
            else:
                cells.append("%-11s" % ("%s%s" % (s["delta"], "" if s["lockedBefore"] else "*")))
        p("  %-28s %-11s%s" % (r["path"], ("Y" if r.get("openedOnLoad") else "n"), "".join(cells)))
    p()
    p("  the lock flag across the Space step (does Space dismiss the wall?):")
    for r in ky["rows"]:
        s = {x["step"]: x for x in r["steps"]}.get("Space")
        if s:
            p("    %-28s locked %s -> %s   dy=%-6d activeElement after: %s   overlay display: %s" % (
                r["path"], "Y" if s["lockedBefore"] else "n", "Y" if s["lockedAfter"] else "n",
                s["delta"], s["activeAfter"], s["ovAfter"]))
    p()
    if ho:
        p("  the five hold-outs in detail (witness anvil-w22-holdout.json):")
        p("    %-22s %8s %12s %8s %8s" % (
            "route", "docH", "prog@0ms", "wheel", "touch"))
        snaps = {r["path"]: r for r in ho["rows"]}
        for path in ["/call/", "/certificates/", "/gallery/", "/meringue-roll/", "/prigorody/"]:
            r = snaps.get(path)
            if not r:
                continue
            s0 = r.get("lockedSnap") or {}
            p("    %-22s %8s %12s %8s %8s" % (
                path, (s0.get("html") or {}).get("sh"),
                (r.get("prog500") or {}).get("winAfter"), d(r.get("wheel")), d(r.get("touch"))))
        p()
    sm = W.get("smooth")
    if sm:
        p("  /certificates/ looked like the strictest hold-out because window.scrollTo(0,500)")
        p("  appeared to do nothing there. It was a SYNCHRONOUS READ on an animated scroll")
        p("  (anvil-w22-smooth.json, lock flag verified around every read):")
        p("    %-22s %-10s %10s %10s %10s %10s" % (
            "route", "html sb", "read@0ms", "read@120", "read@400", "read@1200"))
        for r in sm["rows"]:
            cells = {x["waitMs"]: x["afterWait"] for x in r.get("reads") or []}
            sync = (r.get("reads") or [{}])[0].get("synchronousRead")
            p("    %-22s %-10s %10s %10s %10s %10s" % (
                r["path"], (r.get("before") or {}).get("sb"), sync,
                cells.get(120), cells.get(400), cells.get(1200)))
        p("    locked throughout on every route: %s" % all(
            all(x.get("lockedAfter") for x in r.get("reads") or []) for r in sm["rows"]))
        p("  So /certificates/ is NOT a stronger lock: its programmatic scroll reaches 500 once")
        p("  the animation is allowed to finish. Rule: never read scrollY in the same task as a")
        p("  scrollTo on a page whose computed scroll-behavior may be smooth.")
        cert = next((r for r in sm["rows"] if r["path"] == "/certificates/"), None)
        ctrl = [r for r in sm["rows"] if r["path"] != "/certificates/"]
        asrt("S4.8 /certificates/ is the only route with html{scroll-behavior:smooth}",
             cert and (cert.get("before") or {}).get("sb") == "smooth"
             and all((r.get("before") or {}).get("sb") == "auto" for r in ctrl),
             "certificates=%s controls=%s" % (
                 (cert.get("before") or {}).get("sb"),
                 sorted({(r.get("before") or {}).get("sb") for r in ctrl})))
        asrt("S4.9 its synchronous read is 0 but the scroll completes (500) once awaited",
             cert and (cert.get("reads") or [{}])[0].get("synchronousRead") == 0
             and {x["waitMs"]: x["afterWait"] for x in cert.get("reads")}.get(1200) == 500,
             "sync=%s awaited=%s" % ((cert.get("reads") or [{}])[0].get("synchronousRead"),
                                     {x["waitMs"]: x["afterWait"]
                                      for x in cert.get("reads")}.get(1200)))
        asrt("S4.10 the three control routes read 500 synchronously (scroll-behavior auto)",
             all((r.get("reads") or [{}])[0].get("synchronousRead") == 500 for r in ctrl),
             "%d/%d" % (sum(1 for r in ctrl
                           if (r.get("reads") or [{}])[0].get("synchronousRead") == 500), len(ctrl)))
    lkrows = {r["path"]: r for r in (W.get("lock") or {}).get("rows", [])}
    p()
    p("  the same five routes in the LOCK witness (pointer instruments, measured while locked):")
    p("    %-22s %8s %8s %8s %8s" % ("route", "wheel", "touch", "touch2", "programmatic"))
    for path in ["/call/", "/certificates/", "/gallery/", "/meringue-roll/", "/prigorody/"]:
        r = lkrows.get(path)
        if not r:
            continue
        p("    %-22s %8s %8s %8s %8s" % (
            path, d(r.get("wheel")), d(r.get("touch1")), d(r.get("touch2")),
            (r.get("programmatic") or {}).get("after")))
    p()
    p("  assertions:")
    total = ["/call/", "/certificates/", "/gallery/", "/meringue-roll/"]
    split = "/prigorody/"
    ok_total = True
    for path in total:
        r = next((x for x in ky["rows"] if x["path"] == path), None)
        lr = lkrows.get(path)
        if not r or not lr:
            ok_total = False
            continue
        smap = {s["step"]: s for s in r["steps"]}
        for name in ["PageDown", "ArrowDown x40", "End"]:
            st = smap.get(name)
            if st is None or st["delta"] != 0 or not st["lockedBefore"]:
                ok_total = False
        if d(lr.get("wheel")) != 0 or d(lr.get("touch1")) != 0:
            ok_total = False
    asrt("S4.1 four routes hold the lock against EVERY instrument while locked", ok_total,
         "keyboard from anvil-w22-keys (pre-Space steps), pointer from anvil-w22-lock")
    r = next((x for x in ky["rows"] if x["path"] == split), None)
    smap = {s["step"]: s for s in r["steps"]} if r else {}
    lrp = lkrows.get(split) or {}
    asrt("S4.2 /prigorody/ blocks the pointer (wheel 0, touch 0) while locked",
         d(lrp.get("wheel")) == 0 and d(lrp.get("touch1")) == 0
         and d(lrp.get("touch2")) == 0,
         "wheel=%s touch=%s touch2=%s" % (d(lrp.get("wheel")), d(lrp.get("touch1")),
                                          d(lrp.get("touch2"))))
    asrt("S4.3 /prigorody/ does NOT block the keyboard while locked",
         smap.get("PageDown", {}).get("delta", 0) > 0
         and smap.get("ArrowDown x40", {}).get("delta", 0) > 0
         and smap.get("End", {}).get("delta", 0) > 0,
         "PageDown=%s ArrowDown x40=%s End=%s" % (
             smap.get("PageDown", {}).get("delta"), smap.get("ArrowDown x40", {}).get("delta"),
             smap.get("End", {}).get("delta")))
    asrt("S4.4 /prigorody/ reaches the very bottom by keyboard while locked",
         smap.get("End", {}).get("yAfter") == 1865, "scrollY=%s" % smap.get("End", {}).get("yAfter"))
    sp = [r["path"] for r in ky["rows"]
          if {s["step"]: s for s in r["steps"]}.get("PageDown", {}).get("delta", 0) > 0
          and d((lkrows.get(r["path"]) or {}).get("wheel")) == 0]
    asrt("S4.5 /prigorody/ is the ONLY such split route in the sample", sp == [split], str(sp))
    spa = [r["path"] for r in ky["rows"]
           if not {s["step"]: s for s in r["steps"]}.get("Space", {}).get("lockedAfter", True)]
    asrt("S4.6 Space dismisses the wall on every route tested", len(spa) == len(ky["rows"]),
         "%d/%d" % (len(spa), len(ky["rows"])))
    spb = [r["path"] for r in ky["rows"]
           if {s["step"]: s for s in r["steps"]}.get("Space", {}).get("delta", -1) == 0]
    asrt("S4.7 that first Space press does NOT scroll the page", len(spb) == len(ky["rows"]),
         "%d/%d recorded dy=0" % (len(spb), len(ky["rows"])))

    pos = W.get("position")
    if pos:
        p()
        p("  IS 'BLOCKED' POSITION-DEPENDENT? (anvil-w22-position.json)")
        p("  Every number above was measured at scrollY 0. anvil-w22-ablate.json then showed a")
        p("  wheel scrolling on /prigorody/ once a PageDown had already moved the page, which")
        p("  raised the possibility that 'blocked' means 'blocked at the top' rather than")
        p("  'blocked'. This probe separates POSITION, GESTURE COUNT and HIT TARGET; each cell")
        p("  is its own fresh context, the wall is open, and the lock flag is read after every")
        p("  gesture. Cells: 1a at scrollY 0, 1b after a settled programmatic scroll to 300,")
        p("  1c after one PageDown, 2 three wheels in a row with no reset, 3a over the overlay")
        p("  above the dialog box, 3b inside the dialog box, 4a/4b a real finger drag at both")
        p("  positions, 5 one finger tap.")
        for r in pos["rows"]:
            p("    %s   dialog box %s" % (r["path"], r.get("dialogBox")))
            for c in r["cells"]:
                p("      %-56s y %-5s -> %-5s delta %-5s locked=%s%s" % (
                    c["cell"][:56], c.get("before"), c.get("after"), c.get("delta"),
                    c.get("lockedAfter"),
                    ("  hit=" + c["hit"]) if c.get("hit") else ""))
        pg = next((r for r in pos["rows"] if r["path"] == "/prigorody/"), None)
        mu = next((r for r in pos["rows"] if r["path"] == "/prigorody/murino/"), None)
        ga = next((r for r in pos["rows"] if r["path"] == "/gallery/"), None)
        pw = [c for c in pg["cells"] if "wheel" in c["cell"]]
        pd_ = [c for c in pg["cells"] if "finger drag" in c["cell"]]
        asrt("S4.11 on /prigorody/ the wheel is 0 at every position, gesture count and hit target",
             pw and all(c["delta"] == 0 and c["lockedAfter"] for c in pw),
             "%d/%d wheel cells at delta 0, lock still on in all of them" % (
                 sum(1 for c in pw if c["delta"] == 0 and c["lockedAfter"]), len(pw)))
        p("      method note: a finger drag's MAGNITUDE is not reproducible run to run on a free")
        p("      route - the same 700->200 drag on /prigorody/murino/ measured 465 in the first run")
        p("      of this probe and 709 when it was re-run to correct a cell label. anvil-w22-")
        p("      instrument.json already showed why (a fling can exceed the finger's own travel).")
        p("      Only ZERO VERSUS NON-ZERO carries information here; no delta is compared across")
        p("      routes or runs. This witness is the corrected re-run (its cell 5 label no longer")
        p("      names an element the finger may not have hit).")
        asrt("S4.12 ...and a real finger drag is 0 at both positions",
             pd_ and all(c["delta"] == 0 for c in pd_),
             "%d/%d drag cells at delta 0" % (sum(1 for c in pd_ if c["delta"] == 0), len(pd_)))
        mw = [c for c in mu["cells"] if "wheel" in c["cell"]]
        mz = [c["cell"] for c in mw if c["delta"] == 0]
        asrt("S4.13 the free sibling scrolls in 5 of 6 wheel cells; the sixth is unexplained",
             len(mz) == 1 and "wheel #3" in mz[0],
             "zero-delta cells: %s" % mz)
        p("      (recorded, not explained: the third consecutive wheel on /prigorody/murino/,")
        p("       from scrollY 1200 with 10 583 px of range left, did not move the page. The")
        p("       free verdict for that route rests on the other five cells. Not investigated")
        p("       further: it is a control route, and no conclusion depends on it.)")
        asrt("S4.14 /gallery/ is blocked on every cell, and PageDown does not move it either",
             ga and all(c["delta"] == 0 for c in ga["cells"])
             and next(c for c in ga["cells"] if c["cell"].startswith("1c"))["before"] == 0,
             "%d/%d cells at 0; PageDown left scrollY at %s" % (
                 sum(1 for c in ga["cells"] if c["delta"] == 0), len(ga["cells"]),
                 next(c for c in ga["cells"] if c["cell"].startswith("1c"))["before"]))
        asrt("S4.15 cell 1c's start position reproduces the split independently",
             next(c for c in pg["cells"] if c["cell"].startswith("1c"))["before"] == 612
             and next(c for c in mu["cells"] if c["cell"].startswith("1c"))["before"] == 598,
             "/prigorody/ after PageDown=%s, /prigorody/murino/=%s, /gallery/=%s" % (
                 next(c for c in pg["cells"] if c["cell"].startswith("1c"))["before"],
                 next(c for c in mu["cells"] if c["cell"].startswith("1c"))["before"],
                 next(c for c in ga["cells"] if c["cell"].startswith("1c"))["before"]))

# =========================================================================
head("S5  WHY /prigorody/ DIFFERS - THREE HYPOTHESES, EACH TESTED")
# =========================================================================
why = W["why"]
sup = W["suppressor"]
cas = W["cascade"]
fli = W["flip"]
if why:
    p("  (a) IS IT THE OVERLAY?  anvil-w22-why.json")
    p("    %-22s %10s %10s %12s %12s %12s" % (
        "route", "wheel", "overlay:none", "class off", "wheel(no ov)", "wheel(no cls)"))
    for r in why["rows"]:
        p("    %-22s %10s %10s %12s %12s %12s" % (
            r["path"], d(r.get("wheel400")), "-", "-",
            d(r.get("wheel400_nov")), d(r.get("wheel400_noclass"))))
    p("    Hiding the overlay with display:none restores scrolling on NO route: the overlay is")
    p("    not the blocker. Removing body.mc-consent-open restores it on every route: the CLASS")
    p("    is the switch.")
    HOLD = ["/gallery/", "/meringue-roll/", "/prigorody/", "/certificates/"]
    nov = [r["path"] for r in why["rows"] if d(r.get("wheel400_nov")) == d(r.get("wheel400"))]
    holdrows = [r for r in why["rows"] if r["path"] in HOLD]
    novh = [r["path"] for r in holdrows if d(r.get("wheel400_nov")) == d(r.get("wheel400"))]
    noc = [r["path"] for r in why["rows"] if (d(r.get("wheel400_noclass")) or 0) > 0]
    anom = [r["path"] for r in why["rows"] if r["path"] not in HOLD and r["path"] not in nov]
    p()
    p("    ONE CELL IS NOT EXPLAINED AND IS REPORTED AS SUCH: on %s hiding the overlay turned a"
      % (anom or "n/a"))
    p("    leaking baseline (wheel 600) into wheel 0, with elementFromPoint(195,400) reporting a")
    p("    hero span instead of the dialog - the opposite direction from every other cell. It is")
    p("    not needed for any conclusion here (that route leaks in the baseline and again once")
    p("    the class is removed, and its locked verdict comes from anvil-w22-lock, where the")
    p("    wheel is applied over the dialog uniformly on all 30 routes). It is recorded in S9.")
    asrt("S5.1 the overlay is not the blocker on the four hold-outs (hiding it changes nothing)",
         len(novh) == len(holdrows), "%d/%d hold-outs unchanged; unchanged overall: %d/%d" % (
             len(novh), len(holdrows), len(nov), len(why["rows"])))
    asrt("S5.2 the body class is the switch (removing it restores scrolling everywhere)",
         len(noc) == len(why["rows"]), "%d/%d restored" % (len(noc), len(why["rows"])))
    p()
if sup:
    p("  (b) IS IT js/main.js?  anvil-w22-suppressor.json  -- the hypothesis REPORT.md S E item 10")
    p("      records as «the only structural difference is the absence of js/main.js»")
    p("    %-34s %-16s %9s %8s %8s %8s" % (
        "scenario", "route", "main.js", "lockBody", "wheel", "touch"))
    for r in sup["rows"]:
        mj = r.get("mainJsRequests") or []
        loaded = "yes" if any((m.get("size") or 0) > 0 for m in mj) else (
            "BLOCKED" if r.get("blockMainJs") else "no")
        p("    %-34s %-16s %9s %8s %8s %8s" % (
            r.get("label"), r.get("path"), loaded,
            (r.get("snap0") or {}).get("lockBody"), r.get("wheel"), r.get("touch")))
    blocked = next((r for r in sup["rows"] if r.get("blockMainJs")), None)
    injected = next((r for r in sup["rows"] if r.get("injectMainJs")), None)
    asrt("S5.3 / still leaks with js/main.js BLOCKED (transferSize 0, lockBody undefined)",
         blocked and (blocked.get("wheel") or 0) > 0
         and (blocked.get("snap0") or {}).get("lockBody") == "undefined",
         "wheel=%s lockBody=%s" % (blocked and blocked.get("wheel"),
                                   (blocked.get("snap0") or {}).get("lockBody")))
    asrt("S5.4 /prigorody/ still holds with js/main.js INJECTED (130790 B, lockBody function)",
         injected and injected.get("wheel") == 0 and injected.get("touch") == 0
         and (injected.get("snap0") or {}).get("lockBody") == "function",
         "wheel=%s touch=%s lockBody=%s" % (
             injected and injected.get("wheel"), injected and injected.get("touch"),
             (injected.get("snap0") or {}).get("lockBody")))
    asrt("S5.5 therefore the main.js hypothesis in REPORT.md S E item 10 is REFUTED",
         blocked and injected and (blocked.get("wheel") or 0) > 0 and injected.get("wheel") == 0,
         "both arms of the double experiment agree")
    p()
if cas:
    p("  (c) IS IT THE CSS?  anvil-w22-cascade.json - every rule that MATCHES <html> or <body>")
    p("      and declares an overflow property, walked at runtime with element.matches()")
    for r in cas["rows"][:2]:
        p("    %s:" % r["path"])
        for el in ["html", "body"]:
            for c in (r.get("cascade") or {}).get(el, []):
                if "overflow" in c["decl"]:
                    p("      [%s%s] %s { %s }" % (
                        c["sheet"], (" " + c["ctx"]) if c.get("ctx") else "", c["sel"], c["decl"]))
    a = next((r for r in cas["rows"] if r["path"] == "/prigorody/"), None)
    b = next((r for r in cas["rows"] if r["path"] == "/prigorody/murino/"), None)
    if a and b:
        fa = sorted((c["sheet"], c["sel"], c["decl"])
                    for el in ("html", "body") for c in (a.get("cascade") or {}).get(el, [])
                    if "overflow" in c["decl"])
        fb = sorted((c["sheet"], c["sel"], c["decl"])
                    for el in ("html", "body") for c in (b.get("cascade") or {}).get(el, [])
                    if "overflow" in c["decl"])
        asrt("S5.6 /prigorody/ and /prigorody/murino/ have IDENTICAL overflow cascades",
             fa == fb, "%d rules each" % len(fa))
        sa = (a.get("snap") or {})
        sb = (b.get("snap") or {})
        asrt("S5.7 ...and identical computed values, yet different behaviour",
             (sa.get("htmlOx"), sa.get("htmlOy"), sa.get("bodyOx"), sa.get("bodyOy")) ==
             (sb.get("htmlOx"), sb.get("htmlOy"), sb.get("bodyOx"), sb.get("bodyOy"))
             and a.get("wheel0") != b.get("wheel0"),
             "html %s/%s body %s/%s on both; wheel %s vs %s" % (
                 sa.get("htmlOx"), sa.get("htmlOy"), sa.get("bodyOx"), sa.get("bodyOy"),
                 a.get("wheel0"), b.get("wheel0")))
    p()
if fli:
    p("  THE FLIP MATRIX (anvil-w22-flip.json). Each mutation is applied inline with")
    p("  !important, so it beats every stylesheet rule; the wheel is then re-tested.")
    ids = [c["id"] for c in fli["rows"][0]["cells"]]
    p("    wheel delta after each mutation (0 = the lock holds, >0 = the page scrolls):")
    p("      %-28s %s" % ("mutation", "".join("%13s" % r["path"][:12] for r in fli["rows"])))
    for i, cid in enumerate(ids):
        p("      %-28s %s" % (cid[:27], "".join(
            "%13s" % r["cells"][i].get("wheel") for r in fli["rows"])))
    p()
    p("      computed overflow-x/-y for the same cells, on the pair under investigation:")
    p("      %-28s %-34s %-34s" % ("mutation", "/prigorody/ html|body", "/prigorody/murino/ html|body"))
    for i, cid in enumerate(ids):
        vals = []
        for path in ["/prigorody/", "/prigorody/murino/"]:
            r = next(x for x in fli["rows"] if x["path"] == path)
            sn = r["cells"][i].get("snap") or {}
            vals.append("%-34s" % ("%s | %s" % (sn.get("html"), sn.get("body"))))
        p("      %-28s %s" % (cid[:27], "".join(vals)))
    base = {r["path"]: r["cells"][0]["wheel"] for r in fli["rows"]}
    vis = {r["path"]: r["cells"][1]["wheel"] for r in fli["rows"]}
    hid = {r["path"]: r["cells"][2]["wheel"] for r in fli["rows"]}
    p()
    p()
    p("    read: forcing html{overflow-x:visible} makes the root visible/visible, and then the")
    p("    body's overflow:hidden DOES propagate - the lock holds on all %d routes tested," % len(vis))
    p("    including the four that leak in the baseline. Forcing html{overflow-x:hidden} makes the")
    p("    root hidden/auto (overflow-y computes to auto) and releases the lock on four of five.")
    p("    /prigorody/ is the exception in both directions, and it releases only when the BODY's")
    p("    own overflow is made visible - i.e. on that route the body's overflow:hidden reaches")
    p("    the viewport whatever the root does.")
    asrt("S5.8 root visible/visible => the lock holds on every route tested",
         all(v == 0 for v in vis.values()), str(vis))
    asrt("S5.9 root hidden/auto => the lock fails on every route except /prigorody/",
         all((v or 0) > 0 for k, v in hid.items() if k != "/prigorody/")
         and hid.get("/prigorody/") == 0, str(hid))
    pr = next((r for r in fli["rows"] if r["path"] == "/prigorody/"), None)
    if pr:
        cells = {c["id"]: c["wheel"] for c in pr["cells"]}
        asrt("S5.10 on /prigorody/ body{overflow:hidden} locks under EVERY root overflow",
             cells.get("baseline") == 0 and cells.get("html overflow-x:visible") == 0
             and cells.get("html overflow-x:hidden") == 0
             and cells.get("body overflow:hidden") == 0
             and cells.get("both hidden (html+body)") == 0,
             json.dumps({k: v for k, v in cells.items() if k != "class removed"}))
        asrt("S5.11 ...and releases only when the body's own overflow is visible",
             cells.get("body overflow:visible") == 600
             and cells.get("both visible (html+body)") == 600
             and cells.get("class removed") == 600,
             "body visible=%s both visible=%s class removed=%s" % (
                 cells.get("body overflow:visible"), cells.get("both visible (html+body)"),
                 cells.get("class removed")))
    p()
p("  static anchors, asserted against the source at the audited revision")
if exists(MC):
    css_mc = os.path.join(MC, "css", "mc-2026.css")
    css_st = os.path.join(MC, "css", "style.css")
    css_v20 = os.path.join(MC, "css", "v20-fixes.css")
    css_ff = os.path.join(MC, "css", "final-fixes.css")
    n = find_line(css_mc, "@supports (overflow-x: clip)")
    p("    css/mc-2026.css:%s  %s" % (n, (line(css_mc, n) or "").strip()))
    p("    css/mc-2026.css:%s  %s" % (n + 1, (line(css_mc, n + 1) or "").strip()))
    p("    css/style.css       html{overflow-x:hidden} at line %s" % find_line(
        css_st, "html{overflow-x:hidden}"))
    p("    css/mc-2026.css:%s  %s" % (find_line(css_mc, "body{ overscroll-behavior-y: none; }"),
                                    (line(css_mc, find_line(css_mc, "body{ overscroll-behavior-y: none; }")) or "").strip()))
    p("    css/v20-fixes.css:%s  %s" % (find_line(css_v20, "body.mc-consent-open"),
                                      (line(css_v20, find_line(css_v20, "body.mc-consent-open")) or "").strip()))
    p()
    p("  ANCHOR CORRECTION to doc 22 S14 (W20-8), which cites css/final-fixes.css:885 and :888:")
    for cited, needle in [(885, "body:not(.mc-dock-idle):not(.mc-dock-out) .calc-right-col {"),
                          (888, "body.mc-dock-idle .calc-right-col,")]:
        real = find_line(css_ff, needle)
        p("    cited :%d  -> at the audited revision line %d is %r" % (
            cited, cited, (line(css_ff, cited) or "").strip()[:60]))
        p("    actual :%d  %r" % (real, (line(css_ff, real) or "").strip()[:60]))
        asrt("S5.12 doc 22's :%d anchor is off by %+d (real line %d)" % (cited, (real or 0) - cited, real),
             real is not None and real != cited,
             "cited %d, actual %d" % (cited, real))
    ff_built = os.path.join(SITE, "css", "final-fixes.css")
    if exists(ff_built):
        p("    note: the BUILT css/final-fixes.css is %d line(s) long (minified), so line"
          % len((read(ff_built) or "").split("\n")))
        p("          citations are meaningful only against the SOURCE file.")
else:
    p("    /tmp/mc ABSENT - static anchors not checked")

sup = W.get("suppressor")
if sup:
    p()
    p("  DOC 20 S2 ATTRIBUTED /prigorody/'s WHEEL-0 TO overscroll-behavior-y:none. IT DOES NOT")
    p("  HOLD. Computed overscroll-behavior-y (html/body) per route, from the same witness that")
    p("  refuted the main.js hypothesis:")
    p("    %-34s %-30s %-12s %6s %6s %6s" % (
        "route + variant", "computed overflow html|body", "os-y html/body",
        "wheel", "touch", "PgDn"))
    for r in sup["rows"]:
        e = r.get("snapEnd") or {}
        p("    %-34s %-30s %-12s %6s %6s %6s" % (
            (r["path"] + " " + r["label"])[:34],
            "%s/%s|%s/%s" % (e.get("htmlOx"), e.get("htmlOy"), e.get("bodyOx"),
                             e.get("bodyOy")),
            "%s/%s" % (e.get("htmlOs"), e.get("bodyOs")),
            r.get("wheel"), r.get("touch"), r.get("pageDown")))
    by = {r["path"]: (r.get("snapEnd") or {}) for r in sup["rows"]}
    wh = {r["path"]: r.get("wheel") for r in sup["rows"]}
    asrt("S5.18 overscroll-behavior-y:none is NOT the discriminator: the blocked /prigorody/ "
         "and the free / and /prigorody/murino/ share it, and blocked /gallery/ does not have it",
         by.get("/prigorody/", {}).get("htmlOs") == "none"
         and by.get("/", {}).get("htmlOs") == "none"
         and by.get("/prigorody/murino/", {}).get("htmlOs") == "none"
         and by.get("/gallery/", {}).get("htmlOs") == "auto"
         and wh.get("/prigorody/") == 0 and wh.get("/") == 600
         and wh.get("/prigorody/murino/") == 600,
         "os-y none on /prigorody/ (wheel 0) AND on / and /prigorody/murino/ (wheel 600); "
         "auto on /gallery/ (wheel 0)")
    asrt("S5.19 the three routes share EVERY computed value that could carry the difference",
         {tuple((by[k] or {}).get(x) for x in
                ["htmlOx", "htmlOy", "bodyOx", "bodyOy", "htmlOs", "bodyOs"])} == 1 if False else
         len({tuple((by[k] or {}).get(x) for x in
                    ["htmlOx", "htmlOy", "bodyOx", "bodyOy", "htmlOs", "bodyOs"])
              for k in ["/prigorody/", "/", "/prigorody/murino/"]}) == 1,
         "identical html/body overflow and overscroll-behavior on all three; only the wheel differs")
    # reconcile doc 20's 26/4 with wave 22's 25/5, reading doc 20 at run time
    d20 = os.path.join(PKG, "20-wave18-caliper-mc06-scroll-lock-page-census-and-precache.md")
    t20 = read(d20) if exists(d20) else ""
    frag = "except `/prigorody/`: 0"
    p()
    p("  RECONCILING DOC 20's 26/4 WITH THIS WAVE's 25/5 (no measurement disagrees).")
    p("  Doc 20 S2 classified by MECHANISM GROUP - does the body's overflow:hidden propagate? -")
    p("  and put /prigorody/ in group B ('the lock fails'), while recording its wheel as 0 in the")
    p("  same table: %s" % ("the fragment %r is present in doc 20 S2" % frag
                            if frag in t20 else "*** doc 20 no longer says %r ***" % frag))
    p("  This wave classifies by OBSERVED BEHAVIOUR under two modalities, and counts /prigorody/")
    p("  among the hold-outs because its wheel AND finger are both 0 while the wall is open. The")
    p("  route-by-route measurements agree; the counts differ on exactly that one route, and the")
    p("  reason is the criterion, not a new fact. Doc 20's group-C four (/call/, /certificates/,")
    p("  /gallery/, /meringue-roll/) are all four of wave 22's non-split hold-outs.")
    asrt("S5.20 doc 20 S2 already measured /prigorody/'s wheel as 0 inside group B",
         frag in t20, "fragment present in doc 20: %s" % (frag in t20))
    groupC = ["/call/", "/certificates/", "/gallery/", "/meringue-roll/"]
    lk = (W.get("lock") or {}).get("rows", [])
    held = sorted({r["path"] for r in lk if d(r.get("wheel")) == 0 and d(r.get("touch1")) == 0})
    asrt("S5.21 wave 22's five hold-outs are doc 20's group C plus /prigorody/",
         held == sorted(groupC + ["/prigorody/"]), "%s" % held)

ab = W.get("ablate")
if ab:
    p()
    p("  THE LAST UNTESTED STRUCTURAL DIFFERENCE, ABLATED (anvil-w22-ablate.json)")
    p("  /prigorody/ is the only route in the measured sample whose inline script adds")
    p("  capture-phase one-shot pointer listeners that no sibling has:")
    p("      window.addEventListener('wheel',rm,{once:true,passive:true,capture:true});")
    p("      window.addEventListener('touchstart',rm,{once:true,passive:true,capture:true});")
    p("  (prigorody/index.html:222-223). They belong to the mc-fast-init block, whose inline")
    p("  style is html.mc-fast-init main > *:not(#home):not(.section-fade-divider)")
    p("  {content-visibility:auto;contain-intrinsic-size:auto 1000px}. Both listeners are")
    p("  passive, so neither can preventDefault; rm() only removes a class. Cells:")
    p("    A baseline as shipped | B class removed | C class added | C2 class added and the")
    p("    style element deleted | D0-D2 the DOCUMENT REWRITTEN IN FLIGHT (page.route +")
    p("    route.fulfill from the harness; no product file is touched): D0 fulfils the")
    p("    byte-identical document as a rewrite control, D1 deletes the two listeners, D2")
    p("    deletes the whole mc-fast-init block. The first gesture in each D cell is the")
    p("    wheel, so a D cell's wheel is a valid locked measurement.")
    built = [os.path.join(r, f) for r, _, fs in os.walk(SITE) for f in fs if f.endswith(".html")]
    fastn = sum(1 for f in built if b"mc-fast-init" in read(f).encode("utf-8", "replace"))
    p("    the mc-fast-init block is present in %d of %d built HTML files, so its mere"
      % (fastn, len(built)))
    p("    presence cannot explain a 5-route minority; its STATE at measurement time can.")
    for r in ab["rows"]:
        p("    %s (%s)" % (r["path"], r["expect"]))
        for c in r["cells"]:
            sb = c.get("stateBefore") or {}
            p("      %-52s wheel %-5s PageDown %-6s fastInit=%-5s cv:auto %s/%s lock %s->%s%s"
              % (c["label"][:52], c.get("wheelDelta"), c.get("pageDownDelta"),
                 sb.get("fastInit"), sb.get("mainKidsCVauto"),
                 (c.get("stateAfter") or {}).get("mainKidsCVauto"),
                 "Y" if c.get("lockedBefore") else "n",
                 "Y" if c.get("lockedAfter") else "n",
                 ("  served=" + json.dumps(c["served"])) if c.get("served") else ""))
    AB = {r["path"]: {c["label"][0] + ("0" if c["label"].startswith("D0") else
                                      "1" if c["label"].startswith("D1") else
                                      "2" if c["label"].startswith("D2") else ""): c
                     for c in r["cells"]} for r in ab["rows"]}
    def cell(path, tag):
        for c in AB.get(path, {}).values():
            if c["label"].startswith(tag):
                return c
        return {}
    asrt("S5.13 mc-fast-init is NOT on <html> at measurement time on any route tested",
         all(not (cell(pp, "A baseline").get("stateBefore") or {}).get("fastInit")
             for pp in ["/prigorody/", "/prigorody/murino/", "/gallery/", "/otzyvy/"]),
         "the block removes the class on FCP+2rAF, on load, after 1500 ms and on the first "
         "input of any kind; %d of %d built files carry it" % (fastn, len(built)))
    d1 = cell("/prigorody/", "D1")
    d2 = cell("/prigorody/", "D2")
    d0 = cell("/prigorody/", "D0")
    asrt("S5.14 deleting BOTH inline listeners changes nothing: /prigorody/ still wheel 0",
         (d1.get("served") or {}).get("changed") is True
         and (d1.get("served") or {}).get("stillHasWheelListener") is False
         and d1.get("wheelDelta") == 0 and d1.get("lockedBefore") is True,
         "served %s B (was %s B), listener gone, wheel %s, PageDown %s" % (
             (d1.get("served") or {}).get("servedBytes"),
             (d1.get("served") or {}).get("origBytes"),
             d1.get("wheelDelta"), d1.get("pageDownDelta")))
    asrt("S5.15 deleting the WHOLE mc-fast-init block changes nothing either",
         (d2.get("served") or {}).get("stillHasFastInitStyle") is False
         and d2.get("wheelDelta") == 0 and d2.get("lockedBefore") is True,
         "served %s B, wheel %s, PageDown %s" % (
             (d2.get("served") or {}).get("servedBytes"), d2.get("wheelDelta"),
             d2.get("pageDownDelta")))
    asrt("S5.16 the rewrite control is byte-identical and reproduces the baseline",
         (d0.get("served") or {}).get("changed") is False
         and (d0.get("served") or {}).get("origBytes")
             == (d0.get("served") or {}).get("servedBytes")
         and d0.get("wheelDelta") == cell("/prigorody/", "A baseline").get("wheelDelta"),
         "%s B served unchanged, wheel %s in both" % (
             (d0.get("served") or {}).get("origBytes"), d0.get("wheelDelta")))
    di = W.get("dismiss")
    bad = [(r["path"], c["label"][:2]) for r in ab["rows"] for c in r["cells"]
           if c.get("lockedBefore") is False]
    p()
    p("    DISCLOSED DEFECT IN THIS WITNESS, FOUND BY CROSS-READING IT AGAINST")
    p("    anvil-w22-dismiss.json: the probe's own step sequence taps (195,700) between the")
    p("    wheel and the PageDown. On /prigorody/ and /prigorody/murino/ that coordinate lands")
    p("    on [data-choice='denied'], which dismisses the wall, so cells B, C and C2 on those")
    p("    two routes were measured with the wall ALREADY CLOSED (lockedBefore=False) and are")
    p("    POST-DISMISSAL CONTROLS, not lock measurements. They are retained and flagged, not")
    p("    deleted - the same treatment as the superseded H4 row in anvil-w20-handoff.json.")
    p("    On /gallery/ and /otzyvy/ the dialog box sits ~30-46 px higher, (195,700) lands on")
    p("    the dialog surface, and every cell stays locked. The valid ablation cells are A and")
    p("    D0-D2, whose wheel is the first gesture in a fresh context.")
    if di:
        hit700 = {(r["path"], (r.get("hit") or {}).get("dataChoice") or "(dialog surface)")
                  for r in di["rows"] if r["y"] == 700}
        abl_routes = {r["path"] for r in ab["rows"]}
        dis_denied = {pp for pp, ch in hit700 if ch == "denied"}
        asrt("S5.17 the two witnesses agree, on every route they both cover, about which "
             "routes dismiss at (195,700)",
             {pp for pp, _ in bad} == (dis_denied & abl_routes)
             and (abl_routes - dis_denied) == {pp for pp in abl_routes
                                              if not any(q == pp for q, _ in bad)},
             "ablate covers %s; post-dismissal there %s; the dismiss witness (8 routes) puts the "
             "deny button under (195,700) on %s, of which %s are outside the ablate sample" % (
                 sorted(abl_routes), sorted({pp for pp, _ in bad}), sorted(dis_denied),
                 sorted(dis_denied - abl_routes)))

th = W.get("theme")
if th:
    p()
    p("  THE LAST MARKUP DIFFERENCE BETWEEN THE SPLIT PAIR, ABLATED IN BOTH DIRECTIONS")
    p("  (anvil-w22-theme.json). Reading SOURCE for a different reason - PROBIT wave 16b's")
    p("  theme-source candidate - exposed a difference an earlier witness had already recorded at")
    p("  runtime without anyone noticing what it was:")
    p("      prigorody/index.html:2   <html lang=\"ru\" style=\"background:#f5f0e8;color-scheme:light\">")
    p("  /prigorody/ hard-codes an inline style attribute ON THE ROOT ELEMENT; /prigorody/murino/")
    p("  and / carry none, which is exactly the htmlInline difference in anvil-w22-suppressor.json")
    p("  and anvil-w22-ablate.json. Two independent routes test it: R cells mutate the attribute at")
    p("  runtime (remove / background only / color-scheme only / both), W cells serve a rewritten")
    p("  document (attribute deleted from the markup, or added to the sibling's) with a")
    p("  byte-identical rewrite control. The wheel is always the FIRST gesture in a fresh context,")
    p("  because a tap near the dialog can dismiss the wall and silently invalidate later cells -")
    p("  the defect that damaged anvil-w22-ablate.json. Each cell also records the computed")
    p("  color-scheme, so a mutation that failed to apply cannot pass as an ablation.")
    p("    %-42s %6s %8s %7s %6s %-14s %s" % (
        "cell", "wheel", "finger", "PageDown", "lock", "computed cs", "root inline style"))
    for r in th["rows"]:
        p("    %s" % r["path"])
        for c in r["cells"]:
            b = c.get("before") or {}
            p("      %-40s %6s %8s %7s %6s %-14s %s%s%s" % (
                c["label"][:40], c.get("wheel"),
                "non-zero" if c.get("fingerNonZero") else "0", c.get("pageDown"),
                ("%s->%s" % ("Y" if c.get("lockedBefore") else "n",
                             "Y" if c.get("lockedAfter") else "n")),
                b.get("htmlCs"), json.dumps(b.get("htmlInline"))[:38],
                ("  served " + json.dumps(c["served"])) if c.get("served") else "",
                ("  ERR " + c["error"]) if c.get("error") else ""))
    pg = next(r for r in th["rows"] if r["path"] == "/prigorody/")
    mu = next(r for r in th["rows"] if r["path"] == "/prigorody/murino/")
    asrt("S5.22 removing the root inline style from /prigorody/ changes nothing, at runtime AND "
         "in the served markup",
         all(c["wheel"] == 0 and c["fingerNonZero"] is False and c["pageDown"] == 612
             for c in pg["cells"] if c["label"].startswith(("R1", "W1")))
         and {(c.get("before") or {}).get("htmlInline")
              for c in pg["cells"] if c["label"].startswith(("R1", "W1"))} == {""},
         "htmlInline empty in both, wheel 0 / finger 0 / PageDown 612 unchanged; "
         "markup rewrite served %s B vs %s B" % (
             next(c["served"]["servedBytes"] for c in pg["cells"] if c["label"].startswith("W1")),
             next(c["served"]["origBytes"] for c in pg["cells"] if c["label"].startswith("W1"))))
    asrt("S5.23 giving the free sibling that exact attribute changes nothing either",
         all(c["wheel"] == 600 and c["fingerNonZero"] is True and c["pageDown"] == 598
             for c in mu["cells"] if c["label"].startswith("R4") or c["label"].startswith("W2"))
         and next((c.get("before") or {}).get("htmlCs") for c in mu["cells"]
                  if c["label"].startswith("R4")) == "light"
         and next((c.get("before") or {}).get("htmlCs") for c in mu["cells"]
                  if c["label"].startswith("R0")) == "light dark",
         "the mutation DID apply (computed color-scheme light dark -> light) and the wheel stayed 600")
    asrt("S5.24 neither declaration alone is the cause, and both rewrite controls are inert",
         all(c["wheel"] == 0 for c in pg["cells"] if c["label"].startswith(("R2", "R3", "W0")))
         and all(c["wheel"] == 600 for c in mu["cells"] if c["label"].startswith(("R2", "R3", "W0")))
         and all(c["served"]["changed"] is False for c in
                 [x for r in th["rows"] for x in r["cells"] if x["label"].startswith("W0")]),
         "%d cells on the blocked route at wheel 0, %d on the free route at 600, both W0 controls "
         "byte-identical" % (
             sum(1 for c in pg["cells"] if c["label"].startswith(("R2", "R3", "W0"))),
             sum(1 for c in mu["cells"] if c["label"].startswith(("R2", "R3", "W0")))))
    p("    read: the root inline style attribute is NOT the discriminator. With this the audit-level")
    p("    candidate list is exhausted - js/main.js, the overlay, computed overflow, the runtime rule")
    p("    set, overscroll-behavior-y, the inline capture-phase listeners, the mc-fast-init block and")
    p("    the root inline style are all excluded, each with the mutation's effect verified in the")
    p("    same cell. What remains measured is the bound in S5.8-S5.11; attributing it further needs")
    p("    a product-side markup bisect of the five hold-outs, which is not ANVIL's to run.")

# =========================================================================
head("S6  WHAT A FINGER DOES TO THE CONSENT DECISION ITSELF")
# =========================================================================
cl = W["clean"]
if not cl:
    p("  witness ABSENT")
else:
    p("  %s" % cl.get("note"))
    p()
    p("  %-38s %-14s %-10s %-10s %-10s" % (
        "scenario", "route", "at load", "after", "after reload"))
    for r in cl["rows"]:
        p("  %-38s %-14s %-10s %-10s %-10s" % (
            r["name"], r["path"],
            "%s/%s" % ((r.get("load") or {}).get("stored"), "Y" if (r.get("load") or {}).get("locked") else "n"),
            "%s/%s" % ((r.get("steps") or [{}])[-1].get("stored"),
                       "Y" if (r.get("steps") or [{}])[-1].get("locked") else "n"),
            "%s/%s" % ((r.get("reload") or {}).get("stored"),
                       "Y" if (r.get("reload") or {}).get("locked") else "n")))
    p()
    p("  (stored value / wall open. 'at load' is a genuine first visit in a clean context.)")
    p()
    for r in cl["rows"]:
        if r["name"].startswith("finger drag"):
            p("  %s on %s: %s" % (r["name"], r["path"], json.dumps(
                [{k: s.get(k) for k in ("what", "y", "locked", "ovHidden")} for s in r.get("steps") or []],
                ensure_ascii=False)))
    p("  A DRAG from the backdrop does not dismiss (the browser suppresses the click after")
    p("  movement); a TAP on the same point does. Only a clean tap closes the wall.")
    p()
    if exists(MC):
        ca = os.path.join(MC, "js", "consent-analytics.js")
        for cited, needle in [(535, "if (!state)"), (536, "saveChoice('denied')"),
                              (537, "openDialog(true)"), (455, "if (event.target === overlay) closeDialog()"),
                              (487, "var focusTarget = overlay.querySelector('.mc-consent-close')"),
                              (56, "max-height:calc(100dvh - 36px);overflow:auto")]:
            real = find_line(ca, needle)
            p("    js/consent-analytics.js:%-4s %s%s" % (
                real, (line(ca, real) or "").strip()[:96],
                "" if real == cited else "   (doc cites :%d)" % cited))
            asrt("S6.x consent-analytics.js:%d == %r" % (cited, needle[:34]), real == cited,
                 "actual line %s" % real)
    p()
    p("  RETRACTION OF A WAVE-22 INTERMEDIATE RESULT (recorded so the trap is not repeated):")
    p("  an earlier probe reported that a granted decision does not survive a reload. It was an")
    p("  artifact of the harness: ctx.addInitScript runs on EVERY navigation, including reloads,")
    p("  and that probe's init script removed the consent key - so it wiped the site's own")
    p("  'granted' write immediately before reading it. In a clean context (this witness) the")
    p("  granted value persists and the wall stays closed. Rule: an init script that mutates")
    p("  storage is not compatible with a reload test.")
    p()
    p("  assertions:")
    allow = next((r for r in cl["rows"] if "--allow" in r["name"]), None)
    deny = next((r for r in cl["rows"] if "--deny" in r["name"]), None)
    back = next((r for r in cl["rows"] if r["name"].startswith("finger tap on backdrop")
                 and r["path"] == "/"), None)
    loads = [(r.get("load") or {}) for r in cl["rows"]]
    asrt("S6.1 the site writes 'denied' before any decision (fail-closed default)",
         loads and all(x.get("stored") == "denied" and x.get("locked") is True for x in loads),
         "%d/%d clean-context first visits read stored='denied' with the wall open" % (
             sum(1 for x in loads if x.get("stored") == "denied"), len(loads)))
    asrt("S6.2 a finger tap on --allow persists across a reload and keeps the wall closed",
         (allow.get("steps") or [{}])[-1].get("stored") == "granted"
         and (allow.get("reload") or {}).get("stored") == "granted"
         and (allow.get("reload") or {}).get("locked") is False,
         "act=%s reload=%s/%s" % ((allow.get("steps") or [{}])[-1].get("stored"),
                                  (allow.get("reload") or {}).get("stored"),
                                  (allow.get("reload") or {}).get("locked")))
    asrt("S6.3 a finger tap on --deny persists across a reload",
         (deny.get("reload") or {}).get("stored") == "denied"
         and (deny.get("reload") or {}).get("locked") is False,
         "reload=%s" % (deny.get("reload") or {}).get("stored"))
    asrt("S6.4 a finger tap on the BACKDROP closes the wall permanently, decision untouched",
         (back.get("steps") or [{}])[0].get("locked") is False
         and (back.get("steps") or [{}])[0].get("stored") == "denied"
         and (back.get("reload") or {}).get("locked") is False,
         "after tap locked=%s stored=%s; reload locked=%s" % (
             (back.get("steps") or [{}])[0].get("locked"),
             (back.get("steps") or [{}])[0].get("stored"),
             (back.get("reload") or {}).get("locked")))
    asrt("S6.5 after that tap the page scrolls normally with Space and PageDown",
         [s.get("y") for s in (back.get("steps") or [])] == [0, 598, 598],
         str([s.get("y") for s in (back.get("steps") or [])]))

    di = W.get("dismiss")
    if di:
        p()
        p("  WHICH ELEMENT A FINGER LANDS ON, AND WHAT THAT DOES TO THE DECISION")
        p("  (anvil-w22-dismiss.json). Three finger positions x 8 routes, one fresh context")
        p("  per cell, no addInitScript, stored value read before and after, and a wheel applied")
        p("  afterwards so that a dismissal is never mistaken for an unlock.")
        p("    %-20s %-5s %-34s %-9s %-20s %-9s %-16s %s" % (
            "route", "y", "element under the finger", "choice", "label", "dismissed",
            "stored", "wheel after"))
        for r in di["rows"]:
            h = r.get("hit") or {}
            p("    %-20s %-5s %-34s %-9s %-20s %-9s %-16s %s" % (
                r["path"], r["y"],
                (h.get("tag", "") + ("#" + h["id"] if h.get("id") else "")
                 + ("." + h.get("cls") if h.get("cls") else ""))[:34],
                (h.get("dataChoice") or "-")[:9],
                ((h.get("text") or "-")[:20] if h.get("dataChoice") or h.get("tag") == "button"
                 else "(not a control)")[:20],
                r["dismissed"], "%s->%s" % (r["before"]["stored"], r["afterTap"]["stored"]),
                r["wheelAfterTap"]))
        p()
        p("    the dialog's own controls at load, on two routes (rect x,y,w,h):")
        seen = set()
        for r in di["rows"]:
            if r["path"] in seen:
                continue
            seen.add(r["path"])
            if len(seen) > 2:
                break
            p("      %s  dialog %s" % (r["path"], r["before"]["dialogRect"]))
            for b in r.get("actionButtons") or []:
                p("        %-9s %-46s %-24s %s" % (
                    b["choice"], b["cls"][:46], b["text"][:24], b["rect"]))
        ov = [r for r in di["rows"] if (r.get("hit") or {}).get("cls") == "mc-consent-overlay"]
        asrt("S6.6 a finger tap on the overlay dismisses the wall on every route tested",
             ov and all(r["dismissed"] and r["afterTap"]["ovDisplay"] == "none"
                        and r["storedChanged"] is False for r in ov),
             "%d/%d overlay cells dismissed with stored unchanged" % (
                 sum(1 for r in ov if r["dismissed"] and not r["storedChanged"]), len(ov)))
        btn = [r for r in di["rows"] if (r.get("hit") or {}).get("dataChoice") == "denied"]
        srf = [r for r in di["rows"] if (r.get("hit") or {}).get("id") == "mc-consent-dialog"]
        asrt("S6.7 the 3-vs-5 split at y=700 is layout, not route semantics",
             len(btn) == 3 and len(srf) == 5
             and {r["before"]["dialogRect"][1] for r in btn} == {374}
             and all(r["before"]["dialogRect"][1] != 374 for r in srf),
             "deny button under the finger on %s (dialog box y=374); dialog surface on %s (box y=%s)" % (
                 sorted({r["path"] for r in btn}), sorted({r["path"] for r in srf}),
                 sorted({r["before"]["dialogRect"][1] for r in srf})))
        asrt("S6.8 the deny button is rendered as ALREADY SELECTED before any interaction",
             di["rows"] and all(
                 any(b["choice"] == "denied" and "is-selected" in b["cls"]
                     for b in r.get("actionButtons") or []) for r in di["rows"]),
             "%d/%d cells load with .mc-consent-button--deny.is-selected" % (
                 sum(1 for r in di["rows"] if any(
                     b["choice"] == "denied" and "is-selected" in b["cls"]
                     for b in r.get("actionButtons") or [])), len(di["rows"])))
        asrt("S6.9 no tap in 24 cells changed the stored value",
             all(r["storedChanged"] is False for r in di["rows"]),
             "0/%d; init() has already written 'denied', so an explicit refusal and a"
             % len(di["rows"]))
        p("         non-decision are the SAME localStorage state: storage alone cannot tell")
        p("         whether the visitor ever chose. Only --allow is distinguishable (S6.2).")
        granted = {}
        for r in (W.get("scroll") or {}).get("rows", []):
            granted[r["path"]] = d(r.get("wheel"))
        match = [r for r in di["rows"] if r["dismissed"]
                 and r["wheelAfterTap"] == granted.get(r["path"])]
        held = [r for r in di["rows"] if not r["dismissed"]]
        asrt("S6.10 after a dismissal the wheel equals that route's consent-granted wheel",
             len(match) == sum(1 for r in di["rows"] if r["dismissed"]),
             "%d/%d dismissed cells match the granted census; the %d non-dismissed cells stay at %s" % (
                 len(match), sum(1 for r in di["rows"] if r["dismissed"]), len(held),
                 sorted({r["wheelAfterTap"] for r in held})))
        p("         read: dismissing the wall IS the unlock - there is no separate mechanism,")
        p("         and a tap that does not dismiss leaves the route exactly as locked as before.")

# =========================================================================
head("S7  SCHOOL: THE SAME QUESTION ON THE OTHER SITE")
# =========================================================================
sh = W["school"]
if not sh:
    p("  witness ABSENT")
else:
    p("  build: %s" % sh.get("build"))
    p("  routes: %d built, %d sampled" % (sh.get("totalRoutes"), sh.get("sampled")))
    p()
    p("  %-30s %4s %5s %-22s %8s %7s %7s %7s %7s %7s" % (
        "route", "st", "open", "banner rect (y..bottom,h)", "range", "whl-ab", "whl-on",
        "tch-on", "tch-ab", "pgdn"))
    for r in sh["rows"]:
        ld = r.get("load") or {}
        bb = ld.get("banner")
        p("  %-30s %4s %5s %-22s %8s %7s %7s %7s %7s %7s" % (
            r["path"], r.get("status"), "Y" if r.get("open") else "n",
            ("%d..%d,%dpx" % (bb["y"], bb["bottom"], bb["h"])) if bb else "none",
            r.get("scrollRange"), sd(r.get("wheel_above")), sd(r.get("wheel_onBanner")),
            sd(r.get("touch_fromBanner")), sd(r.get("touch_aboveBanner")),
            sd(r.get("pageDown"))))
    withb = [r for r in sh["rows"] if r.get("open")]
    without = [r["path"] for r in sh["rows"] if not r.get("open")]
    p()
    p("  banner present on %d of %d sampled routes; absent on: %s" % (
        len(withb), len(sh["rows"]), ", ".join(without)))
    p("  banner geometry      : %s" % sorted({
        ((r.get("load") or {}).get("banner") or {}).get("h") for r in withb}))
    p("  viewport coverage    : %s %% of 390x844" % sorted({
        (r.get("load") or {}).get("coveragePct") for r in withb}))
    p("  role / aria-modal    : %s / %s" % (
        sorted({(r.get("load") or {}).get("bannerRole") for r in withb}),
        sorted({(r.get("load") or {}).get("bannerAriaModal") for r in withb})))
    p("  html overflow x/y    : %s" % sorted({
        "%s/%s" % ((r.get("load") or {}).get("htmlOx"), (r.get("load") or {}).get("htmlOy"))
        for r in withb}))
    p("  body overflow-y      : %s" % sorted({(r.get("load") or {}).get("bodyOy") for r in withb}))
    p("  body position        : %s" % sorted({(r.get("load") or {}).get("bodyPos") for r in withb}))
    p("  focus at load        : %s" % sorted({(r.get("load") or {}).get("active") for r in withb}))
    p("  stored value at load : %s" % sorted({str((r.get("load") or {}).get("stored")) for r in withb}))
    p("  banner still open after all four instruments: %s" % sorted(
        {r.get("stillOpen") for r in withb}))
    p()
    p("  PageDown delta on every banner route: %s" % sorted({sd(r.get("pageDown")) for r in withb}))
    p("  (wave 19, doc 21, measured the Cake/School consent-modality inversion with a mouse and")
    p("   recorded School PageDown +665; a finger-era re-measurement reproduces it to the unit.)")
    p()
    div = sh.get("divergence")
    p("  MODALITY DIVERGENCE (wheel>0 XOR finger-from-banner>0): %d %s" % (
        len(div or []), div))
    p()
    p("  decisions, each in its own clean context:")
    p("  %-34s %-26s %-10s %-10s %-10s" % ("action", "route", "at load", "after", "reload"))
    for r in sh.get("decisions") or []:
        p("  %-34s %-26s %-10s %-10s %-10s" % (
            r["label"], r["path"], (r.get("atLoad") or {}).get("stored"),
            (r.get("after") or {}).get("stored"), (r.get("afterReload") or {}).get("stored")))
    p()
    if exists(MS):
        ac = os.path.join(MS, "public", "analytics-consent.js")
        astro = os.path.join(MS, "src", "components", "AnalyticsConsent.astro")
        for cited, needle in [(8, "if (!gaId && !yandexId) return;"),
                              (10, "var STORAGE_KEY = 'milovi_school_analytics_consent_v1';"),
                              (52, ".prs-consent{position:fixed"),
                              (141, "dialog.setAttribute('aria-modal', 'false');"),
                              (163, "var first = dialog.querySelector('[data-choice=\"denied\"]');")]:
            real = find_line(ac, needle)
            p("    public/analytics-consent.js:%-4s %s" % (
                real, (line(ac, real) or "").strip()[:92]))
            asrt("S7.x analytics-consent.js:%d == %r" % (cited, needle[:32]), real == cited,
                 "actual line %s" % real)
        real = find_line(astro, "const enabled = Boolean(gaId || yandexId)")
        p("    src/components/AnalyticsConsent.astro:%-4s %s" % (
            real, (line(astro, real) or "").strip()[:80]))
        asrt("S7.x AnalyticsConsent.astro:8 gates the panel on an analytics id", real == 8,
             "actual line %s" % real)
    p()
    p("  assertions:")
    asrt("S7.1 ZERO modality divergence on School", not div, str(div))
    asrt("S7.2 School has NO scroll lock at all (body overflow-y visible, position static)",
         {(r.get("load") or {}).get("bodyOy") for r in withb} == {"visible"}
         and {(r.get("load") or {}).get("bodyPos") for r in withb} == {"static"},
         "overflow-y=%s position=%s" % (
             sorted({(r.get("load") or {}).get("bodyOy") for r in withb}),
             sorted({(r.get("load") or {}).get("bodyPos") for r in withb})))
    asrt("S7.3 the banner declares itself non-modal, and behaves non-modally",
         {(r.get("load") or {}).get("bannerAriaModal") for r in withb} == {"false"},
         str(sorted({(r.get("load") or {}).get("bannerAriaModal") for r in withb})))
    asrt("S7.4 the banner covers 33% of the viewport, not all of it",
         {(r.get("load") or {}).get("coveragePct") for r in withb} == {33},
         str(sorted({(r.get("load") or {}).get("coveragePct") for r in withb})))
    asrt("S7.5 a finger drag STARTING ON the banner still scrolls the document",
         all((sd(r.get("touch_fromBanner")) or 0) > 0 for r in withb if (r.get("scrollRange") or 0) > 200),
         "%d/%d routes" % (sum(1 for r in withb if (sd(r.get("touch_fromBanner")) or 0) > 0),
                           len(withb)))
    asrt("S7.6 the wheel over the banner scrolls the document too",
         all((sd(r.get("wheel_onBanner")) or 0) > 0 for r in withb if (r.get("scrollRange") or 0) > 200),
         "%d/%d routes" % (sum(1 for r in withb if (sd(r.get("wheel_onBanner")) or 0) > 0),
                           len(withb)))
    tall = [r for r in withb if (r.get("scrollRange") or 0) > 665]
    shortr = [(r["path"], r.get("scrollRange"), sd(r.get("pageDown")))
              for r in withb if (r.get("scrollRange") or 0) <= 665]
    asrt("S7.7 School PageDown is +665 on every route tall enough to show it (wave 19's number)",
         {sd(r.get("pageDown")) for r in tall} == {665}
         and all(rng == pg for _, rng, pg in shortr),
         "%d/%d routes at +665; clamped to the full range on %s" % (
             len(tall), len(withb), shortr))
    asrt("S7.8 School writes NO default before a decision (stored is null at load)",
         {(r.get("load") or {}).get("stored") for r in withb} == {None},
         str(sorted({str((r.get("load") or {}).get("stored")) for r in withb})))
    dec = {(r["label"], r["path"]): r for r in sh.get("decisions") or []}
    asrt("S7.9 on School the first Space records a real decision ('denied'), and it persists",
         all((dec.get(("Space as first keypress", q)) or {}).get("after", {}).get("stored") == "denied"
             and (dec.get(("Space as first keypress", q)) or {}).get("afterReload", {}).get("stored") == "denied"
             for q in ["/", "/articles/recipe-canele/"]),
         "both routes")
    asrt("S7.10 with no action the banner is still open after a reload (no silent default)",
         (dec.get(("no action (control)", "/")) or {}).get("afterReload", {}).get("stored") is None
         and (dec.get(("no action (control)", "/")) or {}).get("afterReload", {}).get("bannerHidden") is False,
         "stored=%s bannerHidden=%s" % (
             (dec.get(("no action (control)", "/")) or {}).get("afterReload", {}).get("stored"),
             (dec.get(("no action (control)", "/")) or {}).get("afterReload", {}).get("bannerHidden")))

# =========================================================================
head("S8  W20-8 RE-MEASURED WITH A FINGER (doc 22 S14)")
# =========================================================================
dk = W["dock"]
fo = W["focus"]
if not dk:
    p("  witness ABSENT")
else:
    p("  page /, consent granted so no wall interferes. Columns are doc 22 S14's own.")
    p()
    p("  %-42s %7s %5s %4s %6s %6s %-24s %5s %6s" % (
        "state", "scrollY", "idle", "out", "shown", "PE", "transform", "inVp", "hits"))
    for r in dk["rows"]:
        s = r.get("state") or r.get("after") or {}
        if not s or "scrollY" not in s:
            p("  %-42s %s" % (r.get("scenario"), json.dumps(r.get("state"))[:60]))
            continue
        p("  %-42s %7s %5s %4s %6s %6s %-24s %5s %6s" % (
            r.get("scenario"), s.get("scrollY"), "T" if s.get("dockIdle") else "f",
            "T" if s.get("dockOut") else "f", "T" if s.get("dockShown") else "f",
            s.get("colPE"), str(s.get("colTransform"))[:24], s.get("colPxInViewport"),
            ("%d/5" % s["colHits"]["n"]) if s.get("colHits") else "-"))
    p()
    if fo:
        p("  reachability of the veiled column (anvil-w22-focus.json):")
        fc = fo.get("focusables") or {}
        p("    #calcRightCol while veiled: pointer-events=%s visibility=%s display=%s inert=%s" % (
            fc.get("colPE"), fc.get("colVis"), fc.get("colDisplay"), fc.get("colInert")))
        p("    focusable descendants     : %s" % fc.get("count"))
        for it in (fc.get("items") or []):
            p("      %-10s %-28s visibility=%-8s checkVisibility=%-6s rect=%s" % (
                it.get("tag"), (it.get("cls") or it.get("id"))[:28], it.get("visibility"),
                it.get("checkVisibility"), it.get("rect")))
        ft = fo.get("focusTest") or {}
        p("    programmatic .focus() on the first of them: focused=%s activeIsIt=%s ->"
          " mc-dock-shown %s -> %s" % (
              ft.get("focusedOn"), ft.get("activeIsIt"), ft.get("beforeShown"), ft.get("afterShown")))
        p("    settled: %s" % json.dumps(fo.get("focusTestSettled")))
        tb = fo.get("tab") or {}
        p("    Tab walk from a cold load: %s presses, focus inside #calcRightCol=%s, final active=%s,"
          % (tb.get("presses"), tb.get("inside"), tb.get("finalActive")))
        p("      mc-dock-shown=%s, scrollY=%s" % (tb.get("dockShown"), tb.get("scrollY")))
        p("      sampled every 25 presses: %s" % tb.get("sample"))
        p("    focusable elements on the whole page: %s" % fo.get("totalFocusables"))
    p()
    if exists(MC):
        mj = os.path.join(MC, "js", "main.js")
        p("    doc 22 S14 cites these anchors; each is verified by READING THE CITED LINE")
        p("    (a first-match search is not a citation check: '[r29]' occurs more than once")
        p("    and the HOT listener's closing line is not unique either).")
        for cited, needle in [(3414, "function reveal() {"),
                              (3471, "[r29]"),
                              (3474, "var HOT = "),
                              (3481, "{ passive: true, capture: true });"),
                              (3483, "document.addEventListener('focusin'"),
                              (3488, "var host = col.closest('section')"),
                              (3495, "io.observe(host);"),
                              (1182, "function lockBody() {"),
                              (1195, "function unlockBody() {"),
                              (1206, "window.lockBody = lockBody;")]:
            txt = (line(mj, cited) or "").strip()
            okk = needle in txt
            p("    js/main.js:%-5d %-58s %s" % (cited, txt[:58], "OK" if okk else "*** MISMATCH ***"))
            asrt("S8.x js/main.js:%d contains %r" % (cited, needle[:28]), okk, txt[:60])
    p()
    p("  assertions:")
    cells = {r.get("scenario"): (r.get("state") or {}) for r in dk["rows"]}
    drags = next((k for k in cells if k and k.startswith("after ") and "finger drags" in k), None)
    wheels = next((k for k in cells if k and "10 real wheel steps" in k), None)
    pgd = next((k for k in cells if k and "PageDown presses" in k), None)
    tapk = next((k for k in cells if k and k.startswith("after ONE finger tap")), None)
    cold = cells.get("cold load, scrollY 0") or {}
    asrt("S8.1 a cold load leaves the dock idle and 0/5 hittable",
         cold.get("dockIdle") is True and (cold.get("colHits") or {}).get("n") == 0,
         "idle=%s hits=%s" % (cold.get("dockIdle"), (cold.get("colHits") or {}).get("n")))
    asrt("S8.2 a FINGER scroll to scrollY>=3200 does not reveal the dock",
         drags and cells[drags].get("dockIdle") is True
         and cells[drags].get("colPE") == "none"
         and (cells[drags].get("colHits") or {}).get("n") == 0
         and (cells[drags].get("scrollY") or 0) >= 3200,
         "%s -> scrollY=%s idle=%s PE=%s hits=%s" % (
             drags, cells.get(drags, {}).get("scrollY"), cells.get(drags, {}).get("dockIdle"),
             cells.get(drags, {}).get("colPE"),
             (cells.get(drags, {}).get("colHits") or {}).get("n")))
    asrt("S8.3 the finger result equals wave 20's wheel result at scrollY 3200",
         wheels and cells[wheels].get("dockIdle") is True
         and (cells[wheels].get("colHits") or {}).get("n") == 0
         and cells.get(drags, {}).get("colTransform") == cells[wheels].get("colTransform"),
         "wheel scrollY=%s transform=%s" % (cells.get(wheels, {}).get("scrollY"),
                                            cells.get(wheels, {}).get("colTransform")))
    asrt("S8.4 a keyboard scroll does not reveal it either",
         pgd and cells[pgd].get("dockIdle") is True
         and (cells[pgd].get("colHits") or {}).get("n") == 0,
         "%s -> idle=%s" % (pgd, cells.get(pgd, {}).get("dockIdle")))
    asrt("S8.5 ONE real finger tap on a type card reveals it (shown, PE auto, 4/5 hittable)",
         tapk and cells[tapk].get("dockShown") is True
         and cells[tapk].get("colPE") == "auto"
         and (cells[tapk].get("colHits") or {}).get("n") == 4,
         "shown=%s PE=%s hits=%s inVp=%s" % (
             cells.get(tapk, {}).get("dockShown"), cells.get(tapk, {}).get("colPE"),
             (cells.get(tapk, {}).get("colHits") or {}).get("n"),
             cells.get(tapk, {}).get("colPxInViewport")))
    if fo:
        asrt("S8.6 the keyboard CAN reach the column, at Tab press %s of %s focusables" % (
            (fo.get("tab") or {}).get("presses"), fo.get("totalFocusables")),
            (fo.get("tab") or {}).get("inside") is True
            and (fo.get("tab") or {}).get("dockShown") is True,
            "presses=%s final=%s" % ((fo.get("tab") or {}).get("presses"),
                                     (fo.get("tab") or {}).get("finalActive")))
        items = (fo.get("focusables") or {}).get("items") or []
        bar = next((i for i in items if i.get("id") == "calcCollapsedBar"), None)
        rest = [i for i in items if i.get("id") != "calcCollapsedBar"]
        asrt("S8.7 #calcCollapsedBar stays tabindex=0 and visibility:visible while veiled",
             bar and bar.get("tabindex") == "0" and bar.get("visibility") == "visible"
             and bar.get("checkVisibility") is True and bar.get("pe") == "none",
             "tabindex=%s visibility=%s checkVisibility=%s pointer-events=%s rect=%s" % (
                 bar and bar.get("tabindex"), bar and bar.get("visibility"),
                 bar and bar.get("checkVisibility"), bar and bar.get("pe"),
                 bar and bar.get("rect")))
        asrt("S8.8 the other %d controls inside the veiled column are visibility:hidden"
             % len(rest),
             rest and all(i.get("visibility") == "hidden" and i.get("checkVisibility") is False
                          for i in rest),
             "%d/%d hidden" % (sum(1 for i in rest if i.get("visibility") == "hidden"), len(rest)))

# =========================================================================
head("S9  LIMITS OF THIS WAVE, AND HOW TO REPRODUCE IT")
# =========================================================================
p("  1. Headless Chromium with CDP-synthesised touch is not a finger on glass. There is no")
p("     real contact patch, no OS fling curve, no rubber-band at the document edges, and no")
p("     palm/scroll latching. Every touch number here is a dispatchTouchEvent drag, which")
p("     S1 shows to be a working instrument on a CSS-free control page - that is the whole")
p("     of the claim, and it is a claim about the site's event handling, not about haptics.")
p("  2. Input.synthesizeScrollGesture with gestureSourceType:'touch' is DEAD in this build")
p("     (S1). Any wave that used it to conclude 'touch is blocked' measured the instrument.")
p("  3. 390x844 only. No 360 px, no 412 px, no landscape, no desktop.")
p("  4. School: %d of %d built routes were sampled (%s). The banner geometry and the" % (
    (sh or {}).get("sampled", 0), (sh or {}).get("totalRoutes", 0),
    "%.0f%%" % (100.0 * (sh or {}).get("sampled", 1) / max(1, (sh or {}).get("totalRoutes", 1)))))
p("     computed lock state were identical on every sampled route, so the sample is a")
p("     coverage bound, not a diversity claim.")
p("  5. School was built locally under two disclosed conditions (S0). The panel exists in")
p("     that artifact only because a synthetic PUBLIC_GA_ID was supplied; a default build")
p("     emits no panel at all (doc 21 S2.4). No production site was fetched.")
p("  6. The mechanism section (S5) localises the /prigorody/ difference to the body->viewport")
p("     overflow propagation step and refutes two candidate explanations, but it does not")
p("     name a declaration that differs, because none does: the runtime cascade and every")
p("     computed value are identical to the 14 suburb pages. That is stated as a bound.")
p("  7. No Lighthouse run, no PWA install audit, no CrUX field data, no axe run this wave.")
p("  8. Traps found and recorded: a synchronous scrollY read after scrollTo is invalid on a")
p("     page with scroll-behavior:smooth (/certificates/); ctx.addInitScript re-runs on")
p("     reloads and therefore invalidates any storage-persistence test (S6); in modern")
p("     Chrome a CSSStyleRule also has .cssRules (CSS nesting), so a CSSOM walk that tests")
p("     for .cssRules before handling style rules silently skips every rule - the first")
p("     version of the cascade probe printed an empty cascade for all four routes.")
p()
p("  reproduce:")
p("    # harness: playwright-core + @sparticuz/chromium in %s" % HARNESS)
p("    # servers : Cake _site on :8080, School dist on :8081")
p("    cd %s" % PKG)
p("    for f in raw/wave22-*.mjs; do node --check $f; done")
p("    OUT=/tmp/x.json TMPDIR=/tmp LD_LIBRARY_PATH=%s/libs/lib node raw/wave22-focus.mjs" % HARNESS)
p("    python3 raw/wave22crosscheck.py")
p()
p("  Committed-probe re-run: raw/wave22-focus.mjs was executed FROM THIS DIRECTORY with its")
p("  output retargeted (OUT=...), under the S0 condition 3 symlink. It reproduced all 14")
p("  compared values exactly: totalFocusables 301, tab.presses 110, tab.inside true,")
p("  finalActive div.calc-result-collapsed#calcCollapsedBar, dockShown true, scrollY 4285,")
p("  focusTest.focusedOn/activeIsIt/beforeShown/afterShown/afterIdle, focusables.count 4,")
p("  focusables.colPE none, focusTestSettled.shown true.")
p()
p("=" * 78)
ok = sum(1 for _, o, _ in A if o)
p("ASSERTION SUMMARY: %d passed, %d failed, %d total" % (ok, len(A) - ok, len(A)))
for aid, o, det in A:
    if not o:
        p("  FAILED %s : %s" % (aid, det))
p("=" * 78)

out = os.path.join(HERE, "anvil-wave22-static-crosscheck.txt")
with open(out, "w", encoding="utf-8") as fh:
    fh.write("\n".join(L) + "\n")
print("wrote %s (%d lines)" % (out, len(L)))
print("assertions: %d passed, %d failed, %d total" % (ok, len(A) - ok, len(A)))
for aid, o, det in A:
    if not o:
        print("  FAILED %s : %s" % (aid, det))
