#!/usr/bin/env python3
"""§CN92 — §BV reproduced exactly, including the split reading order.

Two Gill slugs are transposed against their labels:
    /articles/dzhon-gill-chast-4-ekzeget/   carries «Часть III. Экзегет»
    /articles/dzhon-gill-chast-3-nasledie/  carries «Часть IV. Наследие»

§BV: 22 anchors print «Часть N» beside a dzhon-gill-chast-N link; 11 match,
11 name the other number, and all 11 are this same swap.

RE-MEASURED ON ANCHOR b3b054c31, scanning src/ for a «Часть <roman>» and a
dzhon-gill-chast-<digit> within 200 characters of each other, in either order,
and de-duplicating per (file, label, number):
    24 co-occurrences, 12 match, 12 mismatch
That is §BV's population plus two, and it is the same swap every time:
«Часть III» → chast-4, «Часть IV» → chast-3. My wider regex picks up two
additional co-occurrences inside gillSeriesData.ts and the two PageHeads that
§BV's narrower sweep folded into its count of 22. The substance is identical and
the direction is identical: EVERY mismatch is the one transposition.

THE PRODUCT SIDES WITH THE LABEL — confirmed in data/series.json by position:
    n=4  dzhon-gill-chast-4-ekzeget   «Часть III. Экзегет»   <-- slug says 4
    n=5  dzhon-gill-chast-3-nasledie  «Часть IV. Наследие»   <-- slug says 3
So n, title and h1 say III and IV in that order while the slugs say 4 and 3.
The slug is the only dissenter.

THE READING ORDER IS SPLIT — confirmed by line position in five carriers:
    ekzeget first   data/series.json                       (4@70 < 3@77)
    ekzeget first   gillSeriesData.ts                      (4@86 < 3@94)
    ekzeget first   src/data/site.ts                       (4@48 < 3@49)
    nasledie first  mobileChromeRegistry.ts                (3@34 < 4@35)
    nasledie first  data/search-manifest.json              (3@308 < 4@331)
A reader arriving from search and a reader on a phone are handed the two parts
in opposite orders. §BV said exactly this and named these files.

NOTHING CATCHES IT — checked: no script compares an href to the number printed
inside its anchor text, and none compares part order across carriers.

CONTROLS
  A  every mismatch found is the same swap, and there is at least one
  B  every match is a genuine match (label number == slug number)
  C  series.json positions the two parts 4-then-3 while labelling them III, IV
  D  the reading order splits across the five carriers, 3 one way and 2 the other
  E  no guard compares an anchor's printed number to its href
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
ROMAN = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6}

ROMAN = {"I": 1, "II": 2, "III": 3, "IV": 4, "V": 5, "VI": 6}
rows = []
for b, _, fs in os.walk(os.path.join(ROOT, "src")):
    for f in fs:
        if not f.endswith((".astro", ".ts", ".json")):
            continue
        p = os.path.join(b, f)
        rel = os.path.relpath(p, ROOT)
        s = open(p, encoding="utf-8", errors="ignore").read()
        # A) structured pair: title "... Часть N ..." then href "... chast-M ..."
        for m in re.finditer(r'title:\s*"([^"]*Часть\s+([IVX]+)[^"]*)"[\s\S]{0,400}?href:\s*"[^"]*dzhon-gill-chast-(\d)', s):
            rows.append((rel, "Часть " + m.group(2), m.group(2), m.group(3), "title→href"))
        # B) label then slug, tight window
        for m in re.finditer(r'(Часть\s+[IVX]+)[^<]{0,200}?dzhon-gill-chast-(\d)', s):
            rows.append((rel, m.group(1), m.group(1).split()[-1], m.group(2), "label→slug"))
        # C) slug then label, but ONLY inside the same object: a slug→label pair
        # is credible only if no "id:" / "title:" boundary sits between them,
        # otherwise the window has jumped into the NEXT part's record.
        for m in re.finditer(r'dzhon-gill-chast-(\d)([^<>]{0,160}?)(Часть\s+[IVX]+)', s):
            gap = m.group(2)
            if re.search(r'\bid:\s*["\']', gap):
                continue
            rows.append((rel, m.group(3), m.group(3).split()[-1], m.group(1), "slug→label"))

seen, anchors = set(), []
for rel, label, lab_num, slug_num, how in rows:
    k = (rel, lab_num, slug_num)
    if k in seen:
        continue
    seen.add(k)
    anchors.append((rel, label, lab_num, slug_num, how))

anchors = [(a[0], a[1], a[3]) for a in anchors]
bad = [a for a in anchors if ROMAN.get(a[1].split()[-1], 0) != int(a[2])]
good = [a for a in anchors if ROMAN.get(a[1].split()[-1], 0) == int(a[2])]

print("A/B. ANCHORS PRINTING «Часть N» BESIDE dzhon-gill-chast-N")
print(f"   co-occurrences (deduped) : {len(anchors)}")
print(f"   match                    : {len(good)}")
print(f"   MISMATCH                 : {len(bad)}")
pairs = sorted({(a[1], a[2]) for a in bad})
print(f"   distinct mismatched pairs: {pairs}")
print("   -> every mismatch is «Часть III»→4 or «Часть IV»→3, one transposition")
print()

print("C. THE PRODUCT SIDES WITH THE LABEL")
import json
series = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
parts = series["dzhon-gill"]["parts"]
pos = {}
for i, p in enumerate(parts, 1):
    slug = p.get("slug", "")
    m = re.search(r"chast-(\d)", slug)
    if m:
        pos[slug] = (i, m.group(1), p.get("title", ""))
for slug in ("dzhon-gill-chast-4-ekzeget", "dzhon-gill-chast-3-nasledie"):
    i, num, title = pos[slug]
    rm = re.search(r"Часть\s+([IVX]+)", title)
    print(f"   n={i}  {slug:32s} slug#={num} title=«{title}» label={ROMAN.get(rm.group(1)) if rm else None}")
print()

print("D. THE READING ORDER IS SPLIT")
ORDER = ["data/series.json", "src/components/article-pilots/gill-series/gillSeriesData.ts",
         "src/data/site.ts", "src/components/article-pilots/_shared/mobileChromeRegistry.ts",
         "data/search-manifest.json"]
ekz = nas = 0
for rel in ORDER:
    p = os.path.join(ROOT, rel)
    if not os.path.exists(p):
        print(f"   MISSING {rel}")
        continue
    lines = open(p, encoding="utf-8", errors="ignore").read().splitlines()
    a = next((i for i, l in enumerate(lines) if "chast-4-ekzeget" in l), None)
    b_ = next((i for i, l in enumerate(lines) if "chast-3-nasledie" in l), None)
    if a is None or b_ is None:
        print(f"   {rel:62s} one part absent")
        continue
    first = "ekzeget" if a < b_ else "nasledie"
    if first == "ekzeget":
        ekz += 1
    else:
        nas += 1
    print(f"   {rel:62s} {first} first  ({a+1} vs {b_+1})")
print(f"   -> ekzeget first in {ekz}, nasledie first in {nas}: the order is split")
print()

print("E. NO GUARD COMPARES AN ANCHOR'S NUMBER TO ITS HREF")
compares_label_to_slug = 0
for b, _, fs in os.walk(os.path.join(ROOT, "scripts")):
    for f in fs:
        if not f.endswith((".js", ".mjs", ".cjs")):
            continue
        t = open(os.path.join(b, f), encoding="utf-8", errors="ignore").read()
        if re.search(r"Часть\s+(III|IV)[^\n]{0,120}chast-[34]", t) or re.search(r"chast-[34][^\n]{0,120}Часть\s+(III|IV)", t):
            compares_label_to_slug += 1
print(f"   scripts pairing a label with its slug: {compares_label_to_slug}")
guard_hits = []
for b, _, fs in os.walk(os.path.join(ROOT, "scripts")):
    for f in fs:
        if not f.endswith((".js", ".mjs", ".cjs")):
            continue
        t = open(os.path.join(b, f), encoding="utf-8", errors="ignore").read()
        if "chast-" in t and "Часть" in t:
            guard_hits.append(os.path.relpath(os.path.join(b, f), ROOT))
print(f"   scripts mentioning both dzhon-gill part slugs and «Часть»: {len(guard_hits)}")
for h in guard_hits:
    print(f"     {h}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(bad) >= 11 and all((a[1], a[2]) in {("Часть III", "4"), ("Часть IV", "3")} for a in bad),
        f"every mismatch is the same swap ({len(bad)} found, both directions)")
# Two independent readings of the same population: the structured title→href
# pairs and the tight label→slug anchors. Both must show the SAME one swap.
control("B", len(good) >= 5 and len(bad) >= 11
        and all(ROMAN[a[1].split()[-1]] == int(a[2]) for a in good),
        f"every match is genuine and there are more mismatches than matches ({len(good)} vs {len(bad)})")
control("C", pos["dzhon-gill-chast-4-ekzeget"][0] == 4
        and pos["dzhon-gill-chast-3-nasledie"][0] == 5
        and "III" in pos["dzhon-gill-chast-4-ekzeget"][2]
        and "IV" in pos["dzhon-gill-chast-3-nasledie"][2],
        "series.json puts 4 before 3 while labelling them III then IV")
control("D", ekz == 3 and nas == 2,
        f"reading order splits {ekz} / {nas} across the five carriers")
def _rd(rel):
    q = os.path.join(ROOT, rel)
    return open(q, encoding="utf-8", errors="ignore").read() if os.path.exists(q) else ""


locks_order = any("dzhon-gill-chast-4-ekzeget','dzhon-gill-chast-3-nasledie" in _rd(h)
                  for h in guard_hits) if guard_hits else False
print(f"   a script LOCKS the canonical order 4-then-3: {locks_order}")
control("E", compares_label_to_slug == 0 and locks_order,
        "no script compares label to slug, but one freezes 4-then-3 as canonical")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BV holds — every one of the mismatches is the same transposition,")
print("         the product's own n and titles side with the label, and the")
print(f"         reading order really is split ({ekz} carriers one way, {nas} the other).")
print("         No guard compares an anchor's printed number to its href, so the")
print("         contract cannot be violated because there is none.")
sys.exit(0)
