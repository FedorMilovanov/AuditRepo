#!/usr/bin/env python3
"""§CD — «og:image:alt required» is enforced on exactly one page, and the one family
that omits it is the eleven-page baptisty-rossii series.

THE OMISSION. 51 components emit property="og:image". 38 also emit og:image:alt;
13 do not — and 11 of those 13 are the whole baptisty-rossii route family:

    BaptistyRossiiPageHead.astro  (landing)  +  the ten part heads
    (the remaining two are karty/KartyPageHead.astro, karty/KartyHoldingPage.astro)

THE PROOF IT IS NOT A CONVENTION ISSUE. Comparing the og property sets of a head that
carries the alt against the baptisty head, the ONLY difference is og:image:alt.
Everything else — og:image, :width, :height, :type, og:locale — matches. The family
emits the image's dimensions and MIME type and stops at the one property that says
what the picture *is*.

THE RULE EXISTS — ON ONE PAGE. scripts/audit-pro.js contains exactly two mentions of
og:image:alt, and neither requires it of the site:

  :486  singletonMetaProps = [..., 'og:image:alt', ...]
        -> flags DUPLICATES of the property, never its absence.

  :4369 G111 «404 social/canonical hygiene»:
        if (!/<meta\\b[^>]*property=["']og:image:alt["'][^>]*content=["'][^"']{10,}["']/
            .test(html)) missing.push('og:image:alt');
        -> but `html` here is the contents of 404.html — and nothing else.

seo-audit.js checks og:image width/height/type and never mentions any image alt. So
the product has a working "image must be described" rule and applies it to the single
page no one reads.

WHY IT IS A DEFECT. alt is the only place a social card can say what the image shows
to a person who cannot see it, and the eleven pages are a ten-part historical series
whose cards use archival photographs — exactly the images whose content cannot be
inferred from the title.

Controls are chosen so the arm can fail:
  A  the alt really is the only property this family omits — so this is one missing
     property, not a symptom of a bigger divergence
  B  the omission really is one family (11 heads), not scattered one-offs
  C  the majority of heads DO carry the alt, so the convention exists and the family
     deviates from it
  D  the guard really requires the alt only inside the 404.html block, and its other
     mention really is a duplicate check
  E  the images really are archival photographs, not logos — so the absence costs
     description rather than nothing
"""
import os, re, sys, glob

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


files = glob.glob(os.path.join(ROOT, "src/**/*.astro"), recursive=True)
with_img, with_alt, missing = [], [], []
for f in files:
    t = read(os.path.relpath(f, ROOT))
    if 'property="og:image"' in t:
        with_img.append(f)
        (with_alt if "og:image:alt" in t else missing).append(f)

rel = lambda f: os.path.relpath(f, ROOT)
print("SOCIAL CARDS ACROSS THE PRODUCT")
print(f"  components emitting og:image   : {len(with_img)}")
print(f"    also emitting og:image:alt   : {len(with_alt)}")
print(f"    WITHOUT og:image:alt         : {len(missing)}")

bapt = sorted(f for f in missing if "baptisty-rossii" in f)
print(f"\n  of those, baptisty-rossii heads: {len(bapt)}")
for f in bapt:
    print(f"      {rel(f)}")
print(f"  other heads without the alt    : "
      f"{[rel(f) for f in missing if 'baptisty-rossii' not in f]}")

# compare property sets, tolerant of attribute ORDER (content= before property=)
def ogset(t):
    out = set()
    for m in re.finditer(r"<meta\b[^>]*>", t):
        tag = m.group(0)
        p = re.search(r'property="(og:[a-z:]+)"', tag)
        if p:
            out.add(p.group(1))
    return out


ref = "src/components/about/AboutPageChrome.astro"
bref = "src/components/baptisty-rossii/BaptistyRossiiPageHead.astro"
pa, pb = ogset(read(ref)), ogset(read(bref))
print("\nOG PROPERTY SETS (order-tolerant)")
print(f"  reference head : {sorted(pa)}")
print(f"  baptisty head  : {sorted(pb)}")
print(f"  in reference only : {sorted(pa - pb)}")
print(f"  in baptisty only  : {sorted(pb - pa)}")

guard = read("scripts/audit-pro.js")
mentions = [m.start() for m in re.finditer(r"og:image:alt", guard)]
print(f"\nTHE RULE IN audit-pro.js — {len(mentions)} mention(s)")
dup_only = "singletonMetaProps = [" in guard and "og:image:alt" in guard.split("singletonMetaProps = [")[1].split("]")[0]
# the requirement lives inside the 404 guard function; confirm by its enclosing block
i404 = guard.find("404 social/canonical hygiene")
block = guard[i404:i404 + 900] if i404 >= 0 else ""
req_in_404 = 'og:image:alt' in block and "404.html" in block
print(f"  :486 is a DUPLICATE check (singletonMetaProps)     : {dup_only}")
print(f"  the REQUIREMENT sits inside the 404.html guard      : {req_in_404}")
seo = read("scripts/seo-audit.js")
print(f"  seo-audit.js mentions any image alt                 : {'og:image:alt' in seo or 'twitter:image:alt' in seo}")

archival = re.findall(r"images/baptisty-rossii/([a-z0-9-]+)\.webp", read(bref))
print(f"\nLANDING HEAD IMAGE            : {archival}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = (pa - pb) == {"og:image:alt"}
print(f"control A — the alt is the only omitted property : {'OK' if ctrl_a else 'BROKEN'} "
      f"(diff {sorted(pa - pb)})")
ctrl_b = len(bapt) == 11
print(f"control B — the omission is one family : {'OK' if ctrl_b else 'BROKEN'} ({len(bapt)})")
ctrl_c = len(with_alt) > len(missing)
print(f"control C — the convention exists elsewhere : {'OK' if ctrl_c else 'BROKEN'} "
      f"({len(with_alt)} vs {len(missing)})")
ctrl_d = dup_only and req_in_404
print(f"control D — the rule requires the alt only for 404.html : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = bool(archival) and any("archival" in a for a in archival)
print(f"control E — the images are archival photographs : {'OK' if ctrl_e else 'BROKEN'} "
      f"({archival})")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
