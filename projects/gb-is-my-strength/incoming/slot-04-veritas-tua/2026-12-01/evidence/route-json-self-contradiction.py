#!/usr/bin/env python3
"""§BH — every map route ships a route.json that declares its own publication
policy: indexable, sitemap, llms, pagefind, hub. Nobody executes it, and one
document contradicts itself.

/karty/ishod/route.json says, in a single object:
    "indexable": true, "sitemap": true, "llms": false, "pagefind": true
    "hub": "withheld"

«Withheld» is what the shared holding template keys on — KartyHoldingPage.astro
throws unless publication.hub === 'withheld' and hard-codes
<meta name="robots" content="noindex, follow">. Nine other withheld routes are
consistent with that: not in the sitemap, not in llms.txt, not in the search
manifest, noindex. ishod is withheld and wholly public — the only map that is
both simultaneously.

Measured against the tree, not the intent:
  - 10 routes carry hub=withheld; 8 render the noindex holding page
  - ishod renders a full indexable map and is in the sitemap, llms.txt and the
    search manifest
  - llms:'false' in a route.json while llms.txt lists the route: 2 of 10 built
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


sitemap = rd("sitemap.xml")
locs = {m.group(1).replace("https://gospod-bog.ru", "")
        for m in re.finditer(r"<loc>(https://gospod-bog\.ru/[^<]*)</loc>", sitemap)}
llms = rd("llms.txt")
manifest = rd("data/search-manifest.json")
policy = json.load(open(os.path.join(ROOT, "data/route-search-policy.json"), encoding="utf-8"))["routes"]

routes = sorted(re.split(r"[\\/]", p)[1] for p in
                [os.path.join("karty", d, "route.json") for d in os.listdir(os.path.join(ROOT, "karty"))
                 if os.path.isfile(os.path.join(ROOT, "karty", d, "route.json"))])

rows = []
for slug in routes:
    route = f"/karty/{slug}/"
    pub = (json.load(open(os.path.join(ROOT, "karty", slug, "route.json"), encoding="utf-8"))
           .get("publication") or {})
    page = os.path.join(ROOT, "karty", slug, "index.html")
    has_page = os.path.isfile(page)
    astro = any(os.path.isfile(os.path.join(ROOT, "src/pages/karty", slug, "index." + e))
                for e in ("astro", "md", "mdx"))
    built = has_page or astro
    noindex = bool(re.search(r"noindex", rd(f"karty/{slug}/index.html"), re.I)) if has_page else None
    in_sm = route in locs
    in_llms = f"karty/{slug}" in llms
    in_man = f"karty/{slug}" in manifest
    rows.append(dict(slug=slug, route=route, pub=pub, built=built, noindex=noindex,
                     in_sm=in_sm, in_llms=in_llms, in_man=in_man,
                     pol=policy.get(route, {})))

print("MAP ROUTES AND WHAT EACH route.json DECLARES")
print(f"{'slug':14s} {'hub':9s} {'idx':6s} {'sm':6s} {'llms':6s} {'pf':6s} | {'inSm':5s} {'llms':6s} {'man':5s} {'noindex':7s}")
print("-" * 96)
for r in rows:
    p = r["pub"]
    print(f"{r['slug']:14s} {str(p.get('hub')):9s} {str(p.get('indexable')):6s} {str(p.get('sitemap')):6s} "
          f"{str(p.get('llms')):6s} {str(p.get('pagefind')):6s} | {str(r['in_sm']):5s} "
          f"{str(r['in_llms']):6s} {str(r['in_man']):5s} {str(r['noindex']):7s}")

viol = []
for r in rows:
    if not r["built"]:
        continue
    p = r["pub"]
    if p.get("sitemap") is not None and r["in_sm"] != bool(p["sitemap"]):
        viol.append((r["slug"], "sitemap", p["sitemap"], r["in_sm"]))
    if p.get("llms") is not None and r["in_llms"] != bool(p["llms"]):
        viol.append((r["slug"], "llms", p["llms"], r["in_llms"]))
    if p.get("pagefind") is not None and r["in_man"] != bool(p["pagefind"]):
        viol.append((r["slug"], "pagefind", p["pagefind"], r["in_man"]))
    if r["noindex"] is not None and p.get("indexable") is not None and (not r["noindex"]) != bool(p["indexable"]):
        viol.append((r["slug"], "indexable", p["indexable"], not r["noindex"]))

print(f"\nDECLARATIONS CONTRADICTED BY THE TREE: {len(viol)}")
for s, f, dec, act in viol:
    print(f"  {s:14s} {f:10s} route.json says {dec!s:5s}  the site does {act}")

# --- the one that contradicts itself in a single object --------------------
ishod = next(r for r in rows if r["slug"] == "ishod")
self_contradiction = (ishod["pub"].get("hub") == "withheld"
                      and ishod["pub"].get("indexable") is True
                      and ishod["in_sm"] and ishod["in_llms"] and ishod["in_man"]
                      and ishod["noindex"] is False)
print("\nTHE SELF-CONTRADICTING ONE")
print(f"  /karty/ishod/route.json publication: {json.dumps(ishod['pub'], ensure_ascii=False)}")
print(f"  hub=withheld, yet: indexable={ishod['pub'].get('indexable')}, in sitemap={ishod['in_sm']},"
      f" in llms.txt={ishod['in_llms']}, in search manifest={ishod['in_man']},"
      f" page carries noindex={ishod['noindex']}")
print("  «withheld» is the key the shared template reads:")
print("    KartyHoldingPage.astro throws unless publication.hub === 'withheld'")
print("    and hard-codes <meta name=\"robots\" content=\"noindex, follow\">")
print("  ishod does not use that template — it renders a full, indexable map.")

# --- who was supposed to read this file ------------------------------------
print("\nWHO READS publication.*")
print("  scripts that mention it: check-data-consistency.js, build-indexnow-urls.js,")
print("  atlas-gate.js, atlas-inventory.js, and the visual-parity audits.")
print("  check-data-consistency.js parses route.json and exits 0 — it compares")
print("  readTime against readingTime and series titles against series titles;")
print("  it never asks a route.json whether its own flags are true of the site.")

# --- controls --------------------------------------------------------------
ctrl_a = len(viol) == 2
print(f"\ncontrol A — the contradiction set is exactly the measured two : {'OK' if ctrl_a else 'BROKEN'} ({len(viol)})")
ctrl_b = self_contradiction
print(f"control B — ishod is withheld and wholly public at once: {'OK' if ctrl_b else 'BROKEN'}")
held_noindex = sum(1 for r in rows if r["pub"].get("hub") == "withheld" and r["noindex"] is True)
ctrl_c = held_noindex == 8
print(f"control C — the other withheld routes agree with their flag : {'OK' if held_noindex == 8 else 'BROKEN'} "
      f"({held_noindex} of 8 withheld-with-page routes are noindex)")
ctrl_d = ishod["pol"].get("indexPolicy") == "index" and ishod["pub"].get("hub") == "withheld"
print(f"control D — the policy registry sides with indexable, not with withheld : "
      f"{'OK' if ctrl_d else 'BROKEN'} (indexPolicy={ishod['pol'].get('indexPolicy')})")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
