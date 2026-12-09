#!/usr/bin/env python3
"""§CN63 — the book landing's prose knows less than its own data.

§CC counted the literals "Глава N." in the .astro file and found I missing.
That is correct and reads as "chapter I does not exist". It does: it is the
largest chapter, three of nine articles. The page renders every chapter from
BAPTIST_BOOK_CHAPTERS - only the STATIC sentences cover three of four.

So the question is not "how many times is a number said" but "does the prose
agree with the data". Count in the source of truth, then check the prose
against it.
"""
import io, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing (would read /tmp/gbs and report zeros)")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)

CFG = os.path.join(ROOT, "src", "components", "article-pilots", "_shared",
                   "series", "baptistSeriesConfig.ts")
PAGE = os.path.join(ROOT, "src", "components", "baptisty-rossii",
                    "BaptistyRossiiBookLanding.astro")
for p in (CFG, PAGE):
    if not os.path.exists(p):
        print("missing: %s" % p)
        sys.exit(2)

cfg = io.open(CFG, encoding="utf-8").read()
page = io.open(PAGE, encoding="utf-8").read()

# --- the source of truth: chapters and their articles
blocks = re.findall(
    r"\{\s*id:\s*'([^']+)',\s*roman:\s*'([IVX]+)',\s*title:\s*'([^']+)',"
    r"[\s\S]*?articleIds:\s*\[([^\]]*)\]", cfg)
chapters = [(cid, roman, title, re.findall(r"'([^']+)'", ids)) for cid, roman, title, ids in blocks]
total_articles = sum(len(a) for _, _, _, a in chapters)
print("chapters in data      : %d (%s)" % (len(chapters), ", ".join(r for _, r, _, _ in chapters)))
print("articles in data      : %d" % total_articles)
for cid, roman, title, arts in chapters:
    print("   %-4s %-34s %d articles" % (roman, title[:34], len(arts)))

# --- what the prose claims: the literal list under "already covered"
m = re.search(r"<h3>([^<]*обеспечен[^<]*)</h3>\s*<ol>([\s\S]*?)</ol>", page)
listed = []
if m:
    listed = re.findall(r"<li><strong>Глава\s+([IVX]+)\.</strong>", m.group(2))
print("\nheading of the literal list : %r" % (m.group(1) if m else None))
print("chapters named in it        : %s" % (", ".join(listed) or "(none)"))

# --- prose statements about the chapter count
claims = re.findall(r"четыре\s+(?:смысловые\s+)?глав", page)
print("statements of 'четыре главы': %d" % len(claims))

# --- which chapter titles ever appear as literals in the page
print("\nchapter title present as a literal in the page:")
for cid, roman, title, arts in chapters:
    hit = title in page
    print("   %-4s %-34s %s" % (roman, title[:34], "yes" if hit else "NO  (%d articles)" % len(arts)))

missing = [r for _, r, _, _ in chapters if r not in listed]
print("\nchapters absent from the literal list: %s" % (", ".join(missing) or "(none)"))
absent_articles = sum(len(a) for _, r, _, a in chapters if r not in listed)
print("articles covered by that list        : %d of %d"
      % (total_articles - absent_articles, total_articles))

fails = []
if len(chapters) != 4:
    fails.append("expected 4 chapters in data, found %d" % len(chapters))
if len(claims) != 3:
    fails.append("expected the page to say 'четыре главы' 3 times, found %d" % len(claims))
if not missing:
    fails.append("control: the literal list covers every chapter - nothing to report")
if not absent_articles:
    fails.append("control: the missing chapter carries no articles - finding would be cosmetic")

print("")
print("control A - four chapters exist in the data            : %s" % ("OK" if len(chapters) == 4 else "BROKEN"))
print("control B - the page says 'four' three times            : %s" % ("OK" if len(claims) == 3 else "BROKEN"))
print("control C - the omitted chapter is the LARGEST           : %s"
      % ("OK" if chapters and max(chapters, key=lambda c: len(c[3]))[1] in missing else "no"))
if fails:
    print("\nFAILURES: %d" % len(fails))
    for f in fails:
        print("   " + f)
    sys.exit(1)
print("\nVERDICT: the page claims %d chapters and its literal list names %d; chapter %s "
      "is rendered but never described" % (len(chapters), len(listed), ", ".join(missing)))
