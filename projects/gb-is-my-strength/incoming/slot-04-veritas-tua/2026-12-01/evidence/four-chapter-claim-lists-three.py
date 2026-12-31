#!/usr/bin/env python3
"""§CC — the book landing names four chapters and lists three, because chapter I
has no heading of its own.

THE CLAIM. BaptistyRossiiBookLanding.astro states the corpus is four chapters, and
repeats it three times:

    :91   <span id="gbs2Meta">4 главы · {totalMinutes} мин</span>
    :213  «Нынешние статьи собраны в четыре смысловые главы: возникновение братства,
           дореволюционное пробуждение и свобода совести, …»
    :252  «Текущие четыре главы остаются публичным каркасом.»

Note :91 is a LITERAL 4 sitting immediately beside a COMPUTED {totalMinutes} — the
minutes are derived, the chapter count is typed.

THE ENUMERATION. Under «Какие узлы уже обеспечены материалом» (:254) the page lists:

    <li><strong>Глава II.</strong>  Петербургское пробуждение
    <li><strong>Глава III.</strong> Создание образа «сектанта-врага»
    <li><strong>Глава IV.</strong>  «Положение» и «Инструктивное письмо» 1960 года

Three items, starting at II. The occurrence counts on the whole file are decisive:

    'Глава I.'  -> 0
    'Глава I '  -> 0
    'Глава II.' -> 1, 'Глава III.' -> 1, 'Глава IV.' -> 1

Chapter I is named only in the prose at :213, in the same breath as the four-chapter
claim, and never gets a list item. A reader taken to this section — whose heading
promises what material exists — is shown the material for II, III and IV.

WHY IT IS A DEFECT. Not because 3 < 4 is arithmetic nobody can do, but because the
list's heading is a promise about coverage, and the coverage it describes silently
omits the first quarter of the book. The pattern is a shifted enumeration: the same
failure class as a numbered list whose first item is lost in an edit, where nothing
downstream breaks because every remaining label is still self-consistent.

WHY NOTHING CATCHES IT. baptisty-rossii-visual-parity-audit.js forbids four STALE
phrases and four stale terminology phrases — and asserts markers, body classes and
data attributes. It contains no rule about chapter enumeration at all: neither
«4 главы» nor «Глава» appears among its tokens. The count and the list can drift
freely.

Controls are chosen so the arm can fail:
  A  the four-chapter claim really is made three times, so a missing list item is a
     contradiction, not a stylistic omission
  B  the list really exists and really is keyed by «Глава N.», so the enumeration is
     machine-readable and its start point is a fact
  C  chapter I really has no heading anywhere in the file — the gap is not described
     elsewhere in a form this reads
  D  the guard pins the COUNT (publishedLabel '4 главы · 9 статей + справочник') but
     mentions no chapter heading — so the number is watched and the list is not
  E  today's numbers are otherwise coherent (the parts that exist are numbered II, III,
     IV without gaps), so the finding is a MISSING HEAD, not a broken sequence —
     without this the finding would be inflated
"""
import os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
LANDING = "src/components/baptisty-rossii/BaptistyRossiiBookLanding.astro"
GUARD = "scripts/baptisty-rossii-visual-parity-audit.js"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


land = read(LANDING)
guard = read(GUARD)

print("THE CLAIM")
claim_lit = re.search(r"4 главы · \{totalMinutes\} мин", land)
claim_word = re.findall(r"четыре смысловые главы|четыре главы|четырёх глав", land)
claim_pct = re.findall(r"\{[^}]*chapter[^}]*\}\s*глав", land, re.I)
print(f"  literal «4 главы · {{totalMinutes}} мин»            : {bool(claim_lit)}")
print(f"  «четыре главы» family in prose                     : {len(claim_word)}")
print(f"  chapter count derived from data ({{...}} глав)      : {len(claim_pct)}")
print("  -> the count is TYPED; the minutes beside it are COMPUTED")

print("\nTHE ENUMERATION")
i = land.find("Какие узлы уже обеспечены материалом")
seg = land[i:i + 2200] if i >= 0 else ""
items = re.findall(r"<li><strong>Глава ([IVX]+)\.</strong>", seg)
print(f"  section found : {i >= 0}")
print(f"  items         : {items}")

print("\nOCCURRENCES OF EACH CHAPTER HEADING IN THE WHOLE FILE")
heads = {}
for r in ["I", "II", "III", "IV", "V"]:
    n = len(re.findall(r"Глава " + r + r"\.", land))
    heads[r] = n
    print(f"  Глава {r + '.':<5} {n}")

print("\nIS CHAPTER I DESCRIBED ANYWHERE ELSE?")
ci_found = heads["I"] > 0
print(f"  any «Глава I.» heading : {ci_found}")

print("\nTHE GUARD")
# Honest question: does the guard pin the COUNT (yes) or the ENUMERATION (no)?
# It pins publishedLabel: '4 главы · 9 статей + справочник' — so the number 4 is
# guarded while the list that is supposed to carry four heads is not.
g_has_chapter = "Глава" in guard
g_has_four = "4 глав" in guard or "четыре глав" in guard
print(f"  mentions «Глава»       : {g_has_chapter}")
print(f"  mentions the count     : {g_has_four}")
print(f"  any chapter rule       : {g_has_chapter or g_has_four}")

print("\nIS THE REMAINING SEQUENCE INTACT?")
present = [r for r in ["I", "II", "III", "IV"] if heads[r] > 0]
print(f"  chapters with a heading: {present}")
seq = [{"I": 1, "II": 2, "III": 3, "IV": 4}[r] for r in present]
gaps = [b - a for a, b in zip(seq, seq[1:])]
print(f"  steps between them     : {gaps}  -> contiguous: {all(g == 1 for g in gaps)}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = bool(claim_lit) and len(claim_word) >= 2
print(f"control A — the four-chapter claim is made repeatedly : {'OK' if ctrl_a else 'BROKEN'}")
ctrl_b = i >= 0 and items == ["II", "III", "IV"]
print(f"control B — the list exists, starts at II : {'OK' if ctrl_b else 'BROKEN'} ({items})")
ctrl_c = not ci_found
print(f"control C — chapter I has no heading anywhere : {'OK' if ctrl_c else 'BROKEN'}")
ctrl_d = g_has_four and not g_has_chapter
print(f"control D — the guard pins the COUNT but not the ENUMERATION : "
      f"{'OK' if ctrl_d else 'BROKEN'} (count {g_has_four}, chapter headings {g_has_chapter})")
ctrl_e = all(g == 1 for g in gaps) and len(present) == 3
print(f"control E — the surviving sequence is contiguous : {'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
