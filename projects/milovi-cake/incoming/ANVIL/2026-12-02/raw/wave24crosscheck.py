#!/usr/bin/env python3
"""ANVIL wave 24 machine-readable cross-check.

Two population extensions of wave-22 sample claims, both at the same anchor (Cake@025b9b24):

  S2  the dismissal census, 8 routes x 3 heights (24 cells) -> ALL 30 routes x 3 heights (90 cells),
      with wave 22's geometric explanation of its 3-vs-5 asymmetry turned into a falsifiable
      prediction (a tap at (195,700) dismisses  <=>  dialog box top edge at y=374) and both
      invariants extended: storage never changes; after a dismissal the wheel equals the SAME
      route's granted wheel recorded in raw/anvil-w22-scroll.json.
  S3  the stylesheet census, 4 routes -> ALL 30 routes, from the live CSSOM, telling a duplicate
      <link> tag from a duplicate CSSOM entry, and cross-checked per route against the sheet count
      wave 22 recorded.

Reads at run time: the Cake checkout (SOURCE + built _site), the two wave-24 witnesses, and the
wave-22 witnesses anvil-w22-{scroll,lock}.json so the extensions cannot drift from what they extend.

Determinism: byte-identical on re-run except the two labelled generation-time S0 fields.
Run:  python3 wave24crosscheck.py   (writes anvil-wave24-static-crosscheck.txt)
"""
import collections, glob, hashlib, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, ".."))
AUDITREPO = os.path.abspath(os.path.join(PKG, "..", "..", "..", ".."))
MC = "/tmp/mc"
MC_ROOT = MC
VP_H = 844
OUT = os.path.join(HERE, "anvil-wave24-static-crosscheck.txt")

LINES, PASS, FAIL = [], 0, 0
def p(s=""): LINES.append(s)
def head(t): p(); p("=" * 78); p(t); p("=" * 78)
def asrt(ok, label, detail=""):
    global PASS, FAIL
    if ok: PASS += 1; p("  [ok]   %s%s" % (label, (" -- " + detail) if detail else ""))
    else:  FAIL += 1; p("  [FAIL] %s%s" % (label, (" -- " + detail) if detail else ""))
    return ok
def sha16(f):
    h = hashlib.sha256()
    with open(f, "rb") as fh:
        for b in iter(lambda: fh.read(65536), b""): h.update(b)
    return h.hexdigest()[:16]
def rd(f):
    with open(f, encoding="utf-8", errors="replace") as fh: return fh.read()
def git(repo, *a):
    try: return subprocess.run(["git", "-C", repo] + list(a), capture_output=True, text=True,
                               timeout=30).stdout.strip()
    except Exception: return ""

D = json.load(open(os.path.join(HERE, "anvil-w24-dismiss30.json"), encoding="utf-8"))
SH = json.load(open(os.path.join(HERE, "anvil-w24-sheets30.json"), encoding="utf-8"))
SC = json.load(open(os.path.join(HERE, "anvil-w22-scroll.json"), encoding="utf-8"))
LK = json.load(open(os.path.join(HERE, "anvil-w22-lock.json"), encoding="utf-8"))
BT = {r["route"]: r for r in json.load(open(os.path.join(HERE, "anvil-w24-buttons.json"), encoding="utf-8"))["rows"]}
DH = {r["route"]: r for r in json.load(open(os.path.join(HERE, "anvil-w24-dialogheight.json"), encoding="utf-8"))["rows"]}
AB = {c["id"]: c for c in json.load(open(os.path.join(HERE, "anvil-w24-ablate.json"), encoding="utf-8"))["cells"]}
RP = json.load(open(os.path.join(HERE, "anvil-w24-reopenpath.json"), encoding="utf-8"))
RPC = {c["id"]: c for c in RP["cells"]}
RO = {r["route"]: r for r in json.load(open(os.path.join(HERE, "anvil-w24-reopen.json"), encoding="utf-8"))["rows"]}
GR = {r["path"]: r["wheelDelta"] for r in SC["rows"]}
BLOCKED = {r["path"] for r in LK["rows"] if r["wheel"]["after"] == 0 and r["touch1"]["after"] == 0}
LEAKW = {r["path"]: r["wheel"]["after"] for r in LK["rows"]}

head("S0  PROVENANCE, ANCHORS AND METHOD")
p("  package directory           : %s" % PKG)
p("  AuditRepo HEAD              : %s" % git(AUDITREPO, "rev-parse", "HEAD"))
p("  AuditRepo dirty files       : %s" % len([x for x in git(AUDITREPO, "status", "--porcelain").splitlines() if x.strip()]))
p("      ^ the two fields above are GENERATION-TIME and are the ONLY non-deterministic ones.")
p("  Cake checkout               : %s (%s), HEAD %s, dirty %s" % (MC,
    "present" if os.path.isdir(MC) else "MISSING", git(MC, "rev-parse", "HEAD")[:8],
    len([x for x in git(MC, "status", "--porcelain").splitlines() if x.strip()])))
p("  server                      : http://localhost:8080 (local static server, ANVIL-run)")
p("  viewport / input            : 390x844, isMobile + hasTouch; dismissal by real CDP tap,")
p("                                post-tap scroll by mouse wheel (the instrument wave 22 validated")
p("                                against a CSS-free control page before any site number)")
p("  consent                     : left UNSET on every dismissal cell (the real first visit);")
p("                                pre-granted on the sheet-census cells, where the wall is irrelevant")
for n, f in (("dismiss30", "anvil-w24-dismiss30.json"), ("sheets30", "anvil-w24-sheets30.json"),
             ("buttons", "anvil-w24-buttons.json"), ("dialogheight", "anvil-w24-dialogheight.json"),
             ("ablate", "anvil-w24-ablate.json"), ("reopen", "anvil-w24-reopen.json"),
             ("reopenpath", "anvil-w24-reopenpath.json"),
             ("w22 scroll (reused)", "anvil-w22-scroll.json"), ("w22 lock (reused)", "anvil-w22-lock.json"),
             ("w22 dismiss (reused)", "anvil-w22-dismiss.json")):
    fp = os.path.join(HERE, f)
    p("  witness %-18s       : %s  (%d B, sha256[:16]=%s)" % (n, f, os.path.getsize(fp), sha16(fp)))
for f in ("wave24-dismiss30.mjs", "wave24-sheets30.mjs", "wave24-buttons.mjs",
          "wave24-dialogheight.mjs", "wave24-ablate.mjs", "wave24-reopen.mjs",
          "wave24-reopenpath.mjs"):
    fp = os.path.join(HERE, f)
    p("  probe   %-18s       : %s  (%d B, sha256[:16]=%s)" % (f[:-4], f, os.path.getsize(fp), sha16(fp)))

BUILT = sorted(glob.glob(os.path.join(MC, "_site", "**", "*.html"), recursive=True))
def route_of(f):
    rel = os.path.relpath(f, os.path.join(MC, "_site")); d = os.path.dirname(rel)
    if os.path.basename(rel) == "index.html": return "/" if not d else "/" + d + "/"
    return "/" + rel
BROUTES = {route_of(f) for f in BUILT}
STUBS = {"/google7e02f9855e02b89a.html", "/404.html"} | \
        {route_of(x) for x in BUILT if re.search(r"yandex_[0-9a-f]+\.html", x)}
POP = BROUTES - STUBS

head("S1  THE POPULATION IS THE SAME POPULATION IN ALL FOUR WITNESSES")
asrt(len(BUILT) == 33, "33 built .html files", str(len(BUILT)))
asrt(len(POP) == 30, "30 routes show the consent wall (33 minus 2 stubs minus /404.html)", str(len(POP)))
asrt({r["path"] for r in SC["rows"]} == POP, "wave-22 scroll witness covers exactly those 30")
asrt({c["route"] for c in D["cells"]} == POP, "wave-24 dismissal witness covers exactly those 30")
asrt({r["route"] for r in SH["rows"]} == POP, "wave-24 sheet witness covers exactly those 30")
asrt(len(D["cells"]) == 90, "90 dismissal cells = 30 routes x 3 heights", str(len(D["cells"])))
asrt(all(not c.get("error") for c in D["cells"]), "0 errored cells")

head("S2  DISMISSAL CENSUS OVER THE WHOLE POPULATION (90 cells)")
BY = {}
for c in D["cells"]: BY.setdefault(c["route"], {})[c["y"]] = c
for y in (100, 200):
    n = sum(1 for r in BY if BY[r][y]["dismissed"])
    asrt(n == 30, "y=%d dismisses on all 30 routes (backdrop/title band)" % y, "%d/30" % n)
n7 = sum(1 for r in BY if BY[r][700]["dismissed"])
asrt(n7 == 16, "y=700 dismisses on exactly 16 of 30 routes", "%d/30" % n7)
asrt(all(BY[r][100]["before"]["hit"]["cls"].startswith("mc-consent-overlay") for r in BY),
     "at y=100 the gesture lands on the overlay on every route, before any tap")
asrt(all(BY[r][200]["before"]["hit"]["cls"].startswith("mc-consent-overlay") for r in BY),
     "at y=200 the gesture lands on the overlay on every route")
DIALOGY = {r: BY[r][100]["before"]["dialog"]["y"] for r in BY}
asrt(set(DIALOGY.values()) <= {336, 374, 411, 420},
     "dialog box top edges take only four values across the population", str(sorted(set(DIALOGY.values()))))
PRED = all((DIALOGY[r] == 374) == BY[r][700]["dismissed"] for r in BY)
asrt(PRED, "FALSIFIABLE PREDICTION HOLDS 30/30: tap@700 dismisses <=> dialog top == 374")
asrt(sum(1 for r in BY if DIALOGY[r] == 374) == 16, "exactly 16 routes carry the y=374 dialog box",
     ", ".join(sorted(r for r in BY if DIALOGY[r] == 374)[:4]) + ", ...")
asrt(all(BY[r][700]["before"]["hit"]["tag"] == "BUTTON" for r in BY if DIALOGY[r] == 374),
     "on the 16 y=374 routes the y=700 gesture lands on the deny BUTTON")
asrt(all(BY[r][700]["before"]["hit"]["id"] == "mc-consent-dialog" or
         BY[r][700]["before"]["hit"]["cls"].startswith("mc-consent-dialog")
         for r in BY if DIALOGY[r] in (411, 420, 336)),
     "on the other 14 it lands on the dialog SECTION, which is why nothing is dismissed")
asrt(sum(1 for c in D["cells"] if c["storageChanged"]) == 0,
     "0 of 90 cells change milovi_analytics_consent_v1 (wave 22: 0 of 24)", "0/90")
asrt(all(c["before"]["stored"] == "denied" for c in D["cells"]),
     "the key already reads \"denied\" BEFORE any tap on all 90 cells: the pre-write of")
p("      consent-analytics.js:534-537 (wave 22's finding) holds population-wide, not just on the 8 sampled")
asrt(all(c["after"]["stored"] == "denied" for c in D["cells"]),
     "and it still reads \"denied\" after every dismissal: no tap anywhere writes a real choice")
PD = [(r, y, BY[r][y]["wheelAfterDismissal"], GR[r]) for r in BY for y in (100, 200, 700)
      if BY[r][y].get("wheelAfterDismissal") is not None]
asrt(len(PD) == 76, "76 dismissed cells carry a post-dismissal wheel", str(len(PD)))
asrt(all(w == g for (_, _, w, g) in PD),
     "post-dismissal wheel equals the SAME route's granted wheel in 76/76 (wave 22: 19/19)",
     "mismatches: %s" % [(r, y, w, g) for (r, y, w, g) in PD if w != g][:5])
WO = [(r, y, BY[r][y]["wheelWallStillOpen"]) for r in BY for y in (100, 200, 700)
      if BY[r][y].get("wheelWallStillOpen") is not None]
asrt(all((w == 0) == (r in BLOCKED) for (r, y, w) in WO),
     "with the wall still open, wheel==0 exactly on the wave-22 blocked routes, population-wide",
     "non-zero on leaks: %d" % sum(1 for (r, y, w) in WO if w != 0))
asrt(all(w == LEAKW[r] for (r, y, w) in WO if w != 0),
     "and the leaking value equals the wave-22 locked-census wheel for that route")

DM = json.load(open(os.path.join(HERE, "anvil-w22-dismiss.json"), encoding="utf-8"))
AGREE, DISAGREE = 0, []
for r in DM["rows"]:
    new = BY[r["path"]][r["y"]]
    if new["dismissed"] == r["dismissed"] and new["storageChanged"] == r["storedChanged"]: AGREE += 1
    else: DISAGREE.append((r["path"], r["y"], r["dismissed"], new["dismissed"]))
asrt(len(DM["rows"]) == 24 and AGREE == 24,
     "the 24 wave-22 dismissal cells are reproduced exactly by the 90-cell census (same outcome,",
     "same storage behaviour) -- disagreements: %s" % DISAGREE)
asrt(sorted({r["path"] for r in DM["rows"]}) ==
     ["/", "/call/", "/certificates/", "/gallery/", "/meringue-roll/", "/otzyvy/", "/prigorody/",
      "/prigorody/murino/"],
     "wave 22 sampled 8 of the 30 routes; this wave covers the other 22 as well")
asrt(sum(1 for r in DM["rows"] if r["dismissed"]) == 19 and
     sum(1 for c in D["cells"] if c["dismissed"]) == 76,
     "19 of 24 dismissals in the sample -> 76 of 90 in the population")
DN = BT["/prigorody/"]["deny"]
asrt([r for r in DM["rows"] if r["path"] == "/prigorody/" and r["y"] == 700][0]["actionButtons"][0]["rect"][1] == DN["top"],
     "the deny button's top edge measured in wave 22 (687) equals this wave's independent measurement")

head("S3  THE MECHANISM: WHY y=700 DISMISSES ON 16 OF 30 AND NOT ON THE OTHER 14")
asrt(all(r["dialog"]["top"] + r["dialog"]["h"] == VP_H for r in BT.values()),
     "the box is bottom-anchored on all 30 routes: top + height == 844 exactly")
HH = collections.Counter(r["dialog"]["h"] for r in BT.values())
asrt(sorted(HH) == [424, 433, 470, 508], "four box heights, no more", str(dict(sorted(HH.items()))))
asrt([HH[424], HH[433], HH[470], HH[508]] == [3, 9, 16, 2], "counts 3 / 9 / 16 / 2 over the 30 routes")
MECH = all((BT[r]["deny"] and BT[r]["deny"]["top"] <= 700 <= BT[r]["deny"]["bottom"])
           == BY[r][700]["dismissed"] for r in BY)
asrt(MECH, "MECHANISM 30/30: a tap at (195,700) dismisses <=> 700 lies inside the deny button span")
asrt(len({(r["children"], r["textLen"]) for r in BT.values()}) == 1,
     "content is identical on all 30 routes (7 children, 340 characters), so the spread is not content",
     str(list({(r["children"], r["textLen"]) for r in BT.values()})))
asrt(len({r["dialog"]["font-size"] for r in DH.values()}) == 1 and
     len({r["zoom"] for r in DH.values()}) == 1,
     "dialog font-size and page zoom are identical everywhere (16px / 1): the spread is padding",
     "font-size %s, zoom %s" % (list({r["dialog"]["font-size"] for r in DH.values()}),
                                list({r["zoom"] for r in DH.values()})))
K470 = [tuple(k["h"] for k in DH[r]["kids"]) for r in DH if DH[r]["dialog"]["h"] == 470]
K424 = [tuple(k["h"] for k in DH[r]["kids"]) for r in DH if DH[r]["dialog"]["h"] == 424]
asrt(len(set(K470)) == 1 and set(K470) == set(K424),
     "the 470px group and the 424px group have IDENTICAL child heights, so the whole 46px is padding",
     str(K470[0]))
asrt(470 - 424 == (48 - 30) + (48 - 20), "and 46px == (48-30) top + (48-20) bottom, exactly")
MC26 = sorted(r["route"] for r in SH["rows"] if any("mc-2026" in (x["href"] or "") for x in r["sheets"]))
H470 = sorted(r for r in BT if BT[r]["dialog"]["h"] == 470)
asrt(MC26 == H470, "the 470px set IS the set of routes where mc-2026.css is live, 16/16 both ways",
     "%d routes" % len(MC26))
V20 = sorted(r["route"] for r in SH["rows"] if any("v20-fixes" in (x["href"] or "") for x in r["sheets"]))
asrt(len(V20) == 19, "v20-fixes.css (which owns the wall's mobile rule) is live on only 19 of 30 routes")
asrt(len(set(BT) - set(V20)) == 11,
     "on the other 11 the wall's geometry comes solely from the style consent-analytics.js injects")
src = rd(os.path.join(MC_ROOT, "css", "mc-2026.css"))
m = re.search(r"@media \(max-width: 768px\)\{\s*\n\s*section:not\(\.calc-result-expandable\)\{\s*\n\s*padding: 48px 20px !important;", src)
LM = src[:m.start()].count("\n") + 1 if m else 0
LP = src[:src.index("padding: 48px 20px !important")].count("\n") + 1
asrt(m is not None, "SOURCE css/mc-2026.css carries that blanket section rule at <=768px",
     "@media at line %d, the padding declaration at line %d" % (LM, LP))
asrt(src.count("padding: 48px 20px !important") == 1, "it appears exactly once in that file")
v = rd(os.path.join(MC_ROOT, "css", "v20-fixes.css"))
asrt("padding:30px 20px calc(20px + env(safe-area-inset-bottom,0px)) !important" in v,
     "SOURCE css/v20-fixes.css carries the wall's own mobile padding with !important")
asrt(v.count(".mc-consent-dialog {") >= 2, "and styles the dialog in more than one block")
j = rd(os.path.join(MC_ROOT, "js", "consent-analytics.js"))
asrt("createElement('style')" in j or 'createElement("style")' in j,
     "consent-analytics.js injects the wall's base CSS as a <style> element")
asrt(j.count("padding:30px 20px calc(20px + env(safe-area-inset-bottom,0px))") >= 1,
     "with the same mobile padding as v20-fixes.css: two sources of truth for one geometry")
A, B = AB["A-disable-mc2026-on-/"], AB["B-inject-section-rule-on-/bento-torty/"]
asrt(all(A["assert"].values()), "ABLATION A (disable mc-2026 on /): every in-cell assertion holds",
     "%d/%d" % (sum(A["assert"].values()), len(A["assert"])))
asrt(A["before"]["dialog"]["h"] == 470 and A["after"]["dialog"]["h"] == 424,
     "A: box 470 -> 424 when the one stylesheet is disabled in the live CSSOM")
asrt(A["tapAfterMutation"]["dismissed"] is False,
     "A: and the y=700 tap that dismissed before the mutation stops dismissing after it")
asrt(all(B["assert"].values()), "ABLATION B (inject the section rule on /bento-torty/): all hold",
     "%d/%d" % (sum(B["assert"].values()), len(B["assert"])))
asrt(B["after"]["dialog"]["h"] - B["before"]["dialog"]["h"] == 46,
     "B: the same rule added to a route that lacks it grows the box by exactly 46px (433 -> 479)")
asrt(B["before"]["hit700"].startswith("SECTION") and B["after"]["hit700"].startswith("BUTTON"),
     "B: elementFromPoint(195,700) flips SECTION -> BUTTON, the mirror image of A's BUTTON -> SECTION")
ND = sorted(r for r in BY if not BY[r][700]["dismissed"])
BLK700 = sorted(r for r in ND if BY[r][700]["wheelWallStillOpen"] == 0)
asrt(BLK700 == sorted(BLOCKED - {"/prigorody/"}),
     "of the 14 routes where y=700 misses, 4 are wave-22's blocked routes; the other 10 leak")
asrt("/prigorody/" not in BLK700 and "/prigorody/" in BLOCKED,
     "/prigorody/ is the ONE blocked route whose wall a y=700 tap does dismiss (it is 470px tall)")

TYPO = collections.defaultdict(set)
for r in DH.values():
    TYPO[r["dialog"]["h"]].add((r["kids"][3]["fontSize"], r["kids"][4]["fontSize"],
                                r["kids"][4]["lineHeight"], r["kids"][3]["lines"], r["kids"][4]["lines"]))
asrt(all(len(v) == 1 for v in TYPO.values()),
     "typography is uniform inside each of the four height groups (H2 size, P size, P line-height,")
p("      H2 wrapped lines, P wrapped lines): %s" % {h: sorted(v)[0] for h, v in sorted(TYPO.items())})
asrt(TYPO[424] == TYPO[470],
     "the 424px and 470px groups share IDENTICAL typography, so their 46px gap is padding alone")
asrt({x[0] for x in TYPO[433]} == {x[0] for x in TYPO[508]},
     "the 433px and 508px groups share font SIZES but not wrapped lines: H2 1 -> 2 lines, P 5 -> 7")
D508, D433 = DH["/privacy/"], DH["/bento-torty/"]
asrt(sum(k["h"] for k in D508["kids"]) - sum(k["h"] for k in D433["kids"]) == 75 and
     D508["dialog"]["h"] - D433["dialog"]["h"] == 75,
     "and 508 - 433 == 75px == H2 (+28) + P (+47): the whole gap is two extra wrapped lines")
asrt(DH["/gallery/"]["jostLoaded"] is False and
     all("unloaded" in x for x in DH["/gallery/"]["jostStatus"]),
     "/gallery/ declares Jost but every Jost face stays UNLOADED and the computed body family is")
p("      %s -> the wall's text renders in the fallback, wider, and wraps twice more"
  % DH["/gallery/"]["bodyFamily"])
asrt(DH["/privacy/"]["fontsCssLinked"] is False and DH["/privacy/"]["jostStatus"] == [],
     "/privacy/ links no fonts.css, so it has ZERO Jost @font-face objects: the declared family has")
p("      no webfont behind it anywhere on that route")

head("S4  THE WALL'S TWO CSS COPIES HAVE DRIFTED, AND THE MOBILE REOPEN PATH IS ROUTE-DEPENDENT")
VF = rd(os.path.join(MC_ROOT, "css", "v20-fixes.css"))
CA = rd(os.path.join(MC_ROOT, "js", "consent-analytics.js"))
asrt(".mc-consent-title { font-size:clamp(28px,8vw,34px) !important; }" in VF and
     ".mc-consent-text { font-size:13.5px !important; line-height:1.62 !important; }" in VF,
     "SOURCE css/v20-fixes.css carries a MOBILE typography refinement for the wall's title and text")
p("      (line %d and line %d)" % (VF[:VF.index(".mc-consent-title { font-size:clamp(28px")].count("\n") + 1,
                                   VF[:VF.index(".mc-consent-text { font-size:13.5px")].count("\n") + 1))
FB = CA[CA.index("style.textContent = ''"):]
asrt("clamp(26px,4vw,34px)" in FB and "font:400 14px/1.68" in FB and "13.5px" not in FB,
     "the copy injected by consent-analytics.js has the UNREFINED values (title clamp(26px,4vw,34px),")
p("      text 14px/1.68) and contains no 13.5px anywhere: the two copies have drifted")
asrt("function ensureUiAssets()" in CA and
     "link[href*=\"/css/v20-fixes.css\"]" in CA and "milovi-consent-fallback" in CA,
     "ensureUiAssets() gates the injected copy on the ABSENCE of a v20-fixes.css link tag")
FALLBACK = sorted(r["route"] for r in BT.values()
                  if any(b["id"] == "milovi-consent-fallback" for b in r["localStyleBlocks"]))
asrt(sorted(set(BT) - set(V20)) == FALLBACK,
     "measured partition: the 11 routes without v20-fixes.css are exactly the 11 carrying the",
     "injected #milovi-consent-fallback block -- 19 + 11 = 30, no overlap, no third case")
T312 = sorted(rt for rt in DH if DH[rt]["kids"][3]["fontSize"] == "31.2px")
T26 = sorted(rt for rt in DH if DH[rt]["kids"][3]["fontSize"] == "26px")
asrt(T312 == V20, "title computes to 31.2px on exactly the 19 v20-fixes routes (clamp(28px,8vw,34px)")
p("      at 390px -> 8vw = 31.2px)")
asrt(sorted(T26) == FALLBACK, "and to 26px on exactly the 11 fallback routes (4vw = 15.6px clamped up to 26px)")
asrt(all(DH[rt]["kids"][4]["fontSize"] == "13.5px" for rt in T312) and
     all(DH[rt]["kids"][4]["fontSize"] == "14px" for rt in T26),
     "the body text drifts the same way: 13.5px/21.87px vs 14px/23.52px, measured on all 30")
SHELL = sorted(r["path"] for r in SC["rows"] if r["load"]["hasNav"])
asrt(len(SHELL) == 17, "17 of the 30 routes carry the 2026 nav shell (#mcNav/#mcSheet)", str(len(SHELL)))
asrt(sorted(set(V20) - set(SHELL)) == ["/call/", "/certificates/"],
     "the 19 v20-fixes routes are those 17 plus /call/ and /certificates/ -- the two that get the")
p("      hiding rule without the shell that carries the replacement")
asrt(".site-footer .mc-consent-trigger," in VF and
     "footer .mc-consent-trigger { display:none !important; }" in VF,
     "SOURCE css/v20-fixes.css hides the footer trigger on mobile with !important")
asrt("#mcSheet .mc-row-privacy {" in VF and "min-height:62px !important;" in VF,
     "and gives the replacement row in the sheet a 62px minimum target")
asrt('class=\"mc-row mc-row-privacy\" id=\"mcPrivacyRow\"' in CA and
     'aria-controls=\"mc-consent-dialog\"' in CA,
     "consent-analytics.js creates that row with aria-haspopup/aria-controls on the dialog")
E = RPC["E-sheet-row-census"]
asrt(all(E["assert"].values()), "SHEET CENSUS over all 17 shell routes: every assertion holds",
     "%d/%d" % (sum(E["assert"].values()), len(E["assert"])))
asrt(len(E["routes"]) == 17 and all(r["sheetPresent"] and r["row"]["found"] for r in E["routes"]),
     "17/17 have #mcSheet and #mcPrivacyRow")
asrt({r["row"]["rect"][3] for r in E["routes"]} == {67},
     "the row measures 67px tall on every one of them (>= the 62px floor)")
asrt(all(r["footerTrigger"] is None for r in E["routes"]),
     "and the footer trigger is ABSENT on all 17: renderFooterTrigger() removed it (isMobileApp)")
for cid in ("A-journey-/", "A-journey-/prigorody/murino/", "A-journey-/meringue-roll/"):
    c = RPC[cid]
    asrt(not c.get("error") and all(c["assert"].values()),
         "REOPEN JOURNEY %s: scroll -> dock -> #mcMoreBtn -> sheet -> row -> wall, all asserts hold"
         % c["route"], "%d/%d" % (sum(c["assert"].values()), len(c["assert"])))
A0 = RPC["A-journey-/"]
asrt(A0["dockAtTop"]["moreVisible"] is False and A0["dockAfterScroll"]["moreVisible"] is True,
     "at scrollY=0 the dock carrying #mcMoreBtn is out (body.mc-dock-out, rect top 870 > 844);",
     "one wheel of 1200px brings it to top 782 and the journey becomes possible")
asrt(A0["sheetBefore"]["sheetFlag"] is None and A0["sheetAfter"]["sheetFlag"] == "1" and
     A0["sheetBefore"]["moreExpanded"] != A0["sheetAfter"]["moreExpanded"],
     "the click flipped both the body dataset flag and aria-expanded: the mutation is verified in-cell")
for cid, rt in (("F-deadend-/call/", "/call/"), ("F-deadend-/certificates/", "/certificates/")):
    c = RPC[cid]
    asrt(not c.get("error") and all(c["assert"].values()),
         "DEAD END %s: loads v20-fixes, no sheet, no row, no visible reopen control -- all holds" % rt,
         "%d/%d" % (sum(c["assert"].values()), len(c["assert"])))
FC = RPC["F-deadend-/certificates/"]
asrt(FC["footerTrigger"] and FC["footerTrigger"]["display"] == "none" and
     FC["footerTrigger"]["text"] == "Настройки конфиденциальности",
     "/certificates/ DOES create the trigger (in .site-footer) and v20-fixes.css then hides it:",
     "display:%s, rect %s" % (FC["footerTrigger"]["display"], FC["footerTrigger"]["rect"]))
FK = RPC["F-deadend-/call/"]
asrt(FK["footerHosts"] == 0 and FK["footerTrigger"] is None and len(FK["interactive"]) == 6,
     "/call/ has no footer host at all, so footerHost() returns null and no trigger is ever created;",
     "its whole document has 6 interactive elements, enumerated in the witness")
asrt(all(e["insideOverlay"] or e["w"] == 0 for e in FK["reopenCandidates"]) or
     FK["reopenCandidates"] == [],
     "and none of them reopens the dialog: the census is exhaustive, not selector-shaped")
B2 = RPC["B2-privacy-own-button"]
asrt(all(B2["assert"].values()), "/privacy/ has no footer either, but its own page button "
     "«Открыть настройки аналитики» really opens the wall", "%d/%d" % (sum(B2["assert"].values()), len(B2["assert"])))
TRIG = {rt: r["trigger"] for rt, r in BT.items() if r["trigger"]}
TRIGH = collections.Counter(t["rect"]["h"] for t in TRIG.values())
asrt(len(TRIG) == 11, "11 of 30 routes have a .mc-consent-trigger element at all (probe 3, all 30)")
asrt([rt for rt, t in TRIG.items() if t["rect"]["h"] == 0] == ["/certificates/"],
     "one of the 11 is 0px tall (/certificates/, display:none) -> 10 routes have a visible one")
asrt(sorted(TRIGH) == [0, 23, 24, 44] and TRIGH[23] == 8 and TRIGH[24] == 1 and TRIGH[44] == 1,
     "POPULATION census of the visible trigger's height: 23px on 8 routes, 24px on 1, 44px on 1",
     str(dict(sorted(TRIGH.items()))))
asrt(sorted(rt for rt, t in TRIG.items() if t["rect"]["h"] >= 44) == ["/svadebnye-torty/"],
     "so exactly ONE of 30 routes gives this consent control a >=44px target, and it is the route")
p("      whose own page CSS adds the floor; the wall's own CSS gives it padding:3px 0 at a 12px font")
DD = RPC["D-trigger-heights"]
asrt(all(DD["assert"].values()), "re-measured functionally on 5 of those routes: heights differ and "
     "none of them has a sheet row to fall back on", "%d/%d" % (sum(DD["assert"].values()), len(DD["assert"])))
HH2 = sorted(x["trigger"]["h"] for x in DD["routes"])
asrt(HH2 == [23, 23, 23, 24, 44], "measured trigger heights on the five sampled: %s" % HH2)
asrt([x["route"] for x in DD["routes"] if x["trigger"]["h"] >= 44] == ["/svadebnye-torty/"],
     "the only one at 44px is the route whose OWN page CSS adds min-height:44px")
WED = rd(os.path.join(MC_ROOT, "svadebnye-torty", "index.html"))
asrt(".wed-wrap .mc-consent-trigger {" in WED and "min-height:44px" in WED,
     "SOURCE svadebnye-torty/index.html carries that rule (page-local, one route of 30)")
asrt("!consent" in WED and "mc-consent-overlay.is-open" in WED,
     "the same page also defers its own sticky messenger bar while the wall is open: a route-local")
p("      guard that respects the wall (recorded as a positive, not a defect)")
POL = [RO[rt]["returning"]["policyLinks"] for rt in SHELL if RO[rt]["returning"]["policyLinks"]]
HID = [p for ps in POL for p in ps if p.get("inFooter")]
asrt(len(HID) > 0 and all(p["hiddenAttr"] and p["ariaHidden"] == "true" and p["tabindex"] == "-1"
                          and p["display"] == "none" for p in HID),
     "on the shell routes the footer's «Политика конфиденциальности» link is hidden by")
p("      syncFooterPolicyLink(): hidden + aria-hidden + tabindex=-1 + display:none !important, and it")
p("      carries the added class mc-footer-policy-link -- measured, matching consent-analytics.js:259-264")
OTHER = [p for ps in POL for p in ps if not p.get("inFooter") and p.get("visible")]
asrt(len(OTHER) > 0, "the /privacy/ PAGE itself stays reachable through other in-body links, so this")
p("      is not a dead end for the policy text -- only for reopening the dialog (%d visible links)" % len(OTHER))

LOCAL = sorted(r["route"] for r in BT.values()
               if any(b["id"] != "milovi-consent-fallback" for b in r["localStyleBlocks"]))
SRCLOCAL = sorted("/" + os.path.relpath(x, MC_ROOT).rsplit("/index.html", 1)[0] + "/"
                  for x in glob.glob(os.path.join(MC_ROOT, "**", "*.html"), recursive=True)
                  if "/_site/" not in x and "node_modules" not in x and "mc-consent" in rd(x))
asrt(LOCAL == ["/certificates/", "/gallery/", "/svadebnye-torty/"],
     "3 of 30 routes carry a PAGE-LOCAL <style> that targets the wall (id != the wall's own fallback):",
     str(LOCAL))
asrt(SRCLOCAL == LOCAL, "and they are exactly the 3 SOURCE .html files that mention mc-consent:",
     "SOURCE and runtime agree, so no fourth route styles the wall behind a build step")
GL = [b for b in BT["/gallery/"]["localStyleBlocks"] if b["id"] == "gallery-stable-fonts"][0]
asrt(len(GL["selectors"]) >= 6,
     "/gallery/'s block names %d distinct .mc-consent-* selectors with !important, including the" % len(GL["selectors"]),
     "title (serif) and the buttons (system stack): a route deliberately restyling a global wall")
asrt(BT["/gallery/"]["title"]["fontFamily"].startswith('"Iowan Old Style"') and
     all(BT[rt]["title"]["fontFamily"].startswith('"Cormorant Garamond"') for rt in BT if rt != "/gallery/"),
     "measured effect: the wall's title renders in Iowan Old Style/Palatino/Georgia on /gallery/ and")
p("      in Cormorant Garamond/Georgia on the other 29 -- one route's font decision changes the wall's face")

head("S5  STYLESHEET AND FONT CENSUS OVER THE WHOLE POPULATION (30 routes, live CSSOM)")
asrt(all(not r.get("error") for r in SH["rows"]), "0 errored sheet-census rows")
asrt(all(not r["duplicateSheets"] for r in SH["rows"]),
     "0 routes have a href appearing twice in the CSSOM (wave 17 censused 4 routes)")
def link_classes(route):
    """Classify every <link> tag of a built route, ignoring <noscript> spans (inert text when
    scripting is on). Returns (plain, swap, noscriptLinks, liveHrefs)."""
    txt = rd(os.path.join(MC, "_site", route.lstrip("/"), "index.html"))
    ns_spans = re.findall(r"<noscript>.*?</noscript>", txt, re.S)
    ns_links = sum(len(re.findall(r"<link\b[^>]*>", b)) for b in ns_spans)
    body = re.sub(r"<noscript>.*?</noscript>", "", txt, flags=re.S)
    plain, swap = [], []
    for tag in re.findall(r"<link\b[^>]*>", body):
        rel = (re.search(r'rel="([^"]*)"', tag) or [None, ""])[1]
        href = (re.search(r'href="([^"]*)"', tag) or [None, ""])[1]
        if "stylesheet" in rel.split(): plain.append(href)
        elif "preload" in rel.split() and 'as="style"' in tag and "this.rel" in tag: swap.append(href)
    return plain, swap, ns_links

CLS = {r["route"]: link_classes(r["route"]) for r in SH["rows"]}
LIVE = {r["route"]: [h for h in r["links"]] for r in SH["rows"]}
asrt(all(len(pl) + len(sw) == len(LIVE[rt]) for rt, (pl, sw, _n) in CLS.items()),
     "30/30: live stylesheet count == plain <link rel=stylesheet> tags + preload-swap tags")
p("      (noscript fallbacks excluded: inert text while scripting is on)")
asrt(all(sorted(pl + sw) == sorted(LIVE[rt]) for rt, (pl, sw, _n) in CLS.items()),
     "and the live href list is exactly that multiset, per route, 30/30")
asrt(all(len(set(pl + sw)) == len(pl + sw) for rt, (pl, sw, _n) in CLS.items()),
     "no route loads the same href twice through those two mechanisms, 30/30")
SWAPPED = sorted(rt for rt, (_pl, sw, _n) in CLS.items() if sw)
asrt(len(SWAPPED) >= 1, "%d of 30 routes use the preload-swap mechanism" % len(SWAPPED),
     ", ".join(SWAPPED[:6]) + (", ..." if len(SWAPPED) > 6 else ""))
asrt(all(n >= 1 for (_pl, _sw, n) in CLS.values() if _sw),
     "every preload-swap route carries a <noscript> fallback for the swapped sheet")
FONTS_IT = {rt: (len(re.findall(r"fonts-italic\.css", rd(os.path.join(MC, "_site", rt.lstrip("/"), "index.html")))),
                 len([h for h in pl + sw if "fonts-italic.css" in h]))
            for rt, (pl, sw, _n) in CLS.items()}
asrt(all(markup >= live for (markup, live) in FONTS_IT.values()),
     "fonts-italic.css: markup mentions >= live sheets on every route (the extra mention is the")
p("      media=\"print\" onload swap and/or the <noscript> fallback, both of which the CSSOM shows once)")
asrt(all(live <= 1 for (_m, live) in FONTS_IT.values()),
     "and it is live at most once per route: wave 17's \"same file linked twice\" reading does not")
p("      survive the population census -- 0 of 30 routes duplicate it at runtime")

asrt(all(len(r["sheets"]) == SCrows["load"]["sheetsCount"] for r, SCrows in
         zip(sorted(SH["rows"], key=lambda x: x["route"]), sorted(SC["rows"], key=lambda x: x["path"]))
         if r["route"] == SCrows["path"]),
     "per-route CSSOM sheet count equals the count wave 22 recorded, 30/30")
INC = [(r["route"], s["href"]) for r in SH["rows"] for s in r["sheets"] if s.get("error")]
asrt(len(INC) == 1 and INC[0][0] == "/gallery/" and "swiper" in INC[0][1],
     "exactly one inaccessible sheet in the whole population: the cross-origin Swiper CSS on /gallery/",
     str(INC))
TR = [r["totalRules"] for r in SH["rows"]]
asrt(min(TR) >= 400 and max(TR) <= 3000, "total rule counts per route stay in [%d, %d]" % (min(TR), max(TR)))
asrt(all(r["totalRules"] > 0 for r in SH["rows"]), "no route loads zero rules")
NOFC = [r["route"] for r in SH["rows"] if not any("fonts.css" in (h or "") for h in r["links"])]
asrt(NOFC == ["/privacy/"], "exactly 1 of 30 routes loads no fonts.css: /privacy/", str(NOFC))
PRIV_SRC = os.path.join(MC_ROOT, "privacy", "index.html")
PRIV_BLT = os.path.join(MC_ROOT, "_site", "privacy", "index.html")
asrt(os.path.exists(PRIV_SRC) and rd(PRIV_SRC).count("fonts.css") == 0,
     "and it is absent from SOURCE too (0 mentions): not a build artefact")
asrt(rd(PRIV_BLT).count("fonts.css") == 0, "0 mentions in the built /privacy/ as well")
OTH = [os.path.join(MC_ROOT, "_site", r["route"].lstrip("/"), "index.html") for r in SH["rows"]
       if r["route"] != "/privacy/"]
asrt(all(rd(x).count("fonts.css") >= 1 for x in OTH),
     "the other 29 built routes all link it, so this is a one-route omission")
asrt(rd(PRIV_SRC).count('<link rel="stylesheet"') == 1,
     "/privacy/ links exactly one stylesheet in total (style.css): the leanest head of the 30")

head("S6  BOUNDARIES AND DISCLOSURES")
p("  1. mouse wheel is the scroll instrument here; wave 22 validated it against a CSS-free control")
p("     page before any site number, and this wave only compares wheels against wave-22 wheels")
p("     measured with the same instrument on the same routes, so no cross-instrument claim is made.")
p("  2. consent left unset on all 90 dismissal cells: every cell is a real first visit. The sheet")
p("     census pre-grants consent because the wall is irrelevant to the CSSOM and pre-granting keeps")
p("     the overlay out of the first-viewport paint.")
p("  3. wave 22's two unexplained cells (hiding the overlay on / turned a leak into a block; the")
p("     third consecutive wheel on /prigorody/murino/ did not scroll) are NOT re-tested here and")
p("     remain recorded, not load-bearing.")
p("  4. no product file was modified; the built artifact is the one wave 22 measured. Both ablation")
p("     cells mutate the RUNNING PAGE only (`sheet.disabled = true`, one injected")
p("     `<style id=\"anvil-w24-injected\">`), each inside a fresh context that is closed afterwards.")
p("  5. two ANVIL probe defects, both corrected before this artifact was generated and disclosed here:")
p("     (a) the first version of probe 5 asserted `document.getAnimations().length === 0` to prove the")
p("         dialog had settled. On the homepage that count is 28-45 at all times (hero shimmer and")
p("         messenger breathe keyframes on unrelated elements), so the assertion was page-wide when")
p("         the claim was element-scoped; it now counts animations whose effect target lies INSIDE the")
p("         dialog (0 before and after in both cells). The page-wide numbers are kept in the witness")
p("         as `animsPage` so the correction is visible.")
p("     (b) probe 4 was first written without font fields, which left the 508px group unattributed;")
p("         it was extended (per-child computed font-size/line-height/wrapped lines, `document.fonts`")
p("         state, fonts.css presence) and re-run over all 30 routes. The committed witness is the")
p("         extended one; no claim in this artifact rests on the earlier run.")
p()
p("  assertions: %d passed, %d failed, %d total" % (PASS, FAIL, PASS + FAIL))
with open(OUT, "w", encoding="utf-8") as f: f.write("\n".join(LINES) + "\n")
print("wrote %s (%d lines)" % (OUT, len(LINES) + 1))
print("assertions: %d passed, %d failed, %d total" % (PASS, FAIL, PASS + FAIL))
sys.exit(0 if FAIL == 0 else 1)
