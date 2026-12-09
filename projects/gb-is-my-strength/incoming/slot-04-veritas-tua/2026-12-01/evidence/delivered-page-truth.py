#!/usr/bin/env python3
"""§AW — the pages §AU/§AV measured are not the pages the reader receives.

`articles/<slug>/index.html` is tracked and looks like the page. It is not the
page: `migration/page-ownership.json` marks 52 of the tree's 85 tracked HTML
files `owner: astro, status: production-dist`, and `copy-legacy-to-dist.js`
skips exactly those routes (`shouldSkipLegacyFile` -> astroRoutes.has(route)).
The reader gets the Astro route built from `src/pages/**` + components.

So the reading time the reader sees is not the MDX frontmatter the gate reads:
it is baked into `window.SITE_CONFIG.page.readingTime` in the page head
component, and repeated in `gillSeriesData.ts` for the rails, tocs and atlas.

This arm measures the DELIVERED page (component prose) and puts it next to the
`wordCount` the very same SITE_CONFIG object declares. If readingTime and
wordCount sit in one object, the page already carries what it needs to notice
that the time is wrong.

Controls: parts that agree must be found, and the spravochnik's two declared
numbers (8 in its own head, 15 in the series rail) must both be observed.
"""
import html, json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
WORD = re.compile(r"[А-Яа-яЁёA-Za-z]+(?:-[А-Яа-яЁёA-Za-z]+)*")


def words_in(paths):
    total = 0
    for p in paths:
        s = open(p, encoding="utf-8").read()
        s = re.sub(r"^---.*?^---", "", s, flags=re.S | re.M)
        s = re.sub(r"<(script|style).*?</\1>", "", s, flags=re.S)
        total += len(WORD.findall(html.unescape(re.sub(r"<[^>]+>", " ", s))))
    return total


def head_nums(head):
    """readingTime / wordCount as the delivered SITE_CONFIG declares them.

    Both quoted-JSON and bare-object spellings occur in the tree; a page that
    declares no wordCount must report None rather than crash, because
    «this page carries no second number to check itself against» is itself a
    finding, not a parse error.
    """
    s = open(os.path.join(ROOT, head), encoding="utf-8").read()
    rt = re.search(r'"readingTime"\s*:\s*(\d+)|readingTime\s*:\s*(\d+)', s)
    wc = re.search(r'"wordCount"\s*:\s*(\d+)|wordCount\s*:\s*(\d+)', s)
    rt_v = int(rt.group(1) or rt.group(2)) if rt else None
    wc_v = int(wc.group(1) or wc.group(2)) if wc else None
    return rt_v, wc_v


# 1. How much of the tree is not the tree the reader gets.
own = json.load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]
tracked = subprocess.run(["git", "ls-files", "*.html"], cwd=ROOT,
                         capture_output=True, text=True).stdout.split()


def route(p):
    if os.path.basename(p) != "index.html":
        return "/" + p
    r = "/" + re.sub(r"/index\.html$", "/", p)
    return "/" if r == "/index.html" else r


undelivered = [p for p in tracked
               if (own.get(route(p)) or {}).get("owner", "").startswith("astro")]
print(f"tracked HTML files                                  : {len(tracked)}")
print(f"  owner=astro / status=production-dist  (not copied) : {len(undelivered)}")
print(f"  actually reach dist                                : {len(tracked) - len(undelivered)}")

# 2. §AU/§AV measured which side of that line?
measured = ["articles/dzhon-gill-chast-4-ekzeget/index.html",
            "articles/rimlyanam-7-veruyushchiy-ili-neveruyushchiy/index.html",
            "articles/krajne-li-isporcheno-serdce/index.html",
            "articles/dzhon-gill-spravochnik/index.html",
            "articles/20-antisovetov-pastoru/index.html"]
undeliv_set = set(undelivered)
print(f"\npages §AU and §AV measured, and whether that file is delivered:")
for m in measured:
    print(f"  {m:56s} delivered={'NO' if m in undeliv_set else 'yes'}")

# 3. The delivered pages, measured from their components.
PAGES = [
    # slug, component dir, assembly glob, declared-in-head
    ("dzhon-gill-chast-1-chelovek", "gill-part1", "GillPart1PageHead.astro"),
    ("dzhon-gill-chast-2-uchenyi", "gill-part2", "GillPart2PageHead.astro"),
    ("dzhon-gill-chast-3-nasledie", "gill-part3", "GillPart3PageHead.astro"),
    ("dzhon-gill-chast-4-ekzeget", "gill-part4", "GillPart4PageHead.astro"),
    ("dzhon-gill-spravochnik", "gill-spravochnik", "GillSpravochnikPageHead.astro"),
    ("rimlyanam-7-veruyushchiy-ili-neveruyushchiy", "rimlyanam7", "Rimlyanam7PageHead.astro"),
    ("krajne-li-isporcheno-serdce", "krajne", "KrajnePageHead.astro"),
    ("20-antisovetov-pastoru", "antisovetov", "AntisovetovPageHead.astro"),
]

print(f"\n{'delivered page':44s} {'rt':>4} {'wordCount':>9} {'mb/180':>7} {'ratio':>6} {'own':>6}")
rows = []
for slug, d, headfile in PAGES:
    base = os.path.join(ROOT, "src/components/article-pilots", d)
    if not os.path.isdir(base):
        continue
    files = [f for f in sorted(os.listdir(base))
             if f.endswith(".astro") and ("Body" in f or "Section" in f)]
    w = words_in([os.path.join(base, f) for f in files])
    rt, wc = head_nums(os.path.join("src/components/article-pilots", d, headfile))
    # The page's OWN implied minutes, from its OWN wordCount, when it has one.
    # This is the stricter comparison: same object, same page, no proxy count.
    own = (-(-wc // 180)) if wc else None
    implied = -(-w // 180) if w else 0
    ratio = (rt / implied) if implied else float("nan")
    own_ratio = (rt / own) if own else float("nan")
    rows.append({"slug": slug, "rt": rt, "wc": wc, "words": w,
                 "implied": implied, "ratio": ratio, "own": own, "own_ratio": own_ratio})
    wcs = f"{wc:9d}" if wc else "        —"
    ownr = f"{own_ratio:6.2f}" if own else "     —"
    print(f"{slug:44s} {rt:4d} {wcs} {implied:7d} {ratio:6.2f} {ownr}")

# 4. Data that sits next to the error and does not catch it.
p4 = next((r for r in rows if r["slug"] == "dzhon-gill-chast-4-ekzeget"), None)
if p4 is None:
    print("\nREFUSED: the ekzeget page is not among the delivered pages measured — "
          "the arm cannot speak about the finding it exists for")
    sys.exit(1)
wc_implied = -(-p4["wc"] // 180)
print(f"\nthe ekzeget SITE_CONFIG object, ten lines apart:")
print(f"  readingTime: {p4['rt']}   wordCount: {p4['wc']}")
print(f"  wordCount/{180} = {p4['wc']/180:.1f} -> {wc_implied} minutes; "
      f"declared {p4['rt']} ({p4['rt']/wc_implied:.2f}x)")

# 5. One page, two declared numbers.
# 5b. The same self-check across every page head in the tree, not just §AU's set.
#     This is the instrument that should have existed: readingTime and wordCount
#     are declared in one object, and 180 wpm is the tree's own constant (§AV).
import glob
all_self = []
for f in sorted(glob.glob(os.path.join(ROOT, "src/components/article-pilots/*/*PageHead.astro"))):
    rt, wc = head_nums(os.path.relpath(f, ROOT))
    if rt and wc:
        imp = -(-wc // 180)
        all_self.append((os.path.relpath(f, ROOT), rt, wc, imp, rt / imp))
self_bad = [a for a in all_self if abs(a[4] - 1.0) > 0.2]
print(f"\nself-check over the whole tree: {len(all_self)} page heads declare both numbers")
print(f"  self-consistent (within 20%) : {len(all_self) - len(self_bad)}")
print(f"  self-contradicting           : {len(self_bad)}")
for a in self_bad:
    print(f"    {a[0]}\n      readingTime={a[1]} wordCount={a[2]} -> {a[3]} мин ({a[4]:.2f}x)")

sp = next(r for r in rows if r["slug"] == "dzhon-gill-spravochnik")
series = json.load(open(os.path.join(ROOT, "data/series.json")))
rail = next(p["readingTime"] for s in series.values() if isinstance(s, dict)
            for p in (s.get("parts") or []) if p.get("slug") == "dzhon-gill-spravochnik")
print(f"\nspravochnik declared twice, both delivered on the same page:")
print(f"  own SITE_CONFIG readingTime : {sp['rt']}")
print(f"  series.json / rail card     : {rail}")
print(f"  measured / 180              : {sp['implied']}")

# Controls: the criterion must find both agreeing and disagreeing pages.
agree = [r for r in rows if abs(r["ratio"] - 1.0) <= 0.15]
disagree = [r for r in rows if abs(r["ratio"] - 1.0) > 0.15]
# THE POINT OF §AW: where a page declares its own wordCount, that number
# already implies the right answer and the declared readingTime contradicts it.
self_contradicting = [r for r in rows if r["own"] and abs(r["own_ratio"] - 1.0) > 0.2]
self_consistent = [r for r in rows if r["own"] and abs(r["own_ratio"] - 1.0) <= 0.2]
print(f"\npages declaring BOTH numbers ({len(self_consistent) + len(self_contradicting)}):")
for r in self_consistent + self_contradicting:
    mark = "  <-- self-contradicting" if abs(r["own_ratio"] - 1.0) > 0.2 else ""
    print(f"  {r['slug']:44s} rt={r['rt']:3d}  wc={r['wc']:5d} -> {r['own']:2d} мин"
          f"  {r['own_ratio']:5.2f}x{mark}")
two_numbers = sp["rt"] != rail
ctrl = (len(agree) >= 1 and len(disagree) >= 1 and two_numbers
        and len(self_consistent) >= 1 and len(self_contradicting) >= 1)
print(f"\ncontrol A — both agreeing and disagreeing pages present : "
      f"{'OK' if len(agree) >= 1 and len(disagree) >= 1 else 'BROKEN'} "
      f"({len(agree)} agree, {len(disagree)} disagree)")
print(f"control B — spravochnik carries two different numbers    : "
      f"{'OK' if two_numbers else 'BROKEN'} ({sp['rt']} vs {rail})")
print(f"control D — self-check finds both kinds                 : "
      f"{'OK' if len(self_consistent) >= 1 and len(self_contradicting) >= 1 else 'BROKEN'} "
      f"({len(self_consistent)} consistent, {len(self_contradicting)} contradicting)")

# The claim must still be true after measuring the delivered page, not the file.
ek = p4
still = abs(ek["ratio"] - 1.0) > 1.0
print(f"control C — the ekzeget finding survives the switch to delivered pages: "
      f"{'OK' if still else 'BROKEN — §AU was measuring an artefact'} "
      f"({ek['ratio']:.2f}x, {ek['words']} words)")
# The tree-wide self-check must find exactly the pages we already know about,
# and must not degenerate into «everything is wrong» or «nothing is».
ctrl_e = 0 < len(self_bad) < len(all_self) and len(self_bad) <= 2
print(f"control E — tree-wide self-check is discriminating  : "
      f"{'OK' if ctrl_e else 'BROKEN'} ({len(self_bad)} of {len(all_self)})")

sys.exit(0 if (ctrl and still and ctrl_e) else 1)
