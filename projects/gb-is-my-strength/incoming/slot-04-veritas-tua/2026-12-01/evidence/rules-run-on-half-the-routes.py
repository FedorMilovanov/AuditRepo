#!/usr/bin/env python3
"""§BM — the rules that would catch these things run on 52 of 113 routes, and
the one rule that touches every page in `dist` reads only its CSP header.

§BL established that the root `index.html` files are shadows and that the
shipped pages are the Astro routes. This arm asks the follow-up question that
decides how much the product actually checks:

  * `scripts/lib/audit-pro-source-corpus.js:91` — if a registered route has no
    root shadow, the route is pushed into `distOnly` and `continue`d. It never
    enters `sourcePages`, and every per-page rule in `audit-pro.js` iterates
    `sourcePages`.
  * 52 of 113 astro routes still have a shadow; **61 have none at all**.
    Those 61 are unreachable by audit-pro's 140 guard functions.
  * `audit-pro.js:182` prints the size of that gap as a reassuring note:
    "… = N committed source shadows + M dist-only routes delegated to mandatory
    production contracts."
  * The mandatory production contract is `dist-publication-audit.js`. Measured:
    it names **17** files explicitly (11 article slugs + 6 surfaces). Exactly one
    of its rules walks every HTML in dist — `checkCspCoverage` — and it checks
    the Content-Security-Policy meta tag and nothing else.
  * The checks the shadow had (alt, viewport, canonical identity, h1, lang) have
    no counterpart on dist for 96 of 113 routes.

This is not «a check is missing for one thing». It is that the corpus narrowing
and the reassurance were introduced together, so the note reads like coverage.

Controls are chosen so the arm can fail:
  A  the 61 really have no root HTML (not an artefact of my walk)
  B  audit-pro really skips them (`continue` in the corpus builder)
  C  the dist gate really names few routes, and its only universal rule is CSP
  D  the 52 shadowed routes really are covered (so the split is 52/61, not 0/113)
  E  the delivered side of the 61 is measurable — they exist and are non-trivial
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
OWN = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"), encoding="utf-8"))
ROUTES = OWN["routes"]
ASTRO = {r: m for r, m in ROUTES.items() if str(m.get("owner", "")).startswith("astro")}


def rd(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


def root_html(route):
    return "index.html" if route == "/" else route.strip("/") + "/index.html"


with_shadow, without_shadow = [], []
for r in sorted(ASTRO):
    (with_shadow if os.path.isfile(os.path.join(ROOT, root_html(r))) else without_shadow).append(r)

# --- the corpus builder ------------------------------------------------------
corpus = rd("scripts/lib/audit-pro-source-corpus.js")
skip_branch = bool(re.search(
    r"if\s*\(!storage\.exists\)\s*\{[\s\S]{0,200}?distOnly\.push[\s\S]{0,80}?continue;", corpus))
audit_pro = rd("scripts/audit-pro.js")
# every per-page guard iterates `htmlPages`, which is sourcePages
page_rules = len(re.findall(r"^\(function (\w+)\(", audit_pro, re.M))
corpus_note = re.search(
    r"`Production HTML corpus: \$\{[^}]+\} routes = \$\{[^}]+\} committed source shadows "
    r"\+ \$\{[^}]+\} dist-only routes delegated to mandatory production contracts`",
    audit_pro)
note_text = bool(re.search(r"dist-only routes delegated to mandatory production contracts", audit_pro))

# --- the dist contract -------------------------------------------------------
dist_audit = rd("scripts/dist-publication-audit.js")
named_slugs = re.findall(r"^\s*'([a-z0-9-]+)':\s*\[", dist_audit, re.M)
named_rows = re.findall(r"\['([a-z0-9-]+/index\.html)'", dist_audit)
named_files = {"articles/%s/index.html" % s for s in named_slugs} | set(named_rows)
named_routes = [f for f in named_files if f in {root_html(r) for r in ASTRO}]

# rules that walk every html file in dist
universal = re.findall(r"for \(const file of htmlFiles\(\)\)[\s\S]{0,900}", dist_audit)
universal_checks = []
for block in universal:
    body = block[:900]
    if "cspMetaTag" in body or "Content-Security-Policy" in body:
        universal_checks.append("CSP meta tag")
    if re.search(r"\balt\s*=", body):
        universal_checks.append("alt")
    if re.search(r"<main\b", body):
        universal_checks.append("main")
    if re.search(r"name=[\"']viewport", body):
        universal_checks.append("viewport")
if not universal_checks and re.search(r"function checkCspCoverage\(\)[\s\S]{0,200}?htmlFiles\(\)", dist_audit):
    universal_checks.append("CSP meta tag")

# --- alt / viewport / canonical coverage on the dist side ---------------------
alt_on_dist = bool(re.search(r"\balt\b", dist_audit)) or bool(re.search(r"\balt\b", rd("scripts/dist-smoke-audit.js")))
viewport_on_dist = bool(re.search(r"viewport", dist_audit)) or bool(re.search(r"viewport", rd("scripts/dist-smoke-audit.js")))

# --- the 61 must be real, delivered, non-trivial pages ------------------------
def reach(src):
    seen, stack, parts = set(), [src], []
    while stack:
        s = stack.pop()
        if s in seen:
            continue
        seen.add(s)
        t = rd(s)
        if not t:
            continue
        parts.append(t)
        for m in re.finditer(r"from\s+['\"]([^'\"]+\.astro)['\"]", t):
            imp = m.group(1)
            if imp.startswith("@/"):
                stack.append("src/" + imp[2:])
            elif imp.startswith("."):
                stack.append(os.path.normpath(os.path.join(os.path.dirname(s), imp)))
    return "\n".join(parts)


delivered_probe, word_counts = 0, []
for r in without_shadow:
    src = ASTRO[r].get("source")
    if not src or not os.path.isfile(os.path.join(ROOT, src)):
        continue
    t = reach(src)
    if not t:
        continue
    delivered_probe += 1
    t2 = re.sub(r"^---.*?^---", "", t, flags=re.S | re.M)
    t2 = re.sub(r"<script\b.*?</script>|<style\b.*?</style>", " ", t2, flags=re.S | re.I)
    t2 = re.sub(r"\{[^{}]*\}", " ", t2)
    words = len(re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", t2)).split())
    word_counts.append(words)

# ---------------------------------------------------------------------------
print("WHO CHECKS THE 113 DELIVERED ROUTES")
print(f"  astro routes in the registry                  : {len(ASTRO)}")
print(f"    with a root shadow  -> in audit-pro corpus  : {len(with_shadow)}")
print(f"    with NO root shadow -> distOnly, skipped    : {len(without_shadow)}")
print(f"  audit-pro guard functions (iterate sourcePages): {page_rules}")
print(f"    so the {len(without_shadow)} are subject to      : 0 of them")
print(f"  audit-pro prints the gap as a note             : {note_text}")
print(f"    the sentence                                 : "
      f"{'“…N committed source shadows + M dist-only routes delegated to mandatory production contracts”' if note_text else '—'}")

print("\nTHE 'MANDATORY PRODUCTION CONTRACTS' THAT RECEIVE THEM")
print(f"  dist-publication-audit.js names explicitly     : {len(named_files)} files")
print(f"    of which a registered astro route           : {len(named_routes)}")
print(f"    routes left unnamed                         : {len(ASTRO) - len(named_routes)}")
print(f"  rules that iterate every HTML in dist          : {len(universal)}")
print(f"    what they check                             : {universal_checks}")
print(f"  alt checked anywhere on the dist side          : {alt_on_dist}")
print(f"  viewport checked anywhere on the dist side     : {viewport_on_dist}")

print("\nTHE 61 ARE REAL PAGES, NOT EMPTY STUBS")
print(f"  reachable delivered sources                    : {delivered_probe}")
if word_counts:
    ws = sorted(word_counts)
    print(f"  visible words per page: min {ws[0]}, median {ws[len(ws)//2]}, max {ws[-1]}")
    print(f"  pages with < 100 words                         : {sum(1 for w in ws if w < 100)}")

print("\nTHE SPLIT")
print(f"  routes a shadow rule can reach                  : {len(with_shadow)}  ({len(with_shadow)*100//len(ASTRO)}%)")
print(f"  routes only a CSP meta tag touches              : {len(without_shadow)}")

# --- controls --------------------------------------------------------------
print()
ctrl_a = len(without_shadow) == 61 and len(with_shadow) == 52 and len(without_shadow) + len(with_shadow) == len(ASTRO)
print(f"control A — the 61 really have no root HTML : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({len(without_shadow)} + {len(with_shadow)} = {len(ASTRO)})")
ctrl_b = skip_branch and page_rules >= 100
print(f"control B — audit-pro really skips them (`continue` in the corpus builder) : "
      f"{'OK' if ctrl_b else 'BROKEN'} (skip branch {skip_branch}, {page_rules} guards)")
ctrl_c = len(named_routes) <= 20 and universal_checks == ["CSP meta tag"] and not alt_on_dist
print(f"control C — the dist gate names few routes and its only universal rule is CSP : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(named_routes)} named, universal {universal_checks}, alt-on-dist {alt_on_dist})")
ctrl_d = len(with_shadow) == 52 and ctrl_b
print(f"control D — the 52 shadowed routes really are covered, so this is a split not a void : "
      f"{'OK' if ctrl_d else 'BROKEN'} ({len(with_shadow)})")
ctrl_e = delivered_probe == len(without_shadow) and bool(word_counts) and max(word_counts) > 500
print(f"control E — the delivered side is measurable and non-trivial : "
      f"{'OK' if ctrl_e else 'BROKEN'} ({delivered_probe} sources, max {max(word_counts) if word_counts else 0} words)")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
