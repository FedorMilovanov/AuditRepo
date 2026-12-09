#!/usr/bin/env python3
"""§CB — the a11y access report is computed from a hand-copied table, not from the
registry that actually writes the attributes.

THE GOVERNED QUANTITY. src/runtime/reader-controls-a11y.js owns `bindSurfaceRelations()`
— the table that decides, for every overlay trigger on the site, which target
element that trigger announces:

    setAttr(trigger, 'aria-controls', targetId);
    setAttr(trigger, 'aria-expanded', open ? 'true' : 'false');
    if (record.popup) setAttr(trigger, 'aria-haspopup', record.popup);

These are the attributes a screen reader reports as "button, collapsed, controls X".
The function is the SINGLE WRITER of them.

THE CHECK. scripts/reader-controls-a11y-browser-contract.mjs re-declares the same
relations by hand, per route:

    mobileSurfaces: [
      { id: 'part-toc', trigger: '#mobPartTocBtn', target: '#partTocOverlay', popup: 'dialog' },
      ...

and never reads the runtime table (no reference to reader-controls-a11y.js anywhere
in the contract). It then asserts, in a real browser, that each trigger it typed
announces the target it typed. So the contract can only ever confirm its own copy.

THE DRIFT, MEASURED. Runtime registry 6 pairs, contract 7 pairs. Four of the nine
exist on one side only:

    runtime only : #hMobileMenuBtn -> #hMobileNav
                   #mobTocBtn      -> #seriesTocOverlay
    contract only: #mobSettingsBtn -> #gillSettingsOverlay
                   .mobile-top-bar [data-gill-marginalia-open] -> #partTocOverlay

and one of the runtime-only pairs is DEAD: no element with id="mobTocBtn" exists
anywhere in src/ (all six other relations do resolve to real markup). The contract
cannot see the dead row — it does not read that table — and it cannot see its two
phantom rows either, because it never compares against the writer.

WHY IT MATTERS AND WHY I DO NOT OVERSTATE IT. Today every attribute a reader
actually receives is correct: #mobSettingsBtn carries aria-controls="gillSettingsOverlay"
in its own markup (ReaderMobileSettingsButton.astro:18), which matches the contract's
row, and the registry's other five rows resolve. So NO USER-VISIBLE ERROR is claimed.
The defect is that the report says "verified" about a table it copied, so the two
sides can diverge freely — and one already has, in both directions, without either
test noticing.

Controls are chosen so the arm can fail:
  A  the registry really is the single writer of aria-controls (the attribute is
     produced by code, not typed in markup for these triggers)
  B  the contract really does not read the registry — it cannot be checking it
  C  the two tables really do differ, and by how much
  D  the runtime-only row #mobTocBtn really is dead (no element renders it)
  E  today's user-visible attributes are still correct, i.e. the finding is
     about the CHECK, not about a broken page — without this the finding would be
     inflated into a live defect
"""
import os, re, sys, glob

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
REG = "src/runtime/reader-controls-a11y.js"
CON = "scripts/reader-controls-a11y-browser-contract.mjs"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


reg_src = read(REG)
con_src = read(CON)

block = re.search(r"function bindSurfaceRelations\(\)\s*\{([\s\S]*?)\n  \}", reg_src)
rels = re.findall(r"trigger:\s*'([^']+)'[^}]*?target:\s*'([^']+)'", block.group(1)) if block else []
cons = re.findall(r"trigger:\s*'([^']+)',\s*target:\s*'([^']+)'", con_src)

allmarkup = "".join(open(f, encoding="utf-8", errors="ignore").read()
                    for f in glob.glob(os.path.join(ROOT, "src/**/*.astro"), recursive=True))

print("THE SINGLE WRITER (src/runtime/reader-controls-a11y.js)")
writes = re.search(r"setAttr\(trigger, 'aria-controls', targetId\)", reg_src)
writes_exp = re.search(r"setAttr\(trigger, 'aria-expanded'", reg_src)
writes_pop = re.search(r"setAttr\(trigger, 'aria-haspopup'", reg_src)
print(f"  writes aria-controls  : {bool(writes)}")
print(f"  writes aria-expanded  : {bool(writes_exp)}")
print(f"  writes aria-haspopup  : {bool(writes_pop)}")
print(f"  relations in the table: {len(rels)}")

print(f"\nTHE CHECK ({CON})")
print(f"  references the registry file at all : {'reader-controls-a11y.js' in con_src}")
print(f"  relations typed by hand             : {len(cons)}")

print("\nTHE DRIFT")
def norm(pair, other):
    """a runtime multi-selector row counts as covered if any contract row matches one of its selectors"""
    trig, tgt = pair
    for o_trig, o_tgt in other:
        if o_tgt != tgt:
            continue
        for part in trig.split(","):
            part = part.strip()
            if part == o_trig or part in o_trig or o_trig in part:
                return True
    return False

only_rt = [p for p in rels if not norm(p, cons)]
only_co = [p for p in cons if not norm(p, rels)]
print(f"  runtime only : {len(only_rt)}")
for t, g in sorted(only_rt):
    print(f"      {t}  ->  {g}")
print(f"  contract only: {len(only_co)}")
for t, g in sorted(only_co):
    print(f"      {t}  ->  {g}")
total_drift = len(only_rt) + len(only_co)

print("\nIS THE TABLE ITSELF HONEST? (does every runtime row resolve to markup?)")
unresolved = []
for trig, tgt in rels:
    hit = False
    for part in trig.split(","):
        part = part.strip()
        ok = True
        for i in re.findall(r"#([A-Za-z0-9_-]+)", part):
            if f'id="{i}"' not in allmarkup:
                ok = False
                break
        if ok:
            for a in re.findall(r"\[([A-Za-z0-9_-]+)", part):
                if a not in allmarkup:
                    ok = False
                    break
        if ok:
            hit = True
            break
    if not hit:
        unresolved.append(trig)
        print(f"  DEAD ROW: {trig} -> {tgt}   (no element in src/ matches)")
print(f"  dead rows : {len(unresolved)} of {len(rels)}")

print("\nIS TODAY'S USER-VISIBLE ATTRIBUTE STILL RIGHT?")
sm = read("src/components/article-pilots/_shared/ReaderMobileSettingsButton.astro")
declared = 'aria-controls={isSeries?' in sm and "gillSettingsOverlay" in sm and "hmSettings" in sm
print(f"  #mobSettingsBtn declares aria-controls in its own markup : {declared}")
print("  -> the contract's contract-only row is satisfied by markup, not by the registry")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = bool(writes) and bool(writes_exp) and bool(writes_pop) and len(rels) >= 5
print(f"control A — the registry is the single writer of these attributes : "
      f"{'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = "reader-controls-a11y.js" not in con_src
print(f"control B — the check does not read the writer : {'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = total_drift >= 1
print(f"control C — the two tables differ : {'OK' if ctrl_c else 'BROKEN'} "
      f"({total_drift} of {len(rels)+len(cons)} pair-slots)")
ctrl_d = any("mobTocBtn" in u for u in unresolved)  # rows keep the leading #
print(f"control D — at least one runtime row is dead and unseen : "
      f"{'OK' if ctrl_d else 'BROKEN'} ({unresolved[:2]})")
ctrl_e = declared
print(f"control E — no live user-visible error today : {'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
