#!/usr/bin/env python3
"""§CN100 — «каждое имя имеет входящую ссылку» was asserted and never run.

DELIVERY §2b opens with a claim about its own completeness:

    «После сдачи проверено, что каждое имя в `evidence/` имеет входящую
     ссылку. Нашлось три файла без ссылок — и это оказались три разных
     случая, а не три дефекта»

and then names three files. The check was real — it found three — but it was run
once, by hand, before the package grew from 71 gates to 87. Nothing re-ran it.

Measured now: two files in evidence/ are named by nothing at all — not by
verify-all.sh, not by REPORT.md, DELIVERY.md, HANDOFF.md or DELETABLE-68.md:

    apply-deletable-68.py       §CN65, the script that applies the DELETABLE-68
                               list; the section talks about patches, not about it
    apply-dead-selector-rules.py §CN67, the fourth patch, 285 rules

Both are real tools with real docstrings and a dry-run; neither is a witness
(neither has a .txt), so neither can be a gate. What they lack is a mention —
which is exactly what §2b says every name has.

This is the fourth instance in a row of the same drift (§CN97, §CN98, §CN99,
§CN100): the package states something about itself that is derivable from its
own files, and does not derive it. So this gate derives it, and it is the last
of the four that can be written this way, because it closes the loop — after
this, a name with no reference fails a run rather than surviving in prose.

WHAT IS CHECKED, and each can fail:

  A. No file in evidence/ is unreferenced. "Referenced" means: named by the
     stem or the filename somewhere in verify-all.sh, REPORT.md, DELIVERY.md,
     HANDOFF.md or DELETABLE-68.md. Stems are matched without the .py, because
     the documents name tools that way («карты ведут `maps-live-versus-
     placeholder`») and matching only the filename would report false orphans —
     which is the error this gate made on its first run, when it reported three
     orphans and one of them was named in REPORT.md all along.

  B. The cover story in §2b is still true: it says three files were unnamed at
     the time of that check and names them. If the count of historical names in
     that paragraph drops, the paragraph was edited and the history lost.

  C. The gate can see: it must find at least 80 .py files. A short population
     means the directory moved, and an empty population would pass A trivially.

EXIT: 0 = every name has an incoming reference (PASS), 1 = at least one does
      not, 2 = the gate cannot see the directory it is checking.
"""
import io, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.dirname(HERE)
EVID = HERE
DOCS = ["REPORT.md", "DELIVERY.md", "HANDOFF.md", "DELETABLE-68.md"]
SCRIPT = os.path.join(EVID, "verify-all.sh")


def read_all():
    """Every text the package could use to name a witness."""
    out = {}
    for name in DOCS:
        p = os.path.join(D, name)
        if os.path.exists(p):
            out[name] = io.open(p, encoding="utf-8", errors="replace").read()
    if os.path.exists(SCRIPT):
        out["verify-all.sh"] = io.open(SCRIPT, encoding="utf-8", errors="replace").read()
    return out


def referenced(stem, filename, corpus):
    """Named by its filename or its stem anywhere in the package's documents.

    The stem is what the documents actually use: «`maps-live-versus-placeholder.py`
    перестаёт видеть» appears with the extension, «карты ведут
    `maps-live-versus-placeholder`» without it. Searching only for the filename
    reported a file as orphaned while it was quoted by name — the gate's own
    first error, recorded because it is the same error the package keeps making.
    """
    pattern = re.compile(r"(?<![\w-])" + re.escape(stem) + r"(?:\.py)?(?![\w-])")
    return any(pattern.search(text) for text in corpus.values())


def main():
    if not os.path.isdir(EVID):
        print("FATAL: evidence/ is not where this gate looks. An absent directory")
        print("       would make control A pass over nothing.")
        return 2

    corpus = read_all()
    if len(corpus) < 4:
        print("FATAL: read only %d of the package's documents (%s)."
              % (len(corpus), ", ".join(sorted(corpus))))
        print("       An orphan is a file no document names; with the documents")
        print("       missing every file is an orphan and the check means nothing.")
        return 2

    py = sorted(f for f in os.listdir(EVID) if f.endswith(".py"))
    # Control C.
    if len(py) < 80:
        print("FATAL: found %d .py files in evidence/, expected 80+." % len(py))
        print("       The gate is looking at the wrong place, not at a clean package.")
        return 2

    orphans = []
    for f in py:
        stem = f[:-3]
        if not referenced(stem, f, corpus):
            orphans.append(f)

    print("evidence/ .py files: %d   documents read: %s"
          % (len(py), ", ".join(sorted(corpus))))
    print()
    print("A. files named by nothing: %d" % len(orphans))
    for f in orphans:
        has_txt = os.path.exists(os.path.join(EVID, f[:-3] + ".txt"))
        print("   %-44s witness: %-3s" % (f, "yes" if has_txt else "no"))
        if not has_txt:
            print("   %-44s (a tool, not a witness — §2b allows it, but §2b also"
                  % "")
            print("   %-44s  says every name has an incoming reference)" % "")

    # B. the §2b cover story
    delivery = corpus.get("DELIVERY.md", "")
    m = re.search(r"Нашлось\s+\w+\s+файла? без ссылок", delivery)
    # §2b lists its three cases as bullets, and the second bullet names TWO
    # files («article-qa-empty-corpus.py (§AO) и protected-pages-stale-
    # revisions.py ... — оставлены»). Requiring the verb to follow each name
    # found one of the three, so the count below was wrong — the gate missing
    # what it was counting, in a gate about names nobody names.
    named = re.findall(r"`([a-z0-9-]+\.py)`", delivery)
    print()
    print("B. §2b still tells its story: %s; files it names: %d"
          % ("yes" if m else "NO — the paragraph was rewritten", len(named)))

    fails = []
    if orphans:
        fails.append("A: %d file(s) in evidence/ are named by nothing: %s"
                     % (len(orphans), ", ".join(orphans)))
    if not m:
        fails.append("B: §2b no longer records that this check was run")
    # §2b names seven .py in all: the three cases it investigated, plus the
    # replacement for the deleted one and an example used to explain the split.
    if len(named) < 5:
        fails.append("B: §2b names %d file(s), expected at least 5 — the paragraph"
                     " that records this check was rewritten" % len(named))

    print()
    if fails:
        print("FAIL — %d finding(s):" % len(fails))
        for f in fails:
            print("   - " + f)
        print()
        print("   The fix is a mention, not a deletion: these are working tools."
              " §2b's own rule is that every name in evidence/ has an incoming")
        print("   reference; the rule was stated and never enforced until now.")
        return 1

    print("OK: every .py in evidence/ is named by the script or by a document,"
          " and §2b still records the check it claims to have run.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
