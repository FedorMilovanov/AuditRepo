#!/usr/bin/env python3
"""§BN — three series keep their image alt text in a data module. Two of them have
a contract that checks that text against something. The third has none.

Measured on the delivered layer (the Astro sources, which is what ships — §BL):

  * Three series store alt as data, not markup:
      apostasySeriesMedia.ts  6 alt records   teenSeriesMedia.ts  8
      genesis6SeriesData.ts   6
    Their <img> tags carry `alt={media.alt}` / `alt={item.coverAlt}` / `alt={cover.alt}`
    — 7 distinct expression forms across the delivered tree.

  * Two of the three have a contract that reads that alt and compares it:
      scripts/genesis6-research-provenance-contract.mjs
        if (item.coverAlt !== asset.alt) fail(`… rendered cover alt differs from
        approved manifest`);
      scripts/teen-series-release-contract.mjs
        if (!expectedMediaAlt) fail(`${slug}: media authority alt is missing`);
    Both are wired to workflows (genesis6-research-provenance.yml,
    teen-series-release.yml).

  * apostasy-series has 5 published parts and 6 alt records and **no contract at
    all**: no script names apostasySeriesMedia / APOSTASY_SERIES_MEDIA outside the
    two files that consume it, and no workflow matches "apostasy".

Why this matters and why it is not §BM. §BM measured that the tree-wide per-page
rules (audit-pro, 140 guards) cannot reach 61 routes. This arm measures something
different: the alternative path — a per-series contract that reads the data
instead of the rendered tag — exists in three places, was built for two of them,
and the third is the one whose hero alt was never checked by anything.

The general rule the product has is unreachable here for a second, independent
reason: G74 in audit-pro.js matches `alt="…"` literally, so `alt={media.alt}`
never matches its regex at all. A source-side rule could not see these alt
values even if the corpus were complete.

Controls are chosen so the arm can fail:
  A  the three media modules really carry alt records (not an empty sweep)
  B  exactly two of the three have a contract, and it really asserts alt
  C  apostasy is genuinely unnamed by every script and workflow
  D  G74 really cannot match `alt={…}` (the regex is literal, proven by test)
  E  the apostasy parts are delivered, registered routes (not orphans)
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def rd(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


MEDIA = {
    "apostasy-series": "src/components/article-pilots/_shared/series/apostasySeriesMedia.ts",
    "teen-double-life": "src/components/article-pilots/_shared/series/teenSeriesMedia.ts",
    "genesis-6": "src/components/article-pilots/_shared/series/genesis6SeriesData.ts",
}
CONTRACTS = {
    "genesis-6": ("scripts/genesis6-research-provenance-contract.mjs",
                  ".github/workflows/genesis6-research-provenance.yml"),
    "teen-double-life": ("scripts/teen-series-release-contract.mjs",
                         ".github/workflows/teen-series-release.yml"),
    "apostasy-series": (None, None),
}
ALT_REC = re.compile(r"\b(?:alt|coverAlt):\s*'")

print("THREE SERIES KEEP ALT AS DATA")
records = {}
for name, path in MEDIA.items():
    src = rd(path)
    n = len(ALT_REC.findall(src))
    records[name] = n
    expr = re.findall(r"\.alt\b|\.coverAlt\b", src)
    print(f"  {name:18s} {os.path.basename(path):26s} alt records={n}")

print("\nWHO CHECKS THAT DATA")
for name, (contract, workflow) in CONTRACTS.items():
    if contract is None:
        print(f"  {name:18s} contract=<none>  workflow=<none>")
        continue
    ct = rd(contract)
    has_alt = bool(re.search(r"\balt\b", ct))
    asserts = bool(re.search(r"fail\([^)]*\balt\b", ct))
    quotes = re.findall(r"fail\(`[^`]*alt[^`]*`", ct)
    print(f"  {name:18s} contract={os.path.basename(contract)}")
    print(f"      mentions alt={has_alt}  asserts on alt={asserts}")
    for q in quotes[:2]:
        CLEAN = re.sub(r"\s+", " ", q)[:96]
        print(f"      {CLEAN}")
    print(f"      wired to workflow={os.path.exists(os.path.join(ROOT, workflow))}"
          if workflow else "      wired to workflow=False")

# every script and workflow that names the apostasy media module
named_by = []
for sub in ("scripts", ".github/workflows", "src"):
    base = os.path.join(ROOT, sub)
    for dirpath, dirnames, filenames in os.walk(base):
        dirnames[:] = [d for d in dirnames if d not in ("node_modules", ".git")]
        for f in filenames:
            if not f.endswith((".js", ".mjs", ".cjs", ".ts", ".yml", ".yaml")):
                continue
            p = os.path.join(dirpath, f)
            t = rd(os.path.relpath(p, ROOT))
            if "apostasySeriesMedia" in t or "APOSTASY_SERIES_MEDIA" in t:
                named_by.append(os.path.relpath(p, ROOT).replace(os.sep, "/"))

# G74's regex, taken verbatim from the product
audit_pro = rd("scripts/audit-pro.js")
g74_literal = "altM = attrs.match(/\\balt\\s*=\\s*[\"']([^\"']*)[\"']/i)" in audit_pro

# does a literal-only regex match `alt={media.alt}`? test it exactly
probe = '<img src={media.hero} alt={media.alt} loading="eager" />'
literal_hit = bool(re.search(r'\balt\s*=\s*["\']([^"\']*)["\']', probe))
expr_tag = '<img src={media.hero} alt="Рука сеятеля" loading="eager" />'
literal_hit_plain = bool(re.search(r'\balt\s*=\s*["\']([^"\']*)["\']', expr_tag))

# apostasy parts are registered, delivered routes
OWN = json.load(open(os.path.join(ROOT, "migration/page-ownership.json"), encoding="utf-8"))
ROUTES = OWN["routes"]
series = json.load(open(os.path.join(ROOT, "data/series.json"), encoding="utf-8"))
apostasy_parts = [p.get("slug") or p.get("id") for p in series["apostasy-series"]["parts"]]
apostasy_parts = [p for p in apostasy_parts if p]
apostasy_routes = ["/articles/%s/" % p for p in apostasy_parts]
registered = [r for r in apostasy_routes if r in ROUTES]
astro_owned = [r for r in registered
               if str(ROUTES[r].get("owner", "")).startswith("astro")]

print("\nTHE SERIES WITH NO CONTRACT")
print(f"  published parts                                 : {len(apostasy_parts)}")
for p in apostasy_parts:
    print(f"      {p}")
print(f"  registered routes                               : {len(registered)}/{len(apostasy_routes)}")
print(f"  owner: astro (delivered)                        : {len(astro_owned)}")
print(f"  files naming the apostasy media module          : {len(named_by)} "
      f"(outside src/: {len([p for p in named_by if not p.startswith('src/')])})")
for p in sorted(named_by):
    print(f"      {p}")

print("\nWHY A SOURCE-SIDE RULE CANNOT SEE IT EITHER")
print(f"  G74 matches alt only when quoted                : {g74_literal}")
print(f"  its regex on `alt={{media.alt}}`    -> match    : {literal_hit}")
print(f"  its regex on `alt=\"Рука сеятеля\"`  -> match    : {literal_hit_plain}")

# --- controls --------------------------------------------------------------
print()
ctrl_a = all(records[n] >= 6 for n in MEDIA) and sum(records.values()) == 20
print(f"control A — the media modules really carry alt records : "
      f"{'OK' if ctrl_a else 'BROKEN'} ({records})")
checked = [n for n, (c, w) in CONTRACTS.items() if c]
asserting = [n for n in checked if re.search(r"fail\([^)]*\balt\b", rd(CONTRACTS[n][0]))]
ctrl_b = len(checked) == 2 and len(asserting) == 2
print(f"control B — exactly two have a contract, and it asserts on alt : "
      f"{'OK' if ctrl_b else 'BROKEN'} ({checked} / asserting {asserting})")
outside_src = [p for p in named_by if not p.startswith("src/")]
ctrl_c = len(outside_src) == 0 and len(named_by) == 2 and not CONTRACTS["apostasy-series"][0]
print(f"control C — apostasy is unnamed by every script and workflow : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(named_by)} sources, all under src/)")
ctrl_d = g74_literal and not literal_hit and literal_hit_plain
print(f"control D — G74 cannot match `alt={{…}}` but does match a literal : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = len(registered) == len(apostasy_parts) and len(astro_owned) == len(apostasy_parts) and len(apostasy_parts) == 5
print(f"control E — the apostasy parts are registered, delivered routes : "
      f"{'OK' if ctrl_e else 'BROKEN'} ({len(astro_owned)}/{len(apostasy_parts)})")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
