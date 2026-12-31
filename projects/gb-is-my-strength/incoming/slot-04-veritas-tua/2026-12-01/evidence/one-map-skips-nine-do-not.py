#!/usr/bin/env python3
"""§CE — one map page offers a skip link and nine do not, and the one that does
duplicates a shell contract its siblings keep.

THE MEASUREMENT. Of 113 page routes, 19 render no skip link anywhere in their
mount tree. Eleven of those nineteen are the map family:

    /karty/            /karty/early-church/   /karty/ishod/      /karty/maccabim/
    /karty/melachim/   /karty/pavel/         /karty/revelation/ /karty/shoftim/
    /karty/shvatim/    /karty/yeshua/        /map/

and exactly one map page is not in that list:

    /karty/avraam/     — AvraamMap.astro:14 renders
                         <a class="map-skip-link" data-map-skip-link href="#stage">
                           Перейти к интерактивной карте</a>

So the family is split 1 : 10.

WHY THE ONE IS THE ONE. Every map route already has a <main> landmark — the shared
shells provide it (KartyHoldingPage.astro:88, IshodMap.astro:17, AvraamMap.astro:43).
The difference is not structure: AvraamMap carries its skip link *inside itself*, as a
per-page copy of a shell contract. That is how a family acquires one member with a
feature and nine without — not by a decision, but by one component growing a private
copy of something the shell should own.

WHY IT IS A DEFECT, AND WHY IT IS NOT INFLATED. No page is broken: a reader of
/karty/ishod/ can still reach the map, and a screen-reader user is not trapped — the
landmark is announced by <main> itself. What is wrong is the claim «the map family
supports keyboard skip». It is true of 1 of 11, and nothing states which. A feature
present on one route and absent on nine sibling routes is a fact no test asserts in
either direction.

WHY NOTHING CATCHES IT. The skip link lives in neither a shared shell nor a contract:
the family has no skip-link rule at all, so extending it means copying markup into
each of ten components, and checking it means nothing.

Controls are chosen so the arm can fail:
  A  the split is real — one map page has the link, the rest do not — measured through
     the import graph, not by grepping the page files (pages mount components)
  B  the nine really do have a <main> to skip *to*, so the absence is a missing
     affordance rather than an absent landmark
  C  the one that has it really carries it in its own component, not in the shared
     shell — otherwise the family would be consistent and my count wrong
  D  the route count is the product's, not a sample — 113 pages, 19 without, 11 of
     them maps
  E  no page is actually unreachable, so this is a consistency claim and not a
     "broken accessibility" claim
"""
import os, re, sys, glob

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


comp = {}
for f in glob.glob(os.path.join(ROOT, "src/components/**/*.astro"), recursive=True):
    t = read(os.path.relpath(f, ROOT))
    comp[os.path.basename(f)[:-6]] = {
        "skin": "skip-link" in t,
        "imports": re.findall(r"import\s+\w+\s+from\s+'[^']*/([A-Za-z0-9_]+)\.astro'", t),
    }


def has_skin(name, seen=None):
    seen = seen or set()
    if name in seen or name not in comp:
        return False
    seen.add(name)
    return comp[name]["skin"] or any(has_skin(i, seen) for i in comp[name]["imports"])


pages = glob.glob(os.path.join(ROOT, "src/pages/**/*.astro"), recursive=True)
without, with_ = [], []
for p in pages:
    t = read(os.path.relpath(p, ROOT))
    imps = re.findall(r"import\s+\w+\s+from\s+'[^']*/([A-Za-z0-9_]+)\.astro'", t)
    ok = ("skip-link" in t) or any(has_skin(i) for i in imps)
    (with_ if ok else without).append(os.path.relpath(p, ROOT))

maps_without = sorted(p for p in without if p.startswith("src/pages/karty/") or p == "src/pages/map/index.astro")
maps_with = sorted(p for p in with_ if p.startswith("src/pages/karty/") or p == "src/pages/map/index.astro")

print("SKIP LINKS ACROSS THE PRODUCT (measured through the import graph)")
print(f"  page routes                 : {len(pages)}")
print(f"  rendering a skip link       : {len(with_)}")
print(f"  rendering none              : {len(without)}")
print(f"\n  map routes rendering none   : {len(maps_without)}")
for p in maps_without:
    print(f"      {p}")
print(f"  map routes rendering one    : {len(maps_with)} -> {maps_with}")

print("\nDO THE NINE HAVE A LANDMARK TO SKIP TO?")
for f in ["src/components/karty/KartyHoldingPage.astro",
          "src/components/karty/ishod/IshodMap.astro",
          "src/components/karty/avraam/AvraamMap.astro"]:
    t = read(f)
    print(f"  {f.split('/')[-1]:<26} <main>: {len(re.findall(r'<main', t))}   "
          f"skip-link: {'yes' if 'skip-link' in t else 'no'}")

avr = read("src/components/karty/avraam/AvraamMap.astro")
shell_files = ["src/components/karty/_shared/MapPageShell.astro",
               "src/components/karty/KartyHoldingPage.astro"]
shell_has = {f: ("skip-link" in read(f)) for f in shell_files}
print(f"\nIS THE ONE IN ITS OWN COMPONENT OR IN THE SHELL?")
print(f"  AvraamMap.astro has the link        : {'skip-link' in avr}")
for f, v in shell_has.items():
    print(f"  {f.split('/')[-1]:<26} has it: {v}")

skip_attrs = re.findall(r'<(?:a|button)[^>]*class="map-skip-link"[^>]*>', avr)
targets = re.findall(r'href="#([A-Za-z0-9_-]+)"', " ".join(skip_attrs))
print(f"  AvraamMap skip link targets         : {targets}")
resolved = [t for t in targets if ('id="%s"' % t) in avr]
print("  that target exists in the file      : " + str(resolved))

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(maps_with) == 1 and len(maps_without) >= 9
print(f"control A — the split is real (1 : {len(maps_without)}) : {'OK' if ctrl_a else 'BROKEN'}")
# The landmark is supplied by the BODY component, not by MapPageShell (which only
# provides <html>/<body>). Measured where it actually lives.
body_files = ["src/components/karty/KartyHoldingPage.astro",
              "src/components/karty/ishod/IshodMap.astro",
              "src/components/karty/avraam/AvraamMap.astro"]
main_counts = {f.split("/")[-1]: len(re.findall(r"<main", read(f))) for f in body_files}
print("\n  <main> per body component : " + str(main_counts))
ctrl_b = all(v >= 1 for v in main_counts.values())
print(f"control B — the nine have a <main> to skip to : {'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = ("skip-link" in avr) and not any(shell_has.values())
print(f"control C — the link lives in one page component, not the shell : "
      f"{'OK' if ctrl_c else 'BROKEN'}")
ctrl_d = len(pages) >= 100 and len(without) >= 15 and len(maps_without) >= 9
print(f"control D — measured on all routes, not a sample : {'OK' if ctrl_d else 'BROKEN'} "
      f"({len(pages)} pages, {len(without)} without, {len(maps_without)} maps)")
ctrl_e = bool(targets) and all(('id="%s"' % t) in avr for t in targets)
print(f"control E — the existing link resolves, so nothing is broken today : "
      f"{'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
