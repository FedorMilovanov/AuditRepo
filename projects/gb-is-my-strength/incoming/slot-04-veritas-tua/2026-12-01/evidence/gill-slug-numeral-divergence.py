#!/usr/bin/env python3
"""§AT — a 2026-07-09 reorder left every Gill slug contradicting its own heading,
and the consistency gate was edited to bless it.

BEFORE 7e76cb44b:
    dzhon-gill-chast-3-nasledie    «Часть III. Наследие»     slug 3 == III
    dzhon-gill-chast-4-bogoslovie  «Часть IV. Богословие»    slug 4 == IV

AFTER (this tree):
    dzhon-gill-chast-4-ekzeget     «Часть III. Экзегет»      slug 4 != III
    dzhon-gill-chast-3-nasledie    «Часть IV. Наследие»      slug 3 != IV

Two parts swapped place. The headings were renumbered; the URLs were not. So a
reader who follows /articles/dzhon-gill-chast-3-nasledie/ lands on «Часть IV»,
and the series index lists «Часть III» at position 4.

scripts/gill-series-data-consistency-audit.js does not merely miss this — it
encodes it:

    // Reading order (2026-07-09 display reorder): exegete (part4) now displays as
    // «Часть III» and precedes legacy (part3) which displays as «Часть IV».
    // Internal ids/slugs unchanged; only display order/numbering swapped.
    const expectedOrder = ['context','part1','part2','part4','part3','spravochnik'];
    {id:'part4', kind:'roman', value:'III'},
    {id:'part3', kind:'roman', value:'IV'},

That is a deliberate decision, documented in the file, and it passes — the gate
prints «✅ ALL CHECKS PASSED». The finding is not «the gate is broken»; it is
that the gate now asserts a permanent inconsistency between two public
identifiers and calls the result consistent.

check-public-content-baseline.js also passes: H1 changes are «ℹ️ Non-blocking»,
so the three delta lines it prints are exactly this swap.
"""
import json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
ROMAN = {'I': 1, 'II': 2, 'III': 3, 'IV': 4, 'V': 5}

series = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
gill = (series.get("series") or series)["dzhon-gill"]

rows = []
for p in gill["parts"]:
    ms = re.search(r"-chast-(\d)-", p["slug"])
    ml = re.search(r"Часть\s+([IVX]+)", p["title"])
    h1 = ""
    page = os.path.join(ROOT, "articles", p["slug"], "index.html")
    if os.path.exists(page):
        s = open(page, encoding="utf-8").read()
        h1 = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "",
                     (re.search(r"<h1[^>]*>([\s\S]*?)</h1>", s) or [None, ""])[1])).strip()
    rows.append({"n": p["n"], "slug": p["slug"],
                 "slug_num": int(ms.group(1)) if ms else None,
                 "label": ROMAN.get(ml.group(1)) if ml else None, "h1": h1})

print(f"{'n':>2}  {'slug':30s} {'url#':>4} {'label':>5}  ok?")
for r in rows:
    ok = "—" if r["slug_num"] is None or r["label"] is None else \
         ("yes" if r["slug_num"] == r["label"] else "NO")
    print(f"{r['n']:>2}  {r['slug']:30s} {str(r['slug_num'] or '—'):>4} "
          f"{str(r['label'] or '—'):>5}  {ok}")

numbered = [r for r in rows if r["slug_num"] and r["label"]]
agree = [r for r in numbered if r["slug_num"] == r["label"]]
diverge = [r for r in numbered if r["slug_num"] != r["label"]]

ctrl = len(agree) >= 2
print(f"\nurl number == heading number : {len(agree)}  {[r['slug'] for r in agree]}")
print(f"url number != heading number : {len(diverge)}  {[r['slug'] for r in diverge]}")
print(f"control — early parts agree  : {'OK' if ctrl else 'BROKEN — arm withholds'}")
if not ctrl:
    sys.exit(1)

for r in diverge:
    print(f"\n  /{r['slug']}/  →  «{r['h1'][:66]}»")

# --- the gate that encodes the divergence ---
audit = os.path.join(ROOT, "scripts/gill-series-data-consistency-audit.js")
src = open(audit, encoding="utf-8").read()
encodes = ("'part4','part3'" in src.replace(" ", "") or "part4','part3" in src)
comment = re.search(r"Read(?:ing)? order \(2026-07-09 display reorder\).{0,200}", src, re.S)
print(f"\nconsistency gate encodes the swap explicitly : {encodes}")
print(f"gate runs and passes                        : ", end="")
r = subprocess.run(["node", "scripts/gill-series-data-consistency-audit.js"],
                   cwd=ROOT, capture_output=True, text=True)
print(f"exit {r.returncode} ({(r.stdout or '').strip().splitlines()[-1][:60] if r.stdout else ''})")

sys.exit(0 if diverge and encodes else 1)
