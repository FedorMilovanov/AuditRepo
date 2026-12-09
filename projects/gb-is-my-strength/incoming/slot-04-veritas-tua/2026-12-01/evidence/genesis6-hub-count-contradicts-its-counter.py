#!/usr/bin/env python3
"""§BX — the Genesis 6 hub advertises «девять частей и два экскурса» while the
page's own counters say six.

ONE PAGE, THREE STATEMENTS OF ITS SIZE, TWO OF THEM DISAGREEING:

  prose kicker   «Исследовательская серия · девять частей и два экскурса»
                 — a hand-typed literal, 9 parts + 2 excursions = 11 items

  status counter {GENESIS6_SERIES_ITEMS.length} опубликованных разборов
                 — computed from the array: 6

  status counter {GENESIS6_TOTAL_MIN} минут чтения
                 — computed from the same 6

So the page states its size twice under one heading, from one screen, and the two
numbers cannot both be true. The array is 6 items long and always was; the kicker
is a string nobody recomputes.

WHAT THE 6 ACTUALLY ARE — measured from the item data, not from names:
    tier 'part'      , rendered «Часть N»     : 4   (VI, VII, VIII, IX)
    tier 'satellite' , rendered «Экскурс N»   : 2   (VI-A, VI-B)
So even the word «частей» in the kicker is wrong twice over: there are 4 parts, not
9, and 2 excursions, which matches — but 9 + 2 does not describe this series at
all. A reader who trusts the kicker looks for five parts that do not exist.

THE FOURTH COPY OF THE SAME FACT. data/series.json holds genesis-6 as 6 entries
whose `n` values are 6, "6A", "6B", 7, 8, 9 — mixed int and str in one field —
while the page data uses roman numerals VI/VI-A/VI-B/VII/VIII/IX and the MDX titles
use neither. Four representations of the numbering, none reconciled.

WHY NOTHING CATCHES IT. No contract reads the kicker string; grep for «девять» in
scripts/*genesis6* returns nothing. The counters are computed and therefore always
self-consistent, which makes them look like the authority while sitting beside a
literal that contradicts them.

Controls are chosen so the arm can fail:
  A  the counter really is computed from the array, so it is the trustworthy side
  B  the kicker really is a hand-typed literal naming a different total
  C  the item data really splits part/satellite, so «частей» is measured, not assumed
  D  the array is not 9 and never could be: no ninth item exists in the data file
  E  series.json really carries the same six items under a third numbering, so the
     disagreement is not a one-off string but a fourth unreconciled copy
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
HUB = "src/components/article-pilots/genesis6/Genesis6Hub.astro"
DATA = "src/components/article-pilots/_shared/series/genesis6SeriesData.ts"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


hub = read(HUB)
data = read(DATA)

k = re.search(r'genesis6-hub__kicker">([^<]+)<', hub)
kicker = k.group(1).strip() if k else ""
print("THE HUB PAGE STATES ITS OWN SIZE TWICE")
print(f"  prose kicker : «{kicker}»")
print(f"  counter      : {{GENESIS6_SERIES_ITEMS.length}} опубликованных разборов")
print(f"  counter      : {{GENESIS6_TOTAL_MIN}} минут чтения")

# parse items
body = data.split("export const GENESIS6_SERIES_ITEMS")[1] if "export const GENESIS6_SERIES_ITEMS" in data else ""
blocks = re.split(r"\n\s*\{\s*\n", body)[1:]
parts, sats = [], []
for b in blocks:
    r = re.search(r"roman:\s*'([^']+)'", b)
    if not r:
        continue
    tier = re.search(r"tier:\s*'([^']+)'", b)
    if tier and tier.group(1) == "satellite":
        sats.append(r.group(1))
    else:
        parts.append(r.group(1))
total = len(parts) + len(sats)
print(f"\nWHAT THE ITEMS ACTUALLY ARE")
print(f"  tier 'part'      («Часть N»)   : {len(parts)}  {parts}")
print(f"  tier 'satellite' («Экскурс N») : {len(sats)}  {sats}")
print(f"  total items                    : {total}")

NUM = {"один": 1, "два": 2, "три": 3, "четыре": 4, "пять": 5, "шесть": 6,
       "семь": 7, "восемь": 8, "девять": 9, "десять": 10}
# longest first: «девять» must not lose to the «два» inside «два экскурса»
claimed_parts = next((NUM[w] for w in sorted(NUM, key=len, reverse=True) if w in kicker.lower()), None)
claimed_exc = None
mexc = re.search(r"(один|два|три|четыре|пять)\s+экскурс", kicker.lower())
if mexc:
    claimed_exc = NUM[mexc.group(1)]
print(f"\n  kicker claims : {claimed_parts} частей, {claimed_exc} экскурса")
print(f"  reality       : {len(parts)} части, {len(sats)} экскурса")

series = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
g6 = series.get("genesis-6", {}).get("parts", [])
ns = [p.get("n") for p in g6]
mixed = any(isinstance(x, str) for x in ns) and any(isinstance(x, int) for x in ns)
print(f"\nTHE FOURTH COPY — data/series.json genesis-6")
print(f"  entries : {len(g6)}")
print(f"  n values: {ns}")
print(f"  mixed int/str in one field : {mixed}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = "{GENESIS6_SERIES_ITEMS.length}" in hub and "{GENESIS6_TOTAL_MIN}" in hub
print(f"control A — the counter is computed from the array : {'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = bool(kicker) and claimed_parts == 9 and claimed_parts != total
print(f"control B — the kicker is a literal naming a different total : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({claimed_parts} vs {total})")
ctrl_c = len(parts) >= 3 and len(sats) >= 2
print(f"control C — items really split part/satellite : {'OK' if ctrl_c else 'BROKEN'} "
      f"({len(parts)}/{len(sats)})")
ctrl_d = total != 9 and len(parts) != 9
print(f"control D — no ninth item exists in the data : {'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = len(g6) == total and mixed
print(f"control E — series.json carries the same six under a third numbering : "
      f"{'OK' if ctrl_e else 'BROKEN'} ({len(g6)} entries, mixed={mixed})")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
