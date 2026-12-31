#!/usr/bin/env python3
"""§BS — the "updated" slot carries the publication date on five pages.

§BQ found the publication date stated twice. The other half of the pair has the
same shape and a worse failure: the slot marked `modified` sometimes holds the
*publication* date.

WHAT THE MARKUP IS. A byline renders two slots so the editorial metadata system
can project dates:

    <time datetime="YYYY-MM-DD" data-editorial-slot="published">…</time>
    …data-editorial-slot="modified">Опубликовано: <time datetime="YYYY-MM-DD">…</time>

The second slot is the contract's name for «when this was last updated». JSON-LD
declares both dates separately: datePublished and dateModified.

MEASURED on the delivered astro sources (transitive imports, §BL layer). 13 routes
render a `data-editorial-slot="modified"` block:

    of those, the block carries the dateModified date : 5
    of those, the block carries the datePublished date : 5   <-- mislabelled
    of those, the block is scraped but no date resolves : 3   (parser limit, not a defect)

The five mislabelled ones are the whole /nagornaya/ series:

    /nagornaya/chast-1/ … chast-5/
        JSON-LD datePublished 2026-05-01, dateModified 2026-06-22
        slot=modified renders 2026-05-01 — the PUBLICATION date —
        and its visible label reads «Опубликовано:» («Published:»)

So a reader is shown a date under the word "Published" that the machine side
files as "modified", and the machine's actual modified date (2026-06-22) appears
nowhere on the page. The 5 that carry the right date label it «Обновлено»
(«Updated») — so the correct shape exists in the product and this series does
not use it.

WHY NOTHING CATCHES IT. The editorial metadata contract asserts that a slot
exists and is well-formed; it does not assert that a slot labelled `modified`
holds a different date than the `published` slot, nor that the visible word
agrees with the slot name. No rule in the product compares the slot name to the
date it carries.

Controls are chosen so the arm can fail:
  A  the slot really is named `modified` and really carries a date
  B  the correct shape exists in the product (5 pages label it «Обновлено» and
     carry dateModified), so this is a split, not a product-wide impossibility
  C  the five mislabelled pages are exactly the /nagornaya/ part pages
  D  on those pages the visible word really is «Опубликовано», not «Обновлено»
  E  JSON-LD really declares two DIFFERENT dates on those pages, so the slot
     value is provably the published one and not both
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(p, encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


def reach(src):
    seen, stack, out = set(), [src], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        t = read(os.path.join(ROOT, s))
        if not t:
            continue
        out.append((s, t))
        for m in re.finditer(r"from\s+['\"]([^'\"]+\.astro)['\"]", t):
            imp = m.group(1)
            if imp.startswith("@/"):
                p = "src/" + imp[2:]
            elif imp.startswith("."):
                p = os.path.normpath(os.path.join(os.path.dirname(s), imp))
            else:
                continue
            stack.append(p)
    return out


ownership = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"),
                           encoding="utf-8"))["routes"]

rows = []
for route in sorted(ownership):
    if not str(ownership[route].get("owner", "")).startswith("astro"):
        continue
    src = ownership[route].get("source")
    if not src:
        continue
    blob = "\n".join(t for _, t in reach(src))
    if 'data-editorial-slot="modified"' not in blob:
        continue
    jp = re.search(r'"datePublished"\s*:\s*\\?"?(\d{4}-\d{2}-\d{2})', blob)
    jm = re.search(r'"dateModified"\s*:\s*\\?"?(\d{4}-\d{2}-\d{2})', blob)
    blk = re.search(r'data-editorial-slot="modified"([\s\S]{0,240})', blob)
    body = blk.group(1) if blk else ""
    dt = re.search(r'datetime="(\d{4}-\d{2}-\d{2})"', body)
    word = re.search(r"(Опубликовано|Обновлено|Обн\.)", body)
    carried = ""
    if dt and jp and dt.group(1) == jp.group(1):
        carried = "published"
    elif dt and jm and dt.group(1) == jm.group(1):
        carried = "modified"
    rows.append({
        "route": route,
        "jp": jp.group(1) if jp else "",
        "jm": jm.group(1) if jm else "",
        "visible": dt.group(1) if dt else "",
        "word": word.group(1) if word else "",
        "carried": carried,
    })

with_block = rows
carries_mod = [r for r in rows if r["carried"] == "modified"]
carries_pub = [r for r in rows if r["carried"] == "published"]
unresolved = [r for r in rows if not r["carried"]]

print('THE SLOT NAMED "modified"')
print(f"  routes rendering a data-editorial-slot=modified block : {len(with_block)}")
print(f"    its date is the dateModified date                   : {len(carries_mod)}")
print(f"    its date is the datePublished date (mislabelled)     : {len(carries_pub)}")
print(f"    no date resolved (parser limit, not a defect)        : {len(unresolved)}")

if carries_pub:
    print("\nTHE MISLABELLED ONES")
    for r in carries_pub:
        print(f"  {r['route']}")
        print(f"      JSON-LD datePublished={r['jp']}  dateModified={r['jm']}")
        print(f"      slot=modified renders {r['visible']} and labels it «{r['word']}»")

if carries_mod:
    print("\nTHE CORRECT SHAPE, WHICH THE PRODUCT ALREADY USES ELSEWHERE")
    for r in carries_mod:
        print(f"  {r['route']:44s} carries {r['visible']} and labels it «{r['word']}»")

# ---- controls --------------------------------------------------------------
print()
touch = read(os.path.join(ROOT, "scripts/lib/editorial-metadata-contract.js"))
checks_word = bool(re.search(r"Опубликовано|Обновлено", touch)) if touch else False
print(f"  an editorial contract that matches the visible word : {checks_word}")

ctrl_a = all(r["visible"] for r in carries_pub) and len(carries_pub) > 0
print(f"control A — the slot is named modified and carries a date : "
      f"{'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = len(carries_mod) >= 3
print(f"control B — the correct shape exists in the product (a split) : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({len(carries_mod)})")
ctrl_c = all(r["route"].startswith("/nagornaya/chast-") for r in carries_pub) and len(carries_pub) == 5
print(f"control C — the mislabelled set is exactly the nagornaya parts : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(carries_pub)})")
ctrl_d = all(r["word"] == "Опубликовано" for r in carries_pub)
print(f"control D — those pages really print «Опубликовано» there : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = all(r["jp"] and r["jm"] and r["jp"] != r["jm"] for r in carries_pub)
print(f"control E — JSON-LD declares two DIFFERENT dates on them : "
      f"{'OK' if ctrl_e else 'BROKEN'}")
ctrl_f = not checks_word
print(f"control F — no contract matches the visible word to the slot : "
      f"{'OK' if ctrl_f else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e and ctrl_f
sys.exit(0 if ok else 1)
