#!/usr/bin/env python3
"""§BR — og:title and twitter:title are two copies of one headline; a contract
compares them, for one article out of 113.

THE TWO COPIES. Every delivered page carries the headline four times: <title>,
<h1>, <meta property="og:title">, <meta name="twitter:title">. Two of those
(og and twitter) are literal strings in the same head component, side by side,
and are read by different consumers — link previews and X cards — so a
divergence is not cosmetic: one audience is told something the other is not.

THE CONTRACT. scripts/article-headline-contract.js does exactly the right thing:

    ogTitle: metaContent(source, 'property', 'og:title'),
    twitterTitle: metaContent(source, 'name', 'twitter:title'),
    for (const key of ['ogTitle', 'twitterTitle', 'articleHeadline', 'breadcrumbName']) {
      if (actual[key] !== config.canonicalHeadline) errors.push(...)

It is wired to .github/workflows/indexnow.yml on `paths: ['**']` — i.e. it runs
on everything. But `const ARTICLES = [...]` holds ONE entry,
'20-antisovetov-pastoru'. So the mechanism exists, runs on every change, and
asks its question of 1 page in 113.

MEASURED on the delivered astro sources (transitive import traversal, §BL layer),
comparing only literal values so the numbers are what is written down:

  pages with a literal og:title AND a literal twitter:title : 64
    they are identical                                      : 47
    they DISAGREE                                           : 17
      A. same text, brand appended on one side only          :  7
      B. the text itself differs                             : 10

  pages with a literal og:description AND twitter:description : 63
    they DISAGREE                                             : 22

Two of the disagreements are substantive, not stylistic:
  /nagornaya/istochniki/  og "Источники Нагорной проповеди"
                          tw "Источники серии | Нагорная проповедь | Господь Бог"
  /nagornaya/nakhodki/    og "Находки Нагорной проповеди"
                          tw "Верифицированные находки серии | Нагорная проповедь"

WHY THIS IS NOT §BQ REPEATED. §BQ was two components that never meet. Here the
comparison exists, is correct, and is scoped to one page — the §BN form (a real
mechanism applied selectively), with the scope invisible from the workflow file,
which says `paths: ['**']` and looks total.

Controls are chosen so the arm can fail:
  A  the contract's ARTICLES list really holds exactly one entry
  B  the contract really compares og:title against twitter:title by name
  C  it really runs on everything (paths '**'), so this is not an unrun script
  D  the agreement and disagreement sets are both non-empty (a split)
  E  the description pairs are measured too, and also split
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


def metas(blob):
    out = {}
    for m in re.finditer(r"<meta\s+([^>]*?)>", blob, re.I | re.S):
        a = m.group(1)
        prop = re.search(r'property="([^"]+)"', a) or re.search(r'name="([^"]+)"', a)
        cont = re.search(r'content="([^"]*)"', a)
        if prop and cont:
            out.setdefault(prop.group(1), []).append(cont.group(1))
    return out


contract = read(os.path.join(ROOT, "scripts/article-headline-contract.js"))
m = re.search(r"const ARTICLES = \[([\s\S]*?)\n\];", contract)
article_ids = re.findall(r"id:\s*'([^']+)'", m.group(1)) if m else []

workflow = read(os.path.join(ROOT, ".github/workflows/indexnow.yml"))
runs_contract = "article-headline-contract.js" in workflow
runs_on_all = bool(re.search(r"paths:\s*\n\s*- '\*\*'", workflow))

ownership = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"),
                           encoding="utf-8"))["routes"]

BRAND = "Господь Бог — Сила Моя"
title_rows, desc_rows = [], []
for route in sorted(ownership):
    if not str(ownership[route].get("owner", "")).startswith("astro"):
        continue
    src = ownership[route].get("source")
    if not src:
        continue
    files = reach(src)
    if not files:
        continue
    mm = metas("\n".join(t for _, t in files))
    ot = (mm.get("og:title") or [None])[0]
    tt = (mm.get("twitter:title") or [None])[0]
    od = (mm.get("og:description") or [None])[0]
    td = (mm.get("twitter:description") or [None])[0]
    if ot and tt:
        title_rows.append((route, ot, tt))
    if od and td:
        desc_rows.append((route, od, td))

strip_brand = lambda s: s.replace(BRAND, "").strip(" |—-")
t_agree = [r for r in title_rows if r[1] == r[2]]
t_brand = [r for r in title_rows if r[1] != r[2] and strip_brand(r[1]) == strip_brand(r[2])]
t_text = [r for r in title_rows if r[1] != r[2] and strip_brand(r[1]) != strip_brand(r[2])]
d_disagree = [r for r in desc_rows if r[1] != r[2]]

print("TWO COPIES OF ONE HEADLINE")
print(f"  pages with literal og:title AND twitter:title : {len(title_rows)}")
print(f"    identical                                   : {len(t_agree)}")
print(f"    DISAGREE                                    : {len(t_brand)+len(t_text)}")
print(f"      same text, brand on one side only         : {len(t_brand)}")
print(f"      the text itself differs                   : {len(t_text)}")
print(f"  pages with literal og:description AND twitter:description : {len(desc_rows)}")
print(f"    DISAGREE                                    : {len(d_disagree)}")

print("\nTHE CONTRACT THAT WOULD CATCH IT")
print(f"  scripts/article-headline-contract.js compares og:title to twitter:title by name : "
      f"{'ogTitle' in contract and 'twitterTitle' in contract}")
print(f"  its ARTICLES list holds                          : {len(article_ids)} entries "
      f"({', '.join(article_ids) if article_ids else '—'})")
print(f"  it runs from indexnow.yml on `paths: ['**']`     : {runs_contract and runs_on_all}")
print(f"  => it asks its question of {len(article_ids)} page(s) out of {len(title_rows)} measured")

if t_text:
    print("\nTHE TEXT-LEVEL DISAGREEMENTS")
    for route, ot, tt in t_text:
        print(f"  {route}")
        print(f"      og: {ot[:70]}")
        print(f"      tw: {tt[:70]}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(article_ids) == 1
print(f"control A — the contract's ARTICLES list holds exactly one entry : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(article_ids)})")
ctrl_b = "ogTitle" in contract and "twitterTitle" in contract and "canonicalHeadline" in contract
print(f"control B — it really compares og:title against twitter:title    : "
      f"{'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = runs_contract and runs_on_all
print(f"control C — it really runs, on everything (not an unrun script)  : "
      f"{'OK' if ctrl_c else 'BROKEN'}")
ctrl_d = len(t_agree) >= 20 and len(t_brand) + len(t_text) >= 5
print(f"control D — the title sets are both non-empty (a split)          : "
      f"{'OK' if ctrl_d else 'BROKEN'} ({len(t_agree)} / {len(t_brand)+len(t_text)})")
ctrl_e = len(desc_rows) >= 20 and len(d_disagree) >= 5 and len(desc_rows) - len(d_disagree) >= 5
print(f"control E — the description pairs are measured and also split    : "
      f"{'OK' if ctrl_e else 'BROKEN'} ({len(desc_rows)-len(d_disagree)} / {len(d_disagree)})")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
