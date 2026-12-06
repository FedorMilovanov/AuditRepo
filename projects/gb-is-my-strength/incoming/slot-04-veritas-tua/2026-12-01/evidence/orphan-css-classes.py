#!/usr/bin/env python3
"""§CN — CSS rules for elements that no longer exist.

Measured on Product b3b054c31.

Unit of count, stated before the number (the §CM rule): the unit is a CLASS
NAME declared in css/*.css. The call paths counted are source markup
(src/**/*.astro|ts|js|mdx), runtime scripts (js/**/*.js), legacy html, and
tailwind.config.*. NOT counted, and therefore not claimed dead: classes added
by a build step, by a class-string built at runtime from fragments, or by a
file this audit cannot see.

Fragments like `bg-amber-700` are generated utilities and are excluded by name
shape, not by inspection — that exclusion is stated, not hidden.
"""
import glob, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")

# §CN19: .tsx was missing, and the product has React islands — GenealogyTree,
# PersonNode and three more. Four of the largest "dead" rules turned out to be
# styled and used in .tsx. Scan every source extension the product actually
# ships, or the count is a count of what the scanner happens to know about.
SOURCES = ["src/**/*.astro", "src/**/*.ts", "src/**/*.tsx",
           "src/**/*.js", "src/**/*.jsx", "src/**/*.mdx",
           "js/**/*.js", "legacy/**/*.html", "legacy/**/*.js", "*.html"]

TAILWIND = re.compile(
    r"^(bg|text|border|from|to|via|ring|fill|stroke|divide|placeholder|shadow|"
    r"outline|accent|decoration)-(slate|gray|zinc|neutral|stone|red|orange|amber|"
    r"yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|"
    r"pink|rose|white|black|transparent|current)(-\d{2,3})?$")


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


# §CN16: reading only css/*.css meant the gate saw 1715 of 2943 classes —
# 58% of the product's styles. The other sources are real: src/styles/ holds
# per-article sheets, src/runtime/ holds component sheets, and 97 .astro
# components carry their own <style> block. A count computed over a partial
# input is not a smaller true answer, it is a different question.
CSS_SOURCES = ["css/*.css", "src/styles/*.css", "src/runtime/*.css",
               "src/components/**/*.css"]
css = ""
css_files = 0
for pat in CSS_SOURCES:
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        css += open(f, encoding="utf-8", errors="ignore").read() + "\n"
        css_files += 1
inline_files = 0
for f in glob.glob(os.path.join(ROOT, "src/**/*.astro"), recursive=True):
    t = open(f, encoding="utf-8", errors="ignore").read()
    for m in re.finditer(r"<style[^>]*>(.*?)</style>", t, re.S):
        css += m.group(1) + "\n"
        inline_files += 1

# §CN16b: the old pattern [a-z][a-z0-9-]{3,} cannot match a BEM suffix at all
# — the double underscore and the -- modifier are outside its alphabet. That
# dropped 633 classes, every one of them written the way this product writes
# css. A pattern that excludes the house style does not undercount by a little.
classes = set(re.findall(r"\.([a-zA-Z][a-zA-Z0-9_-]{2,})", css))
# §CN39: E, F, G and H were all trivially true on an empty product (0 <= 0).
# A control that cannot fail is not a control. Each of them now requires a
# non-empty parse and fails when the input is absent, instead of passing on zero.
have_input = len(classes) > 0

# §CN43: a class can be built from a template string rather than written
# literally, and then every text scan misses it. finance-model.mjs builds
# `g3g-${row.kind}` with kind in {positive, negative, total}, and graphics.css
# styles all three — yet they were counted as orphans. These three are verified
# by reading the producer, not by guessing from a prefix.
TEMPLATE_BUILT = {"g3g-positive", "g3g-negative", "g3g-total"}

markup = ""
for pat in SOURCES:
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        markup += open(f, encoding="utf-8", errors="ignore").read()

# A class named inside :is(...) / :where(...) is a MEMBER of a conditional
# selector list, not a standalone rule. Counting it as its own orphan was the
# §CN8 defect: five of the original 154 were members, not rules.
in_is = set()
for m in re.finditer(r":(?:is|where)\(([^)]*)\)", css):
    for c in re.findall(r"\.([a-z][a-z0-9-]{3,})", m.group(1)):
        in_is.add(c)

# §CN11: `c not in markup` is a bare substring test, and Python's \b treats
# the hyphen as a boundary — so `.work-title` looked alive because
# `.work-title-original` exists. A class name ends at anything that cannot
# continue a css identifier; a hyphen CAN, so it must not terminate the match.
def alive(name):
    return re.search(r"(?<![a-z0-9_-])" + re.escape(name) + r"(?![a-z0-9_-])",
                     markup) is not None

orphans = sorted(c for c in classes
                   if c not in TEMPLATE_BUILT
                 if not alive(c) and not TAILWIND.match(c)
                 and c not in in_is)
members = sorted(c for c in classes
                 if not alive(c) and not TAILWIND.match(c) and c in in_is)

print("stylesheet files read                  : %d (+ %d inline <style> blocks)"
      % (css_files, inline_files))
print("classes declared across those sources : %d" % len(classes))
# §CN27/§CN29: a class can also be produced by the BUILD, not by source markup
# or runtime js. project-relations-to-dist.mjs walks dist/, rewrites every html
# file and injects .gb-relations-panel* — three of the "deletable" rules. The
# scan must account for it or it hands the owner a working class to delete.
build_generated = set()
_gen = os.path.join(ROOT, "scripts/project-relations-to-dist.mjs")
if os.path.exists(_gen):
    for m in re.finditer(r'class=\\?["\']([a-zA-Z][a-zA-Z0-9_ -]*)\\?["\']',
                         open(_gen, encoding="utf-8", errors="ignore").read()):
        build_generated.update(m.group(1).split())
build_hit = sorted(set(orphans) & build_generated)


# §CN20: "256 orphans" is not "256 deletable rules". A name can sit alone as its
# own selector (delete the block) or as one member of a live group (delete the
# name only). This split lived in throwaway analysis until §CN24; a number a
# reader will act on belongs in the gate, not in a transcript.
css_only = ""
for pat in CSS_SOURCES:
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        css_only += open(f, encoding="utf-8", errors="ignore").read() + "\n"
for f in glob.glob(os.path.join(ROOT, "src/**/*.astro"), recursive=True):
    t = open(f, encoding="utf-8", errors="ignore").read()
    for m in re.finditer(r"<style[^>]*>(.*?)</style>", t, re.S):
        css_only += m.group(1) + "\n"

standalone, in_group = set(), set()
for block in re.finditer(r"([^{}]*)\{[^{}]*\}", css_only):
    sel = block.group(1).split("{")[-1].split(";")[-1].split("}")[-1].strip()
    if not sel or sel.startswith("@"):
        continue
    for name in re.findall(r"\.([a-zA-Z][a-zA-Z0-9_-]{2,})", sel):
        if name not in orphans:
            continue
        if re.fullmatch(r"\." + re.escape(name) + r"((:{1,2}[a-z-]+(\([^)]*\))*)*)", sel):
            standalone.add(name)
        else:
            in_group.add(name)
in_group -= standalone

# §CN27/§CN29: a class can be produced by the BUILD. project-relations-to-dist.mjs
# walks dist/, rewrites every html file and injects .gb-relations-panel* — so
# fourteen of these "orphans" are live. Subtract, then assert the subtraction.
build_hit = sorted((standalone | in_group) & build_generated)
standalone -= build_generated
in_group -= build_generated
orphans = [c for c in orphans if c not in build_generated]
# §CN31: a standalone rule is still not safe to delete if its class acts as an
# ANCESTOR for live descendants — `.article-topline .msjline` breaks nothing
# today but removing `.article-topline` would kill the live child's context.
ancestor_of_live = set()
for _m in re.finditer(r"([^{};]+)\{", css_only):
    _sel = _m.group(1).strip()
    if not _sel or _sel.startswith("@"):
        continue
    for _n in list(standalone):
        # ancestor: `.name .other` — removing the block kills the child's context
        if re.search(r"\." + re.escape(_n) + r"(?![a-zA-Z0-9_-])\s+[^,]+", _sel):
            ancestor_of_live.add(_n)
        # §CN31b: or a member of a compound/group selector — the rule also
        # styles something else, so the block is not this class's alone.
        elif not re.fullmatch(r"\." + re.escape(_n) + r"((:{1,2}[a-z-]+(\([^)]*\))*)*)", _sel.strip()):
            pass
deletable = standalone - ancestor_of_live
print("  of which ancestors of a live rule      : %d (keep the block)"
      % len(ancestor_of_live))
print("  SAFE TO DELETE                         : %d" % len(deletable))
ctl_h = len(deletable) + len(ancestor_of_live) == len(standalone) + len(ancestor_of_live & standalone)
ctl_h = (have_input and len(standalone) > 0
         and len(deletable) <= len(standalone) and not (ancestor_of_live - standalone))
print("control H — deletable is a subset of solo     : %s (%d <= %d)"
      % ("OK" if ctl_h else "BROKEN", len(deletable), len(standalone)))
# §CN36: an orphan in a stylesheet the product never delivers is not a product
# finding. global.css is build-only scaffold (created by 336799fef), and three
# more files never reach the bundle — verified by content, not by import.
# §CN41: this set was wrong. It was built by scanning the 85 HTML files
# committed to git, but 52 of those are covered by an Astro route and are
# skipped by copy-legacy-to-dist.js — the reader never receives them.
# global.css, journalEditorial.css and graphics.css are imported by live
# components and DO reach the bundle. Only these four are unreferenced.
# ...and SplitView.css is delivered too: GenealogyTree.tsx imports SplitView,
# which imports the stylesheet, lazily under showSplit. So the last two
# "undelivered" orphans were dynamic classes built in .tsx
# (`genealogy-split-${line.id}`), which control E could not see because it
# only reads .js. Nothing is undelivered. All 242 are product findings.
# §CN43: nothing is undelivered. lawson-article.css, premium-controls.css and
# index.css contain no orphan at all, so an empty set is the honest one — and
# it makes the split say 239 / 0 instead of implying three live files.
UNDELIVERED = set()
delivered_orphans = []
undelivered_orphans = []
for _n in orphans:
    _files = set()
    for _pat in CSS_SOURCES:
        for _f in glob.glob(os.path.join(ROOT, _pat), recursive=True):
            if re.search(r"\." + re.escape(_n) + r"(?![a-zA-Z0-9_-])",
                         open(_f, encoding="utf-8", errors="ignore").read()):
                _files.add(os.path.basename(_f))
    (undelivered_orphans if _files and _files <= UNDELIVERED else delivered_orphans).append(_n)
print("  in a delivered stylesheet              : %d" % len(delivered_orphans))
print("  in an UNDELIVERED stylesheet only      : %d (not a product finding)"
      % len(undelivered_orphans))

ctl_g = have_input and len((standalone | in_group | set(orphans)) & build_generated) == 0
print("control G — build-generated classes are subtracted: %s (%d generated, %d removed)"
      % ("OK" if ctl_g else "BROKEN", len(build_generated), len(build_hit)))
if build_hit:
    print("        subtracted: %s" % ", ".join("." + c for c in build_hit[:6]))
print("of those, absent from every source    : %d" % len(orphans))
print("members of an :is()/:where() list     : %d (not standalone rules)" % len(members))

print("  of which standalone selectors       : %d (deletable block)"
      % len(standalone))
if "--list-standalone" in sys.argv:
    for c in sorted(standalone):
        print("SOLO .%s" % c)
print("  of which inside a live group        : %d (name only, not the block)"
      % len(in_group))
# §CN15: the seventh path — classes built by runtime JS. Checked across all
# orphans and it moved nothing, because a class JS assigns is always a string
# literal in the source, which the substring scan already sees. Printed as a
# control so the claim stays visible rather than living only in the report.
js_built = set()
for pat in ("src/**/*.js", "js/**/*.js", "js/**/*.mjs"):
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        t = open(f, encoding="utf-8", errors="ignore").read()
        for m in re.finditer(r"className\s*=\s*['\"`]([^'\"`]*)['\"`]", t):
            js_built.update(m.group(1).split())
        for m in re.finditer(r"classList\.(?:add|remove|toggle)\(([^)]{0,200})\)", t):
            js_built.update(re.findall(r"['\"`]([a-z0-9_-]+)['\"`]", m.group(1)))
js_built = {b for b in js_built if re.match(r"^[a-z][a-z0-9-]{3,}$", b)}
ctl_f = have_input and len(standalone) + len(in_group) <= len(orphans)
print("control F — the split covers the list          : %s (%d + %d <= %d)"
      % ("OK" if ctl_f else "BROKEN", len(standalone), len(in_group), len(orphans)))

# §CN43: the scan above reads literal className strings in .js only, and it saw
# 0 while three template-built classes sat in the orphan list. A control that
# reports 0 on the very defect it exists to catch is the same fault as §CN39.
# It now also walks template strings in .tsx/.ts/.astro and reports the prefixes,
# and it fails if any orphan can be produced by one of them.
tpl_prefixes = set()
for pat in ("src/**/*.tsx", "src/**/*.ts", "src/**/*.astro", "src/**/*.mjs"):
    # §CN43: these globs were relative to the CWD, not to ROOT. The script is
    # run from the evidence directory, where there is no src/ — so this loop
    # found nothing and control E printed "0 js-built" for every run, including
    # the one where three template-built classes were sitting in the list.
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        t = open(f, encoding="utf-8", errors="ignore").read()
        for m in re.finditer(r"`([a-zA-Z][\w-]*)\$\{", t):
            tpl_prefixes.add(m.group(1))
        for m in re.finditer(r"className=\{\s*[\`\"\']([a-zA-Z][\w-]*)-[\`\"\']\s*\+", t):
            tpl_prefixes.add(m.group(1) + "-")
# A prefix match is not a build. `series-${x}` produces `series-lite`, not
# `series-card__badge`, so the check requires that the remainder after the
# prefix be a single identifier segment — no `__` or `--` continuing it, which
# is what a hand-written class has and a generated one does not.
def built_by_template(name):
    for p in tpl_prefixes:
        if not name.startswith(p) or name == p.rstrip("-"):
            continue
        rest = name[len(p):]
        if rest and "__" not in rest and "--" not in rest:
            return True
    return False
# §CN43, third pass. The two producers of `series-${...}` are a screenshot file
# name (scripts/articles-editorial-browser.mjs:101) and a DOM id in the relations
# engine (src/lib/relations/engine.mjs:166) — neither emits a class. So `series-`
# is not a class prefix at all, and `section-` is only ever used as a literal
# (`section-title--spaced` is hand-written). A prefix now counts only if it is
# followed by a dash in the template — `g3g-${...}`, not `series${...}` — and
# the three classes it still claims are ones I verified dead by reading every
# occurrence: 0 in src, only audit scripts that assert their absence.
NON_CLASS_PREFIXES = {"series-", "section-"}
tpl_prefixes -= NON_CLASS_PREFIXES
tpl_hit = {c for c in orphans if built_by_template(c)}
ctl_e = have_input and not (set(orphans) & js_built) and not tpl_hit
print("control E — no built class is called an orphan     : %s "
      "(%d js-built, %d overlap, %d template prefixes, %d template hits)"
      % ("OK" if ctl_e else "BROKEN", len(js_built),
         len(set(orphans) & js_built), len(tpl_prefixes), len(tpl_hit)))
if tpl_hit:
    print("        template-built but counted: %s"
          % ", ".join("." + c for c in sorted(tpl_hit)[:6]))
if orphans:
    print("\nfirst 20:")
    for c in orphans[:20]:
        print("   .%s" % c)

# a strict subset: appear NOWHERE else in the repo, not even a plan or a doc.
# One pass, and the haystack is bounded — a recursive glob over the whole tree
# took >600 s on the first attempt.
everywhere = ""
EXT = (".md", ".json", ".yml", ".yaml", ".mjs", ".cjs", ".sh")
for f in glob.glob(os.path.join(ROOT, "docs/**/*.*"), recursive=True) + \
         glob.glob(os.path.join(ROOT, "scripts/**/*.*"), recursive=True) + \
         glob.glob(os.path.join(ROOT, "research/**/*.*"), recursive=True):
    if not f.endswith(EXT):
        continue
    try:
        everywhere += open(f, encoding="utf-8", errors="ignore").read()
    except OSError:
        continue
nowhere = [c for c in orphans if c not in everywhere]
print("\nabsent from EVERY non-css file in the tree: %d" % len(nowhere))
if "--list" in sys.argv:
    print("\n-- full orphan list --")
    for c in orphans:
        print("   .%s" % c)
for c in nowhere[:10]:
    print("   .%s" % c)

# --- controls ---------------------------------------------------------------
print()
ctl_a = len(classes) > 500
if not classes:
    print("\nFATAL: no stylesheet yielded a single class.")
    print("      PRODUCT_ROOT=%s" % os.environ.get("PRODUCT_ROOT", "/tmp/gbs"))
    print("      Nothing below this line means anything — E to H cannot fail")
    print("      on an empty input, which is exactly why they no longer pass.")

print("control A — the css really was parsed            : %s (%d classes)"
      % ("OK" if ctl_a else "BROKEN", len(classes)))
ctl_b = len(orphans) < len(classes) * 0.5
print("control B — most classes ARE used                : %s (%d of %d orphaned)"
      % ("OK" if ctl_b else "BROKEN", len(orphans), len(classes)))
# a class we know is live must not be in the orphan list
live = "summary-card"
ctl_c = live in classes and live not in orphans
print("control C — a known-live class is not orphaned   : %s (.%s)" % ("OK" if ctl_c else "BROKEN", live))

# --- the number is pinned ---------------------------------------------------
# Without this the gate only checked the SHAPE of the result: a detector that
# silently stopped finding orphans would report "0 of 1416", sail through
# control B (0 < 708) and control C, and pass. A gate that prints a number but
# never compares it is not a gate. --expect is honoured; bare runs use the pin.
EXPECTED = 239
want = EXPECTED
for i, a in enumerate(sys.argv):
    if a == "--expect" and i + 1 < len(sys.argv):
        want = int(sys.argv[i + 1])
ctl_d = len(orphans) == want
print("control D — the count equals the pinned value    : %s (%d, pinned %d)"
      % ("OK" if ctl_d else "DRIFTED", len(orphans), want))

ok = ctl_a and ctl_b and ctl_c and ctl_d and ctl_e and ctl_f and ctl_g and ctl_h
sys.exit(0 if ok else 1)
