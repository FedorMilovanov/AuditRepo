#!/usr/bin/env python3
"""§CN95 — §BS confirmed on the anchor, and the contradiction is inside one file.

§BS: the byline renders data-editorial-slot="published" and
data-editorial-slot="modified"; JSON-LD declares datePublished and dateModified
separately; the slot named "modified" must carry the latter. On the Nagornaya
series all five shells put the PUBLICATION date in the slot named "modified" and
label it «Опубликовано».

MEASURED ON ANCHOR b3b054c31, per part:

    chast-1..5   NagornayaChastNMainShell.astro
        data-editorial-slot="modified"   1 occurrence
        data-editorial-slot="published"  0 occurrences

    the slot's content, all five:
        <p class="article-updated ..." data-editorial-slot="modified">
          Опубликовано: <time datetime="2026-05-01">1 мая 2026</time></p>

    the same route's JSON-LD (NagornayaChastNPageHead.astro):
        "datePublished": "2026-05-01T00:00:00+03:00"
        "dateModified":  "2026-06-22T16:21:02+03:00"

So the slot called "modified" carries the value of datePublished, under the word
«Опубликовано», and the page's real dateModified (2026-06-22) appears nowhere in
the byline. The contradiction needs no second surface to be visible: one file
declares which slot name means what, and the same page fills that slot with the
other field.

THE CORRECT SHAPE ALREADY EXISTS, and it is one series away:

    BaptistyRossiiDvaSezda1884Body.astro:18
        <time datetime="2026-06-03" data-editorial-slot="published">3 июня 2026</time>
        <div class="article-updated" data-editorial-slot="modified">
          Обновлено <time datetime="2026-06-13">13 июня 2026</time></div>

    and that page's JSON-LD says dateModified 2026-06-13 — the slot agrees with
    the field, and the visible word («Обновлено») agrees with the slot name.

Five baptisty files carry a modified slot, all in that shape. So this is not
«the product cannot»; it is one series doing it differently.

NOTE ON THE COUNT: §BS says 13 routes render the slot, 5 carry dateModified,
5 carry datePublished, 3 do not resolve. I reproduce the five Nagornaya shells
exactly and the five baptisty files exactly. The wider 13-route population I did
not reproduce — my import-graph walk sees fewer routes with a visible slot than
§BS, the same gap recorded in §CN94. The five-and-five that decide the finding
are reproduced without ambiguity.

WHY NOTHING CATCHES IT: the editorial metadata contract asserts that a slot
exists and is well formed. It never asserts that the slot named "modified"
differs from the one named "published", and never compares the visible word to
the slot name. A slot can therefore be named one thing, filled from another, and
labelled a third, and every assertion passes.

CONTROLS
  A  all five Nagornaya shells have a modified slot and no published slot
  B  that slot carries 2026-05-01 under the word «Опубликовано»
  C  the same route's JSON-LD says datePublished 2026-05-01, dateModified 2026-06-22
  D  so the slot's value equals datePublished, not dateModified
  E  the baptisty shape does it correctly: slot date == dateModified, word «Обновлено»
  F  no contract asserts the slot differs from its sibling
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    p = os.path.join(ROOT, p)
    return open(p, encoding="utf-8", errors="ignore").read() if os.path.exists(p) else ""


shells, heads = {}, {}
for n in range(1, 6):
    shells[n] = read(f"src/components/nagornaya/chast-{n}/NagornayaChast{n}MainShell.astro")
    heads[n] = read(f"src/components/nagornaya/chast-{n}/NagornayaChast{n}PageHead.astro")

print("A. THE FIVE SHELLS")
mod = pub = 0
for n in range(1, 6):
    m = shells[n].count('data-editorial-slot="modified"')
    p_ = shells[n].count('data-editorial-slot="published"')
    mod += m
    pub += p_
    print(f"   chast-{n}  modified={m}  published={p_}")
print()

print("B. WHAT THE MODIFIED SLOT HOLDS")
vals = {}
for n in range(1, 6):
    m = re.search(r'data-editorial-slot="modified"[^>]*>\s*([^<]*?)<time[^>]*datetime="(\d{4}-\d{2}-\d{2})"', shells[n])
    if not m:
        m = re.search(r'data-editorial-slot="modified"[^>]*>([^<]*)', shells[n])
    word = (m.group(1).strip() if m else "?")
    date = (m.group(2) if m and m.lastindex and m.lastindex >= 2 else None)
    vals[n] = (word, date)
    print(f"   chast-{n}  word=«{word}»  slot date={date}")
print()

print("C. WHAT THE SAME ROUTE'S JSON-LD SAYS")
jd = {}
for n in range(1, 6):
    a = re.search(r'"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})', heads[n])
    b = re.search(r'"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})', heads[n])
    jd[n] = (a.group(1) if a else None, b.group(1) if b else None)
    print(f"   chast-{n}  datePublished={jd[n][0]}  dateModified={jd[n][1]}")
print()

print("D. THE SLOT CARRIES datePublished, NOT dateModified")
mismatched = 0
for n in range(1, 6):
    word, slot = vals[n]
    dp, dm = jd[n]
    if slot and dp and slot == dp and slot != dm:
        mismatched += 1
print(f"   slots whose value equals datePublished and not dateModified: {mismatched} of 5")
print()

print("E. THE BAPTISTY SHAPE, WHICH IS CORRECT")
bap = read("src/components/baptisty-rossii/BaptistyRossiiDvaSezda1884Body.astro")
bap_head = read("src/components/baptisty-rossii/BaptistyRossiiDvaSezda1884PageHead.astro")
slotm = re.search(r'data-editorial-slot="modified"[^>]*>(?:\s*<span[^>]*>[^<]*</span>)?\s*([^<]*?)\s*<time[^>]*datetime="(\d{4}-\d{2}-\d{2})"', bap)
dm = re.search(r'"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})', bap_head)
print(f"   slot word    : «{slotm.group(1).strip() if slotm else '?'}»")
print(f"   slot date    : {slotm.group(2) if slotm else None}")
print(f"   dateModified : {dm.group(1) if dm else None}")
print(f"   agree        : {bool(slotm and dm and slotm.group(2) == dm.group(1))}")
n_bap = len([f for b, _, fs in os.walk(os.path.join(ROOT, "src/components/baptisty-rossii"))
             for f in fs if 'data-editorial-slot="modified"' in read(os.path.relpath(os.path.join(b, f), ROOT))])
print(f"   baptisty files carrying a modified slot: {n_bap}")
print()

print("F. NO CONTRACT ASSERTS THE SLOT DIFFERS FROM ITS SIBLING")
hits = []
for b, _, fs in os.walk(os.path.join(ROOT, "scripts")):
    for f in fs:
        if not f.endswith((".js", ".mjs", ".cjs")):
            continue
        t = read(os.path.relpath(os.path.join(b, f), ROOT))
        if 'data-editorial-slot' in t and re.search(r'modified[^\n]{0,80}!==?\s*published|published[^\n]{0,80}!==?\s*modified', t):
            hits.append(f)
print(f"   scripts asserting modified != published: {len(hits)}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", mod == 5 and pub == 0, f"all five shells have modified and none has published ({mod}/{pub})")
control("B", all(vals[n][0].startswith("Опубликовано") for n in range(1, 6)),
        "the slot is labelled «Опубликовано» on all five")
control("C", all(jd[n][0] == "2026-05-01" and jd[n][1] == "2026-06-22" for n in range(1, 6)),
        "JSON-LD says published 05-01 and modified 06-22")
control("D", mismatched == 5, f"the slot carries datePublished on {mismatched} of 5")
control("E", slotm is not None and dm is not None and slotm.group(2) == dm.group(1),
        "the baptisty shape puts dateModified in that slot under «Обновлено»")
control("F", len(hits) == 0, f"no contract asserts the slot differs from its sibling ({len(hits)})")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BS holds exactly for the five routes that decide it. The slot")
print("         named «modified» carries datePublished on the whole Nagornaya")
print("         series, under the word «Опубликовано», while the correct shape sits")
print("         five files away in baptisty. Nothing asserts the two slots differ,")
print("         so a slot can be named one thing and filled from another.")
sys.exit(0)
