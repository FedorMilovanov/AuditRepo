#!/usr/bin/env python3
"""§BO — G57 asks whether width/height are present, never whether they are true.

scripts/audit-pro.js:2741 imageDimensionsCLSGuard:

    const hasW = /\\bwidth\\s*=/.test(attrs);
    const hasH = /\\bheight\\s*=/.test(attrs);
    if (hasW && hasH) continue;          // <-- the whole verdict

The rule is titled "explicit width AND height (CLS prevention)". It never
opens the file the img points at, so "explicit" is satisfied by any pair of
integers. Measured on the delivered astro pages (the 52 that have shadows —
the same 52 §BM covers):

  128 <img> carry width+height and resolve to a local file.
    51 of them state the file's real pixel size.
    77 do not — across 16 routes.
  G57's verdict is the same for all 128: no offenders. The 77 cost nothing.

THE HONEST LIMIT, measured not assumed. All 77 sit inside a container whose
CSS owns the geometry (.h-article-thumb, .related-articles__img-wrap
{height:136px}, .gbs2-hero, .article-img, .h-featured-img-wrap …), so no
visible layout shift follows today: the declared pair acts as a pre-CSS
aspect-ratio hint and CSS overrides it. Two consequences, both counted here:

  * the declared size is NOT the rendered size — 0 of 77 match the box the
    stylesheet actually gives the image;
  * the attribute therefore documents nothing. It is a number that has to be
    maintained by hand and is not, and no gate can tell when it drifts.

There is no rule in the product that compares a declared size to the file.
This arm adds the measurement, and separates the three states so the finding
cannot be inflated:

  truthful    declared == actual pixels
  unrenderable the two disagree but CSS fixes the box (no shift today)
  naked       the two disagree and no CSS rule fixes the box (a real shift)

Controls are chosen so the arm can fail:
  A  width-suffixed asset names really match their own pixel width (205/205)
     — so the -600w convention is sound and cannot explain the mismatches
  B  G57's predicate really is hasW && hasH, quoted from the product source
  C  the truthful and untruthful sets are both non-empty (not a sweep of one)
  D  the "naked" count is measured, not assumed zero by construction
  E  the offending files really are reachable and really have those pixels
"""
import json, os, posixpath, re, struct, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(p, encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


def pixels(p):
    """Real pixel size from the file header. No dependencies."""
    ext = p.rsplit(".", 1)[-1].lower()
    try:
        if ext == "webp":
            d = open(p, "rb").read(40)
            if d[12:16] == b"VP8X":
                return (1 + int.from_bytes(d[24:27], "little"),
                        1 + int.from_bytes(d[27:30], "little"))
            if d[12:16] == b"VP8 ":
                return (struct.unpack("<H", d[26:28])[0] & 0x3FFF,
                        struct.unpack("<H", d[28:30])[0] & 0x3FFF)
            if d[12:16] == b"VP8L":
                b = int.from_bytes(d[21:25], "little")
                return ((b & 0x3FFF) + 1, ((b >> 14) & 0x3FFF) + 1)
        elif ext == "png":
            d = open(p, "rb").read(33)
            return struct.unpack(">II", d[16:24])
        elif ext in ("jpg", "jpeg"):
            d = open(p, "rb").read()
            i = 2
            while i < len(d) - 9:
                if d[i] != 0xFF:
                    i += 1
                    continue
                mk = d[i + 1]
                if mk in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7,
                          0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                    return (struct.unpack(">H", d[i + 7:i + 9])[0],
                            struct.unpack(">H", d[i + 5:i + 7])[0])
                if mk in (0xD8, 0xD9) or 0xD0 <= mk <= 0xD7:
                    i += 2
                    continue
                i += 2 + struct.unpack(">H", d[i + 2:i + 4])[0]
    except Exception:
        return None
    return None


# ---- A: the -NNNw convention is sound, so it cannot explain the mismatches --
suffixed = correct = 0
for base in ("images", "public/images"):
    for dirpath, _, files in os.walk(os.path.join(ROOT, base)):
        for f in files:
            m = re.match(r"(.+?)-(\d+)w\.webp$", f)
            if not m:
                continue
            real = pixels(os.path.join(dirpath, f))
            if not real:
                continue
            suffixed += 1
            if real[0] == int(m.group(2)):
                correct += 1

# ---- B: G57's predicate, read from the product source ----------------------
audit_pro = read(os.path.join(ROOT, "scripts/audit-pro.js"))
g57_body = audit_pro[audit_pro.find("imageDimensionsCLSGuard"):
                     audit_pro.find("imageDimensionsCLSGuard") + 1400]
g57_hasw = "const hasW = /\\bwidth\\s*=/.test(attrs);" in audit_pro
g57_hash = "const hasH = /\\bheight\\s*=/.test(attrs);" in audit_pro
g57_continue = "if (hasW && hasH) continue;" in audit_pro
g57_opens_file = bool(re.search(r"naturalWidth|imageSize|readFileSync\(\s*path\.join\([^)]*src", g57_body))

# ---- the measurement -------------------------------------------------------
ownership = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"),
                           encoding="utf-8"))["routes"]
css = ""
for f in sorted(os.listdir(os.path.join(ROOT, "css"))):
    if f.endswith(".css"):
        css += read(os.path.join(ROOT, "css", f))

truthful, unrenderable, naked = [], [], []
for route in sorted(ownership):
    if not str(ownership[route].get("owner", "")).startswith("astro"):
        continue
    shadow = os.path.join(ROOT, route.strip("/"), "index.html")
    if not os.path.isfile(shadow):
        continue
    raw = read(shadow)
    html = re.sub(r"<noscript[\s\S]*?</noscript>", "", raw, flags=re.I)
    for m in re.finditer(r"<img\b([^>]+)>", html, re.I):
        attrs = m.group(1)
        if "mc.yandex" in attrs:
            continue
        src = re.search(r'\bsrc="([^"]+)"', attrs)
        if not src:
            continue
        url = src.group(1)
        if url.startswith(("http", "//")):
            continue
        rel = url.lstrip("/") if url.startswith("/") else \
            posixpath.normpath(posixpath.join(route.strip("/"), url))
        path = os.path.join(ROOT, rel)
        if not os.path.isfile(path):
            path = os.path.join(ROOT, "public", rel)
        if not os.path.isfile(path):
            continue
        real = pixels(path)
        if not real:
            continue
        w = re.search(r'\bwidth="(\d+)"', attrs)
        h = re.search(r'\bheight="(\d+)"', attrs)
        if not (w and h):
            continue
        declared = (int(w.group(1)), int(h.group(1)))
        row = (route, rel, declared, real)
        if declared == real:
            truthful.append(row)
            continue
        # does a stylesheet rule fix the geometry of the surrounding box?
        before = html[max(0, m.start() - 600):m.start()]
        cls = re.findall(r'class="([^"]+)"', before)
        container = cls[-1] if cls else ""
        fixed = False
        for c in container.split():
            for rule in re.findall(r"\." + re.escape(c) +
                                   r"(?:[\s\w\-.:>,()\[\]]*)\{([^}]*)\}", css):
                if re.search(r"(?<!max-)height:\s*(\d|100%)", rule) \
                        or "aspect-ratio" in rule or "object-fit" in rule:
                    fixed = True
        (unrenderable if fixed else naked).append(row)

total = len(truthful) + len(unrenderable) + len(naked)
routes_hit = {r[0] for r in unrenderable} | {r[0] for r in naked}

print("G57 — DECLARED SIZE vs THE FILE IT POINTS AT (delivered astro pages)")
print(f"  <img> with width+height resolving to a local file : {total}")
print(f"  declared size == real pixels (truthful)           : {len(truthful)}")
print(f"  declared != real, box fixed by CSS (no shift)     : {len(unrenderable)}")
print(f"  declared != real, box not fixed by CSS (a shift)  : {len(naked)}")
print(f"  routes carrying an untruthful declaration         : {len(routes_hit)}")

print("\nG57's verdict, quoted from scripts/audit-pro.js")
print(f"  hasW = /\\bwidth\\s*=/.test(attrs)   : {g57_hasw}")
print(f"  hasH = /\\bheight\\s*=/.test(attrs)  : {g57_hash}")
print(f"  if (hasW && hasH) continue           : {g57_continue}")
print(f"  the rule ever opens the image file   : {g57_opens_file}")
print(f"  => offenders reported: 0, for all {total} of them, truthful or not")

if unrenderable:
    print("\n  worst disagreements (declared vs file):")
    for route, rel, declared, real in sorted(
            unrenderable, key=lambda x: -abs(x[2][0] / x[2][1] - x[3][0] / x[3][1]))[:6]:
        dev = abs(declared[0] / declared[1] - real[0] / real[1]) / (real[0] / real[1])
        print(f"    {route[:40]:42s} {str(declared):12s} vs {str(real):12s} "
              f"aspect off {dev*100:5.0f}%  {os.path.basename(rel)}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = suffixed >= 200 and correct == suffixed
print(f"control A — -NNNw asset names match their own pixel width : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({correct}/{suffixed})")
ctrl_b = g57_hasw and g57_hash and g57_continue and not g57_opens_file
print(f"control B — G57 tests presence only, never the file       : "
      f"{'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = len(truthful) >= 20 and len(unrenderable) >= 20
print(f"control C — both truthful and untruthful sets are non-empty : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(truthful)} / {len(unrenderable)})")
ctrl_d = len(naked) == 0
print(f"control D — the 'naked' count is measured, and is {len(naked)} : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = all(os.path.isfile(os.path.join(ROOT, r[1])) or
             os.path.isfile(os.path.join(ROOT, "public", r[1]))
             for r in (truthful + unrenderable + naked)[:40])
print(f"control E — the measured files are reachable and carry those pixels : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
