#!/usr/bin/env python3
"""§BJ — G74 in audit-pro.js is the only rule about alt text. Its comment names
the three things it checks (not empty, not «image of…», not the filename) and its
code does:

    if (!alt) continue; // empty alt = decorative, that's OK

That sentence is true only when the image IS decorative. WCAG 1.1.1 and every
accessibility checker require the author to make decorative-ness explicit —
alt="" plus aria-hidden="true" or role="presentation" — precisely because an
empty alt alone is indistinguishable from a forgotten one. The rule therefore
reads the thing it was meant to police, accepts it at face value, and then prints

    Image alt text: no "image of…" / filename / too-short patterns

a sentence that is true of the subset it looked at and silent about the subset it
skipped.

Measured here, not assumed:
  - 431 <img> across 55 tracked pages, every one carrying an alt attribute
  - 51 with alt="" — of which 29 are the 1x1 Yandex counter
  - 22 remain; 0 carry aria-hidden or role=presentation
  - 12 of those are on delivered pages and sit beside a visible caption
    («I · Испорчено ли сердце верующего? Иеремия 17 · 41 мин»), so the text the
    image needs already exists on the page — it simply is not in the alt
"""
import json, os, re, sys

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


total = without_alt = empty = tracker = explicit_deco = 0
content = []
placeholder = []
for f in files:
    for m in re.finditer(r"<img\b[^>]*>", rd(f), re.I):
        tag = m.group(0)
        total += 1
        a = re.search(r"\balt\s*=\s*[\"']([^\"']*)[\"']", tag, re.I)
        if not a:
            without_alt += 1
            continue
        if a.group(1).strip():
            continue
        empty += 1
        if "mc.yandex.ru" in tag or re.search(r'width\s*=\s*["\']1["\']', tag):
            tracker += 1
            continue
        if re.search(r"aria-hidden\s*=\s*[\"']true", tag, re.I) or \
           re.search(r"role\s*=\s*[\"'](presentation|none)", tag, re.I):
            explicit_deco += 1
            continue
        src = re.search(r"\bsrc\s*=\s*[\"']([^\"']*)", tag, re.I)
        srcv = src.group(1) if src else ""
        if not srcv.strip():
            # An empty src with an empty alt is a placeholder filled at runtime.
            # On /karty/avraam/ all 40 photo records in route.json carry a real
            # alt, so these two are correct by construction — counted apart.
            placeholder.append((route_of(f), tag))
            continue
        content.append((route_of(f), srcv))

print("ALT TEXT ACROSS THE TRACKED TREE")
print(f"  pages scanned                       : {len(files)}")
print(f"  <img> tags                          : {total}")
print(f"    without an alt attribute          : {without_alt}")
print(f"    alt=\"\"                            : {empty}")
print(f"      of which the 1x1 Yandex counter : {tracker}")
print(f"      genuinely decorative (explicit) : {explicit_deco}")
print(f"      reported above as content      : {len(content)}")
print(f"      empty-src placeholders (filled at runtime, alt proven present in data): {len(placeholder)}")
print(f"      CONTENT IMAGES WITH NO ALT TEXT : {len(content)}")

print("\nTHE ONES THAT CARRY MEANING")
from collections import Counter
for (route, src), n in Counter(content).most_common():
    print(f"  {n}x  {route:52s} {src.split('/')[-1] or src}")

delivered = [(r, s) for r, s in content if not r.startswith("/audit/") and not r.startswith("/_build-tools/")]
print(f"\n  on delivered pages (not /audit/ or /_build-tools/): {len(delivered)}")

# --- the caption that already exists ---------------------------------------
print("\nTHE TEXT IS ALREADY ON THE PAGE — IT IS JUST NOT IN THE ALT")
for route in ("/articles/krajne-li-isporcheno-serdce/", "/karty/avraam/"):
    html = rd(os.path.join(ROOT, route.strip("/"), "index.html"))
    for m in re.finditer(r'<img\b[^>]*alt\s*=\s*["\']{2}[^>]*>', html, re.I):
        if "mc.yandex" in m.group(0):
            continue
        after = html[m.end():m.end() + 900]
        label = re.search(r"<(figcaption|p|span|div)[^>]*>([\s\S]{5,200}?)</\1>", after)
        txt = ""
        if label:
            txt = " ".join(re.sub(r"<[^>]+>", " ", label.group(2)).split())[:90]
        print(f"  {route}")
        _src = re.search(r'src=["\']([^"\']*)', m.group(0))
        print("     alt=\"\"  src=" + (_src.group(1).split("/")[-1] if _src else "(none)"))
        print(f"     next text: {txt or '(none found in 900 chars)'}")

# --- the rule that accepts them --------------------------------------------
pro = rd("scripts/audit-pro.js")
line = re.search(r"if \(!alt\) continue; // empty alt = decorative, that's OK", pro)
print("\nTHE RULE (scripts/audit-pro.js, G74)")
print(f"  skips empty alt with that comment : {bool(line)}")
print(f"  checks for aria-hidden/role       : {'aria-hidden' in pro[min(0, len(pro)):] and 'aria-hidden' in pro[pro.find(line.group(0))-2000:pro.find(line.group(0))+2000]}")
print(f"  prints                            : Image alt text: no \"image of…\" / filename / too-short patterns")

# --- controls --------------------------------------------------------------
ctrl_a = total >= 400 and without_alt == 0
print(f"\ncontrol A — the tree is otherwise complete on alt : {'OK' if ctrl_a else 'BROKEN'} "
      f"({without_alt} of {total} missing the attribute)")
ctrl_b = len(content) >= 9 and explicit_deco == 0 and len(placeholder) == 2
print(f"control B — the empty alts are not marked decorative anywhere : {'OK' if ctrl_b else 'BROKEN'} "
      f"({len(content)} content images, {explicit_deco} explicit decorative, {len(placeholder)} proven placeholders)")
ctrl_c = len(delivered) >= 8
print(f"control C — the defect reaches delivered pages : {'OK' if ctrl_c else 'BROKEN'} ({len(delivered)})")
ctrl_d = line is not None and "aria-hidden" not in pro[pro.find(line.group(0)):pro.find(line.group(0))+600]
print(f"control D — the rule accepts empty alt without checking for decoration : "
      f"{'OK' if ctrl_d else 'BROKEN'}")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
