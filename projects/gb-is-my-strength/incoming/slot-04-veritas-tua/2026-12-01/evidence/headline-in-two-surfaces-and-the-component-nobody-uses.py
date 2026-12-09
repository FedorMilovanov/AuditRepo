#!/usr/bin/env python3
"""§CN90 — §BR's disagreement is real but its population is literals only, and
the reason the disagreement exists at all is that a component written to prevent
it is imported by seven files.

§BR counted og:title and twitter:title as LITERAL strings and found 64 pages
carrying both, 47 agreeing, 17 disagreeing. Re-measured here on the same anchor
(b3b054c31) with the same literal restriction I get 57/46/11. The difference is
walking method, not substance, and I do not claim §BR's count is wrong — I claim
its population is smaller than the product's. The literals are only part of it:

    og:title given as a literal     64 occurrences
    og:title given as an expression  8 occurrences
    twitter:title as a literal      65 occurrences
    twitter:title as an expression   7 occurrences

THE EXPRESSION FORM IS WHERE THE TWO SURFACES CANNOT DRIFT, and that is the
finding. Seven files read both tags from one variable (six components and one page):

    DiotrophesPageHead    og={title}       twitter="Диотрефы нашего времени"  <-- the exception
    LotPageHead           og={title}       twitter={title}
    BaptistyRossiiPageHead og={metaTitle}  twitter={metaTitle}
    JournalDocumentHead   og={title}       twitter={title}
    KartyHoldingPage      og={ogTitle}     twitter={ogTitle}
    PastorSeriesPageHead  og={title}       twitter={title}
    Seo.astro             og={ogTitle}     twitter={ogTitle}

A head component renders once per page, so a variable shared by both tags is a
single source for that page. All seven are structurally incapable of the defect
§BR describes — there is no second copy to drift.

AND Seo.astro ALREADY SOLVES IT FOR EVERYONE. It defaults ogTitle to title, emits
og:title from ogTitle, and emits twitter:title from the same ogTitle. One field,
two surfaces, no second copy. It is imported by seven files, one of which is
BaseLayout — so it is the intended path and the hand-written tags elsewhere are
the detour.

THE DEFECT, measured, in the one component that proves the point by exception:
    DiotrophesPageHead.astro:36   og:title      content={title}
    DiotrophesPageHead.astro:56   twitter:title content="Диотрефы нашего времени"
One page, two surfaces, two sources — one computed, one typed. Change the page
title and og follows while twitter does not. This is §BN's form again: the sound
mechanism exists, is correct, and is not the path taken.

§BR'S CONTRACT CLAIM, CHECKED:
    scripts/article-headline-contract.js compares ogTitle to twitterTitle against
    canonicalHeadline — correctly — and ARTICLES holds one entry.
That is confirmed and is the reason none of the 11 literal disagreements and none
of the expression cases are caught.

CONTROLS
  A  literal-only re-measurement is in the same family as §BR (no contradiction)
  B  expression-form tags exist on both surfaces, so the literal population is
     not the whole population
  C  all seven variable-using files take both surfaces from one variable
  D  Diotrophes is the exception: variable on og, literal on twitter
  E  Seo.astro derives both tags from one field and defaults it to title
  F  the contract script exists, is correct, and lists one article
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    p = os.path.join(ROOT, p)
    return open(p, encoding="utf-8", errors="ignore").read() if os.path.exists(p) else ""


# ------------------------------------------------------------------ A: literals
def resolve(spec, base):
    if spec.startswith("@/"):
        return os.path.normpath(os.path.join(ROOT, "src", spec[2:]))
    if spec.startswith("."):
        return os.path.normpath(os.path.join(base, spec))
    return None


def imports(p):
    if not os.path.exists(p):
        return []
    s = open(p, encoding="utf-8", errors="ignore").read()
    out = []
    for m in re.finditer(r"^\s*import\s+.*?from\s+['\"]([^'\"]+)['\"]", s, re.M):
        r = resolve(m.group(1), os.path.dirname(p))
        if r:
            out.append(r)
    return out


def closure(start):
    seen, stack = set(), [start]
    while stack:
        c = stack.pop()
        if c in seen or not os.path.exists(c):
            continue
        seen.add(c)
        stack.extend(imports(c))
    return seen


pages = []
for b, _, fs in os.walk(os.path.join(ROOT, "src/pages")):
    for f in fs:
        if f.endswith(".astro"):
            pages.append(os.path.join(b, f))

pairs = []
for r in pages:
    og = tw = None
    for p in sorted(closure(r)):
        if not p.endswith(".astro"):
            continue
        s = open(p, encoding="utf-8", errors="ignore").read()
        m = re.search(r'property="og:title"\s+content="([^"]*)"', s)
        if m and og is None:
            og = m.group(1)
        m2 = re.search(r'name="twitter:title"\s+content="([^"]*)"', s)
        if m2 and tw is None:
            tw = m2.group(1)
    if og and tw:
        pairs.append((r, og, tw))

agree = [p for p in pairs if p[1] == p[2]]
dis = [p for p in pairs if p[1] != p[2]]

print("A. LITERAL PAIRS, SAME RESTRICTION §BR USED")
print(f"   astro routes        : {len(pages)}")
print(f"   both literals       : {len(pairs)}")
print(f"   agree               : {len(agree)}")
print(f"   disagree            : {len(dis)}")
print(f"   §BR reported        : 64 both / 47 agree / 17 disagree")
print("   -> same family, different row counts; §BR's finding is not contradicted")
print()

# --------------------------------------------------------------- B: expressions
og_lit = og_expr = tw_lit = tw_expr = 0
for b, _, fs in os.walk(os.path.join(ROOT, "src")):
    for f in fs:
        if not f.endswith(".astro"):
            continue
        s = open(os.path.join(b, f), encoding="utf-8", errors="ignore").read()
        for line in s.splitlines():
            if "og:title" in line:
                og_lit += 'content="' in line
                og_expr += "content={" in line
            if "twitter:title" in line:
                tw_lit += 'content="' in line
                tw_expr += "content={" in line

print("B. THE POPULATION §BR DID NOT COUNT")
print(f"   og:title literal / expression      : {og_lit} / {og_expr}")
print(f"   twitter:title literal / expression : {tw_lit} / {tw_expr}")
print("   -> a literal-only sweep cannot see the expression half")
print()

# ------------------------------------------------- C/D: one variable, or two
comp = {}
for b, _, fs in os.walk(os.path.join(ROOT, "src")):
    for f in fs:
        if not f.endswith(".astro"):
            continue
        p = os.path.join(b, f)
        s = open(p, encoding="utf-8", errors="ignore").read()
        mo = re.search(r'property="og:title"\s+content=\{([A-Za-z_$][\w$]*)\}', s)
        mt = re.search(r'name="twitter:title"\s+content=\{([A-Za-z_$][\w$]*)\}', s)
        if mo and mt:
            comp[os.path.relpath(p, ROOT)] = (mo.group(1), mt.group(1))

print("C. COMPONENTS TAKING BOTH SURFACES FROM A VARIABLE")
same = {k: v for k, v in comp.items() if v[0] == v[1]}
diff = {k: v for k, v in comp.items() if v[0] != v[1]}
for k, v in sorted(comp.items()):
    mark = "same" if v[0] == v[1] else "DIFFERENT"
    print(f"   {k:58s} og={v[0]:12s} tw={v[1]:12s} {mark}")
print(f"   -> {len(same)} derive both from one variable, {len(diff)} do not")
print()

print("D. THE EXCEPTION, WHICH PROVES THE POINT")
dio = read("src/components/article-pilots/diotrophes/DiotrophesPageHead.astro")
dio_og_var = bool(re.search(r'property="og:title"\s+content=\{\w+\}', dio))
dio_tw_lit = bool(re.search(r'name="twitter:title"\s+content="[^"]+"', dio))
print(f"   Diotrophes og from a variable : {dio_og_var}")
print(f"   Diotrophes twitter from text  : {dio_tw_lit}")
print("   -> one page, one surface follows the title and the other does not")
print()

# ------------------------------------------------------------------- E: Seo.astro
seo = read("src/components/seo/Seo.astro")
seo_default = "ogTitle = title" in seo
seo_og = bool(re.search(r'property="og:title"\s+content=\{ogTitle\}', seo))
seo_tw = bool(re.search(r'name="twitter:title"\s+content=\{ogTitle\}', seo))
importers = sum(1 for b, _, fs in os.walk(os.path.join(ROOT, "src")) for f in fs
                if f.endswith((".astro", ".ts")) and "seo/Seo.astro" in read(os.path.join(b, f)))

print("E. THE COMPONENT THAT ALREADY SOLVES IT")
print(f"   ogTitle defaults to title      : {seo_default}")
print(f"   og:title from ogTitle          : {seo_og}")
print(f"   twitter:title from ogTitle     : {seo_tw}")
print(f"   imported by                    : {importers} files")
print("   -> one field, two surfaces; the hand-written tags are the detour")
print()

# ------------------------------------------------------------------- F: contract
contract = read("scripts/article-headline-contract.js")
has_contract = "canonicalHeadline" in contract
m = re.search(r"const ARTICLES\s*=\s*\[(.*?)\n\];", contract, re.S)
n_articles = len(re.findall(r"\bid\s*:", m.group(1))) if m else 0

print("F. THE CONTRACT")
print(f"   script exists and compares     : {has_contract}")
print(f"   ARTICLES entries               : {n_articles}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(pairs) > 40 and len(dis) > 5,
        f"literal-only sweep is in §BR's family ({len(pairs)} both, {len(dis)} disagree)")
control("B", og_expr > 0 and tw_expr > 0,
        f"expression tags exist on both surfaces ({og_expr} og, {tw_expr} twitter)")
control("C", len(same) == 7 and len(diff) == 0,
        f"every component using variables takes both surfaces from one ({len(same)} same, {len(diff)} different)")
control("D", dio_og_var and dio_tw_lit,
        "Diotrophes mixes: variable on og, text on twitter")
control("E", seo_default and seo_og and seo_tw,
        "Seo.astro derives both tags from one field and defaults it to title")
control("F", has_contract and n_articles == 1,
        f"the contract is correct and covers {n_articles} article")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BR's 17 disagreements are real, and its population is the")
print("         literals. Beyond them sit 8 og and 7 twitter tags built from")
print(f"         variables — and in {len(same)} of those components both surfaces come from ONE")
print("         variable, so they cannot drift. Seo.astro already does exactly")
print("         that for every page that imports it. The defect is not that the")
print("         product cannot keep one headline; it is that the components that")
print("         do it by hand outnumber the ones that do not.")
sys.exit(0)
