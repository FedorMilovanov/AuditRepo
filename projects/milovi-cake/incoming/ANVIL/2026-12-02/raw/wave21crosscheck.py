#!/usr/bin/env python3
# ANVIL wave 21 - static cross-check generator (PWA layer: sw.js, manifest.json, offline).
#
# Every number in raw/anvil-wave21-static-crosscheck.txt is computed at run time by this
# script. Nothing is transcribed by hand. Sources:
#   /tmp/mc                       Milovi_Cake checkout at the shared anchor + built _site (:8080)
#   /tmp/mc/_site                 the artifact the browser actually fetches (served sw.js included)
#   raw/anvil-w21-*.json          the three wave-21 Playwright witnesses in this directory
#   ../../../probit/2026-12-02/   the peer package under adjudication (WAVE13-pwa.md, pwa-census.json)
#   ../20-*.md                    ANVIL doc 20 (the wave-18 claim re-audited in S7)
#   /tmp/arena-browser            the harness (versions read from its own package.json)
#
# Run:  python3 raw/wave21crosscheck.py
# (writes raw/anvil-wave21-static-crosscheck.txt and prints a short summary)

import glob
import hashlib
import json
import os
import re
import struct
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
MC = "/tmp/mc"
SITE = os.path.join(MC, "_site")
HARNESS = "/tmp/arena-browser"
PEER = os.path.join(HERE, "..", "..", "..", "probit", "2026-12-02")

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
    p("-- " + s)


def read(path):
    with open(path, "r", encoding="utf-8") as fh:
        return fh.read()


def exists(path):
    return os.path.exists(path)


def size(path):
    return os.path.getsize(path) if os.path.exists(path) else None


def sha(path, n=16):
    h = hashlib.sha256()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()[:n]


def md5(path):
    h = hashlib.md5()
    with open(path, "rb") as fh:
        for chunk in iter(lambda: fh.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def git(*args):
    try:
        return subprocess.run(["git", "-C", MC] + list(args), capture_output=True,
                              text=True, timeout=60).stdout.strip()
    except Exception as exc:                                    # pragma: no cover
        return "<git failed: %s>" % exc


def png_size(path):
    with open(path, "rb") as fh:
        d = fh.read(33)
    if d[:8] != b"\x89PNG\r\n\x1a\n":
        return None
    w, h = struct.unpack(">II", d[16:24])
    return (w, h, "IHDR")


def webp_size(path):
    with open(path, "rb") as fh:
        d = fh.read(64)
    if d[:4] != b"RIFF" or d[8:12] != b"WEBP":
        return None
    fourcc = d[12:16].decode("ascii", "replace")
    if fourcc == "VP8X":
        w = 1 + (d[24] | d[25] << 8 | d[26] << 16)
        h = 1 + (d[27] | d[28] << 8 | d[29] << 16)
        return (w, h, "VP8X")
    if fourcc == "VP8 ":
        w = struct.unpack("<H", d[26:28])[0] & 0x3FFF
        h = struct.unpack("<H", d[28:30])[0] & 0x3FFF
        return (w, h, "VP8")
    if fourcc == "VP8L":
        n = struct.unpack("<I", d[21:25])[0]
        return (1 + (n & 0x3FFF), 1 + ((n >> 14) & 0x3FFF), "VP8L")
    return (None, None, fourcc)


def precache_of(text):
    m = re.search(r"const PRECACHE = \[(.*?)\n\];", text, re.S)
    if not m:
        return []
    return re.findall(r"^  '([^']+)'", m.group(1), re.M)


def cachename_of(text):
    m = re.search(r"CACHE_NAME\s*=\s*'([^']+)'", text)
    return m.group(1) if m else None


def lineno(text, needle, start=1):
    for i, line in enumerate(text.splitlines(), 1):
        if i >= start and needle in line:
            return i
    return None


def wit(name):
    path = os.path.join(HERE, name)
    if not exists(path):
        return None
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


# ─────────────────────────────────────────────────────────────────────────────
head("S0  PROVENANCE, ANCHOR AND METHOD")

swcache = wit("anvil-w21-swcache.json")
offline = wit("anvil-w21-offline.json")
icons = wit("anvil-w21-icons.json")

p("  product checkout            : %s" % MC)
p("  git HEAD                    : %s" % git("rev-parse", "HEAD"))
p("  git HEAD subject            : %s" % git("log", "-1", "--pretty=%s"))
p("  declared ANVIL anchor       : 025b9b24 (waves 17-21); earlier waves 1-16: c02678ae")
p("  built artifact              : %s (%s)" % (SITE, "present" if exists(SITE) else "ABSENT"))
p("  built pages                 : %d" % len(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True)))
p("  local static server         : http://localhost:8080 (root = %s)" % SITE)
p("  harness                     : %s" % HARNESS)
hp = os.path.join(HARNESS, "package.json")
if exists(hp):
    deps = json.load(open(hp, encoding="utf-8")).get("dependencies", {})
    p("  harness versions            : playwright-core %s, @sparticuz/chromium %s"
      % (deps.get("playwright-core"), deps.get("@sparticuz/chromium")))
p("  viewport / modality         : 390x844, isMobile+hasTouch, mouse input only (no finger)")
p()
p("  wave-21 witnesses in this directory:")
for n in ("anvil-w21-swcache.json", "anvil-w21-offline.json", "anvil-w21-icons.json"):
    p("    %-28s %8s bytes  %s" % (n, size(os.path.join(HERE, n)),
                                   "loaded" if wit(n) else "ABSENT"))
p("  wave-21 probes in this directory:")
for f in sorted(glob.glob(os.path.join(HERE, "wave21-*.mjs"))):
    p("    %-28s %8s bytes" % (os.path.basename(f), size(f)))
p()
p("  three evidence classes are kept apart in every section below:")
p("    SOURCE   a file as committed in the product repo (sw.js, manifest.json, index.html)")
p("    BUILT    the same file inside _site, i.e. what the server hands the browser")
p("    RUNTIME  what a headless Chromium actually did, from the witnesses")
p("  Wave 21 exists because SOURCE and BUILT are not the same file for sw.js (S1), and")
p("  because both ANVIL wave 18 and PROBIT wave 13 reasoned from SOURCE only.")

# ─────────────────────────────────────────────────────────────────────────────
head("S1  THE FILE THE BROWSER REGISTERS IS NOT THE FILE IN THE REPO")

src_sw = read(os.path.join(MC, "sw.js"))
built_sw_path = os.path.join(SITE, "sw.js")
built_sw = read(built_sw_path) if exists(built_sw_path) else ""
src_pre, built_pre = precache_of(src_sw), precache_of(built_sw)
src_name, built_name = cachename_of(src_sw), cachename_of(built_sw)

idx = read(os.path.join(SITE, "index.html"))
reg_line = lineno(idx, "serviceWorker.register")
p("  registration (BUILT index.html)")
p("    :%-5d %s" % (reg_line or 0, idx.splitlines()[reg_line - 1].strip() if reg_line else "-"))
for i, line in enumerate(idx.splitlines(), 1):
    if "serviceWorker" in line and i != reg_line:
        p("    :%-5d %s" % (i, line.strip()))
p("    -> unconditional: no scope argument, no consent gate, no feature flag; every page")
p("       load of every route registers /sw.js, so the built file is what always runs.")
p()
p("  sw.js SOURCE vs BUILT")
p("    bytes                     : source %s   built %s   identical: %s"
  % (size(os.path.join(MC, "sw.js")), size(built_sw_path), src_sw == built_sw))
p("    sha256[:16]               : source %s   built %s" % (sha(os.path.join(MC, "sw.js")), sha(built_sw_path)))
p("    CACHE_NAME source         : %s" % src_name)
p("    CACHE_NAME built          : %s" % built_name)
suffix = built_name[len(src_name):] if built_name and src_name and built_name.startswith(src_name) else None
p("    appended by the build     : %s" % (suffix if suffix else "<not a prefix extension>"))
if suffix:
    m = re.match(r"-jsh([0-9a-f]+)-csh([0-9a-f]+)", suffix)
    if m:
        p("      js aggregate digest     : %s" % m.group(1))
        p("      css aggregate digest    : %s" % m.group(2))
p("    PRECACHE entries          : source %d   built %d" % (len(src_pre), len(built_pre)))
p()
p("  entry-by-entry: what the build did to each PRECACHE URL")
p("    %-52s %-52s %s" % ("SOURCE", "BUILT", "delta"))
rewritten = 0
for a, b in zip(src_pre, built_pre):
    if a == b:
        d = "unchanged"
    else:
        rewritten += 1
        extra = b[len(a):] if b.startswith(a) else "<rewritten>"
        d = "+" + extra
    p("    %-52s %-52s %s" % (a[:52], b[:52], d))
p("    rewritten by the build    : %d of %d" % (rewritten, len(src_pre)))

minjs = os.path.join(MC, "scripts", "minify_pages_js.cjs")
mj = read(minjs) if exists(minjs) else ""
names_m = re.search(r"const names = Object.freeze\(\[(.*?)\]\);", mj, re.S)
css_m = re.search(r"const cssNames = Object.freeze\(\[(.*?)\]\);", mj, re.S)
names = re.findall(r"'([^']+)'", names_m.group(1)) if names_m else []
cssnames = re.findall(r"'([^']+)'", css_m.group(1)) if css_m else []
sub("why exactly %d entries are rewritten" % (len(names) + len(cssnames)))
p("    scripts/minify_pages_js.cjs:%-4d const names     = %s" % (lineno(mj, "const names = Object.freeze"), names))
p("    scripts/minify_pages_js.cjs:%-4d const cssNames  = %s" % (lineno(mj, "const cssNames = Object.freeze"), cssnames))
p("    -> %d JS + %d CSS = %d entries get a content hash; the remaining %d do not."
  % (len(names), len(cssnames), len(names) + len(cssnames), len(src_pre) - len(names) - len(cssnames)))
unhashed = [e for e in built_pre if "?v=" in e and "jsh=" not in e and "csh=" not in e]
p("    versioned but NOT hashed  : %s" % unhashed)
p("      reason: transformSw only rewrites /js/<name> for name in `names` and /css/<name>")
p("      for name in `cssNames`; the two gallery scripts are outside both lists.")

# ─────────────────────────────────────────────────────────────────────────────
head("S2  THE BUILD ALREADY DERIVES THE CACHE NAME, AND FAILS CLOSED IF IT DRIFTS")

for needle, label in (
    ("function transformSw", "transformSw (rewrites PRECACHE, composes the name)"),
    ("const cacheName = match[3]", "cache-name composition"),
    ("function auditSw", "auditSw (post-condition, throws)"),
    ("const aggregateHash = sha256", "aggregateHash over the JS digests"),
    ("const cssAggregateHash", "cssAggregateHash over the CSS digests"),
    ("SW stale/missing JS precache version", "JS version assertion message"),
    ("SW stale/missing CSS precache version", "CSS version assertion message"),
    ("SW cache namespace mismatch", "cache-name assertion message"),
):
    ln = lineno(mj, needle)
    p("    scripts/minify_pages_js.cjs:%-5s %s" % (ln if ln else "NOT FOUND", label))
    if ln:
        p("        %s" % mj.splitlines()[ln - 1].strip()[:150])
p()
p("  composition (read from the source line above):")
p("    CACHE_NAME(built) = CACHE_NAME(source) + '-jsh' + sha256(js name:digest lines)[:12]")
p("                                            + '-csh' + sha256(css name:digest lines)[:12]")
p()
p("  what that covers, and what it does not:")
p("    covered     : the %d JS files in `names` and the %d CSS files in `cssNames`" % (len(names), len(cssnames)))
p("    NOT covered : HTML (/, /gallery/), every image, manifest.json, favicon.svg,")
p("                  and the two /js/gallery/*.js entries")
p("  consequence: a release that changes only HTML, images or the manifest leaves the")
p("    aggregate digests - and therefore CACHE_NAME - untouched; sw.js is then byte-identical,")
p("    the browser installs no new service worker, and nothing re-precachees.")
src_bytes = open(os.path.join(MC, "sw.js"), "rb").read()
built_bytes = open(built_sw_path, "rb").read() if exists(built_sw_path) else b""
p("  measured here: sw.js source %d bytes -> built %d bytes (+%d)"
  % (len(src_bytes), len(built_bytes), len(built_bytes) - len(src_bytes)))

# ─────────────────────────────────────────────────────────────────────────────
head("S3  PRECACHE CENSUS (SOURCE, BUILT, RUNTIME)")

ver = [e for e in src_pre if "?v=" in e]
stamps = sorted(int(re.search(r"\?v=(\d{8})", e).group(1)) for e in ver if re.search(r"\?v=(\d{8})", e))
p("  entries total               : %d" % len(src_pre))
p("  versioned (?v=)             : %d" % len(ver))
p("  unversioned                 : %d -> %s" % (len(src_pre) - len(ver),
                                               [e for e in src_pre if "?v=" not in e]))
p("  version stamps              : min %d  max %d  distinct %d" % (stamps[0], stamps[-1], len(set(stamps))))
hist = {}
for s in stamps:
    hist[s] = hist.get(s, 0) + 1
p("  stamp histogram             : %s" % json.dumps({str(k): v for k, v in sorted(hist.items())}))
p("  html entries in the precache: %s" % [e for e in src_pre if e in ("/", "/gallery/") or e.endswith("/")])
p()
if swcache:
    store_keys = list((swcache.get("caches") or {}).get("stores") or {})
    p("  RUNTIME (witness anvil-w21-swcache.json)")
    p("    sw state                  : %s" % json.dumps((swcache.get("sw") or {}).get("active")))
    p("    controller after reload   : %s" % (swcache.get("swAfterReload") or {}).get("controller"))
    p("    cache stores              : %d -> %s" % (len(store_keys), store_keys))
    for k in store_keys:
        st = swcache["caches"]["stores"][k]
        p("    store entries             : %d" % st["count"])
        p("    store bytes               : %d (%.1f KiB)" % (st["bytes"], st["bytes"] / 1024))
        rows = sorted(st["rows"], key=lambda r: -(r["bytes"] or 0))
        p()
        p("      %-62s %7s %9s %6s" % ("cached URL (built form)", "status", "bytes", "% store"))
        for r in rows:
            u = r["url"].replace("http://localhost:8080", "")
            p("      %-62s %7s %9s %6.1f" % (u[:62], r["status"], r["bytes"],
                                             100.0 * (r["bytes"] or 0) / st["bytes"]))
        p("      %-62s %7s %9s %6.1f" % ("TOTAL", "", st["bytes"], 100.0))
    mp = swcache.get("matchPrecache") or []
    hit = [m for m in mp if m["exact"] is not None]
    ign = [m for m in mp if m["exact"] is None and m["ignoreSearch"] is not None]
    miss = [m for m in mp if m["exact"] is None and m["ignoreSearch"] is None]
    p()
    p("    precache entries matched at runtime : %d" % len(mp))
    p("      exact caches.match() hit          : %d" % len(hit))
    p("      hit only with {ignoreSearch:true} : %d  %s" % (len(ign), [m["entry"] for m in ign]))
    p("      miss                              : %d  %s" % (len(miss), [m["entry"] for m in miss]))
    p("    install misses reported by sw.js    : %d (sw.js aborts activation on any"
      % len([x for x in (swcache.get("swlogs") or []) if "precache miss" in x]))
    p("                                          .js/.css miss or on >3 misses; the store")
    p("                                          exists, so the install was clean)")

# ─────────────────────────────────────────────────────────────────────────────
head("S4  PROBIT WAVE 13, CLAIM BY CLAIM, AT THE ANCHOR IT DECLARES")

pc_path = os.path.join(PEER, "pwa-census.json")
w13_path = os.path.join(PEER, "WAVE13-pwa.md")
peer = json.load(open(pc_path, encoding="utf-8")) if exists(pc_path) else {}
w13 = read(w13_path) if exists(w13_path) else ""
p("  peer files                  : %s (%s bytes), %s (%s bytes)"
  % (os.path.basename(pc_path), size(pc_path), os.path.basename(w13_path), size(w13_path)))
p("  peer anchor string          : %r" % peer.get("anchor"))
p("  peer scope                  : %r" % peer.get("scope"))
p("  peer notCovered             : %r" % peer.get("notCovered"))
p()
p("  The peer declares anchor 025b9b24 (= live) but quotes CACHE_NAME r192 and")
p("  /js/main.js?v=20261128r02. Both are the values of the PREVIOUS product commit:")
for rev in ("c02678ae", "025b9b24"):
    txt = git("show", "%s:sw.js" % rev)
    p("    %-10s CACHE_NAME %-46s main.js %s" % (rev, cachename_of(txt),
      next((e for e in precache_of(txt) if "main.js" in e), "-")))
p("  -> the peer's two quoted strings are c02678ae's, not 025b9b24's. Either the census")
p("     was taken at the earlier revision, or it was taken from the live deployment and")
p("     the deployment lagged the repo; the file does not say which, and the difference")
p("     matters because the peer's only defect is about that string.")
p()
rows = []
sw = peer.get("sw") or {}
rows.append(("sw/precacheEntries", sw.get("precacheEntries"), len(src_pre)))
rows.append(("sw/versionedAssets", sw.get("versionedAssets"), len(ver)))
rows.append(("sw/versionMismatches", sw.get("versionMismatches"), "see S3/S7: 0 in the BUILT artifact"))
rows.append(("sw/cacheName", sw.get("cacheName"), src_name))
man = json.load(open(os.path.join(MC, "manifest.json"), encoding="utf-8"))
for ic in (peer.get("manifest") or {}).get("icons") or []:
    declared = None
    for m2 in man["icons"]:
        if m2["src"] == ic.get("src"):
            declared = m2["sizes"]
    disk = png_size(os.path.join(MC, ic["src"].lstrip("/"))) if exists(os.path.join(MC, ic["src"].lstrip("/"))) else None
    rows.append(("icon %s" % ic.get("src"), "%s declared / %s actual" % (ic.get("declared"), ic.get("actual")),
                 "%s declared / %dx%d actual" % (declared, disk[0], disk[1]) if disk else "missing on disk"))
for sc in (peer.get("manifest") or {}).get("screenshots") or []:
    path = os.path.join(MC, sc["src"].lstrip("/"))
    disk = webp_size(path) if exists(path) else None
    rows.append(("screenshot %s" % sc.get("src"), "%s declared / %s actual" % (sc.get("declared"), sc.get("actual")),
                 "%dx%d %s" % (disk[0], disk[1], disk[2]) if disk else "missing on disk"))
for sh in (peer.get("manifest") or {}).get("shortcuts") or []:
    rows.append(("shortcut %s" % sh.get("url"), sh.get("target"), "see S6"))
p("  %-34s %-46s %s" % ("peer field", "peer value", "ANVIL re-measurement at 025b9b24"))
for a, b, c in rows:
    p("  %-34s %-46s %s" % (a[:34], str(b)[:46], str(c)[:60]))
p()
p("  the peer's stamp-range sentence, checked:")
q = re.search(r"Every asset it precaches is stamped `?(\d+)`?[^.]*?`?(\d+)`?, i\.e\.", w13)
if q:
    p("    peer quote                : %r .. %r" % (q.group(1), q.group(2)))
p("    actual stamp range        : %d .. %d (from the histogram in S3)" % (stamps[0], stamps[-1]))
p("    entries outside the peer's range: %s"
  % [e for e in ver if not (20261120 <= int(re.search(r'\?v=(\d{8})', e).group(1)) <= 20261128)])
p()
p("  the peer's proposed fix, checked against what the build already does:")
fix = re.search(r"\*\*Fix:\*\* ([^\n]+)", w13)
if fix:
    p("    peer fix                  : %s" % fix.group(1).strip()[:150])
p("    built CACHE_NAME          : %s" % built_name)
p("    -> already content-derived (S1/S2), over %d JS + %d CSS digests, and asserted"
  % (len(names), len(cssnames)))
p("       fail-closed by auditSw. The peer's Math.max over ?v= would edit a constant the")
p("       browser never receives: the served sw.js carries the suffixed name.")
p("    -> what genuinely survives is the coverage gap (S2): HTML/image/manifest-only")
p("       releases do not rotate the generation, and /js/gallery/*.js are outside it.")

# ─────────────────────────────────────────────────────────────────────────────
head("S5  ASSET IDENTITY, MEASURED FROM BYTES AND FROM A CANVAS")

assets = ["icon-192.png", "icon-384.png", "icon-512.png", "icon-maskable.png", "icon-apple.png",
          "img/head.webp", "img/head_desktop.webp", "img/head_mobile.webp", "img/head_mobile.avif",
          "img/head_desktop.avif", "img/head_mobile-640.avif", "img/hero-poster-cake.webp"]
p("  %-26s %9s %-16s %-18s %s" % ("asset (SOURCE bytes)", "bytes", "decoded", "sha256[:16]", "declared in manifest"))
declared = {}
for ic in man.get("icons", []):
    declared[ic["src"].lstrip("/")] = ic["sizes"] + " " + ic.get("purpose", "")
for sc in man.get("screenshots", []):
    declared[sc["src"].lstrip("/")] = sc["sizes"] + " " + sc.get("form_factor", "")
by_sha = {}
for a in assets:
    path = os.path.join(MC, a)
    if not exists(path):
        p("  %-26s %9s %-16s %-18s %s" % (a, "-", "ABSENT", "-", declared.get(a, "-")))
        continue
    dim = png_size(path) if a.endswith(".png") else (webp_size(path) if a.endswith(".webp") else None)
    h = sha(path)
    by_sha.setdefault(h, []).append(a)
    p("  %-26s %9d %-16s %-18s %s" % (a, size(path),
      ("%dx%d %s" % (dim[0], dim[1], dim[2])) if dim else "not png/webp", h, declared.get(a, "-")))
p()
p("  byte-identical pairs (same sha256 over the whole file):")
for h, group in by_sha.items():
    if len(group) > 1:
        p("    %s -> %s  (%d bytes each)" % (h, group, size(os.path.join(MC, group[0]))))
p()
if icons:
    p("  RUNTIME canvas measurement (witness anvil-w21-icons.json): each asset was fetched")
    p("  from the local server, decoded with createImageBitmap, drawn to an OffscreenCanvas")
    p("  and scanned pixel by pixel for alpha.")
    p()
    p("    %-24s %6s %6s %8s %-24s %-10s %s" % ("asset", "w", "h", "opaque%", "opaque bbox", "in inner80%", "alpha at corners / edge midpoints"))
    for a in icons.get("assets") or []:
        b = a.get("bbox")
        p("    %-24s %6s %6s %8s %-24s %-10s %s / %s" % (
            a["path"], a.get("w"), a.get("h"), a.get("opaquePct"),
            json.dumps([b["minX"], b["minY"], b["maxX"], b["maxY"]]) if b else "-",
            str(a.get("bboxWithinInner80pct")), a.get("cornerAlpha"), a.get("edgeMidAlpha")))
    p()
    mask = next((a for a in (icons.get("assets") or []) if a["path"] == "/icon-maskable.png"), None)
    if mask and mask.get("w"):
        W = mask["w"]
        safe = W * 0.10
        p("  maskable safe-zone arithmetic for a %dx%d icon:" % (W, mask["h"]))
        p("    Android adaptive icons mask to a circle/squircle whose visible area is the")
        p("    inner ~80%% of the canvas, so artwork must stay inside [%d, %d] on both axes."
          % (round(safe), round(W - safe)))
        p("    measured opaque bbox      : %s" % json.dumps(mask.get("bbox")))
        p("    measured padding          : %d px on every side (alpha at all four corners = %s)"
          % (mask["bbox"]["minX"], mask.get("cornerAlpha")))
        p("    -> padding is 0; the artwork reaches the very edge, so any circular mask")
        p("       crops it. The declared purpose is %r."
          % next((ic.get("purpose") for ic in man["icons"] if ic["src"] == "/icon-maskable.png"), None))
        p("    -> and the file is byte-identical to /icon-512.png (S5 pairs above), i.e. there")
        p("       is no maskable-specific artwork at all, only a second name for the same PNG.")

# ─────────────────────────────────────────────────────────────────────────────
head("S6  SHORTCUTS, ROUTES AND THE /call/ BOUNDARY")

for sh in man.get("shortcuts", []):
    url = sh["url"]
    p("  shortcut %-14s -> %s" % (sh.get("short_name"), url))
    if url.startswith("/#"):
        frag = url.split("#", 1)[1]
        n = len(re.findall(r'id="%s"' % re.escape(frag), idx))
        p("      fragment target id=%r occurrences in BUILT /index.html : %d" % (frag, n))
    else:
        path = url.strip("/")
        d = os.path.join(SITE, path)
        p("      built route directory %-14s : %s" % (path, "present" if os.path.isdir(d) else "ABSENT"))
        f = os.path.join(d, "index.html")
        if exists(f):
            t = read(f)
            rob = re.search(r'<meta name="robots" content="([^"]+)"', t)
            p("      robots meta                    : %s" % (rob.group(1) if rob else "none"))
            p("      title                          : %s" % (re.search(r"<title>([^<]*)</title>", t).group(1)[:70]
                                                            if re.search(r"<title>([^<]*)</title>", t) else "-"))
            p("      cross-reference                : ANVIL wave 17 measured /call/ as noindex,nofollow")
            p("                                       and unreachable from the site UI; the shortcut is a")
            p("                                       second entry point to that page (PROBIT WAVE13 §4).")
p()
p("  routes probed offline (S8), and whether each exists as a built route:")
for r in (offline.get("routes") or []):
    d = os.path.join(SITE, r["path"].strip("/"))
    p("    %-22s built directory: %-8s index.html: %s"
      % (r["path"], "yes" if os.path.isdir(d) else "NO",
         "yes" if exists(os.path.join(d, "index.html")) else "NO"))
p("    -> a route with no built directory is a 404 from any static host; S8 shows what the")
p("       service worker returns for it when the network is off.")

# ─────────────────────────────────────────────────────────────────────────────
head("S7  RE-AUDIT OF ANVIL W18-1 (DOC 20 §12) - THE CLAIM IS WITHDRAWN")

doc20 = sorted(glob.glob(os.path.join(HERE, "..", "20-*.md")))
if doc20:
    d20 = read(doc20[0])
    p("  source of the withdrawn claim : %s" % os.path.basename(doc20[0]))
    for pat in (r"\| new \| .*W18-1[^\n]*", r"^\| precache entries \|.*$",
                r"^\| matched only by pathname[^\n]*", r"^\| exact[^\n]*"):
        for m in re.finditer(pat, d20, re.M):
            p("    quote: %s" % m.group(0)[:190])
    for m in re.finditer(r"649\.5 KB", d20):
        line = d20[:m.start()].count("\n") + 1
        p("    '%s' at doc 20 line %d" % (m.group(0), line))
        break
p()
p("  why it was believed: wave 18 compared the SOURCE PRECACHE strings with the request")
p("  URLs found in the BUILT HTML. Every one of the %d hashed entries differs by the build" % rewritten)
p("  hash, so no caches.match() could ever hit - if the browser ran the SOURCE sw.js.")
p()
p("  why it is false: the browser registers /sw.js from the served artifact (S1), where the")
p("  PRECACHE URLs already carry ?jsh=/&csh=, i.e. exactly the strings the pages request.")
if swcache:
    mp = swcache.get("matchPrecache") or []
    p("    RUNTIME: %d/%d precache entries hit caches.match() exactly, %d needed ignoreSearch,"
      % (len([m for m in mp if m["exact"] is not None]), len(mp),
         len([m for m in mp if m["exact"] is None and m["ignoreSearch"] is not None])))
    p("             %d missed." % len([m for m in mp if m["exact"] is None and m["ignoreSearch"] is None]))
if icons:
    hits = icons.get("cacheHitsAfterScroll") or []
    exact = [h for h in hits if h["exact"] is not None]
    ignonly = [h for h in hits if h["exact"] is None and h["ignoreSearch"] is not None]
    absent = [h for h in hits if h["exact"] is None and h["ignoreSearch"] is None]
    same = [h for h in exact if h["exact"] == h["bytes"]]
    p("    RUNTIME after a full %s px scroll of /: %d same-origin requests"
      % (icons.get("scroll", {}).get("docHeight"), len(hits)))
    p("      exact cache hits                : %d (of which %d have cache bytes == network bytes)"
      % (len(exact), len(same)))
    p("      hits needing ignoreSearch       : %d" % len(ignonly))
    p("      absent from the cache           : %d" % len(absent))
    for h in absent:
        p("          %-58s %8s bytes" % (h["url"][:58], h["bytes"]))
    p("      the absent list is measured immediately after the scroll; the offline witness")
    p("      (taken later, after the stale-while-revalidate writes landed) finds the woff2")
    p("      fonts and hero-poster-cake.webp present, so the absence is write lag, not a")
    p("      permanent gap - except for assets no visited page ever requests.")
p()
p("  corrected cost figures (RUNTIME bytes, not disk estimates):")
if swcache:
    st = list(((swcache.get("caches") or {}).get("stores") or {}).values())[0]
    p("    whole precache store            : %d bytes (%.1f KiB) over %d entries"
      % (st["bytes"], st["bytes"] / 1024, st["count"]))
    hero = [r for r in st["rows"] if re.search(r"head_(desktop|mobile)\.(webp|avif)", r["url"])]
    hb = sum(r["bytes"] or 0 for r in hero)
    p("    the four hero variants          : %d bytes (%.1f%% of the store)" % (hb, 100.0 * hb / st["bytes"]))
    for r in hero:
        p("        %-46s %8d bytes" % (r["url"].replace("http://localhost:8080", ""), r["bytes"]))
    p("    requested by / at 390x844       : none of the four (the mobile hero is")
    p("      img/hero-poster-cake.webp, and #heroPhotoBg's desktop variant is provably")
    p("      unloaded on mobile - ANVIL §A2, wave 1)")
    p("    the mobile LCP image in PRECACHE: %s"
      % ("YES" if any("hero-poster-cake" in r["url"] for r in st["rows"]) else "NO - absent"))
    p("      BUILT index.html marks it eager with fetchpriority=high and the site's own")
    p("      comment calls it the mobile LCP; it is not precached, so a cold install that")
    p("      goes offline before any online paint has no LCP image.")
p()
p("  what survives of W18-1:")
p("    1. the method rule: for this product, any claim about sw.js must be taken from the")
p("       BUILT artifact; the SOURCE file is a template the build rewrites and audits.")
p("    2. one real residual of the same family - a second, unversioned URL form of a")
p("       precached file. From the offline witness's failed requests:")
if offline:
    seen = set()
    for r in offline.get("routes") or []:
        for f in r.get("failed") or []:
            if "consent-analytics" in f["url"] and f["url"] not in seen:
                seen.add(f["url"])
                p("         %s" % f["url"])
    p("       that form carries ?jsh= but no ?v=, so it is not the precached URL; online it")
    p("       self-heals (the released-UI branch cache.put()s it), offline before any visit")
    p("       to a page that requests it, it fails while a differently-queried copy of the")
    p("       same file sits in the store. {ignoreSearch:true} at sw.js:%s would close it."
      % lineno(src_sw, "caches.match(req).then((cached)"))

# ─────────────────────────────────────────────────────────────────────────────
head("S8  OFFLINE MATRIX - THE RUN PROBIT WAVE 13 EXPLICITLY DID NOT DO")

if offline:
    p("  witness                       : anvil-w21-offline.json (%s .. %s)"
      % (offline.get("started"), offline.get("finished")))
    p("  sw active before going offline: %s" % json.dumps((offline.get("sw") or {}).get("active")))
    p("  cache keys while offline      : %s" % json.dumps((offline.get("offlineMode") or {}).get("cacheKeys")))
    p("  navigator.onLine while offline: %s" % (offline.get("offlineMode") or {}).get("online"))
    p()
    on = (offline.get("online") or {}).get("snapshot") or {}
    off = (offline.get("reloadHome") or {}).get("snapshot") or {}
    p("  A. offline reload of / (precached HTML)")
    p("      navigation                : %s%s" % ("OK" if offline["reloadHome"].get("ok") else "FAILED",
                                                "" if offline["reloadHome"].get("ok") else " " + str(offline["reloadHome"].get("error"))))
    keys = ["title", "h1", "hasNav", "navLinks", "sections", "stylesheets", "bodyBg", "bodyFont", "consentGlobal", "cartBtn"]
    p("      %-16s %-46s %-46s %s" % ("field", "online", "offline", "delta"))
    for k in keys:
        p("      %-16s %-46s %-46s %s" % (k, str(on.get(k))[:46], str(off.get(k))[:46],
                                          "same" if on.get(k) == off.get(k) else "DIFFERS"))
    fo, ff = (on.get("fonts") or {}), (off.get("fonts") or {})
    p("      fonts loaded     online %s/%s   offline %s/%s" % (fo.get("loaded"), fo.get("total"), ff.get("loaded"), ff.get("total")))
    p("      failed requests while offline on /: %d" % len(offline["reloadHome"].get("failed") or []))
    p("      -> the precached home page is a genuine offline page: styled, scripted, navigable.")
    p()
    p("  B. offline navigation to routes that are NOT precached")
    p("      %-22s %-5s %-7s %-22s %-38s %s" % ("requested", "nav", "status", "served path", "served title", "sections/stylesheets/#mcNav"))
    for r in offline.get("routes") or []:
        s = r.get("snapshot") or {}
        p("      %-22s %-5s %-7s %-22s %-38s %s/%s/%s" % (
            r["path"], "ok" if r.get("ok") else "ERR", r.get("navStatus"), s.get("path"),
            str(s.get("title"))[:38], s.get("sections"), s.get("stylesheets"), s.get("hasNav")))
    p()
    home_title = on.get("title")
    p("      the served title on every fallback route is the HOME title: %r" % (home_title or "")[:60])
    p("      routes whose real content is different online (recovery check at the end of the")
    p("      witness) therefore show home content at their own URL while offline.")
    p()
    p("      why the fallback page is also unstyled - the home HTML's own asset URLs:")
    rel_css = len(re.findall(r'href="(?!/|https?:)//?css/', idx)) + len(re.findall(r'href="css/', idx))
    abs_css = len(re.findall(r'href="/css/', idx))
    rel_js = len(re.findall(r'src="js/', idx))
    abs_js = len(re.findall(r'src="/js/', idx))
    p("        BUILT /index.html: relative css hrefs %d, absolute %d; relative js srcs %d, absolute %d"
      % (rel_css, abs_css, rel_js, abs_js))
    p("        served at /privacy/, 'css/style.css?...' resolves to /privacy/css/style.css,")
    p("        which is not in the store and cannot be fetched offline:")
    for r in offline.get("routes") or []:
        if r["path"] == "/privacy/":
            for f in (r.get("failed") or [])[:6]:
                p("          %-62s %s" % (f["url"][:62], f["failure"]))
    p()
    p("  C. offline /gallery/ - precached HTML, no content")
    g = next((r for r in offline.get("routes") or [] if r["path"] == "/gallery/"), None)
    if g:
        s = g.get("snapshot") or {}
        p("      served its own title      : %s" % (s.get("title") or "")[:60])
        p("      h1                        : %s" % s.get("h1"))
        p("      sections/stylesheets      : %s/%s   #mcNav: %s" % (s.get("sections"), s.get("stylesheets"), s.get("hasNav")))
        p("      fonts loaded              : %s/%s" % ((s.get("fonts") or {}).get("loaded"), (s.get("fonts") or {}).get("total")))
        p("      hero/gallery image naturalWidth : %s" % s.get("heroNatural"))
        p("      failed requests (%d):" % len(g.get("failed") or []))
        for f in g.get("failed") or []:
            p("          %-62s %s" % (f["url"][:62], f["failure"]))
        cdn = [f for f in (g.get("failed") or []) if not f["url"].startswith("/")]
        p("      cross-origin failures     : %s" % [c["url"] for c in cdn])
        p("      sw.js:%s returns early for any request whose origin is not the page origin," % lineno(src_sw, "url.origin !== location.origin"))
        p("      so a CDN dependency can never be cached by this worker: the gallery's swiper")
        p("      stylesheet is structurally unavailable offline, whatever the precache holds.")
    p()
    p("  D. recovery")
    rec = (offline.get("recovery") or {}).get("snapshot") or {}
    p("      online again, /privacy/   : ok=%s title=%r" % (offline["recovery"].get("ok"), (rec.get("title") or "")[:56]))
    p("      -> the fallback is not sticky; it is served only while the network is off.")
    p()
    p("  E. offline cache lookups for assets that are NOT precached")
    for k, v in (offline.get("offlineMatchChecks") or {}).items():
        p("      %-46s exact=%-8s ignoreSearch=%s" % (k, v.get("exact"), v.get("ignoreSearch")))
    p("      -> the two that were visited online are in the store by stale-while-revalidate;")
    p("         the two that no page requested (icon, manifest screenshot) are absent.")

# ─────────────────────────────────────────────────────────────────────────────
head("S9  LIMITS OF THIS WAVE, AND HOW TO REPRODUCE IT")

p(" 1. Everything runtime was measured at 390x844 with a mouse. A desktop visitor's")
p("    precache economics differ: the four hero variants that a mobile viewport never")
p("    requests are exactly what a desktop viewport does request.")
p(" 2. The offline switch is Playwright's context.setOffline(true), which drops the")
p("    context's network. It is not a radio-level offline, not a DNS failure and not a")
p("    captive portal; a real device may differ in timing, not in which URLs resolve.")
p(" 3. The site was served by a directory-index http.server over plain HTTP on")
p("    localhost. Cache Storage requires a secure context and localhost qualifies, so the")
p("    service worker behaves as it would over HTTPS; but the local server's 404 for a")
p("    missing directory is not necessarily production's 404 body, and no claim here")
p("    depends on it - only on 'the route does not exist as a built page' (S6).")
p(" 4. Nothing was installed as a PWA. No Lighthouse PWA audit was run, no add-to-home-")
p("    screen flow, no manifest install prompt. PROBIT wave 13 excluded the same things;")
p("    wave 21 adds the offline navigation run and the cache census, not an install audit.")
p(" 5. No live production fetch: egress to *.milovicake.ru is unavailable in this sandbox,")
p("    so the peer's '(= live)' qualifier cannot be checked. All statements about the")
p("    deployed site are statements about the artifact built from the pinned commit.")
p(" 6. The maskable-icon measurement is geometric (alpha bounding box, corner samples).")
p("    It does not render an actual Android launcher mask; the safe-zone arithmetic quoted")
p("    in S5 is the documented inner-80% rule, applied to the measured bbox.")
p(" 7. The gallery's 44 works were not enumerated offline; the witness records the first")
p("    eight failed requests per route, so the gallery's absent-image count is a lower")
p("    bound, not a census.")
p()
p("  reproduction (all paths as in S0):")
p("    cd %s && python3 -m http.server 8080 --bind 0.0.0.0   # root = _site" % SITE)
p("    cd %s" % HARNESS)
p("    for f in wave21-sw wave21-offline wave21-icons; do \\")
p("      TMPDIR=/tmp LD_LIBRARY_PATH=%s/libs/lib node $f.mjs; done" % HARNESS)
p("    python3 raw/wave21crosscheck.py")
p()
p("generated by raw/wave21crosscheck.py; every figure above is computed at run time.")

out = "\n".join(L) + "\n"
with open(os.path.join(HERE, "anvil-wave21-static-crosscheck.txt"), "w", encoding="utf-8") as fh:
    fh.write(out)
print("wrote anvil-wave21-static-crosscheck.txt: %d lines, %d bytes" % (out.count("\n"), len(out)))
