#!/usr/bin/env python3
"""§CN67 — remove every rule whose selector can never match, and prove it per rule.

DELETABLE-68.md lists 68 dead CLASSES in 80 rules / 8925 b. Two things it does
not capture, both found by re-deriving the answer from the sources instead of
from the list:

  1. 19 more rules are dead although no class in them is on the list - rules
     like `.resume-list-item:hover .resume-list-item-title`, where the ANCESTOR
     is live and the DESCENDANT is never created. The list only tracked classes
     that stand alone.
  2. A composed selector never matches if ANY class in it is never created -
     `.live .dead` is as dead as `.dead`. The list treated "shares a rule with a
     live class" as a reason to keep, which under-delivers by 18 rules.

The test used here does not trust the document and does not trust prefixes:

    a rule is removable  <=>  every comma part of its selector contains
                              at least one class that appears in no source

"No source" is measured against the same markup the orphan gate reads, with the
same word-boundary rule (§CN11): a hyphen continues an identifier, so
`resume-list-item` must not match inside `resume-list-item-title`.
"""
import io, os, re, sys, glob, subprocess

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)

SOURCES = ["src/**/*.astro", "src/**/*.ts", "src/**/*.tsx", "src/**/*.js",
           "src/**/*.jsx", "src/**/*.mdx", "js/**/*.js",
           "legacy/**/*.html", "legacy/**/*.js", "*.html"]
CSS = ["css/*.css", "src/styles/*.css", "src/runtime/*.css"]

markup = ""
files_read = 0
for pat in SOURCES:
    for f in glob.glob(os.path.join(ROOT, pat), recursive=True):
        markup += io.open(f, encoding="utf-8", errors="ignore").read()
        files_read += 1

# §CN67: "absent from the sources" is not "dead". A class can be injected by the
# BUILD, which writes it into the HTML after the sources are compiled - the orphan
# gate already knows this (§CN27/§CN29) and subtracts build_generated. The first
# version of this script did not, and proposed deleting 52 rules of the relations
# panel that check-engine-contracts.js asserts must exist.
build_generated = set()
_gen = os.path.join(ROOT, "scripts", "project-relations-to-dist.mjs")
if os.path.exists(_gen):
    for m in re.finditer(r'class=([\"\'])([a-zA-Z][a-zA-Z0-9_ -]*)\1',
                         io.open(_gen, encoding="utf-8", errors="ignore").read()):
        build_generated.update(m.group(2).split())
# every build script that writes a class attribute into html
for _f in glob.glob(os.path.join(ROOT, "scripts", "*.mjs")) + glob.glob(os.path.join(ROOT, "scripts", "*.js")):
    try:
        _t = io.open(_f, encoding="utf-8", errors="ignore").read()
    except Exception:
        continue
    if "class=" not in _t:
        continue
    for m in re.finditer(r'class=([\"\'])([a-zA-Z][a-zA-Z0-9_ -]*)\1', _t):
        build_generated.update(m.group(2).split())
print("build-generated classes: %d" % len(build_generated))

def alive(name):
    if name in build_generated:
        return True
    return re.search(r"(?<![a-z0-9_-])" + re.escape(name) + r"(?![a-z0-9_-])",
                     markup) is not None

def split_rules(css):
    """top-level and @media-nested rules, as (start, end, selector, body)"""
    out, depth, start = [], 0, None
    for i, ch in enumerate(css):
        if ch == "{":
            if depth == 0:
                start = i
            depth += 1
        elif ch == "}":
            depth -= 1
            if depth == 0 and start is not None:
                head = css[:start]
                sel_start = max(head.rfind("}"), head.rfind(";"), head.rfind("*/"))
                sel = css[sel_start + 1:start].strip()
                body = css[start + 1:i]
                if sel.startswith("@media") or sel.startswith("@supports"):
                    out.extend(split_rules(body))
                else:
                    out.append((sel_start + 1, i + 1, sel, body))
                start = None
    return out

mode = "apply" if "--apply" in sys.argv else ("revert" in sys.argv and "revert" or "dry")
touched = []
total_rules = total_bytes = 0
print("markup: %d files, %d chars" % (files_read, len(markup)))

for pat in CSS:
    for path in sorted(glob.glob(os.path.join(ROOT, pat))):
        css = io.open(path, encoding="utf-8").read()
        cuts = []
        for s, e, sel, body in split_rules(css):
            if not sel or sel.startswith("@"):
                continue
            parts = [p.strip() for p in sel.split(",") if p.strip()]
            if not parts:
                continue
            if all(any(not alive(c) for c in re.findall(r"\.([A-Za-z0-9_-]+)", p))
                   for p in parts):
                cuts.append((s, e, sel, len(body)))
        if not cuts:
            continue
        removed = sum(c[3] for c in cuts)
        total_rules += len(cuts)
        total_bytes += removed
        print("  %-34s %3d rules  %5d b" % (os.path.relpath(path, ROOT), len(cuts), removed))
        if mode == "apply":
            for s, e, _, _ in sorted(cuts, reverse=True):
                css = css[:s] + css[e:]
            io.open(path, "w", encoding="utf-8").write(css)
            touched.append(path)

print("\ntotal: %d rules, %d bytes" % (total_rules, total_bytes))
print("mode : %s" % mode)
if mode == "apply":
    print("files: %d  (revert with git checkout -- css src/styles src/runtime)" % len(touched))
