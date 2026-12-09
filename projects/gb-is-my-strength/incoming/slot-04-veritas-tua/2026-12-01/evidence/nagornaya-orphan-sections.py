#!/usr/bin/env python3
"""§CI — 63 section components that nothing imports, and the one word they disagree on.

Measured on Product b3b054c31.

Each /nagornaya/chast-N/ page imports exactly ONE component:
NagornayaChastNMainShell.astro. Beside each MainShell sit 12–15 files named
NagornayaChastNSection*.astro. Nothing imports them: not the page, not the
MainShell, not any script. 321 008 bytes in total.

They are not a second, reachable version of the content. Normalised text of
62 of the 63 is present verbatim inside its MainShell — same sentences, same
order. The 63rd differs by three tokens.

Printed, not asserted: whether a section is obsolete, a staging artifact, or
a fallback for a build path this audit cannot see is an owner decision. What
is asserted is only what was measured.
"""
import glob, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
PARTS = [1, 2, 3, 4, 5]


def text(p):
    s = open(p, encoding="utf-8", errors="ignore").read()
    s = re.sub(r"^---.*?---", "", s, flags=re.S)
    s = re.sub(r"<(script|style)[^>]*>.*?</\1>", "", s, flags=re.S)
    s = re.sub(r"<[^>]+>", " ", s)
    return re.sub(r"\s+", " ", s).strip()


rows = []
for c in PARTS:
    d = os.path.join(ROOT, "src/components/nagornaya", "chast-%d" % c)
    shell = os.path.join(d, "NagornayaChast%dMainShell.astro" % c)
    if not os.path.exists(shell):
        print("REFUSED: no MainShell for chast-%d at %s" % (c, shell))
        sys.exit(2)
    ms_t = text(shell)
    # does anything in the tree import a Section file of this part?
    corpus = ""
    for f in glob.glob(os.path.join(ROOT, "src/**/*.*"), recursive=True):
        if f.endswith((".astro", ".ts", ".js", ".mjs", ".mdx")):
            corpus += open(f, encoding="utf-8", errors="ignore").read()
    secs = sorted(glob.glob(os.path.join(d, "NagornayaChast%dSection*.astro" % c)))
    imported = sum(1 for f in secs
                   if re.search(r"import\s+[^;]*" + re.escape(os.path.basename(f)), corpus))
    same = sum(1 for f in secs if text(f) and text(f) in ms_t)
    size = sum(len(open(f, encoding="utf-8", errors="ignore").read()) for f in secs)
    rows.append({"part": c, "n": len(secs), "imported": imported,
                 "same": same, "size": size})

print("%-9s %6s %10s %14s %10s" % ("part", "secs", "imported", "text==shell", "bytes"))
for r in rows:
    print("%-9s %6d %10d %14d %10d"
          % ("chast-%d" % r["part"], r["n"], r["imported"], r["same"], r["size"]))

total_secs = sum(r["n"] for r in rows)
total_imp = sum(r["imported"] for r in rows)
total_same = sum(r["same"] for r in rows)
total_size = sum(r["size"] for r in rows)
print("\nTOTAL: %d section files, %d imported, %d with text inside their shell, %d bytes"
      % (total_secs, total_imp, total_same, total_size))

# --- controls ---------------------------------------------------------------
print()
ctrl_a = total_imp == 0
print("control A — nothing imports a section file            : %s"
      % ("OK" if ctrl_a else "BROKEN (%d imports found)" % total_imp))
ctrl_b = total_same >= total_secs - 1
print("control B — the sections are not alternative content   : %s (%d of %d verbatim)"
      % ("OK" if ctrl_b else "BROKEN", total_same, total_secs))
ctrl_c = total_size > 300000
print("control C — the volume is large enough to matter       : %s (%d bytes)"
      % ("OK" if ctrl_c else "BROKEN", total_size))
# the page that renders must be the shell, not a section
page = os.path.join(ROOT, "src/pages/nagornaya/chast-4/index.astro")
ctrl_d = os.path.exists(page) and "NagornayaChast4MainShell" in open(page, encoding="utf-8").read()
print("control D — the page imports the shell, not a section  : %s"
      % ("OK" if ctrl_d else "BROKEN"))

# control E: the counts are pinned, not just printed. Control C only guards the
# degenerate zero (a size threshold), so 63 sections drifting to 60 while the
# byte total holds would pass every control above. Found in §CN9.
PINNED_SECTIONS = 63
PINNED_VERBATIM = 62
ctrl_e = total_secs == PINNED_SECTIONS and total_same == PINNED_VERBATIM
print("control E — the counts equal the pinned values       : %s (%d/%d sections, %d/%d verbatim)"
      % ("OK" if ctrl_e else "DRIFTED", total_secs, PINNED_SECTIONS, total_same, PINNED_VERBATIM))

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
print("\nVERDICT: %d unreachable section components, %d bytes; %d of %d carry the shell's own text"
      % (total_secs, total_size, total_same, total_secs))
sys.exit(0 if ok else 1)
