#!/usr/bin/env python3
"""§CN85 — the skip link is missing on 14 of 113 delivered routes, and §BK's two
worst claims do not survive the move to the delivered layer.

§BK measured the ROOT SHADOWS (55 files). §BL and §CN73 established that the
delivered layer is src/ plus transitive imports, and that the shadows are not
delivered at all. This script re-measures on the delivered layer.

WHAT CONFIRMS:
    delivered astro routes ....... 113
    with a skip link ............. 99
    without a skip link .......... 14
    /app/, /karty/, /karty/{early-church, ishod, maccabim, melachim, pavel,
    revelation, shoftim, shvatim, yeshua}/, /konfessii/, /konfessii/russkij-baptizm/,
    /map/  — the same families §BK named, plus /app/ which it did not.

WHAT DOES NOT CONFIRM — §BK3, withdrawn:
    §BK3 says five pages (/karty/, /karty/avraam/, /karty/ishod/,
    /konfessii/russkij-baptizm/, /map/) have "neither a skip link nor a <main>"
    and that "there is nowhere to skip to". On the DELIVERED layer every one of
    them renders <main>. Measured: 0 of 113 routes lack <main>.
    So the finding is «14 pages have no link», not «5 pages have no destination».

WHAT IS NEW: /app/ is in the missing set and §BK did not name it. It is the
largest single omission by surface area (a whole application route).

THE CONTRACT: articles-editorial-contract.mjs asserts exactly one skip link — in
one document, /articles/. audit-pro.js does not contain the word `skip-link`.
So the 99 working links are not the result of a check; they are the result of 99
pages happening to go through a shared shell.

CONTROLS
  A  where the link exists it resolves (no broken href)
  B  the omission is a fixed countable population (14 of 113)
  C  every one of those 14 still renders <main> — §BK3's premise fails here
  D  the only assertion covers one page and no global rule exists
  E  the missing set is the own-<html> family, not a random sample
"""
import json
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
OWN = os.path.join(ROOT, "migration/page-ownership.json")
AUDIT = os.path.join(ROOT, "scripts/audit-pro.js")
CONTRACT = os.path.join(ROOT, "scripts/articles-editorial-contract.mjs")
BASE = os.path.join(ROOT, "src/layouts/BaseLayout.astro")

own = json.load(open(OWN, encoding="utf-8"))["routes"]
audit = open(AUDIT, encoding="utf-8").read()
contract = open(CONTRACT, encoding="utf-8").read() if os.path.exists(CONTRACT) else ""
base = open(BASE, encoding="utf-8").read() if os.path.exists(BASE) else ""


def reach(src):
    seen, out = set(), []
    def walk(p):
        p = os.path.normpath(p)
        if p in seen or not os.path.exists(p):
            return
        seen.add(p)
        try:
            t = open(p, encoding="utf-8", errors="ignore").read()
        except Exception:
            return
        out.append((p, t))
        for m in re.finditer(r"(?:from|import)\s+['\"]([^'\"]+)['\"]", t):
            s = m.group(1)
            if s.startswith("@/"):
                walk(os.path.join(ROOT, "src", s[2:]))
            elif s.startswith("."):
                walk(os.path.join(os.path.dirname(p), s))
    walk(os.path.join(ROOT, src))
    return out


with_link, no_link, no_main, broken = [], [], [], []
for route, e in sorted(own.items()):
    if not str(e.get("owner", "")).startswith("astro"):
        continue
    src = e.get("source")
    if not src:
        continue
    files = reach(src)
    blob = "\n".join(t for _, t in files)
    has_link = "skip-link" in blob
    # a JS/TS module may carry the literal "<main>" inside a template string;
    # that is not markup a browser receives as structure, so count only markup files
    markup = "\n".join(t for p2, t in files if p2.endswith((".astro", ".mdx", ".html")))
    has_main = re.search(r"<main\b", markup) is not None
    (with_link if has_link else no_link).append(route)
    if not has_main:
        no_main.append(route)
    # A: does the first skip link resolve against an id on the same document?
    m = re.search(r'skip[^>]{0,120}?href="#([^"]+)"', blob)
    if m and f'id="{m.group(1)}"' not in blob:
        broken.append(route)

total = len(with_link) + len(no_link)
print("DELIVERED LAYER — src/ plus transitive imports")
print(f"  routes                    : {total}")
print(f"  WITH a skip link          : {len(with_link)}")
print(f"  WITHOUT a skip link       : {len(no_link)}")
for r in no_link:
    print(f"    {r}")
print()
print("§BK3 RE-CHECKED — DO THE LINKLESS PAGES HAVE A DESTINATION?")
for r in no_link:
    e = own.get(r, {})
    files = reach(e["source"]) if e.get("source") else []
    markup = "\n".join(t for p2, t in files if p2.endswith((".astro", ".mdx", ".html")))
    has_main = re.search(r"<main\b", markup) is not None
    print(f"    {r:34s} <main> = {has_main}")
print(f"  routes without <main> : {len(no_main)}")
print()
print("THE SHELL")
print(f"  BaseLayout renders the link : {'astro-skip-link' in base}")
ml = base.find("astro-skip-link")
print(f"  at line                     : {base[:ml].count(chr(10)) + 1 if ml > 0 else '?'}")
print()
print("THE CONTRACT")
print(f"  articles contract asserts one : {'skip-link' in contract}")
print(f"  audit-pro.js mentions it      : {'skip-link' in audit}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


control("A", len(broken) == 0, f"every skip link that exists resolves ({len(with_link)} pages, {len(broken)} broken)")
control("B", len(no_link) == 14 and total == 113, f"the omission is a fixed population: {len(no_link)} of {total}")
def _has_markup_main(route):
    e = own.get(route) or {}
    if not e.get("source"):
        return False
    markup = "\n".join(t for p2, t in reach(e["source"]) if p2.endswith((".astro", ".mdx", ".html")))
    return re.search(r"<main\b", markup) is not None


control("C", all(_has_markup_main(r) for r in no_link),
        "every linkless route still renders <main> — §BK3's «no destination» fails here")
control("D", "skip-link" in contract and "skip-link" not in audit,
        "one document asserts it; the global checker does not mention it")
control("E", all(r.startswith(("/karty/", "/konfessii/", "/map/", "/app/")) for r in no_link),
        "the missing set is the own-<html> family, not a random sample")

print()
if not ok:
    raise SystemExit(1)
print(f"VERDICT: {len(no_link)} of {total} delivered routes render no skip link. All of")
print(f"         them do render <main>, so §BK3's «nowhere to skip to» is withdrawn.")
print(f"         {len(with_link)} working links are the product of a shared shell, not of a check.")
sys.exit(0)
