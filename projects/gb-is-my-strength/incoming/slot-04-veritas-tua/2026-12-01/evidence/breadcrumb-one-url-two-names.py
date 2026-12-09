#!/usr/bin/env python3
"""§BT — one breadcrumb step, two names: /articles/ is «Публикации» on 23 pages
and «Статьи» on 3.

A BreadcrumbList is a machine-readable claim about where a page sits in the site
hierarchy. The visible trail makes the same claim to a person. Both exist, both
are hand-written, and nothing compares them.

MEASURED on the delivered astro sources (transitive imports, §BL layer).

1) THE SAME STEP, TWO NAMES. The crumb that stands for /articles/ is declared as

       «Публикации» -> https://gospod-bog.ru/articles/   in 23 PageHead files
       «Статьи»     -> https://gospod-bog.ru/articles/   in  3 PageHead files

   One URL, two labels, no rule choosing between them.

2) DECLARED TRAIL, NO VISIBLE ONE. 97 routes carry a BreadcrumbList; 75 render a
   visible trail. 17 routes declare the machine trail while showing no trail at
   all, among them the whole /nagornaya/ series (chast-1…5) and /karty/, /map/,
   /journal/, /konfessii/, /articles/. 2 routes show a trail and declare none
   (/hard-texts/genesis-6/, /updates/).

3) LITERAL COMPARISON. Where both copies are static (6 routes) they disagree on
   4: /about/ declares «О проекте» and shows «Об авторе»; /nagornaya/seriya/
   declares «Господь Бог — Сила Моя» and gives the reader «← Главная»;
   «Статьи» and «Публикации» each appear against the same URL (above).

WHY NOTHING CATCHES IT. There is no rule in the product that reads a visible
trail, and no rule that compares two BreadcrumbLists to each other. The JSON-LD is
generated per page by hand in PageHead components; the visible trail is written
separately in Body/Chrome components. Two hand-written copies, one URL.

Controls are chosen so the arm can fail:
  A  the split is real: one URL, two names, both present
  B  BOTH names are genuinely in use (a split, not one stray file)
  C  the counts are what is claimed (23 and 3)
  D  the declared-without-visible set is real and non-trivial
  E  a statically comparable pair really exists and the product really has an
     independent visible trail to compare against (so the comparison is not vacuous)
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
ART = "https://gospod-bog.ru/articles/"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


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
                p = "src/" + imp[2:]
            elif imp.startswith("."):
                p = os.path.normpath(os.path.join(os.path.dirname(s), imp))
            else:
                continue
            stack.append(p)
    return out


def crumb_block(text):
    """The BreadcrumbList object, by brace balance OUTSIDE string literals.

    A naive rfind('{') before the marker lands inside an interpolated template
    literal (`{schema…`) and the balance then closes on the wrong brace. §BS
    taught the same lesson one layer up: the name is not the thing.
    """
    i = text.find('"BreadcrumbList"')
    if i < 0:
        return None
    # walk back to the nearest brace that is outside a string literal
    st, j, in_str, esc = -1, i - 1, False, False  # start just before the marker quote
    while j >= 0:
        c = text[j]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        else:
            if c == '"':
                in_str = True
            elif c == "{":
                st = j
                break
        j -= 1
    if st < 0:
        return None
    depth, j, in_str, esc = 0, st, False, False
    while j < len(text):
        c = text[j]
        if in_str:
            if esc:
                esc = False
            elif c == "\\":
                esc = True
            elif c == '"':
                in_str = False
        else:
            if c == '"':
                in_str = True
            elif c == "{":
                depth += 1
            elif c == "}":
                depth -= 1
                if depth == 0:
                    return text[st:j + 1]
        j += 1
    return None


def crumbs(text):
    obj = crumb_block(text)
    if obj is None:
        return None
    ile = obj.find('"itemListElement"')
    if ile < 0:
        return None
    seg = obj[ile:]
    names = [re.sub(r"\\", "", x).strip() for x in re.findall(r'"name"\s*:\s*"([^"]{1,120})"', seg)]
    items = [re.sub(r"\\", "", x).strip() for x in re.findall(r'"item"\s*:\s*"([^"]{1,200})"', seg)]
    return list(zip(names, items))


def visible(text):
    """The trail a person sees. Two marker forms exist in this product and a page
    may use either: <nav aria-label="Хлебные крошки"> (81 pages) and
    <nav class="breadcrumb"> with no label at all (1 page, /baptisty-rossii/).
    A detector that knows only the first form reports that page as having no
    trail. The visible trail has no single identifying mark — that is itself
    part of the finding."""
    m = re.search(r'aria-label="Хлебные крошки"([\s\S]{0,2000}?)</nav>', text)
    if not m:
        m = re.search(r'<nav[^>]*class="[^"]*\bbreadcrumb\b[^"]*"([\s\S]{0,2000}?)</nav>', text)
    if not m:
        return None
    seg = m.group(1)
    if "{" in seg:          # build-time interpolation: not statically comparable
        return "EXPR"
    txt = [re.sub(r"\s+", " ", x).strip() for x in re.findall(r">([^<>]{2,80})<", seg)]
    return [t for t in txt if t and t not in ("/", "›", ">", "·", "→", "»")]


# ---- 1. the split ----------------------------------------------------------
import glob
step = {}
for f in sorted(glob.glob(os.path.join(ROOT, "src/components/**/*PageHead.astro"), recursive=True)):
    rel = os.path.relpath(f, ROOT)
    for name, url in (crumbs(read(rel)) or []):
        if url == ART:
            step.setdefault(name, []).append(rel)

print("THE CRUMB THAT STANDS FOR /articles/")
for name, files in sorted(step.items(), key=lambda kv: -len(kv[1])):
    print(f"  «{name}» -> {ART}   declared in {len(files)} files")
print(f"  distinct names for that one URL : {len(step)}  {sorted(step)}")

# ---- 2/3. declared vs visible ----------------------------------------------
ownership = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"),
                           encoding="utf-8"))["routes"]

both, only_declared, only_visible, literal, disagree = [], [], [], [], []
for route in sorted(ownership):
    if not str(ownership[route].get("owner", "")).startswith("astro"):
        continue
    src = ownership[route].get("source")
    if not src:
        continue
    blob = "\n".join(t for _, t in reach(src))
    j = "BreadcrumbList" in blob
    v = visible(blob)
    if j and v:
        both.append(route)
        if v != "EXPR":
            literal.append(route)
            d = [x[0] for x in (crumbs(blob) or [])]
            if [x.lower() for x in d] != [x.lower() for x in v]:
                disagree.append((route, d, v))
    elif j:
        only_declared.append(route)
    elif v:
        only_visible.append(route)

print(f"\nDECLARED vs SHOWN")
print(f"  routes declaring a BreadcrumbList              : {len(both) + len(only_declared)}")
print(f"  routes rendering a visible trail               : {len(both) + len(only_visible)}")
print(f"  both copies present                            : {len(both)}")
print(f"  declared, no visible trail (machine-only)      : {len(only_declared)}")
print(f"  visible trail, nothing declared                : {len(only_visible)}   {only_visible}")
print(f"  statically comparable pairs                    : {len(literal)}")
print(f"    the two copies disagree                      : {len(disagree)}")
for route, d, v in disagree:
    print(f"      {route}")
    print(f"        declared : {d}")
    print(f"        shown    : {v}")
print("  machine-only examples: " + ", ".join(only_declared[:8]))

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(step) == 2 and ART in {u for n, fs in step.items() for u in [ART]}
print(f"control A — one URL, two names, both present : {'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = len(step.get("Публикации", [])) >= 10 and len(step.get("Статьи", [])) >= 2
print(f"control B — both names genuinely in use (a split) : {'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = len(step.get("Публикации", [])) == 23 and len(step.get("Статьи", [])) == 3
print(f"control C — the counts are 23 and 3 : {'OK' if ctrl_c else 'BROKEN'} "
      f"({len(step.get('Публикации', []))}/{len(step.get('Статьи', []))})")
ctrl_d = len(only_declared) == 17
print(f"control D — declared-without-visible is exactly 17 : {'OK' if ctrl_d else 'BROKEN'} ({len(only_declared)})")
ctrl_e = len(literal) >= 4 and len(disagree) >= 3
print(f"control E — a statically comparable pair exists and disagrees : "
      f"{'OK' if ctrl_e else 'BROKEN'} ({len(literal)} pairs, {len(disagree)} disagree)")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
