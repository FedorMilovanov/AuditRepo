#!/usr/bin/env python3
"""§BY — the Nagornaya series advertises «120+ источников» on 22 surfaces, and the
page that is supposed to back the number enumerates ten.

WHAT THE READER IS TOLD. The string «120+ источников» is not decorative: it is
rendered on the series hub, on every one of the five parts, on the sources page
itself, on the findings page, and in the hub's own JSON-LD. Measured: 22
occurrences across 9 components.

WHAT ACTUALLY BACKS IT.

  /nagornaya/istochniki/  is the page whose job is to list the sources. It renders
  ten distinct external works:

      tmsj24f.pdf (Tyndale)              The Question of Application in Preaching
      tmsj13b.pdf (Tyndale)              How Views of Inspiration Have Impacted…
      ccel.org Spurgeon, The Beatitudes
      gty.org #2222, #42-84, #42-90, #2197
      ligonier: Build on the Rock, The Sermon on the Mount

  The page carries seven section headings (TMSJ / books / MacArthur / confessions /
  Chicago / Fathers / academic) and no <table>, no <article>; the sections are
  introduced with prose, and the individual works that appear are the ten links
  above.

  data/nagornaya/source-registry.json — the structured registry with scope
  «nagornaya», lastReviewed 2026-07-22 — holds 3 sources and 6 claims, all three
  from The Master's Seminary Journal.

So the number 120 appears nowhere as data: not in the registry (3), not in the
page's links (10). It exists only as a string typed 22 times.

WHY IT IS A DEFECT AND NOT HYPERBOLE. A count is a checkable claim, and the product
already keeps a registry whose declared purpose is to hold exactly this — sources
and the claims they support. The registry says 3. The page lists 10. The prose says
120+. Three numbers for one fact, and the one the reader sees is the largest.

Nothing catches it because nothing reads the string: no contract greps for
«источников», and the page and the registry are never compared.

Controls are chosen so the arm can fail:
  A  the string is really widespread (a claim of the series, not a stray line)
  B  the sources page really is the page that carries the bibliography (its title
     says so), so it is the right surface to measure against
  C  the page really enumerates single works, not category links — the ten are
     individual PDFs/sermons/guides
  D  the structured registry really exists with scope «nagornaya», so the product
     already has a place where the true number could live
  E  the gap is not a rounding: 10 and 3 are both far below 120, so no reading of
     the string makes it true
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
SRC_PAGE = "src/components/nagornaya/istochniki/NagornayaIstochnikiMainShell.astro"
REGISTRY = "data/nagornaya/source-registry.json"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


# ---- 1. the claim, everywhere ---------------------------------------------
import glob
claims = []
other = []
for f in glob.glob(os.path.join(ROOT, "src/**/*"), recursive=True):
    if not f.endswith((".astro", ".ts", ".mdx")):
        continue
    rel = os.path.relpath(f, ROOT)
    t = read(rel)
    for m in re.finditer(r"(\d+)\+?\s*источник", t):
        # scope the finding to the series it is about: nagornaya files ONLY.
        # A number in an unpublished draft is a different page and must not be
        # allowed to set the figure this check quotes.
        (claims if "nagornaya" in rel else other).append((rel, m.group(1)))
by_num = {}
for rel, n in claims:
    by_num.setdefault(n, []).append(rel)

print("THE CLAIM «N+ источников» — SCOPE: nagornaya files only")
for n, files in sorted(by_num.items()):
    print(f"  «{n}+» — {len(files)} occurrences in {len(set(files))} files")
print(f"  nagornaya occurrences : {len(claims)}")
if other:
    print(f"  (excluded: {len(other)} occurrence(s) outside the series, e.g. "
          f"{other[0][0]} reads «{other[0][1]}» — an unpublished draft, not a route)")

# ---- 2. what the sources page enumerates ----------------------------------
page = read(SRC_PAGE)
title = re.search(r"<h1[^>]*>([^<]+)</h1>", page)
ext = set()
for m in re.finditer(r'<a[^>]+href="(https?://[^"]+)"', page):
    u = m.group(1)
    if "gospod-bog.ru" in u:
        continue
    if re.search(r"t\.me/|/icons/|w3\.org|jsdelivr|wikimedia", u):
        continue   # the author's channel and CDNs are not bibliography entries
    ext.add(u.rstrip("/"))
print(f"\nTHE PAGE THAT CARRIES THE BIBLIOGRAPHY")
print(f"  its h1 says          : «{title.group(1).strip() if title else '?'}»")
print(f"  distinct external works listed : {len(ext)}")
for u in sorted(ext):
    print(f"      {u[:78]}")
print(f"  <table> elements     : {len(re.findall(r'<table', page))}")

# ---- 3. the structured registry ------------------------------------------
reg = json.load(open(os.path.join(ROOT, REGISTRY), encoding="utf-8"))
print(f"\nTHE STRUCTURED REGISTRY ({REGISTRY})")
print(f"  scope        : {reg.get('scope')}")
print(f"  lastReviewed : {reg.get('lastReviewed')}")
print(f"  sources      : {len(reg.get('sources', []))}")
print(f"  claims       : {len(reg.get('claims', []))}")

claimed = max((int(n) for n in by_num if n.isdigit()), default=0)  # nagornaya only
worst_listed = len(ext)
print(f"\nONE FACT, THREE NUMBERS")
print(f"  prose says      : {claimed}+")
print(f"  page lists      : {worst_listed}")
print(f"  registry holds  : {len(reg.get('sources', []))}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(claims) >= 15 and len({f for f, _ in claims}) >= 6
print(f"control A — the claim is widespread, a property of the series : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(claims)} occurrences, {len({f for f, _ in claims})} files)")
ctrl_b = bool(title) and "Источник" in title.group(1)
print(f"control B — that page is the bibliography surface : {'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = len(ext) >= 5 and all(
    re.search(r"\.pdf|/sermons|/guides|/sermons-library|ccel\.org", u) for u in ext)
print(f"control C — it enumerates single works, not category links : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(ext)})")
ctrl_d = reg.get("scope") == "nagornaya" and len(reg.get("sources", [])) >= 1
print(f"control D — a structured registry for this series already exists : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = claimed >= 100 and worst_listed < 20 and len(reg.get("sources", [])) < 20
print(f"control E — the gap cannot be a rounding : {'OK' if ctrl_e else 'BROKEN'} "
      f"({claimed} vs {worst_listed} / {len(reg.get('sources', []))})")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
