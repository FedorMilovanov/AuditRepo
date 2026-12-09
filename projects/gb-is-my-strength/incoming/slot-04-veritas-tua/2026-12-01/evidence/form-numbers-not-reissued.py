#!/usr/bin/env python3
"""§CN97 — the document keeps two counters and they were read as one.

REPORT.md hands out numbered records in two vocabularies, and they are not
interchangeable:

    «Сороковой дефект»   counts DEFECTS      — 52 records, a `####` heading
                                             style up to 66, then inline.
    «Сороковая форма»    counts FORMS        — 49 records, never in a heading,
                                             always inline in a §CNx.y body.

An earlier version of this gate merged them. That immediately produced a false
collision: «Сороковой дефект» (line 5975) and «Сороковая форма» (line 6824)
are different records in different series, and calling them a duplicate of
"form 40" was the gate's error, not the document's. So the two series are
parsed and checked separately, and each is reported on its own.

What is actually wrong, measured:

  A. THE DEFECT COUNTER RE-ISSUES 65. `#### Шестьдесят пятый дефект` (line
     6666) is a CSS-patch-stacking mistake in §CN70. `**§CN86.6. Шестьдесят
     пятый дефект` (line 7307) is asset revisions in §CN86. Two records, one
     number, and the second is printed after 66 — a reader following the count
     down goes 66, then 65.

  B. THE FORM COUNTER RE-ISSUES 51..55. DELIVERY.md §2 numbers §BY..§CG as
     forms 52..60 and calls them «Девять форм, которые я вывел». REPORT.md
     §CN77..§CN81 then issue 51..55 again — and §CN81 ("Пятьдесят пятая
     форма") describes the mechanism of §CA, which DELIVERY already published
     as form 54: a widget with a zeroed argument that cannot react.

  C. A RECORD THAT NAMES ITS PARENT FORM STILL CLAIMS A NEW NUMBER. This is the
     package's own convention, stated at §BD9: «Тридцатая форма, второй
     экземпляр». Seven of the eleven records 65..75 say in their own opening
     that the shape is not new — «третье явление той же формы», «форма 44,
     доведённая до конца», «форма §BN, повторённая в третьем слое», «форма
     §CN84, обращённая», «форма §CN89, повторённая в четвёртом слое», «форма
     §CN93 в другом слое», «форма §AZ» — and each took a fresh number anyway.

C is the drift the user asked about. A gap or a duplicate is bookkeeping; C is
the package losing the thing DELIVERY §2 exists to deliver — named forms. Forms
52..60 are nine named ways a system can assert one thing and do another
(«страж уже́ своих данных», «виджет, обязанный реагировать и структурно не
способный»). 65..75 are one recurring shape recounted under one template,
««X» принималось за «Y»», each time with a new number, which makes seven
repetitions read as seven discoveries.

EXIT CODE, in this package's convention: 0 means THE FINDING REPRODUCES (the
count really is inconsistent, so the section above is still true), 1 means a
control did not hold (the count has been fixed, or the gate can no longer see
its subject), 2 means the document could not be read at all. This is the same
convention as every other gate here — see the note at the top of
verify-all.sh: PASS is "находка воспроизводится", not "продукт в порядке".

CONTROLS — each can fail.
  A fails when a number in a series is used twice.
  B fails when the two series are merged (the gate's own past error) or when
    the form counter issues a number DELIVERY already spent.
  C fails when fewer than 20 declarations parse (an unparsed document must not
    look clean) or when no record names a parent.
"""
import io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HERE)
REPORT = os.path.join(D, "REPORT.md")
DELIVERY = os.path.join(D, "DELIVERY.md")

ORD = {"перв": 1, "втор": 2, "трет": 3, "четвёрт": 4, "четверт": 4,
       "пят": 5, "шест": 6, "седьм": 7, "восьм": 8, "девят": 9}
TENS = [("сорок", 40), ("пятьдесят", 50), ("пятидесят", 50),
        ("шестьдесят", 60), ("шестидесят", 60),
        ("семьдесят", 70), ("семидесят", 70)]

# The packages's own word for a repeat, read in context at §BD9.
# «та же, что §CN85» is how §CN86.6 says «same form as» — word order varies, so
# both orders are listed. Each phrase was read at the line it matches.
PARENT_MARKERS = ["та же форма", "та же, что", "тот же корень", "третье явление",
                  "второй экземпляр", "доведённая до конца", "доведённая до числа",
                  "повторённая", "в другом слое", "обращённая",
                  "форма 44", "форма 48", "Форма §", "форма §"]


# Round tens are written as one word in this document: «Семидесятый дефект»
# (§CN91.6). Without this table that record parses to None and disappears —
# and a record that disappears cannot collide, so the gate would report a clean
# count while a number had been re-issued. That is the failure this package
# names at §CG: a check that cannot see its subject reports success.
ROUND = {"сороковой": 40, "сороковая": 40,
         "пятидесятый": 50, "пятидесятая": 50,
         "шестидесятый": 60, "шестидесятая": 60,
         "семидесятый": 70, "семидесятая": 70,
         "восьмидесятый": 80, "восьмидесятая": 80}


def parse_ordinal(phrase):
    words = [w for w in re.split(r"[\s-]+", phrase.lower()) if w]
    if not words:
        return None
    if words[0] in ROUND:
        return ROUND[words[0]]
    for stem, base in TENS:
        if words[0].startswith(stem):
            if len(words) > 1:
                for o, v in ORD.items():
                    if words[1].startswith(o):
                        return base + v
            return base
    for o, v in ORD.items():
        if words[0].startswith(o):
            return v
    return None


def series(lines):
    """Split every numbered record into the two vocabularies it belongs to."""
    forms, defects = [], []
    for i, line in enumerate(lines, 1):
        m = re.match(r"^#### ([А-Яа-яё]+(?: [а-яё]+)?) (дефект|форма)", line)
        if not m:
            m = re.match(r"^\*\*§[A-Za-z0-9.]+\.[0-9]+\. "
                         r"([А-Яа-яё]+(?: [а-яё]+)?) (дефект|форма)", line)
        if not m:
            continue
        n = parse_ordinal(m.group(1))
        if not n:
            continue
        rec = {"line": i, "n": n, "text": line.strip()}
        (defects if m.group(2) == "дефект" else forms).append(rec)
    return forms, defects


def delivery_forms():
    """The form numbers DELIVERY.md already publishes, e.g. «Форма 54 (§CA)»."""
    if not os.path.exists(DELIVERY):
        return {}
    out = {}
    for i, line in enumerate(io.open(DELIVERY, encoding="utf-8"), 1):
        for m in re.finditer(r"Форма (\d+) \((§[A-Z]+)\)", line):
            out[int(m.group(1))] = m.group(2)
    return out


def collisions(recs):
    by = {}
    for r in recs:
        by.setdefault(r["n"], []).append(r)
    return {n: v for n, v in by.items() if len(v) > 1}


def main():
    lines = io.open(REPORT, encoding="utf-8").read().split("\n")
    forms, defects = series(lines)
    dl = delivery_forms()
    failures = []

    print("REPORT.md   defect records: %d   form records: %d"
          % (len(defects), len(forms)))
    print("DELIVERY.md publishes forms: %s"
          % ", ".join("%d->%s" % (n, s) for n, s in sorted(dl.items())))

    # Control C: an unparsed document must not pass.
    if len(defects) + len(forms) < 20:
        print("FATAL: only %d numbered records parsed. A document this gate")
        print("       cannot read and a document with nothing wrong look the same")
        print("       from here, so this stops instead of passing.")
        return 2

    # --- A. the defect counter
    cd = collisions(defects)
    print()
    print("A. defect counter — numbers issued twice: %d" % len(cd))
    for n in sorted(cd):
        print("   defect %-3d  %s" % (n, [r["line"] for r in cd[n]]))
    backwards = []
    prev = 0
    for r in defects:
        if r["n"] < prev:
            backwards.append((r, prev))
        prev = max(prev, r["n"])
    print("   reads backwards at: %s"
          % (["line %d (%d after %d)" % (r["line"], r["n"], p) for r, p in backwards]
             or "nowhere"))

    # --- B. the form counter
    cf = collisions(forms)
    print()
    print("B. form counter — numbers issued twice: %d" % len(cf))
    for n in sorted(cf):
        print("   form %-3d  %s" % (n, [r["line"] for r in cf[n]]))
    nums = [r["n"] for r in forms]
    print("   form numbers in use: %d..%d, %d of them"
          % (min(nums), max(nums), len(set(nums))))
    print("   declared in REPORT.md: %s" % sorted(set(nums)))
    reissued = sorted(set(cf) & set(dl))
    print("   form numbers DELIVERY already published and REPORT issues again: %s"
          % (reissued or "none"))

    # --- C. repeats claiming a new number
    print()
    print("C. records from 65 up that name a parent form and still took a new number:")
    repeats = [(r, mk) for r in defects if r["n"] >= 65
               for mk in [next((m for m in PARENT_MARKERS if m in r["text"][:420]), None)]
               if mk]
    for r, mk in repeats:
        print("   defect %-3d line %-5d  «%s»" % (r["n"], r["line"], mk))
    print("   total: %d of %d" % (len(repeats), len([r for r in defects if r["n"] >= 65])))

    if cd:
        failures.append("A: defect number(s) %s issued twice" % sorted(cd))
    if backwards:
        failures.append("A: the defect count reads backwards at %d line(s)"
                        % len(backwards))
    if cf:
        failures.append("B: form number(s) %s issued twice" % sorted(cf))
    if reissued:
        failures.append("B: form number(s) %s already spent in DELIVERY.md" % reissued)
    if len(repeats) >= 5:
        failures.append("C: %d records name a parent form and claim a new number"
                        % len(repeats))

    print()
    if failures:
        print("VERDICT: §CN97 holds — the count is inconsistent in %d place(s)."
              % len(failures))
        for f in failures:
            print("   - " + f)
        print()
        print("   This is NOT a claim that the records are wrong, and NOT a")
        print("   renumbering. These numbers are already published in #609 and in")
        print("   WORK_QUEUE.md; renumbering now would break those receipts.")
        print("   The owner decides whether 65..75 are eleven discoveries or one")
        print("   shape counted eleven times.")
        return 0

    print("FAIL — the controls hold but the finding is gone: each counter issues")
    print("       every number once, the defect count never reads backwards, no")
    print("       form number spent in DELIVERY.md is re-issued, and no record")
    print("       names a parent form while claiming a new number.")
    print("       Either the count was fixed — then re-read §CN97 before quoting")
    print("       it — or this gate stopped seeing its subject (§CG, one layer")
    print("       down). Both are reasons to look, neither is a pass.")
    return 1


if __name__ == "__main__":
    sys.exit(main())
