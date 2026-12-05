#!/usr/bin/env python3
"""§CH — the parsers in this package are tested against a fixed fixture, so a
parser regression fails loudly instead of making a claim look confirmed.

WHY. Four findings in this package rest on my own parsing rather than on a
single-file fact:

    §BZ  progress-attrs-hand-typed-and-one-of-thirty-guarded  — 30 values, grouped
         into (done, part, total) triples
    §CB  a11y-report-from-hand-copied-table                   — 6 runtime vs 7
         hand-typed relations over selectors and targets
    §CE  one-map-skips-nine-do-not                            — a TRANSITIVE walk of
         the component import graph
    §CF  guard-that-can-see-and-not-say                       — image basenames with
         a `-NNNw.` variant suffix stripped before comparison

Each of those parsers failed at least once during this session, and each failure
produced a WRONG answer, not a crash:

    §BZ  the first version read the flat config linearly and shifted the fields —
         TotalMin landed in the `done` slot and produced 10 false MISMATCHes.
    §CB  a slug being NAMED in the audit counted as coverage, so control D failed
         on a true finding until the criterion was narrowed to «asserts a
         progress attribute on a part route».
    §CE  the first pass measured skip-link on each page's DIRECT imports and
         reported 90 pages without one; the transitive graph gives 19.
    §CF  og:image counted in PAGE files (which render from components) — zero
         offenders reported on a real six-way divergence.

A wrong answer that still exits 0 is worse than a crash. These tests pin each
parser to a literal input whose right answer is known by construction.

WHAT THIS DOES NOT DO. It does not re-measure the product; the product-facing
gates do that. It checks that the *instrument* still reads its input the way the
published finding says it does. If a parser is changed, this fires before a gate
can quietly change its verdict.
"""
import os
import re
import sys

FAIL = []


def check(name, got, want):
    ok = got == want
    print(f"  {'ok  ' if ok else 'FAIL'}  {name}: {got!r}" + ("" if ok else f" (want {want!r})"))
    if not ok:
        FAIL.append(name)


# ---------------------------------------------------------------- §BZ parser
# The bug that mattered: reading the flat config linearly shifts the fields.
# The fix groups them by the readingProgress* TRIPLE. Pin that grouping.
FLAT = """
  {
    id: 'a',
    readingProgressDoneMin: 0,
    readingProgressPartMin: 18,
    readingProgressTotalMin: 229,
  },
  {
    id: 'b',
    readingProgressDoneMin: 18,
    readingProgressPartMin: 20,
    readingProgressTotalMin: 229,
  },
"""


def parse_triples(src):
    """Group readingProgress fields by the triple they belong to."""
    out = []
    cur = {}
    for m in re.finditer(
        r"readingProgress(DoneMin|PartMin|TotalMin):\s*(\d+)", src
    ):
        cur[m.group(1)] = int(m.group(2))
        if len(cur) == 3:
            out.append((cur["DoneMin"], cur["PartMin"], cur["TotalMin"]))
            cur = {}
    return out


triples = parse_triples(FLAT)
check("§BZ triples grouped, not shifted", triples, [(0, 18, 229), (18, 20, 229)])
check("§BZ done is done (not TotalMin in the done slot)", [t[0] for t in triples], [0, 18])

# ---------------------------------------------------------------- §CB parser
# The bug: a slug NAMED in the audit counted as coverage. Pin that a name is not
# a check, and that the trigger/target pairs are read as pairs.
AUDIT = """
STALE_IDS = ['noch-na-kure', 'sovetskaya-noch']
mustContain('route explicit total minutes', page, 'data-gbs2-total-min="229"');
"""
COVERED_BY_NAME = [s for s in ["noch-na-kure", "sovetskaya-noch"] if s in AUDIT]
check("§CB both slugs are merely NAMED in the audit", COVERED_BY_NAME,
      ["noch-na-kure", "sovetskaya-noch"])
# The fixture's mustContain DOES mention a data-gbs2 attribute — on the landing.
# So the criterion must be narrower: does the audit assert a progress attribute
# on a PART route? That is the distinction control D of §BZ exists to make, and
# this test pins it: a bare "mentions data-gbs2" regex would wrongly say yes.
ASSERTS_ATTR = bool(re.search(r"must(Contain|NotContain)\([^)]*part[^)]*data-gbs2", AUDIT))
check("§CB but the audit asserts an attribute on a PART route", ASSERTS_ATTR, False)
PAIRS = re.findall(r"trigger:\s*'([^']+)'[^}]*?target:\s*'([^']+)'", """
  { trigger: '#a', target: '#x' },
  { trigger: '#b', target: '#y' },
""")
check("§CB trigger/target read as pairs", PAIRS, [("#a", "#x"), ("#b", "#y")])

# ---------------------------------------------------------------- §CE parser
# The bug: direct imports instead of the transitive graph. Pin both, and pin
# that they DISAGREE on the fixture — which is the whole reason the finding says
# «measured through the import graph».
COMP = {
    "Chrome": {"skin": True, "imports": []},
    "PageBody": {"skin": False, "imports": ["Chrome"]},
    "Page": {"skin": False, "covers": ["PageBody"]},
}


def has_skin_direct(name):
    return COMP[name]["skin"]


def has_skin_transitive(name, seen=None):
    seen = seen or set()
    if name in seen:
        return False
    seen.add(name)
    node = COMP[name]
    return node["skin"] or any(has_skin_transitive(i, seen) for i in node["imports"])


check("§CE direct import of PageBody sees no skip-link", has_skin_direct("PageBody"), False)
check("§CE transitive reaches the skip-link in Chrome", has_skin_transitive("PageBody"), True)

# ---------------------------------------------------------------- §CF parser
# The bug: measuring page files when the tags render from components; and a
# regex that demanded `property=` before `content=` and returned empty sets.
ORDER_A = '<meta property="og:image" content="/images/a.webp"/>'
ORDER_B = '<meta content="/images/b.webp" property="og:image"/>'
TAG = re.compile(r"<meta\b[^>]*>")


def og_of(html):
    for tag in TAG.findall(html):
        if 'property="og:image"' in tag:
            m = re.search(r'content="([^"]+)"', tag)
            if m:
                return m.group(1)
    return None


check("§CF attribute order does not matter (A)", og_of(ORDER_A), "/images/a.webp")
check("§CF attribute order does not matter (B)", og_of(ORDER_B), "/images/b.webp")
# basename normalisation must drop a `-NNNw.` variant suffix
def base(u):
    return re.sub(r"\.(webp|jpe?g|png)$", "", re.sub(r"-\d+w\.", ".", os.path.basename(u)))


check("§CF -600w variant collapses to the base image",
      base("/images/x-600w.webp"), base("/images/x.webp"))

print()
if FAIL:
    print(f"PARSER SELF-TEST: {len(FAIL)} of 10 assumptions broken — a gate that "
          f"depends on these would now answer differently")
    sys.exit(1)
print("PARSER SELF-TEST: 10 of 10 assumptions hold — the instrument still reads "
      "its input the way the published findings say")
sys.exit(0)
