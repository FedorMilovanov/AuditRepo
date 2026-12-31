#!/usr/bin/env python3
"""§BL — every HTML check in this repository reads a file the reader never receives.

Established first, because it decides what the previous thirteen waves measured:

  * migration/page-ownership.json declares 114 routes; 113 are `owner: astro`.
  * scripts/copy-legacy-to-dist.js copies root HTML into `dist` and SKIPS every
    route the registry marks astro-owned (`shouldSkipLegacyFile`).
  * deploy.yml publishes `dist` (upload-pages-artifact, path: dist).
  * Therefore the 52 root `index.html` files are *shadows*: tracked, readable,
    greppable, and never delivered.

The project says so itself, in its own words, in a gate it runs on every push:
    scripts/check-mdx-html-parity.js
    "MDX and root legacy HTML are reference representations unless a route
     profile explicitly marks MDX canonical. Comparing two reference copies
     cannot prove production parity."

What follows from that is the defect. audit-pro.js — the tree-wide HTML checker —
walks the ROOT, puts `dist` in skipDirs, and its own header calls its subject
"source-shadow contracts". So the only broad HTML rules in the repo inspect the
shadow and not the page. This arm measures the divergence where it is checkable
without a build, and re-measures §BJ and §BK on the layer that is delivered.

Controls are chosen so the arm can fail:
  A  the delivered layer HAS images and mains (else "0 problems" is vacuous)
  B  the registry really marks the shadows astro-owned (else nothing is skipped)
  C  §BJ's 10 delivered empty-alt images are 0 in sources (the premise §BJ made)
  D  the contradiction is inside the delivered component, not only in the shadow
  E  the project's own parity script refuses to compare the two copies
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
OWN = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"), encoding="utf-8"))
ROUTES = OWN["routes"]
ASTRO = {r for r, m in ROUTES.items() if str(m.get("owner", "")).startswith("astro")}

def rd(p):
    try:
        return open(p, encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""

# ---------------------------------------------------------------------------
# 0. The shadow set
# ---------------------------------------------------------------------------
SKIP_DIRS = {"node_modules", ".git", "dist", "audit-w57", "src", "scripts",
             "_build-tools", "research", "reports", "audit", ".astro"}
shadows = []
for dirpath, dirnames, filenames in os.walk(ROOT):
    dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
    if "index.html" in filenames:
        rel = os.path.relpath(dirpath, ROOT).replace(os.sep, "/")
        shadows.append("/" if rel == "." else "/" + rel + "/")
shadows.sort()
skipped = [r for r in shadows if r in ASTRO]
# The one non-astro shadow is `built-app` / copy-as-built-asset: a compiled app
# directory copied verbatim, not a hand-maintained page. Count it apart.
BUILT_ASSET = {r for r, m in ROUTES.items() if m.get("status") == "copy-as-built-asset"}
delivered_from_root = [r for r in shadows if r not in ASTRO and r not in BUILT_ASSET]
other_shadows = [r for r in shadows if r not in ASTRO and r in BUILT_ASSET]

# ---------------------------------------------------------------------------
# 1. The delivered layer: page source + every local component it imports
# ---------------------------------------------------------------------------
cache = {}

def reach(src_rel):
    """Return (text, files) for a page source and its local .astro imports."""
    seen, stack, parts = set(), [src_rel], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        t = cache.get(s) or rd(os.path.join(ROOT, s))
        cache[s] = t
        if not t:
            continue
        parts.append(t)
        for m in re.finditer(r"from\s+['\"]([^'\"]+\.astro)['\"]", t):
            imp = m.group(1)
            if imp.startswith("@/"):
                stack.append("src/" + imp[2:])
            elif imp.startswith("."):
                stack.append(os.path.normpath(os.path.join(os.path.dirname(s), imp)))
    return "\n".join(parts), len(seen)

DELIVERED_PAGES = []
for route in sorted(ASTRO):
    src = ROUTES[route].get("source")
    if not src or not os.path.exists(os.path.join(ROOT, src)):
        continue
    text, nfiles = reach(src)
    DELIVERED_PAGES.append((route, src, text, nfiles))

# ---------------------------------------------------------------------------
# 2. alt, measured on BOTH layers
# ---------------------------------------------------------------------------
def imgs(text):
    for m in re.finditer(r"<img\b[^>]*>", text, re.I):
        tag = m.group(0)
        a = re.search(r"\balt\s*=\s*(?:\"([^\"]*)\"|'([^']*)')", tag, re.I)
        dyn = bool(re.search(r"\balt\s*=\s*\{", tag))
        s = re.search(r"\bsrc\s*=\s*(?:\"([^\"]*)\"|'([^']*)'|\{([^}]*)\})", tag, re.I)
        src = (s.group(1) or s.group(2) or s.group(3) or "") if s else ""
        empty = bool(a) and (a.group(1) if a.group(1) is not None else a.group(2)).strip() == ""
        yield tag, a, dyn, src, empty

d_imgs = d_noalt = d_metrika = d_empty = 0
s_imgs = s_noalt = s_metrika = s_empty = 0
for route, src, text, _ in DELIVERED_PAGES:
    for tag, a, dyn, img_src, empty in imgs(text):
        d_imgs += 1
        if not a and not dyn:
            d_noalt += 1
        if "mc.yandex" in img_src:
            d_metrika += 1
        elif empty:
            d_empty += 1
for route in shadows:
    if route in other_shadows:
        continue
    t = rd(os.path.join(ROOT, route.strip("/"), "index.html")) if route != "/" else rd(os.path.join(ROOT, "index.html"))
    for tag, a, dyn, img_src, empty in imgs(t):
        s_imgs += 1
        if not a and not dyn:
            s_noalt += 1
        if "mc.yandex" in img_src:
            s_metrika += 1
        elif empty:
            s_empty += 1

# §BJ's ten, re-measured where they were counted
S_BJ = ["articles/krajne-li-isporcheno-serdce",
        "articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy",
        "audit/atlas-preview"]
bj_rows = []
for p in S_BJ:
    t = rd(os.path.join(ROOT, p, "index.html"))
    n = sum(1 for tag, a, dyn, img_src, empty in imgs(t)
            if "mc.yandex" not in img_src and empty)
    route = "/" + p + "/"
    delivered = route in ASTRO
    src_rel = ROUTES.get(route, {}).get("source")
    d_empties = 0
    if src_rel and os.path.exists(os.path.join(ROOT, src_rel)):
        dtext, _ = reach(src_rel)
        d_empties = sum(1 for tag, a, dyn, img_src, empty in imgs(dtext)
                        if "mc.yandex" not in img_src and empty)
    bj_rows.append((route, n, delivered, d_empties))

# ---------------------------------------------------------------------------
# 3. skip link and <main>, measured on the delivered layer (§BK's subjects)
# ---------------------------------------------------------------------------
CK = re.compile(r'class="[^"]*\b(astro-skip-link|map-skip-link|skip-link)\b[^"]*"[^>]*>')
no_skip, no_main, kinds = [], [], set()
for route, src, text, _ in DELIVERED_PAGES:
    found = set(m.group(1) for m in CK.finditer(text))
    kinds |= found
    if not found:
        no_skip.append(route)
    if not re.search(r"<main\b", text):
        no_main.append(route)

# ---------------------------------------------------------------------------
# 4. The shadow measure §BK relied on
# ---------------------------------------------------------------------------
shadow_no_skip, shadow_no_main = [], []
for route in shadows:
    if route.startswith("/audit/") or route.startswith("/_build-tools/") or "_app" in route:
        continue
    t = rd(os.path.join(ROOT, route.strip("/") or ".", "index.html")) if route != "/" else rd(os.path.join(ROOT, "index.html"))
    if not CK.search(t):
        shadow_no_skip.append(route)
    if not re.search(r"<main\b", t, re.I):
        shadow_no_main.append(route)

# ---------------------------------------------------------------------------
# 5. The contradiction inside the delivered layer
# ---------------------------------------------------------------------------
rel_alt = {}
for route, src, text, _ in DELIVERED_PAGES:
    rel_alt[route] = [a for tag, a, dyn, img_src, empty in imgs(text) if "related-articles__img" in tag]

# ---------------------------------------------------------------------------
# 6. What the pipeline claims about its own corpora
# ---------------------------------------------------------------------------
parity = rd(os.path.join(ROOT, "scripts/check-mdx-html-parity.js"))
copy_legacy = rd(os.path.join(ROOT, "scripts/copy-legacy-to-dist.js"))
audit_pro = rd(os.path.join(ROOT, "scripts/audit-pro.js"))
deploy = rd(os.path.join(ROOT, ".github/workflows/deploy.yml"))

# ---------------------------------------------------------------------------
# Report
# ---------------------------------------------------------------------------
print("THE DELIVERED LAYER vs THE FILE THE CHECKS READ")
print(f"  routes in migration/page-ownership.json        : {len(ROUTES)}")
print(f"    owner: astro (built, and what ships)         : {len(ASTRO)}")
print(f"  root index.html 'shadows' in the tree          : {len(shadows)}")
print(f"    skipped by copy-legacy-to-dist.js            : {len(skipped)}")
print(f"    actually copied to dist (hand-written page)  : {len(delivered_from_root)}")
print(f"    declared copy-as-built-asset (not a page)    : {len(other_shadows)} {other_shadows}")
DEPLOY_DIST = bool(re.search(r'path:\s*dist', deploy))
print(f"  deploy.yml publishes 'dist'                    : {DEPLOY_DIST}")
print(f"  delivered pages measured (source + components) : {len(DELIVERED_PAGES)}")
print(f"    component files pulled in                   : "
      f"{sum(n for _, _, _, n in DELIVERED_PAGES) - len(DELIVERED_PAGES)}")

print("\n1. alt, ON THE LAYER THAT SHIPS vs ON THE SHADOW")
print(f"  {'':34s}{'delivered':>12s}{'shadow':>10s}")
print(f"  {'<img> elements':34s}{d_imgs:>12d}{s_imgs:>10d}")
print(f"  {'  without an alt attribute':34s}{d_noalt:>12d}{s_noalt:>10d}")
YROW = '  Yandex counter (alt="" is right)'
print(f"  {YROW:34s}{d_metrika:>12d}{s_metrika:>10d}")
CROW = '  content images with alt=""'
print(f"  {CROW:34s}{d_empty:>12d}{s_empty:>10d}")

print("\n2. §BJ's ten 'delivered' empty-alt images, re-measured")
print(f"  {'route':56s}{'in shadow':>10s}{'ships?':>8s}{'in source':>11s}")
for route, n, delivered, d_empties in bj_rows:
    print(f"  {route:56s}{n:>10d}{('yes' if delivered else 'no'):>8s}{d_empties:>11d}")

print("\n3. skip link and <main>, measured on the delivered layer (§BK)")
print(f"  delivered pages with a skip link               : {len(DELIVERED_PAGES) - len(no_skip)}")
print(f"    the classes it is rendered with              : {sorted(kinds)}")
print(f"  delivered pages with NO skip link              : {len(no_skip)}")
for r in no_skip:
    print(f"      {r:34s} <main>={'yes' if r not in no_main else 'NO'}")
print(f"  delivered pages with NO <main>                 : {len(no_main)}  {no_main if no_main else ''}")

print("\n4. §BK's measure, on the shadow, for comparison")
print(f"  shadow pages with NO skip link                 : {len(shadow_no_skip)}")
print(f"  shadow pages with NO <main>                    : {len(shadow_no_main)}  {shadow_no_main}")

print("\n5. A contradiction that IS in the delivered component")
mixed = []
for route, alts in rel_alt.items():
    empties = sum(1 for a in alts if a and (a.group(1) or a.group(2) or "").strip() == "")
    filled = len(alts) - empties
    if empties and filled:
        mixed.append((route, filled, empties))
print(f"  pages whose 'related articles' blocks mix filled and empty alt : {len(mixed)}")
for route, filled, empties in mixed:
    print(f"      {route:34s} filled={filled} empty={empties}")

print("\n6. What the pipeline says about its own corpora")
print(f"  check-mdx-html-parity.js: \"root legacy HTML are reference representations\" : "
      f"{'reference representations' in parity}")
AUDIT_PRO_SKIPS_DIST = bool(re.search(r"skipDirs = new Set\(\[[^\]]*'dist'", audit_pro))
print(f"  audit-pro.js skips 'dist' when it walks       : {AUDIT_PRO_SKIPS_DIST}")
print(f"  audit-pro.js calls its subject 'source-shadow contracts' : "
      f"{'source-shadow contracts' in audit_pro}")
HAS_SKIP_FN = 'shouldSkipLegacyFile' in copy_legacy
print(f"  copy-legacy-to-dist.js has shouldSkipLegacyFile : {HAS_SKIP_FN}")

# --- controls --------------------------------------------------------------
print()
ctrl_a = d_imgs >= 250 and len(DELIVERED_PAGES) >= 100 and len(no_main) == 0
print(f"control A — the delivered layer is measurable, not empty : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({d_imgs} imgs, {len(DELIVERED_PAGES)} pages)")
ctrl_b = (len(skipped) + len(other_shadows) == len(shadows)
          and len(delivered_from_root) == 0 and len(ASTRO) >= 100
          and len(other_shadows) == 1)
print(f"control B — no hand-written shadow ships (every one is registry-owned) : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({len(skipped)} astro-skipped + "
      f"{len(other_shadows)} built-asset = {len(shadows)}; {len(delivered_from_root)} pages copied)")
ctrl_c = all(d_empties == 0 for _, _, _, d_empties in bj_rows) and sum(n for _, n, _, _ in bj_rows) == 20
print(f"control C — §BJ's 20 empty-alt images are 0 in the delivered sources : "
      f"{'OK' if ctrl_c else 'BROKEN'} "
      f"(shadow {sum(n for _,n,_,_ in bj_rows)}, delivered "
      f"{sum(d for _,_,_,d in bj_rows)})")
ctrl_d = len(mixed) >= 1 and all(len(rel_alt[r]) > 0 for r, _, _ in mixed)
print(f"control D — the contradiction survives in the delivered component : "
      f"{'OK' if ctrl_d else 'BROKEN'} ({len(mixed)} page(s))")
ctrl_e = ('reference representations' in parity
          and AUDIT_PRO_SKIPS_DIST
          and HAS_SKIP_FN
          and DEPLOY_DIST)
print(f"control E — the pipeline documents the split itself : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
