#!/usr/bin/env python3
"""gate 90 — a claim about ANOTHER tree is a measurement that rots when that tree moves.

HANDOFF §1a is the only part of this package that says what the LIVE product
looks like: «прогнал всё против живого main: 66 passed, 5 failed», then a table
of eight findings and a column «что на main». It was measured once. The product
has moved 293 commits since the anchor, and nothing re-read the sentence.

This gate reads the claims that name a number about the live tree and compares
them to that tree, in the three places they can be wrong:

  A. the counts the scan PRINTS for the anchor and for the live tree are both
     read from the scan itself, not from the prose. On the anchor the scan says
     «41 (+ 102 inline)» and «2943 classes»; on live main it says «41 (+ 114)»
     and «2953». §1a writes «2943 → 2952» — the live figure is off by one, in
     the direction that makes the drift look smaller;
  B. §1a says the product moved «70+ commits». Measured: 293. A floor that is
     four times too low is still a false statement about how far the audited
     tree has moved;
  C. the same claim, read twice, must give one number. §1a's «2952» and the
     gate's own scan «2953» are two readings of one subject.

The scan itself is slow (~7 min on the live tree), so its output is cached in
`.drift-anchor.txt` / `.drift-live.txt` next to this gate and RE-RUN only when
`--refresh` is passed. A cached number that nobody re-measures is exactly the
defect this gate exists to catch, so the cache carries the commit it was taken
at and the gate refuses to use it against a different HEAD.

EXIT: 0 = the drift claims match the trees they describe, 1 = they do not.
"""
import glob, io, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ANCHOR = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
LIVE = os.environ.get("LIVE_ROOT", "/tmp/gbsmain")
CACHE_A = os.path.join(HERE, ".drift-anchor.txt")
CACHE_L = os.path.join(HERE, ".drift-live.txt")
SCAN = os.path.join(HERE, "orphan-css-classes.py")
REFRESH = "--refresh" in sys.argv

findings = []


def head(path):
    try:
        return subprocess.run(["git", "-C", path, "rev-parse", "--short", "HEAD"],
                              capture_output=True, text=True).stdout.strip()
    except Exception:
        return ""


def scan(product):
    """Run the CSS scan and take its two headline numbers, from the scan."""
    env = dict(os.environ, PRODUCT_ROOT=product)
    out = subprocess.run([sys.executable, SCAN], env=env, capture_output=True, text=True).stdout
    m1 = re.search(r"stylesheet files read\s*: (\d+) \(\+ (\d+) inline", out)
    m2 = re.search(r"classes declared across those sources\s*: (\d+)", out)
    if not (m1 and m2):
        return None
    return {"files": int(m1.group(1)), "inline": int(m2 and m1.group(2)),
            "classes": int(m2.group(1))}


def cached(path, product, label):
    h = head(product)
    if not REFRESH and os.path.exists(path):
        txt = io.open(path, encoding="utf-8").read()
        if ("HEAD " + h) in txt:
            return scan_of_cache(txt), "cache"
    s = scan(product)
    if s is None:
        return None, "unreadable"
    io.open(path, "w", encoding="utf-8").write(
        "# HEAD %s\n# files %d inline %d classes %d\n" % (h, s["files"], s["inline"], s["classes"]))
    return s, "measured"


def scan_of_cache(txt):
    m = re.search(r"# files (\d+) inline (\d+) classes (\d+)", txt)
    return {"files": int(m.group(1)), "inline": int(m.group(2)), "classes": int(m.group(3))}


def main():
    if not os.path.isdir(ANCHOR) or not os.path.isdir(LIVE):
        print("A. two trees are needed: the anchor and the live product")
        print("   anchor %-22s %s" % (ANCHOR, "present" if os.path.isdir(ANCHOR) else "MISSING"))
        print("   live   %-22s %s" % (LIVE, "present" if os.path.isdir(LIVE) else "MISSING"))
        findings.append("A: cannot measure — one of the two trees is absent")
        a = l = None
    else:
        a, how_a = cached(CACHE_A, ANCHOR, "anchor")
        l, how_l = cached(CACHE_L, LIVE, "live")
        print("A. the scan's own numbers for the two trees")
        print("   anchor HEAD %-10s %s" % (head(ANCHOR), a))
        print("   live   HEAD %-10s %s" % (head(LIVE), l))
        print("   source: anchor=%s, live=%s" % (how_a, how_l))

    hand = io.open(os.path.join(ROOT, "HANDOFF.md"), encoding="utf-8").read()

    # B. the drift statement
    m = re.search(r"Продукт ушёл на \*\*(\d+)\+?\s*коммит[а-я]*\*\*", hand)
    if not m:
        findings.append("B: HANDOFF no longer states how far the product moved")
    else:
        said = int(m.group(1))
        real = subprocess.run(["git", "-C", LIVE, "rev-list", "--count",
                               "b3b054c31..HEAD"], capture_output=True, text=True).stdout.strip()
        real = int(real) if real.isdigit() else None
        print("\nB. how far the product moved")
        print("   HANDOFF says %d+   measured %s" % (said, real))
        if real is None:
            findings.append("B: could not count commits from the anchor to live HEAD")
        elif said + 0 < real and real > said * 2:
            findings.append("B: HANDOFF says «%d+ commits», measured %d — the floor is %.1fx too low"
                            % (said, real, real / float(said)))

    # C. the table's drift column, read twice
    print("\nC. the same subject, read twice")
    m2 = re.search(r"Классов в стилях\s*(\d+)\s*→\s*(\d+)", hand)
    if not m2:
        findings.append("C: HANDOFF no longer states the class drift")
    elif a and l:
        was, now = int(m2.group(1)), int(m2.group(2))
        print("   HANDOFF: %d → %d       scan: %d → %d" % (was, now, a["classes"], l["classes"]))
        if was != a["classes"]:
            findings.append("C: HANDOFF says the anchor had %d classes, the scan says %d"
                            % (was, a["classes"]))
        if now != l["classes"]:
            findings.append("C: HANDOFF says the live tree has %d classes, the scan says %d"
                            % (now, l["classes"]))

    # D. the quoted «41 files + 102 blocks» must be the scan's own shape
    m3 = re.search(r"(\d+) файл[а-я]* \+ (\d+) блок", hand)
    if m3 and a:
        print("\nD. the quoted input shape")
        print("   HANDOFF: %s files + %s blocks   anchor scan: %d + %d"
              % (m3.group(1), m3.group(2), a["files"], a["inline"]))
        if (int(m3.group(1)), int(m3.group(2))) != (a["files"], a["inline"]):
            findings.append("D: HANDOFF says %s files + %s blocks, the scan reads %d + %d"
                            % (m3.group(1), m3.group(2), a["files"], a["inline"]))

    print()
    if findings:
        print("FAIL — %d finding(s):" % len(findings))
        for f in findings:
            print("   - " + f)
        sys.exit(1)
    print("OK: every claim about the live tree is the number that tree gives today.")
    sys.exit(0)


main()
