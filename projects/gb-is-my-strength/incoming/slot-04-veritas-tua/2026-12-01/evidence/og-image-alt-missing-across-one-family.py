#!/usr/bin/env python3
"""§CD — eleven baptisty-rossii heads announce an og:image but withhold its alt,
and the guard that checks social meta asserts the image URL only.

THE MISSING PROPERTY. Of the 51 components that emit property="og:image", 38 also
emit og:image:alt and 13 do not. Eleven of those thirteen are the whole
baptisty-rossii route family:

    BaptistyRossiiPageHead.astro                     (landing)
    BaptistyRossiiNochNaKurePageHead.astro
    BaptistyRossiiYuzhnayaShtundaPageHead.astro
    BaptistyRossiiDvaSezda1884PageHead.astro
    BaptistyRossiiPeterburgskayaLiniyaPageHead.astro
    BaptistyRossiiGoneniyaISovestPageHead.astro
    BaptistyRossiiSovetskayaNochPageHead.astro
    BaptistyRossiiVsehib1944PageHead.astro
    BaptistyRossiiIniciativnayaGruppaPageHead.astro
    BaptistyRossiiPodpolnayaPechatPageHead.astro
    BaptistyRossiiSpravochnikPageHead.astro

(the other two are karty/KartyPageHead.astro and karty/KartyHoldingPage.astro).

THE PROOF IT IS NOT A CONVENTION. Comparing the og property sets of a head that has
the alt against the baptisty head, the ONLY property present in one and absent in
the other is og:image:alt — every other property (og:image, :width, :height, :type,
og:locale, twitter:card) is identical. The family emits width, height and MIME type
and stops exactly at the one property that describes what the picture *is*.

WHY IT IS A DEFECT. alt is the only place a social card can say what the image shows
to a person who cannot see it. The eleven pages are not incidental: they are a
ten-part historical series whose cards all use archival photographs, i.e. exactly
the images whose content is not inferable from the title.

WHY NOTHING CATCHES IT. The baptisty guard asserts the image URL:

    mustContain('head contract', head, 'og:image')
    mustContain('open graph image', head, 'archival-landing.webp')

and never mentions 'og:image:alt'. So the guard confirms the picture exists and is
silent about whether it is described.

Controls are chosen so the arm can fail:
  A  the alt is really the only property this family omits — otherwise «missing alt»
     would be a symptom of a different, larger difference
  B  the eleven pages really are one family, not scattered omissions
  C  the majority of comparable heads DO carry the alt, so convention is established
     and this is a deviation from it, not an optional extra
  D  the guard really contains no rule about the alt — measured on the guard text
  E  the images in question really are content-carrying (archival photographs), so
     the absence costs description rather than nothing
"""
import os, re, sys, glob

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
GUARD = "scripts/baptisty-rossii-visual-parity-audit.js"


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
print(f"  components emitting og:image      : {len(with_img)}")
print(f"    also emitting og:image:alt      : {len(with_alt)}")
print(f"    WITHOUT og:image:alt            : {len(missing)}")

bapt = [f for f in missing if "baptisty-rossii" in f]
print(f"\n  of those, baptisty-rossii heads   : {len(bapt)}")
for f in sorted(bapt):
    print(f"      {rel(f)}")

ref = rel("src/components/about/AboutPageChrome.astro")
bref = rel("src/components/baptisty-rossii/BaptistyRossiiPageHead.astro")
pa = set(re.findall(r'property="(og:[a-z:]+)"', read(ref)))
pb = set(re.findall(r'property="(og:[a-z:]+)"', read(bref)))
print(f"\nOG PROPERTY SETS")
print(f"  reference head properties        : {sorted(pa)}")
print(f"  baptisty head properties         : {sorted(pb)}")
print(f"  present in reference only        : {sorted(pa - pb)}")
print(f"  present in baptisty only         : {sorted(pb - pa)}")

guard = read(GUARD)
g_alt = "og:image:alt" in guard
g_img = "og:image" in guard
print(f"\nTHE GUARD ({GUARD})")
print(f"  asserts og:image                 : {g_img}")
print(f"  asserts og:image:alt             : {g_alt}")

land = read(bref)
archival = re.findall(r"images/baptisty-rossii/([a-z0-9-]+)\.webp", land)
print(f"\nIMAGES ON THE LANDING HEAD       : {archival}")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = (pa - pb) == {"og:image:alt"}
print(f"control A — the alt is the only omitted property : {'OK' if ctrl_a else 'BROKEN'} "
      f"(diff {sorted(pa - pb)})")
ctrl_b = len(bapt) == 11
print(f"control B — the omission is one family : {'OK' if ctrl_b else 'BROKEN'} ({len(bapt)})")
ctrl_c = len(with_alt) > len(missing)
print(f"control C — most heads carry the alt, so convention exists : "
      f"{'OK' if ctrl_c else 'BROKEN'} ({len(with_alt)} vs {len(missing)})")
ctrl_d = g_img and not g_alt
print(f"control D — the guard pins the image and never the alt : "
      f"{'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = bool(archival) and "archival" in " ".join(archival)
print(f"control E — the images are archival photographs, not logos : "
      f"{'OK' if ctrl_e else 'BROKEN'} ({archival})")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
