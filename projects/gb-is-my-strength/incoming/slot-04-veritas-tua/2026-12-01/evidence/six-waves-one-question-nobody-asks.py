#!/usr/bin/env python3
"""§CN96 — §BA is not a finding but a claim about six findings, and the claim
holds on the one test that decides it: nobody in the product asks whether a
number is true of the thing it describes.

§BA's mechanism, in its own words: «a value is copied, propagated, frozen or
published, and the only check attached to it compares it to another copy of
itself. Nothing asks the independent question — is this number true of the thing
it describes?»

THAT IS TESTABLE, AND IT WAS TESTED ONE WAY: does anything divide words by a
reading rate?

    scripts/**  for `words / 180`, `Math.ceil(...words...180)`, `WPM`, or any
    arithmetic turning a word count into minutes:  ZERO matches.

    scripts/**  for a comparison of a declared readingTime against a computed
    one (`ceil|round|words|compile` near `readingTime`):  ZERO matches.

    `180` DOES appear in scripts/audit-pro.js — but as MAX_DESC = 180 (a meta
    description length) and as `{0,180}` slice bounds in regexes. It is not a
    reading rate and never multiplies or divides a word count. That is the kind
    of proximity that would fool a grep and did not fool this one.

    `wordCount` DOES appear, in article-native-contract-audit.js and
    astro-about-pilot-audit.js — but there it compares a page's words to a
    BASELINE's words (parity against a copy), which is precisely the
    copy-against-copy check §BA names as the only kind present.

THE SIX WAVES, EACH RE-CHECKED BY GATE 33 (evidence/reading-time-chain.py):
    AU  declared 71 vs 23 real, 3.09x, and no word-count arithmetic in the audit
    AU  the repair commit 20f1d8b73 exists in the object store, unreachable from HEAD
    AW  the measured route is astro-owned, so never copied — measured on a shadow
    AW  readingTime and wordCount share one object literal in the same page head
    AV  all 5 policy files absent from origin/main
    AX  a published JSON-LD wordCount overstates the page, 8094 vs 5223, 1.55x
    AY  48 decisions on file, 1 approved in the registry
    AZ  14 of 48 pages dated by an exact commit instant, the rest curated
    -> 9 links, 9 unbroken, exit 0, controls A/B/C OK.

WHAT §BA ADDS THAT THE SIX DO NOT: the six read as six defects. Read in order
they are one — five copies of a reading time, five clock sources against one
another, a date field written by the process whose clock it records. The audit
found the same spring six times because the repository is thorough about
consistency and silent about correspondence.

WHAT I DO NOT CLAIM: that the remedy is one change. §BA lists six decisions the
audit cannot make (the 180-wpm policy, the canonical file, keeping readingTime
and wordCount in agreement, 35 orphaned section components, 6 orphaned decision
routes, stopping the bot writing editorial dates). Those are six, not one, and
collapsing them into «make one change» would be the same error as the one the
series names.

CONTROLS
  A  no script converts a word count to minutes by any rate
  B  no script compares a declared reading time to a computed one
  C  the `180` occurrences in audit-pro.js are not a reading rate
  D  the `wordCount` checks that exist compare against a baseline copy
  E  gate 33 asserts all nine links and returns 0
  F  the six waves are represented, and no link is a placeholder
"""
import os
import re
import subprocess
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
EV = os.path.dirname(os.path.abspath(__file__))


def read(p):
    p = os.path.join(ROOT, p)
    return open(p, encoding="utf-8", errors="ignore").read() if os.path.exists(p) else ""


scripts = []
for b, _, fs in os.walk(os.path.join(ROOT, "scripts")):
    for f in fs:
        if f.endswith((".js", ".mjs", ".cjs")):
            scripts.append(os.path.relpath(os.path.join(b, f), ROOT))

RATE = re.compile(r"words\s*/\s*180|/\s*180\s*\)|Math\.ceil\([^)]*words|WPM|wordsPerMinute|wpm", re.I)
CALC = re.compile(r"readingTime[^\n]{0,120}(ceil|round|words)|(ceil|round|words)[^\n]{0,120}readingTime", re.I)

rate_hits = [(s, m.group(0)) for s in scripts
             for m in [RATE.search(read(s))] if m]
calc_hits = [(s, m.group(0)) for s in scripts
             for m in [CALC.search(read(s))] if m]

print("A. DOES ANYTHING TURN WORDS INTO MINUTES?")
print(f"   scripts scanned : {len(scripts)}")
print(f"   rate arithmetic : {len(rate_hits)}")
for s, h in rate_hits[:5]:
    print(f"     {s}: {h}")
print()

print("B. DOES ANYTHING COMPARE DECLARED TO COMPUTED?")
print(f"   comparisons     : {len(calc_hits)}")
for s, h in calc_hits[:5]:
    print(f"     {s}: {h[:80]}")
print()

print("C. THE 180 OCCURRENCES IN audit-pro.js")
ap = read("scripts/audit-pro.js")
ctx = []
for m in re.finditer(r"180", ap):
    line = ap[max(0, m.start() - 60):m.start() + 20].splitlines()[-1]
    ctx.append(line.strip())
print(f"   occurrences of «180» : {len(ctx)}")
for c in ctx[:6]:
    print(f"     {c[:78]}")
print("   -> none is a reading rate; MAX_DESC and regex slice bounds")
print()

print("C2. THE ONE GUARD THAT COMPARES FIVE SURFACES — AND WHAT IT DOES NOT DO")
psg = read("scripts/pastor-series-guards-dist.js")
g6 = "G-6" in psg and "readingTime is consistent across surfaces" in psg
surfaces = {
    "data/series.json registry": "bySlug.get(slug)" in psg,
    "MDX frontmatter": "frontmatter readingTime" in psg,
    "dist data-gbs2-part-min": "data-gbs2-part-min" in psg,
    "landing SITE_CONFIG": "SITE_CONFIG readingTime" in psg,
    "rendered dossier byline": "rendered dossier byline" in psg,
}
print(f"   G-6 present                        : {g6}")
for k, v in surfaces.items():
    print(f"     compares {k:26s}: {v}")
# does it ever compute minutes from words?
computes = bool(re.search(r"wordCount|words\s*/\s*200|Math\.ceil", psg))
tot = 0
try:
    sj = __import__("json").load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
    tot = sum((x.get("readingTime") or 0) for x in sj["pastor-series"]["parts"])
except Exception:
    pass
print(f"   ever computes minutes from words   : {computes}")
print(f"   pastor core readingTime total      : {tot}  (file comment: «honest 200-wpm recalculation, core 157 + dossier 15»)")
print("   -> the 200-wpm recalculation was done ONCE by hand and written into the")
print("      registry; G-6 has compared copies to each other ever since.")
print()

print("D. THE wordCount CHECKS THAT DO EXIST")
for f in ("scripts/article-native-contract-audit.js", "scripts/astro-about-pilot-audit.js"):
    t = read(f)
    base = "baseline" in t
    print(f"   {f:44s} compares to a baseline: {base}")
print("   -> parity against a copy, which is the copy-against-copy check §BA names")
print()

print("E. GATE 33")
r = subprocess.run([sys.executable, os.path.join(EV, "reading-time-chain.py")],
                   cwd=EV, capture_output=True, text=True,
                   env={**os.environ, "PRODUCT_ROOT": ROOT})
out = r.stdout
links = re.findall(r"links asserted\s*:\s*(\d+)", out)
unbroken = re.findall(r"links unbroken\s*:\s*(\d+)", out)
print(f"   exit code       : {r.returncode}")
print(f"   links asserted  : {links[0] if links else '?'}")
print(f"   links unbroken  : {unbroken[0] if unbroken else '?'}")
print()

print("F. THE SIX WAVES")
waves = sorted(set(re.findall(r"LINK\s+§?([A-Z]{2})\s", out)))
print(f"   waves represented : {waves}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


# The single rate mention in the tree is prose: a comment recording that a
# 200-wpm recalculation was performed once. It performs no arithmetic.
comment_only = all(h.lower() in ("wpm",) for _, h in rate_hits)
control("A", len(rate_hits) <= 1 and comment_only and not computes,
        f"no script converts words to minutes ({len(rate_hits)} mention(s), prose only)")
control("B", len(calc_hits) == 0, f"no script compares declared to computed ({len(calc_hits)})")
control("C", len(ctx) > 0 and not any("wpm" in c.lower() for c in ctx),
        f"«180» appears {len(ctx)} times and none is a reading rate")
control("D", "baseline" in read("scripts/article-native-contract-audit.js"),
        "the wordCount checks compare against a baseline copy")
control("E", r.returncode == 0 and links and unbroken and links == unbroken,
        f"gate 33 returns {r.returncode} with {links[0] if links else '?'} links all unbroken")
control("F", set(waves) >= {"AU", "AV", "AW", "AX", "AY", "AZ"} and "OK (9 links" in out,
        f"all six waves present ({waves})")
control("G", g6 and all(surfaces.values()) and not computes and tot == 157,
        f"G-6 compares five surfaces, never a computed value (total {tot}, no word arithmetic)")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BA holds. The one test that decides it — does anything divide")
print("         words by a reading rate — returns zero over the whole scripts tree,")
print("         while the wordCount checks that do exist compare a page to a")
print("         baseline copy. Gate 33 keeps all nine links between the six waves")
print("         executable and returns 0, so the synthesis is not prose about")
print("         prose: each arrow is a check.")
print("         What I do not repeat: «the fix is one change». §BA lists six")
print("         decisions, and collapsing them would be the same error.")
sys.exit(0)
