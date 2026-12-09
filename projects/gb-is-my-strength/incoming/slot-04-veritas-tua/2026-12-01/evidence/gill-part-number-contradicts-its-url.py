#!/usr/bin/env python3
"""§BV — eleven links name a part number that its URL contradicts.

The Gill series has six parts. Two of them carry a number in their URL slug:

    /articles/dzhon-gill-chast-4-ekzeget/   «Часть III. Экзегет»
    /articles/dzhon-gill-chast-3-nasledie/  «Часть IV. Наследие»

The numbers are transposed. That by itself is a note, not a defect — a URL is
allowed to be historical. What makes it a defect is that THE PRODUCT DISAGREES
WITH ITSELF about it, and that the disagreement is measured, not inferred:

  22 anchors in the product render the words «Часть N» beside a link to a
  dzhon-gill-chast-N slug.  11 of them name a number the slug contradicts, and
  every one of the 11 is the same transposition:
      label «Часть III» -> href …-chast-4-ekzeget   (slug says 4)
      label «Часть IV»  -> href …-chast-3-nasledie  (slug says 3)

  The series data agrees with the LABEL, not the slug:
      data/series.json  n=4 -> chast-4-ekzeget  title «Часть III. Экзегет»
                        n=5 -> chast-3-nasledie title «Часть IV. Наследие»
  So n, the visible label and the h1 all say III for ekzeget; only the slug says 4.

  And the reading orders in components disagree with each other as well:
      data/series.json, gillSeriesData.ts, BiografiiRecentSection, src/data/site.ts
          … chast-4-ekzeget -> chast-3-nasledie      (n order)
      mobileChromeRegistry.ts, data/search-manifest.json
          … chast-3-nasledie -> chast-4-ekzeget      (slug order)

WHY NOTHING CATCHES IT. No rule compares an anchor's href to the number printed
inside it, and no rule compares series part order across the files that carry it.
The h1 and the slug were never required to agree, so no contract can be violated.

Controls are chosen so the arm can fail:
  A  the labelled anchors are numerous enough to be a pattern, and most agree —
     so this is a split, not "the product never labels parts"
  B  every disagreement is the SAME transposition (two parts swapped), not random
     drift — a single mistake, not noise
  C  the other copies really side with the label, so the slug is the odd one out
     and the finding is "product vs slug", not "some links are wrong"
  D  the reading order really differs between product files (both orders present)
  E  the number in each h1 really matches the label, so the reader is told III
     on a page whose URL says 4
"""
import glob, json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
ROM = {"i": 1, "ii": 2, "iii": 3, "iv": 4, "v": 5}


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


# ---- 1. anchors: href vs the number printed inside it ----------------------
anchor = re.compile(
    r'href="([^"]*)(dzhon-gill-chast-([0-9]+)-[a-z]+)/"[^>]*>([\s\S]{0,160}?)</a>')
rows = []
for f in glob.glob(os.path.join(ROOT, "src/**/*.astro"), recursive=True):
    rel = os.path.relpath(f, ROOT)
    t = read(rel)
    for m in anchor.finditer(t):
        slug, slug_n, body = m.group(2), int(m.group(3)), re.sub(r"<[^>]+>", "", m.group(4))
        r = re.search(r"Часть\s+([IVX]+)", body)
        n = re.search(r"Часть\s+([0-9]+)", body)
        labelled = ROM.get(r.group(1).lower()) if r else (int(n.group(1)) if n else None)
        if labelled is None:
            continue
        rows.append({"file": rel, "slug": slug, "slug_n": slug_n,
                     "label": labelled, "text": body.strip()[:44]})

agree = [r for r in rows if r["slug_n"] == r["label"]]
bad = [r for r in rows if r["slug_n"] != r["label"]]

print("LINKS THAT PRINT A PART NUMBER")
print(f"  anchors with a «Часть N» label : {len(rows)}")
print(f"    label matches the slug       : {len(agree)}")
print(f"    label CONTRADICTS the slug   : {len(bad)}")
for r in bad:
    print(f"      {r['file']}")
    print(f"        href …{r['slug']}/   slug says {r['slug_n']}   label says Часть {r['label']}")
    print(f"        «{r['text']}»")

transpositions = {(r["slug_n"], r["label"]) for r in bad}
print(f"\n  distinct (slug, label) pairs among the contradictions : {sorted(transpositions)}")

# ---- 2. the other copies --------------------------------------------------
series = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
gill = series["dzhon-gill"]["parts"]
series_says = {}
for p in gill:
    m = re.search(r"Часть\s+([IVX]+)", p.get("title", ""))
    if m and m.group(1).lower() in ROM:
        series_says[p["slug"]] = (p["n"], ROM[m.group(1).lower()])
print("\n  data/series.json n vs the number in the part's own title:")
for slug, (n, stated) in series_says.items():
    print(f"    {slug:36s} n={n}  title says Часть {stated}")

# h1 of each part
h1s = {}
ownership = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"),
                           encoding="utf-8"))["routes"]


def reach(src):
    seen, stack, out = set(), [src], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        t = read(s)
        if not t:
            continue
        out.append((s, t))
        for m in re.finditer(r"from\s+['\"]([^'\"]+\.astro)['\"]", t):
            imp = m.group(1)
            if imp.startswith("@/"):
                pp = "src/" + imp[2:]
            elif imp.startswith("."):
                pp = os.path.normpath(os.path.join(os.path.dirname(s), imp))
            else:
                continue
            stack.append(pp)
    return out


for slug in series_says:
    e = ownership.get("/articles/" + slug + "/")
    if not e:
        continue
    blob = "\n".join(t for _, t in reach(e["source"]))
    m = re.search(r"<h1[^>]*>([\s\S]{0,140}?)</h1>", blob)
    if not m:
        continue
    txt = re.sub(r"<[^>]+>", "", m.group(1))
    mm = re.search(r"Часть\s+([IVX]+)", txt)
    if mm:
        h1s[slug] = ROM.get(mm.group(1).lower())

print("\n  the page's own <h1>:")
for slug, v in h1s.items():
    print(f"    {slug:36s} h1 says Часть {v}   (slug number {re.search(r'chast-([0-9]+)', slug).group(1)})")

# ---- 3. reading order across product files ---------------------------------
ORDER_A = ["dzhon-gill-chast-1-chelovek", "dzhon-gill-chast-2-uchenyi",
           "dzhon-gill-chast-4-ekzeget", "dzhon-gill-chast-3-nasledie"]
ORDER_B = ["dzhon-gill-chast-1-chelovek", "dzhon-gill-chast-2-uchenyi",
           "dzhon-gill-chast-3-nasledie", "dzhon-gill-chast-4-ekzeget"]


def order_in(rel):
    t = read(rel)
    pos = {}
    for i, s in enumerate(ORDER_A + ORDER_B):
        k = t.find(s)
        if k >= 0:
            pos[s] = k
    seq = [s for s in sorted(pos, key=pos.get)]
    for want in (ORDER_A, ORDER_B):
        if seq[:4] == want:
            return "A" if want is ORDER_A else "B"
    return None


files_a = ["data/series.json", "src/components/article-pilots/gill-series/gillSeriesData.ts",
           "src/components/biografii/BiografiiRecentSection.astro", "src/data/site.ts"]
files_b = ["src/components/article-pilots/_shared/mobileChromeRegistry.ts",
           "data/search-manifest.json"]
found_a = {f: order_in(f) for f in files_a}
found_b = {f: order_in(f) for f in files_b}
print("\n  reading order in the product files:")
for f, v in list(found_a.items()) + list(found_b.items()):
    print(f"    {'A' if v == 'A' else ('B' if v == 'B' else '?')}  {f}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(rows) >= 20 and len(agree) >= 10
print(f"control A — labelled anchors are a pattern and most agree : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(agree)} agree of {len(rows)})")
ctrl_b = len(transpositions) == 2 and all(
    (a, b) in transpositions for a, b in [(4, 3), (3, 4)])
print(f"control B — every contradiction is the same two-part swap : "
      f"{'OK' if ctrl_b else 'BROKEN'} {sorted(transpositions)}")
ctrl_c = (series_says.get("dzhon-gill-chast-4-ekzeget", (None, None))[1] == 3
          and series_says.get("dzhon-gill-chast-3-nasledie", (None, None))[1] == 4)
print(f"control C — series.json sides with the label, so the slug is the odd one out : "
      f"{'OK' if ctrl_c else 'BROKEN'}")
ctrl_d = ("A" in found_a.values() and "B" in found_b.values()
          and "B" not in found_a.values())
print(f"control D — both reading orders really exist in product files : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = (h1s.get("dzhon-gill-chast-4-ekzeget") == 3
          and h1s.get("dzhon-gill-chast-3-nasledie") == 4)
print(f"control E — each page's own h1 agrees with the label : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
