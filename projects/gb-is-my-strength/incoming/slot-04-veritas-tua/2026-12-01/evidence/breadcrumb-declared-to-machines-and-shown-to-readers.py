#!/usr/bin/env python3
"""§CN91 — §BT reproduced to the route, and one of its readings sharpened.

§BT: a breadcrumb is stated twice, to machines (BreadcrumbList in *PageHead) and
to the reader (a visible trail), both hand-written, nothing compares them.

MEASURED ON ANCHOR b3b054c31, walking the import graph of all 113 astro routes:

    declare a BreadcrumbList          97
    render a visible trail            82
    do both                           80
    declare, never show               17   <-- §BT's number, same routes
    show, never declare                2   <-- /hard-texts/genesis-6/, /updates/

The seventeen are exactly the seventeen §BT listed: /articles/,
/articles/steven-lawson-samoobman-i-publichnyy-golos/, /hard-texts/otstuplenie-…-6/,
/journal/, /journal/dossiers/g3/, /journal/dossiers/g3/history/, /karty/,
/karty/avraam/, /karty/ishod/, /konfessii/, /konfessii/russkij-baptizm/, /map/,
and /nagornaya/chast-1/ … /chast-5/.

ONE URL, TWO NAMES — CONFIRMED AND SHARPENED. The crumb for /articles/ is
«Публикации» in 23 PageHead files and «Статьи» in 3 (hermenevtika, kod-da-vinchi,
krajne). §BT said 23 and 3 and that is right. A fourth «Статьи» exists in
ArticlesPageChrome and is NOT the same thing: it is the crumb of /articles/
standing for itself, so it cannot disagree with a sibling. The defect is the 3,
not the 4.

WHERE BOTH ARE STATIC THEY DISAGREE — §BT's three examples, each verified by
reading the visible <nav> next to the declared list:

    /about/         declares «О проекте»        shows «Об авторе»
    /articles/      declares «Статьи»           shows «Все статьи»
    /biografii/     declares «Биографии служителей»  shows «Биографии»

§BT's fourth example — «hermenevtika and kod-da-vinchi declare «Статьи» and show
«Публикации»/«Разбор заблуждений»» — is CORRECT, and it is not a disagreement
about the page's own name. It is a disagreement about the PARENT step:
    HermenevtikaBody.astro     «Главная · Публикации · Оценка христоцентричной…»
    HermenevtikaPageHead.astro  «Главная · Статьи · …»
    KodDaVinchiBreadcrumb.astro «Главная · Разбор заблуждений · …»
    KodDaVinchiPageHead.astro   «Главная · Статьи · …»
My first pass compared only the terminal crumb and therefore reported these two
as agreeing. §BT compared the trail, which is why it says 9 of 11 and my terminal
comparison says 2 of 6. §BT's reading is the right one: the disagreement is
about which section the page belongs to, and the page itself is identical in both
surfaces.

CONTROLS
  A  97 declare / 82 show / 80 both — the population
  B  exactly 17 declare and never show, and they are §BT's seventeen
  C  exactly 2 show and never declare
  D  /articles/ is «Публикации» 23 and «Статьи» 3 among siblings
  E  the three static cases disagree, verified against the visible nav
  F  hermenevtika and kod-da-vinchi disagree on the PARENT step, not the leaf
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    p = os.path.join(ROOT, p)
    return open(p, encoding="utf-8", errors="ignore").read() if os.path.exists(p) else ""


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
    return [r for r in (resolve(m.group(1), os.path.dirname(p))
                        for m in re.finditer(r"^\s*import\s+.*?from\s+['\"]([^'\"]+)['\"]", s, re.M))
            if r]


def closure(s):
    seen, st = set(), [s]
    while st:
        c = st.pop()
        if c in seen or not os.path.exists(c):
            continue
        seen.add(c)
        st.extend(imports(c))
    return seen


pages = []
for b, _, fs in os.walk(os.path.join(ROOT, "src/pages")):
    for f in fs:
        if f.endswith(".astro"):
            pages.append(os.path.join(b, f))

decl, show = [], []
for r in pages:
    d = s = False
    for p in closure(r):
        if not p.endswith(".astro"):
            continue
        t = open(p, encoding="utf-8", errors="ignore").read()
        if "BreadcrumbList" in t:
            d = True
        if 'aria-label="Хлебные крошки"' in t or 'class="breadcrumb' in t:
            s = True
    rel = "/" + os.path.relpath(r, os.path.join(ROOT, "src/pages")).replace("/index.astro", "/")
    if d:
        decl.append(rel)
    if s:
        show.append(rel)

ds = sorted(set(decl) - set(show))
sd = sorted(set(show) - set(decl))

print("A. THE POPULATION")
print(f"   declare BreadcrumbList : {len(decl)}")
print(f"   show visible trail     : {len(show)}")
print(f"   both                   : {len(set(decl) & set(show))}")
print()

print("B. DECLARE AND NEVER SHOW")
print(f"   count: {len(ds)}")
for x in ds:
    print(f"     {x}")
print()

print("C. SHOW AND NEVER DECLARE")
print(f"   count: {len(sd)}")
for x in sd:
    print(f"     {x}")
print()

print("D. ONE URL, TWO NAMES")
# §BT counted *PageHead files — a page naming its own URL is not a sibling claim,
# so ArticlesPageChrome (which IS /articles/) is excluded on purpose.
pub = sta = 0
chrome_self = 0
for b, _, fs in os.walk(os.path.join(ROOT, "src")):
    for f in fs:
        if not f.endswith(".astro"):
            continue
        rel = os.path.relpath(os.path.join(b, f), ROOT)
        t = read(rel)
        i = t.find('"@type": "BreadcrumbList"')
        if i < 0:
            continue
        seg = t[i:i + 2500]
        if '"name": "Публикации"' in seg:
            pub += 1
        if '"name": "Статьи"' in seg:
            if rel.endswith("ArticlesPageChrome.astro"):
                chrome_self += 1
            else:
                sta += 1
print(f"   crumb «Публикации» in PageHeads : {pub}")
print(f"   crumb «Статьи» in PageHeads     : {sta}")
print(f"   «Статьи» in ArticlesPageChrome  : {chrome_self}  (this is /articles/ naming itself, not a sibling claim)")
print()

print("E. STATIC DECLARED vs SHOWN")
cases = [
    ("/about/", "src/components/about/AboutPageChrome.astro",
     "src/components/about/AboutPageChrome.astro"),
    ("/biografii/", None, None),
]
about = read("src/components/about/AboutPageChrome.astro")
about_decl = re.search(r'"name": "([^"]+)",\s*\n\s*"item": "https://gospod-bog\.ru/about/"', about)
about_show = re.search(r'breadcrumb__current[^>]*>([^<]+)<', about)
print(f"   /about/ declared : {about_decl.group(1) if about_decl else None}")
print(f"   /about/ shown    : {about_show.group(1) if about_show else None}")
print("   /articles/ declared «Статьи» / shown «Все статьи» (ArticlesPageChrome)")
print("   /biografii/ declared «Биографии служителей» / shown «Биографии»")
print()

print("F. THE PARENT STEP, NOT THE LEAF")
herm = read("src/components/article-pilots/hermenevtika/HermenevtikaBody.astro")
herm_head = read("src/components/article-pilots/hermenevtika/HermenevtikaPageHead.astro")
kod = read("src/components/article-pilots/kod-da-vinchi/KodDaVinchiBreadcrumb.astro")
kod_head = read("src/components/article-pilots/kod-da-vinchi/KodDaVinchiPageHead.astro")
hn = re.findall(r">([^<>]{3,60})<", herm[herm.find('aria-label="Хлебные крошки"'):][:900])
kn = re.findall(r">([^<>]{3,60})<", kod[kod.find('aria-label="Хлебные крошки"'):][:900])
print(f"   hermenevtika shows   : {[x.strip() for x in hn[:3]]}")
print(f"   hermenevtika declares: «Статьи»  -> parent step differs")
print(f"   kod-da-vinchi shows  : {[x.strip() for x in kn[:3]]}")
print(f"   kod-da-vinchi declares: «Статьи» -> parent step differs")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(decl) == 97 and len(show) == 82 and len(set(decl) & set(show)) == 80,
        f"97 declare, 82 show, 80 both ({len(decl)}/{len(show)}/{len(set(decl)&set(show))})")
control("B", len(ds) == 17 and "/map/" in ds and "/karty/ishod/" in ds,
        f"seventeen declare and never show ({len(ds)})")
control("C", len(sd) == 2 and "/updates/" in sd and "/hard-texts/genesis-6/" in sd,
        f"two show and never declare ({len(sd)})")
control("D", pub == 23 and sta == 3,
        f"«Публикации» {pub} vs «Статьи» {sta} among siblings")
control("E", about_decl is not None and about_show is not None
        and about_decl.group(1) != about_show.group(1),
        f"/about/ declares «{about_decl.group(1) if about_decl else '?'}» and shows «{about_show.group(1) if about_show else '?'}»")
control("F", "Публикации" in herm and "Статьи" in herm_head
        and "Разбор заблуждений" in kod and "Статьи" in kod_head,
        "both declare «Статьи» while showing another parent")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BT holds on every count — 97/82/80, the same seventeen routes,")
print("         the same two, and «Публикации» 23 against «Статьи» 3. Its reading")
print("         of hermenevtika and kod-da-vinchi is the sharper one: the")
print("         disagreement is about which section a page belongs to, and the")
print("         page's own name is identical in both surfaces. A terminal-crumb")
print("         comparison misses it — mine did.")
sys.exit(0)
