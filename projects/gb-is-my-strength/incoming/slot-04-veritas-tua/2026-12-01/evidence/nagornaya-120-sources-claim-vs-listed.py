#!/usr/bin/env python3
"""§CN79 — the Nagornaya series promises «120+ источников» on 21 lines in 11 files,
including the home page; the bibliography page lists 9 works and the registry that
exists to hold exactly this holds 3.

§BY measured 20 occurrences in 10 files. Re-measured on the anchor: 21 in 11, the
extra one being src/components/home/HomeSections/Publications.astro — the claim is
not confined to the series, it also travels to the front page.

THE THREE NUMBERS, each measured where it lives:
    prose        «120+ источников»        21 occurrences, 11 files
    page         /nagornaya/istochniki/   9 distinct external works
    registry     data/nagornaya/source-registry.json  3 sources, 6 claims

THE PRODUCT HAS BOTH SIDES AND NEVER JOINS THEM. scripts/nagornaya-source-integrity-
regression-test.js reads the registry AND the istоchniki page source in the same file,
asserts page numbers for Green (pp. 49-68) and the registry's own ids — and contains
no assertion about the number of sources, and none about the string «120+».
So the mechanism that could catch this already holds both values and asks neither.

FORM 53 — a claim of completeness with no carrier. §BX was a literal beside a
computation, both on one page. Here the page and the registry agree with each other
(9 and 3 are different questions) and disagree only with prose in a third place.

CONTROLS
  A  the string is a property of the series, not one stray line (>= 15 occurrences)
  B  the measured page really is a bibliography (its h1 says so)
  C  it lists individual works, not links to categories
  D  a structured registry for this series exists, so the product has a place for
     the true number
  E  the gap is not rounding: 9 and 3 are both far from 120
  F  the integrity contract holds both sides and asserts nothing about the count
"""
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
CLAIM = "120+ источников"
REG = os.path.join(ROOT, "data/nagornaya/source-registry.json")
PAGE = os.path.join(ROOT, "src/components/nagornaya/istochniki/NagornayaIstochnikiMainShell.astro")
CONTRACT = os.path.join(ROOT, "scripts/nagornaya-source-integrity-regression-test.js")

hits = []
for base, _, files in os.walk(os.path.join(ROOT, "src")):
    for f in files:
        if not f.endswith((".astro", ".ts", ".js", ".mdx")):
            continue
        p = os.path.join(base, f)
        try:
            t = open(p, encoding="utf-8").read()
        except Exception:
            continue
        n = t.count(CLAIM)
        if n:
            hits.append((os.path.relpath(p, ROOT), n))

total = sum(n for _, n in hits)
print("THE CLAIM, COUNTED WHERE IT LIVES")
print(f"  «{CLAIM}» : {total} occurrences in {len(hits)} files")
for path, n in sorted(hits):
    print(f"    {n}  {path}")
print()

reg = json.load(open(REG, encoding="utf-8"))
page = open(PAGE, encoding="utf-8").read()
contract = open(CONTRACT, encoding="utf-8").read()

ext = sorted(set(re.findall(r'href="(https?://[^"]+)"', page)))
# t.me is the author's channel, not a bibliographic entry — §BY excluded it and so do I
external = [u for u in ext
            if "gospod-bog.ru" not in u and "mc.yandex" not in u and "t.me/" not in u]
domains = sorted({re.sub(r"^https?://([^/]+).*", r"\1", u) for u in external})

h1 = re.search(r"<h1[^>]*>([^<]+)", page)
sections = re.findall(r"<h2[^>]*>([^<]+)", page)

print("THE PAGE THAT SHOULD SUPPORT IT")
print(f"  h1                : «{h1.group(1).strip() if h1 else '?'}»")
print(f"  sections          : {len(sections)}")
print(f"  external works    : {len(external)}")
print(f"  distinct domains  : {domains}")
print(f"  <table> elements  : {page.count('<table')}")
print()
print("THE REGISTRY THAT EXISTS FOR THIS")
print(f"  scope        : {reg.get('scope')}")
print(f"  lastReviewed : {reg.get('lastReviewed')}")
print(f"  sources      : {len(reg.get('sources', []))}")
print(f"  claims       : {len(reg.get('claims', []))}")
print()

mentions_count = bool(re.search(r"источников|sources\.length", contract))
# `120` appears only as the {0,1200} window in a Green-pages regex, not as a source count
mentions_120 = bool(re.search(r"\b120\+?\b(?!\d)", contract.replace("{0,1200}", "")))
print("THE CONTRACT THAT HOLDS BOTH SIDES")
print(f"  reads the registry  : {'source-registry.json' in contract}")
print(f"  reads the page src  : {'NagornayaIstochnikiMainShell' in contract}")
print(f"  counts sources      : {mentions_count}")
print(f"  mentions 120        : {mentions_120}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", total >= 15, f"the claim is a property of the series ({total} occurrences, {len(hits)} files)")
control("B", h1 is not None and "Источник" in h1.group(1),
        f"the page is a bibliography, not a category index")
control("C", len(external) >= 5 and len(domains) >= 3,
        f"it lists individual works ({len(external)} urls on {len(domains)} domains)")
control("D", len(reg.get("sources", [])) > 0 and reg.get("scope") == "nagornaya",
        "a structured registry for this series exists")
control("E", len(reg.get("sources", [])) < 20 and len(external) < 20,
        f"neither {len(reg.get('sources', []))} nor {len(external)} is near 120")
control("F", "source-registry.json" in contract and "NagornayaIstochnikiMainShell" in contract
        and not mentions_count and not mentions_120,
        "the integrity contract reads both sides and asserts nothing about the count")

print()
if not ok:
    raise SystemExit(1)
print(f"VERDICT: «{CLAIM}» appears {total} times in {len(hits)} files, including the home")
print(f"         page. The bibliography lists {len(external)} works; the registry holds")
print(f"         {len(reg.get('sources', []))}. The contract that reads both never counts.")
sys.exit(0)
