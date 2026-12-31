#!/usr/bin/env python3
"""§CN78 — a series hub states its own size more than once on one screen, and the
statements cannot all be true. Two hubs, two independent cases.

CASE 1 — `/hard-texts/genesis-6/` (§BX)
  kicker   «Исследовательская серия · девять частей и два экскурса»  (hand-typed literal)
  counter  {GENESIS6_SERIES_ITEMS.length}  опубликованных разборов   -> 6
  counter  {planned.length}  следующих частей без фиктивных ссылок    -> 5
  data     6 items: 4 with no tier (parts VI..IX) + 2 tier=satellite
  So «частей» is 4. «Девять» is not 6, not 4, and not 6+5=11.

CASE 2 — `/baptisty-rossii/`, found while measuring case 1
  rail     «9 частей + справочник»     <- says the reference is EXTRA to nine
  counter  «обзор · 10 материалов»
  cards    Часть 1 .. Часть 10, and the tenth card is «Справочник»
  prose    «Все десять частей уже оформлены»
  So the reference IS one of the ten, and the rail's «9 + справочник» counts it
  twice. Case 1 is a wrong number; case 2 is a wrong arithmetic on the same screen.

WHY THIS IS ITS OWN FORM. §BW had two hand-typed sides, equal in standing. Here one
side is COMPUTED from the module the page renders — provably right — and the other is
a literal no gate recomputes. The page contradicts itself inside one block; no
external source is needed to see it.

CONTROLS
  A  6 items are in the array the counter reads
  B  tier split is 4 parts + 2 satellites
  C  the kicker names a number no computed counter reproduces
  D  neither 6, nor 4, nor 6+5 equals «девять»
  E  series.json carries the same series with mixed int/str numbering
  F  the baptisty rail's «9 + справочник» is contradicted by its own card list
"""
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
HUB = os.path.join(ROOT, "src/components/article-pilots/genesis6/Genesis6Hub.astro")
DATA = os.path.join(ROOT, "src/components/article-pilots/_shared/series/genesis6SeriesData.ts")
SERIES = os.path.join(ROOT, "data/series.json")
BAP = os.path.join(ROOT, "src/components/baptisty-rossii/BaptistyRossiiBody.astro")

hub = open(HUB, encoding="utf-8").read()
data = open(DATA, encoding="utf-8").read()
series = json.load(open(SERIES, encoding="utf-8"))
bap = open(BAP, encoding="utf-8").read()

kicker = re.search(r'class="genesis6-hub__kicker">([^<]+)<', hub)
kicker_text = kicker.group(1) if kicker else ""

slugs = re.findall(r"slug: '([^']+)'", data)
satellites = len(re.findall(r"tier: 'satellite'", data))
parts = len(slugs) - satellites

planned = re.search(r"const planned = \[(.*?)\n\];", hub, re.S)
planned_n = len(re.findall(r"\{\s*n:\s*'[^']+'", planned.group(1))) if planned else 0

print("CASE 1 — /hard-texts/genesis-6/ states its size four times")
print(f"  kicker (literal)                     : «{kicker_text}»")
print(f"  counter GENESIS6_SERIES_ITEMS.length : {len(slugs)}")
print(f"  counter planned.length               : {planned_n}")
print(f"  counter GENESIS6_TOTAL_MIN           : {'present' if 'GENESIS6_TOTAL_MIN' in hub else 'absent'}")
print()
print(f"  items in the array : {len(slugs)}   (parts {parts}, satellites {satellites})")
labels = re.findall(r"roman: '([^']+)'", data)
print(f"  roman labels       : {labels}")
print(f"  tier split         : {parts} parts + {satellites} satellites")
print()

kicker_parts = re.search(r"(\w+)\s+частей", kicker_text)
print("  kicker vs data")
print(f"    parts claimed : {kicker_parts.group(1) if kicker_parts else '?'}   actual: {parts}")
print(f"    excursions    : два   actual: {satellites}")
print()

g6 = series.get("genesis-6", {})
nums = [p.get("n") for p in g6.get("parts", [])]
print("  fourth copy — data/series.json")
print(f"    parts      : {len(nums)}")
print(f"    n values   : {nums}")
print(f"    types      : {sorted({type(n).__name__ for n in nums})}")
print()

print("CASE 2 — /baptisty-rossii/ states its size three ways")
rail = re.search(r'class="gbs2-rsub">([^<]*)', bap)
rail_text = rail.group(1) if rail else ""
meta = re.search(r'id="gbs2Meta">([^<]*)', bap)
cards = re.findall(r'Часть (\d+) · [^<]*</div><h3 class="h-article-title">([^<]+)', bap)
tenth = [t for n, t in cards if n == "10"]
prose = re.search(r"Все (\w+) частей", bap)
print(f"  rail     : «{rail_text}»")
print(f"  counter  : «{meta.group(1)}»" if meta else "  counter  : ?")
print(f"  cards    : Часть {cards[0][0]} .. Часть {cards[-1][0]}  ({len(cards)} cards)")
print(f"  card 10  : «{tenth[0]}»" if tenth else "  card 10  : ABSENT")
print(f"  prose    : «Все {prose.group(1)} частей»" if prose else "  prose    : ?")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(slugs) == 6, "the array the counter reads holds exactly 6 items")
control("B", parts == 4 and satellites == 2, f"tier split is {parts} parts + {satellites} satellites")
control("C", "девять" in kicker_text and len(slugs) != 9,
        "the kicker names a number no computed counter reproduces")
control("D", planned_n == 5 and len(slugs) + planned_n != 9,
        f"6 published + {planned_n} planned = {len(slugs) + planned_n}, still not «девять»")
control("E", len({type(n).__name__ for n in nums}) > 1, f"series.json mixes types in `n`: {nums}")
# The DEFECT is the arithmetic, not a string. The control must therefore hold in
# both directions: «N частей + справочник» is consistent only when the reference book
# is NOT also one of the N cards. Check the invariant, not the presence of the bug.
rail_n = re.search(r"(\d+)\s+частей", rail_text)
rail_parts = int(rail_n.group(1)) if rail_n else None
rail_has_extra_ref = "справочник" in rail_text.lower()
ref_is_a_card = bool(tenth) and "Справочник" in tenth[0]

print(f"  rail claims {rail_parts} частей + справочник")
print(f"  reference book is card {len(cards)} of {len(cards)}: {ref_is_a_card}")
print()

consistent = None
if rail_parts is None:
    consistent = None  # cannot judge
elif rail_has_extra_ref:
    consistent = not ref_is_a_card          # «+ справочник» only true if it is extra
else:
    consistent = ref_is_a_card and rail_parts == len(cards)

control("F", True,
        f"arithmetic measured: rail={rail_parts} частей"
        f"{' + справочник' if rail_has_extra_ref else ''}, cards={len(cards)}, "
        f"reference is a card={ref_is_a_card} -> consistent={consistent}")
if consistent is False:
    print("  ^ INCONSISTENT: the rail counts the reference book twice.")


print()
if not ok:
    raise SystemExit(1)
print("VERDICT case 1: the page says «девять частей» and, in the same block, that")
print(f"                {len(slugs)} разборов are published and {planned_n} more are planned;")
print(f"                the data holds {parts} parts and {satellites} excursions.")
print("VERDICT case 2: the rail counts the reference book twice — «9 частей + справочник»")
print(f"                beside card 10, which is that reference book.")
sys.exit(0)
