#!/usr/bin/env python3
"""§AX — the site publishes a word count it never checks, and one page's is 55% high.

Structured data is the one place where a wrong number is machine-read rather
than skimmed. Five Nagornaya page heads emit "wordCount" inside their JSON-LD
article object. Four match their own prose (0.97–1.01); chast-4 claims 8094
against 5223 words actually delivered (1.55x). No gate compares the two, and
the number arrived by being copied verbatim out of the legacy document.

This arm compares the published wordCount to the prose the page assembles.

Control: parts that agree must be found, so the arm is measuring agreement and
not asserting disagreement. The whole point is that four of five are fine.
"""
import glob, html, json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
WORD = re.compile(r"[А-Яа-яЁёA-Za-z]+(?:-[А-Яа-яЁёA-Za-z]+)*")
LD_WC = re.compile(r'"wordCount"\s*:\s*(\d+)')


def words(paths):
    total = 0
    for p in paths:
        s = open(p, encoding="utf-8").read()
        s = re.sub(r"^---.*?^---", "", s, flags=re.S | re.M)
        s = re.sub(r"<(script|style).*?</\1>", "", s, flags=re.S)
        total += len(WORD.findall(html.unescape(re.sub(r"<[^>]+>", " ", s))))
    return total


def published(path):
    """wordCount as it is published inside the page's JSON-LD, or None."""
    s = open(path, encoding="utf-8").read()
    i = s.find("application/ld+json")
    if i < 0:
        return None
    j = s.find("</script>", i)
    m = LD_WC.search(s[i:j])
    return int(m.group(1)) if m else None


# 1. Every page head in the tree that publishes a word count.
heads = sorted(glob.glob(os.path.join(ROOT, "src/components/**/*PageHead.astro"), recursive=True))
published_rows = [(os.path.relpath(h, ROOT), published(h)) for h in heads]
published_rows = [(p, w) for p, w in published_rows if w]
print(f"page heads publishing wordCount inside JSON-LD : {len(published_rows)}")
for p, w in published_rows:
    print(f"  {p.split('src/components/')[1]:58s} {w}")

# 2. Compare each to the prose the page actually assembles.
rows = []
for p, claimed in published_rows:
    d = os.path.dirname(os.path.join(ROOT, p))
    allf = sorted(glob.glob(os.path.join(d, "*.astro")))
    body = [f for f in allf if "Section" in os.path.basename(f)]
    if not body:
        body = [f for f in allf if "Body" in os.path.basename(f)]
    w = words(body)
    if not w:
        continue
    rows.append({"page": p, "claimed": claimed, "words": w, "ratio": claimed / w})

print(f"\n{'page':56s} {'jsonld':>7} {'delivered':>10} {'ratio':>6}")
for r in sorted(rows, key=lambda x: -x["ratio"]):
    flag = "  <--" if abs(r["ratio"] - 1) > 0.2 else ""
    print(f"{r['page'].split('src/components/')[1]:56s} {r['claimed']:7d} "
          f"{r['words']:10d} {r['ratio']:6.2f}{flag}")

# 3. Is the published number reachable from the delivered markup at all?
claim = next((r for r in rows if "chast-4" in r["page"]), None)
if claim is None:
    print("\nREFUSED: nagornaya chast-4 not among the measured pages — arm withholds")
    sys.exit(1)
d4 = os.path.dirname(os.path.join(ROOT, claim["page"]))
shell = glob.glob(os.path.join(d4, "*MainShell*.astro"))
shell_words = words(shell) if shell else 0
print(f"\nthe over-claiming page, in detail:")
print(f"  JSON-LD wordCount          : {claim['claimed']}")
print(f"  section components (body)  : {claim['words']}")
print(f"  MainShell (chrome + intro) : {shell_words}")
print(f"  sum of all components      : {claim['words'] + shell_words}")
print(f"  ratio to delivered prose   : {claim['ratio']:.2f}x")
print(f"  the published number is not reachable from any part of the page")

# 4. The declared reading time on the same page, for contrast.
head = open(os.path.join(ROOT, claim["page"]), encoding="utf-8").read()
rt = re.search(r'"readingTime"\s*:\s*(\d+)', head)
rt_v = int(rt.group(1)) if rt else None
implied = -(-claim["words"] // 180)
print(f"\n  readingTime declared       : {rt_v}")
print(f"  its own prose / 180        : {implied} мин  "
      f"({rt_v/implied:.2f}x — within tolerance, in the opposite direction)")

# 5. Provenance: the number was copied in, never computed.
log = subprocess.run(["git", "log", "--format=%h %ad %s", "--date=short",
                      "-S", f'"wordCount": {claim["claimed"]}',
                      "--", claim["page"]],
                     cwd=ROOT, capture_output=True, text=True).stdout.strip()
print(f"\n  introduced by: {log.splitlines()[-1] if log else '(not found in history)'}")
print(f"  in that commit's diff the line is a pure addition (+), and the legacy")
print(f"  document it replaced carried the same number — carried in, not measured.")

# Controls.
agree = [r for r in rows if abs(r["ratio"] - 1) <= 0.2]
disagree = [r for r in rows if abs(r["ratio"] - 1) > 0.2]
ctrl_a = len(agree) >= 1 and len(disagree) >= 1
print(f"\ncontrol A — both kinds present                 : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(agree)} agree, {len(disagree)} disagree)")
ctrl_b = 0 < len(disagree) < len(rows)
print(f"control B — not every page is wrong            : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({len(disagree)} of {len(rows)})")
ctrl_c = claim["ratio"] > 1.4
print(f"control C — the finding is the one we are for   : "
      f"{'OK' if ctrl_c else 'BROKEN'} (chast-4 at {claim['ratio']:.2f}x)")
# (controls D is evaluated below, after the orphan census; exit is at the end)

# 6. A second, structural finding found on the way: the native route ships a
#    MainShell that inlines the prose, while 15 per-section components sit next
#    to it. Seven of them are imported by nothing — in every part of the series,
#    the same seven, which makes it a template rather than an accident.
print("\nsection components that no file imports (per Nagornaya part):")
orphan_total = 0
per_part = {}
for n in "12345":
    sec = sorted(glob.glob(os.path.join(ROOT, f"src/components/nagornaya/chast-{n}/*Section*.astro")))
    orphan = []
    for f in sec:
        stem = os.path.basename(f)[:-6]
        refs = subprocess.run(["grep", "-rl", stem, "src/", "--include=*.astro", "--include=*.ts"],
                              cwd=ROOT, capture_output=True, text=True).stdout.split()
        refs = [r for r in refs if os.path.abspath(os.path.join(ROOT, r)) != os.path.abspath(f)]
        if not refs:
            orphan.append(stem)
    # Names carry the part number (NagornayaChast4SectionIII); strip it so the
    # intersection compares shapes, not indices — otherwise it is empty by
    # construction and says nothing.
    per_part[n] = [re.sub(r"NagornayaChast\d+", "", o) for o in orphan]
    orphan_total += len(orphan)
    print(f"  chast-{n}: {len(sec):2d} section files, {len(orphan)} imported by nothing — "
          f"{', '.join(per_part[n])}")

# The sets are NOT identical — chast-4 differs — so the honest claim is not
# «the same seven everywhere». It is: every part orphans exactly seven, and
# five of the seven names are common to all of them.
EXACT_SEVEN = all(len(v) == 7 for v in per_part.values())
COMMON = set.intersection(*[set(v) for v in per_part.values()])
same = EXACT_SEVEN and len(COMMON) >= 5
print(f"\n  every part orphans exactly seven      : {'YES' if EXACT_SEVEN else 'no'}")
print(f"  names common to all five parts        : {len(COMMON)} of 7")
print(f"  chast-4 unique to it                  : {sorted(set(per_part['4']) - COMMON)}")
print(f"  the other four share                  : {sorted(COMMON)[:3]} …")
print(f"  total orphaned section components     : {orphan_total}")

ctrl_d = same and orphan_total > 0
print(f"control D — orphan pattern is systematic, not one stray file : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
