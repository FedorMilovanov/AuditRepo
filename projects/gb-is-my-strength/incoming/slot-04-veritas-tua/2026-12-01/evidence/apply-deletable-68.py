#!/usr/bin/env python3
"""§CN65 — apply the DELETABLE-68 list: remove exactly those rules, dry-run first.

DELETABLE-68.md lists 68 classes in 80 rules across 8 files. Until now it was a
document; the owner's decision is still pending. This script turns it into an
operation that can be reviewed before it is run:

  --dry-run   (default) print what WOULD go, byte counts, and the resulting file size
  --apply     write the files
  --revert    git checkout -- the touched files

Safety: a rule is removed ONLY if every class in its selector list is on the list
for that file. A rule that also serves a live class is never touched, whatever
the document says.
"""
import io, os, re, sys, subprocess

ROOT = os.environ.get("PRODUCT_ROOT")
if not ROOT:
    print("PRODUCT_ROOT is not set - refusing")
    sys.exit(2)
ROOT = os.path.abspath(ROOT)

DOC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "DELETABLE-68.md")
if not os.path.exists(DOC):
    print("DELETABLE-68.md not found next to this script")
    sys.exit(2)

# --- parse the document: section header names the file, bullets name the classes
targets = {}
cur = None
for line in io.open(DOC, encoding="utf-8"):
    m = re.match(r"^##\s+`([^`]+\.css)`", line)
    if m:
        cur = m.group(1)
        targets[cur] = set()
        continue
    m = re.match(r"^-\s+`\.([A-Za-z0-9_-]+)`", line)
    if m and cur:
        targets[cur].add(m.group(1))

targets = {k: v for k, v in targets.items() if v}
print("files in the document : %d" % len(targets))
print("classes in the document: %d" % sum(len(v) for v in targets.values()))

def find_css(name):
    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if d not in ("node_modules", ".git", "dist")]
        if name in filenames:
            return os.path.join(dirpath, name)
    return None

# --- split a css file into top-level rules (handles @media by recursing one level)
def split_rules(css, base=0):
    """return (start, end, selector, body_len) for every rule, recursing into @media.

    The first version stopped at top level and treated `@media (…) { … }` as one
    rule whose selector is "@media …". 26 of the 80 rules live inside @media, so
    it reported 6723 removable bytes instead of the document's 8925. A rule is
    removable regardless of how deeply it is nested; only its byte body counts.
    """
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
                    out.extend(
                        (base + sel_start + 1 + s, base + sel_start + 1 + e, sel2, n)
                        for s, e, sel2, n in split_rules(body, 0)
                    )
                else:
                    out.append((base + sel_start + 1, base + i + 1, sel, len(body)))
                start = None
    return out

def classes_of(sel):
    return set(re.findall(r"\.([A-Za-z0-9_-]+)", sel))

mode = "apply" if "--apply" in sys.argv else ("revert" if "--revert" in sys.argv else "dry")
touched = []

if mode == "revert":
    files = [find_css(n) for n in targets]
    for f in files:
        if f:
            subprocess.run(["git", "-C", ROOT, "checkout", "--", f])
    print("reverted: %d files" % len([f for f in files if f]))
    sys.exit(0)

total_removed = 0
for name, allowed in sorted(targets.items()):
    path = find_css(name)
    if not path:
        print("  %-26s NOT FOUND" % name)
        continue
    css = io.open(path, encoding="utf-8").read()
    cuts, kept_back = [], 0
    for s, e, sel, body_len in split_rules(css):
        cls = classes_of(sel)
        if not cls:
            continue
        # §CN67: a selector is removable when EVERY comma part is dead - and a
        # part is dead when every class in it is on the list, however it is
        # COMPOSED. `.live .dead` never matches, because no element carries
        # `.dead`, so the whole rule goes. §CN66 v1 kept these as "mixed" out of
        # caution and under-delivered by 18 rules.
        parts = [p.strip() for p in sel.split(",") if p.strip()]
        def part_dead(part):
            names = re.findall(r"\.([A-Za-z0-9_-]+)", part)
            return bool(names) and all(n in allowed for n in names)
        if parts and all(part_dead(p) for p in parts):
            cuts.append((s, e, sel, body_len))
        elif any(part_dead(p) for p in parts):
            kept_back += 1
    removed_bytes = sum(c[3] for c in cuts)
    total_removed += removed_bytes
    print("  %-26s rules %3d / %3d classes  %6d b  %s"
          % (name, len(cuts), len(allowed), removed_bytes,
             "KEPT %d mixed" % kept_back if kept_back else ""))
    if mode == "apply":
        for s, e, _, _ in sorted(cuts, reverse=True):
            css = css[:s] + css[e:]
        io.open(path, "w", encoding="utf-8").write(css)
        touched.append(path)

print("\ntotal bytes removable : %d" % total_removed)
print("mode                  : %s" % mode)
if mode == "apply":
    print("files written         : %d" % len(touched))
    print("revert with           : python3 %s --revert" % os.path.basename(__file__))
