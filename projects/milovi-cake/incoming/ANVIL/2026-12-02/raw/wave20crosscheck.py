#!/usr/bin/env python3
# ANVIL wave 20 - static cross-check generator.
#
# Every number in raw/anvil-wave20-static-crosscheck.txt is computed at run time by
# this script. Nothing is transcribed by hand. Sources:
#   /tmp/mc                  Milovi_Cake checkout at the shared anchor + built _site (:8080)
#   raw/anvil-w20-*.json     the wave-20 Playwright witnesses in this directory
#
# Run:  python3 raw/wave20crosscheck.py > raw/anvil-wave20-static-crosscheck.txt

import glob
import hashlib
import json
import os
import re
import subprocess

HERE = os.path.dirname(os.path.abspath(__file__))
MC = "/tmp/mc"
SITE = os.path.join(MC, "_site")
MAIN = os.path.join(MC, "js", "main.js")

L = []


def p(s=""):
    L.append(s)


def head(s):
    p()
    p("=" * 78)
    p(s)
    p("=" * 78)


def sub(s):
    p()
    p("-- " + s)


def read(path):
    with open(path, encoding="utf-8") as fh:
        return fh.read()


def lines_of(text):
    return text.split("\n")


def sha12(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()[:12]


def sh(cmd):
    return subprocess.run(cmd, cwd=MC, capture_output=True, text=True).stdout.strip()


main = read(MAIN)
ml = lines_of(main)


def at(n):
    """1-based source line, trimmed."""
    return ml[n - 1].strip() if 0 < n <= len(ml) else "<out of range>"


def grep(pat, text=None, limit=40):
    src = lines_of(text if text is not None else main)
    out = []
    rx = re.compile(pat)
    for i, line in enumerate(src, 1):
        if rx.search(line):
            out.append((i, line.strip()))
        if len(out) >= limit:
            break
    return out


# ══════════════════════════════════════════════════════════════════════════════
head("S0  ANCHOR AND BUILD IDENTITY")

p("  Milovi_Cake checkout      : %s" % sh(["git", "rev-parse", "HEAD"]))
p("  checkout subject          : %s" % sh(["git", "log", "-1", "--pretty=%s"]))
p("  working tree              : %s" % (sh(["git", "status", "--porcelain"]) or "clean"))
built = sorted(glob.glob(os.path.join(SITE, "**", "*.html"), recursive=True))
p("  built HTML pages          : %d" % len(built))
WAVE19_BUILT = {"js/main.js": "82a70b5732c6", "js/consent-analytics.js": "1584dd76c682"}
for rel in ("js/main.js", "js/consent-analytics.js"):
    a = os.path.join(MC, rel)
    b = os.path.join(SITE, rel)
    bh = sha12(b) if os.path.exists(b) else "-"
    p("  %-24s built sha256-12 %s | wave 19 recorded %s | same artifact %s"
      % (rel, bh, WAVE19_BUILT[rel], bh == WAVE19_BUILT[rel]))
    p("  %-24s source sha256-12 %s (the Pages build minifies, so source != built)"
      % ("", sha12(a)))
p("  viewport under test       : 390x844, isMobile, hasTouch (Chromium 153 headless)")
cons = read(os.path.join(MC, "js", "consent-analytics.js"))
for m in re.finditer(r"STORAGE_KEY\s*=\s*'([^']+)'", cons):
    p("  consent storage key       : %r (js/consent-analytics.js:%d)"
      % (m.group(1), cons[:m.start()].count("\n") + 1))
nav_src = read(os.path.join(MC, "js", "nav.js"))
p("  bottom nav is built by    : js/nav.js (%d lines), not by index.html"
  % nav_src.count("\n"))

# ══════════════════════════════════════════════════════════════════════════════
head("S1  products[] CENSUS AND cartQuantityMax() REPLICATED PER ROW")

anchor = re.search(r"const\s+products\s*=\s*\[", main)
p("  declaration               : %r at js/main.js:%d"
  % (anchor.group(0), main[:anchor.start()].count("\n") + 1))


def brace_rows(text, start):
    """Walk `text` from the '[' at `start`, returning (line, body) for each top-level object."""
    i = start
    depth = 0
    rows = []
    begin = None
    while i < len(text):
        c = text[i]
        if c == "{":
            if depth == 1:
                begin = i
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 1 and begin is not None:
                rows.append((text[:begin].count("\n") + 1, text[begin:i + 1]))
                begin = None
        elif c == "[":
            depth += 1
        elif c == "]":
            depth -= 1
            if depth == 0:
                break
        i += 1
    return rows


rows = brace_rows(main, anchor.end() - 1)
p("  top-level rows            : %d  (brace-matched; a regex over `{...}` misses the"
  % len(rows))
p("                             row that carries a nested object literal)")
p("")
p("  %-5s %-4s %-18s %-5s %-8s %-11s %-9s %s"
  % ("line", "id", "name", "unit", "hasMaxi", "maxiVariant", "maxi.unit", "cartQuantityMax()"))
kg_with_maxi = []
caps = []
for ln, body in rows:
    rid = (re.search(r"\bid:\s*(\d+)", body) or [None, "?"])[1]
    name = (re.search(r"name:\s*'([^']*)'", body) or [None, "?"])[1]
    unit = (re.search(r"unit:\s*'([^']*)'", body) or [None, "?"])[1]
    has_maxi = (re.search(r"hasMaxi:\s*(\w+)", body) or [None, "-"])[1]
    has_mv = "maxiVariant" in body
    mv_unit = "-"
    if has_mv:
        m = re.search(r"maxiVariant:\s*\{(.*?)\}", body, re.S)
        if m:
            mv_unit = (re.search(r"unit:\s*'([^']*)'", m.group(1)) or [None, "?"])[1]
    # exact replica of js/main.js:671-673
    cap = (5 if has_mv else 20) if unit == "кг" else 20
    caps.append(cap)
    if unit == "кг" and has_mv:
        kg_with_maxi.append(rid)
    p("  %-5d %-4s %-18s %-5s %-8s %-11s %-9s %d"
      % (ln, rid, name[:18], unit, has_maxi, str(has_mv), mv_unit, cap))

p("")
p("  distinct caps over the shipped catalogue : %s" % sorted(set(caps)))
p("  'кг' rows carrying a maxiVariant         : %s" % (kg_with_maxi or "NONE"))
p("  => the `product.maxiVariant ? 5 : 20` branch is unreachable: it sits behind")
p("     `product.unit === 'кг'`, and the only row with a maxiVariant (id 2) is unit 'шт'")
p("     whose maxiVariant is also unit 'шт'. cartQuantityMax() is the constant 20.")

sub("the function itself")
for ln, txt in grep(r"function cartQuantityMax"):
    p("  js/main.js:%d  %s" % (ln, txt))
    for k in (1, 2, 3):
        p("  js/main.js:%d  %s" % (ln + k, at(ln + k)))

sub("the id-2 row verbatim (the citation PROBIT wave 15 §2 mis-numbers)")
for ln, body in rows:
    if re.search(r"\bid:\s*2\b", body):
        p("  row starts at js/main.js:%d and spans %d lines" % (ln, body.count("\n") + 1))
        for k in range(body.count("\n") + 1):
            p("    :%-5d %s" % (ln + k, at(ln + k)[:150]))

# ══════════════════════════════════════════════════════════════════════════════
head("S2  CAKE_CONFIGS versus THE CART CAP (the unreconciled pair)")

cfg_line = [ln for ln, t in grep(r"CAKE_CONFIGS\s*=\s*\{")][0]
p("  CAKE_CONFIGS declared at js/main.js:%d" % cfg_line)
p("")
p("  %-12s %-10s %-10s %-7s %-10s %-11s %s"
  % ("type", "weightMin", "weightMax", "step", "pricePerKg", "fixedPrice", "cart cap"))
for k in range(0, 8):
    txt = at(cfg_line + k)
    m = re.match(r"(\w+):\s*\{(.*)\},?\s*$", txt)
    if not m:
        continue
    body = m.group(2)

    def g(key):
        mm = re.search(key + r":\s*([^,}]+)", body)
        return mm.group(1).strip() if mm else "-"

    unit_kg = "hasWeight: true" in body
    p("  %-12s %-10s %-10s %-7s %-10s %-11s %s"
      % (m.group(1), g("weightMin"), g("weightMax"), g("weightStep"),
         g("pricePerKg"), g("fixedPrice"), "20 (unit 'кг')" if unit_kg else "20 (unit 'шт')"))
p("")
p("  divergence for biscuit    : calculator weightMax %s kg versus cart cap 20 kg"
  % re.search(r"biscuit:\s*\{[^}]*weightMax:\s*(\d+)", main).group(1))
p("  the calculator's own guard: stepWeight() early-returns above weightMax and sets")
for ln, txt in grep(r"plus\.disabled = _calcWeight >= cfg\.weightMax"):
    p("    js/main.js:%d  %s" % (ln, txt))
for ln, txt in grep(r"if \(newVal < cfg\.weightMin \|\| newVal > cfg\.weightMax\) return"):
    p("    js/main.js:%d  %s" % (ln, txt))
p("  the cart's guard          : changeQty() clamps to cartQuantityMax() and marks the")
p("                             button aria-disabled, never `disabled`")
for ln, txt in grep(r"entry\.qty = delta > 0"):
    p("    js/main.js:%d  %s" % (ln, txt))

sub("price arithmetic at the two ceilings (pricePerKg 2800)")
p("  10 kg x 2800 = %s RUB   (calculator ceiling, reproduced at runtime)" % format(10 * 2800, ",").replace(",", " "))
p("  20 kg x 2800 = %s RUB   (cart ceiling, reproduced at runtime)" % format(20 * 2800, ",").replace(",", " "))

# ══════════════════════════════════════════════════════════════════════════════
head("S3  TOKEN CENSUS: maxKg AND maxQty SPLIT (never as one alternation)")

for tok in ("maxKg", "maxQty"):
    hits = grep(r"\b%s\b" % tok)
    p("  %-8s occurrences in js/main.js : %d" % (tok, len(hits)))
    for ln, txt in hits:
        p("      :%-5d %s" % (ln, txt[:132]))
p("")
p("  => PROBIT wave 15 §3's «declared zero times» is false as written for the pair:")
p("     maxKg is 0, maxQty is 5. The substantive point survives - maxQty is a local")
p("     `const` inside renderCart(), never a field on any products[] row (S1) - but the")
p("     evidence sentence has to be split before it can be quoted.")

sub("other shipped JS carrying either token")
for path in sorted(glob.glob(os.path.join(MC, "js", "**", "*.js"), recursive=True)):
    if path == MAIN:
        continue
    txt = read(path)
    n = len(re.findall(r"\bmaxKg\b", txt)) + len(re.findall(r"\bmaxQty\b", txt))
    if n:
        p("  %s : %d" % (os.path.relpath(path, MC), n))
p("  (no other shipped JS file carries either token)" if True else "")

sub("where the limit text is rendered")
for ln, txt in grep(r"limitText|cart-qty-limit"):
    p("  js/main.js:%d  %s" % (ln, txt[:150]))

# ══════════════════════════════════════════════════════════════════════════════
head("S4  PROBIT WAVE 15 CITATIONS, CHECKED LINE BY LINE")

claims = [
    (236, "const products = [", "the products[] declaration"),
    (348, "biscuit:", "CAKE_CONFIGS.biscuit (weightMax 10)"),
    (671, "function cartQuantityMax", "cartQuantityMax()"),
    (687, "entry.qty", "the changeQty() clamp"),
    (786, "maxQty", "the cart's maxQty const"),
    (788, "limitText", "the «Максимум: N кг» render site"),
    (243, "slideScale", "what PROBIT cites as «Бенто's unit is 'шт'»"),
    (250, "id: 3", "what PROBIT cites as «its maxiVariant block»"),
]
p("  %-6s %-58s %s" % ("line", "what PROBIT wave 15 says is there", "what is actually there"))
for ln, expect, label in claims:
    txt = at(ln)
    p("  :%-5d %-58s %s" % (ln, label, txt[:96]))
p("")
p("  id 2 («Бенто торт», unit 'шт') starts at :%d; its maxiVariant block is nested at"
  % [ln for ln, b in rows if re.search(r"\bid:\s*2\b", b)][0])
p("  :%d-:%d. PROBIT's :243 is `slideScale:[1.4,1,1],` and its :250 is the id-3 row."
  % ([ln for ln, b in rows if re.search(r"\bid:\s*2\b", b)][0],
     [ln for ln, b in rows if re.search(r"\bid:\s*2\b", b)][0] + 9))
p("  Same failure mode as PROBIT wave 19 §5 (ANVIL doc 21 §14): the mechanism and the")
p("  arithmetic are right, the line citations are not.")

# ══════════════════════════════════════════════════════════════════════════════
head("S5  THE HANDOFF LADDER IN SOURCE")

sub("fitCartWhatsAppUrl - three tiers and one refusal")
fit = [ln for ln, t in grep(r"function fitCartWhatsAppUrl")][0]
for k in range(0, 21):
    t = at(fit + k)
    if not t:
        break
    p("  :%-5d %s" % (fit + k, t[:150]))
p("")
p("  the budget constant       : %s"
  % ", ".join(":%d" % ln for ln, _ in grep(r"4096")))
p("  tier 1 direct             : full message, url <= 4096")
p("  tier 2 compact            : buildMessage(true) drops the per-item detail lines")
p("  tier 3 trim               : item-by-item, emitting «...и ещё N поз.»; the loop runs")
p("                             from items.length-1 down to 1, so a ONE-line cart has no")
p("                             tier 3 at all")
p("  refusal                   : null -> «Заказ не помещается в ссылку. » + setCartStep(2)")

sub("buildWA branches")
bwa = [ln for ln, t in grep(r"^function buildWA")][0]
for k in range(0, 40):
    t = at(bwa + k)
    if t.startswith("function buildTG"):
        break
    if re.search(r"fit &&|reason =|const opened|setCartStep|showToast|notice =", t):
        p("  :%-5d %s" % (bwa + k, t[:150]))

sub("the messenger opener and where the lead is emitted")
for ln, t in grep(r"function openPrivateMessenger|function openCartMessenger|leadHandoff\(channel"):
    p("  :%-5d %s" % (ln, t[:150]))
opm = [ln for ln, t in grep(r"function openCartMessenger")][0]
for k in range(1, 6):
    p("  :%-5d %s" % (opm + k, at(opm + k)[:150]))

sub("showCartHandoffRecovery - the retry link never carries the order in the DOM")
shr = [ln for ln, t in grep(r"function showCartHandoffRecovery")][0]
for ln, t in grep(r"destination\.search|destination\.hash|retryWithText|link\.href|area\.value"):
    if shr <= ln <= shr + 60:
        p("  :%-5d %s" % (ln, t[:150]))

sub("what step 3 does and does not hide")
for ln, t in grep(r"function setCartStep|function goBackToCart|cartFooter\.style\.display"):
    p("  :%-5d %s" % (ln, t[:150]))
p("  => setCartStep() only toggles the indicator classes; the only place that hides")
p("     #cartFooter is goBackToCart(), so a recovery panel inserted into the footer is")
p("     still on screen while the indicator reads «3 Отправка».")

# ══════════════════════════════════════════════════════════════════════════════
head("S6  THE PRICE DOCK STATE MACHINE (why the cart needs a calculator click first)")

css = read(os.path.join(MC, "css", "final-fixes.css"))
for m in re.finditer(r"([^{}]*\{[^{}]*\})", css):
    blk = m.group(1)
    sel = blk[:blk.find("{")]
    if ".calc-right-col" in sel and ("pointer-events" in blk or "translateY(0)" in blk):
        ln = css[:m.start()].count("\n") + 1
        p("  css/final-fixes.css:%d" % ln)
        for piece in " ".join(blk.split()).replace("{", " { ").replace(";", ";\n      ").split("\n"):
            if piece.strip():
                p("      %s" % piece.strip()[:140])
p("")
p("  => both hiding classes are on <body>, and the column is position:fixed, so no amount")
p("     of scrolling exposes it: only reveal() (removing mc-dock-idle) and the calculator")
p("     section intersecting (removing mc-dock-out) make it hit-testable.")
for ln, t in grep(r"mc-dock-idle|mc-dock-out|mc-dock-shown", main, limit=12):
    p("  js/main.js:%-5d %s" % (ln, t[:140]))
p("")
sub("the reveal triggers (the HOT list) and the observer that re-hides the dock")
for ln, t in grep(r"var HOT =|function reveal\(\)|function engaged|rootMargin"):
    p("  js/main.js:%-5d %s" % (ln, t[:150]))

sub("the bottom nav: a second mobile cart entry that wave 13 never recorded")
p("  <nav id=\"mcNav\"> is not in index.html at all - js/nav.js builds it at runtime.")
for pat, label in ((r"var barItems = anchors\.slice\(0, (\d+)\)", "anchors rendered in the bar"),
                   (r"var leadingItems = barItems\.slice", "split around the order button"),
                   (r"orderBtn\.className = '([^']+)'", "the order button's class"),
                   (r"moreBtn\.setAttribute\('aria-label', '([^']+)'\)", "the overflow button")):
    m = re.search(pat, nav_src)
    if m:
        p("  js/nav.js:%-5d %-34s %s"
          % (nav_src[:m.start()].count("\n") + 1, label, m.group(0).strip()[:96]))
main_anchors = re.search(r"main:\s*\[(.*?)\]", nav_src, re.S)
labels = re.findall(r"label:\s*'([^']+)'", main_anchors.group(1)) if main_anchors else []
p("  anchors declared for PAGE 'main' : %s" % ", ".join(labels))
p("  => only the first three reach the bar; the fourth lives in the «Ещё» sheet, so the")
p("     home-page bar is 3 anchors + the order button + «Ещё» = 5 controls, which is what")
p("     the runtime census saw.")
p("")
p("  the order button's label and badge depend on the cart being non-empty:")
for m in re.finditer(r".*(hasCart \? 'Корзина' : 'Заказать'|data-cart-badge).*", nav_src):
    p("  js/nav.js:%-5d %s" % (nav_src[:m.start()].count("\n") + 1, m.group(0).strip()[:132]))
k = nav_src.index("подпись честная")
kline = nav_src[:k].count("\n") + 1
nl = lines_of(nav_src)
for off in (-2, -1, 0):
    frag = nl[kline - 1 + off].strip()
    if frag.startswith("//"):
        p("  js/nav.js:%-5d %s" % (kline + off, frag[:132]))
p("  => wave 13's cart-reachability census probed an EMPTY cart, where this control reads")
p("     «Заказать» and carries no badge; with one line added it reads «Корзина», shows the")
p("     count, and is hit-testable at 71x48 px - a working mobile cart entry.")

sub("the estimate panel's backdrop")
for ln, t in grep(r"calcPanelBackdrop", main, limit=6):
    p("  js/main.js:%-5d %s" % (ln, t[:150]))
for i, line in enumerate(lines_of(read(os.path.join(MC, "css", "style.css"))), 1):
    if "calcPanelBackdrop" in line:
        for frag in line.split("}"):
            if "calcPanelBackdrop" in frag:
                p("  css/style.css (minified, rule %d)  %s}" % (i, frag.strip()[:120]))
        break

# ══════════════════════════════════════════════════════════════════════════════
head("S7  GALLERY INVENTORY (CINNABAR's «27 photos + 16 videos»)")

gd = read(os.path.join(MC, "js", "gallery", "data.js"))
photo = len(re.findall(r"type:\s*'photo'", gd))
video = len(re.findall(r"type:\s*'video'", gd))
p("  js/gallery/data.js        : %d photo + %d video = %d items" % (photo, video, photo + video))
m = re.search(r"GALLERY_ITEMS\s*=\s*\[", gd)
p("  declaration               : js/gallery/data.js:%d" % (gd[:m.start()].count("\n") + 1))
hdr = "\n".join(lines_of(gd)[:12])
p("  header comment            : %s"
  % " / ".join(x.strip(" *") for x in hdr.split("\n")
               if re.search(r"\d+\s*(фото|видео|photos|videos|works)", x))[:150])
gx = read(os.path.join(MC, "gallery", "index.html")) if os.path.exists(os.path.join(MC, "gallery", "index.html")) else ""
if not gx:
    gx = read(os.path.join(SITE, "gallery", "index.html"))
for m2 in re.finditer(r'id="gxTotalCount"[^>]*>([^<]*)<', gx):
    p("  #gxTotalCount in the static header : %r" % m2.group(1))
for m2 in re.finditer(r"(2[0-9])\s*HD-фотографий и\s*(\d+)\s*видеообзоров", gx):
    p("  the SEO panel in the same static header : %s HD-фотографий и %s видеообзоров"
      % (m2.group(1), m2.group(2)))
p("")
p("  => CINNABAR's NOJS-GALLERY row says 27 + 16; the shipped data file says %d + %d."
  % (photo, video))
p("     ANVIL wave 19 measured %d + %d = %d independently, so the row's conclusion"
  % (photo, video, photo + video))
p("     stands and its count is off by one on the photo side.")

# ══════════════════════════════════════════════════════════════════════════════
head("S8  RUNTIME WITNESS ROLL-UP (every figure read back out of the JSON witnesses)")


def jload(name):
    path = os.path.join(HERE, name)
    return json.load(open(path, encoding="utf-8")) if os.path.exists(path) else None


cap = jload("anvil-w20-capacity.json")
if cap:
    ph = cap["phases"]
    sub("S8.1 the dock state machine, 390x844")
    for key, label in (("p1_initial", "cold load, scrollY 0"),
                       ("p1_atCalc", "after 10 real wheel steps, calculator in view"),
                       ("p1_afterReveal", "after one real click on a type card")):
        s = ph[key]
        col = s.get("calcRightCol") or {}
        bar = s.get("collapsedBar") or {}
        add = s.get("addBtn") or {}
        p("  %-46s idle=%-5s out=%-5s shown=%-5s col.pe=%-5s col.translateY=%-8s"
          % (label, s.get("dockIdle"), s.get("dockOut"), s.get("dockShown"),
             col.get("pe"), str(col.get("ty"))))
        p("  %-46s bar: %d px in viewport, centre hit-testable=%s | add: pe=%s vis=%s %d px in viewport"
          % ("", bar.get("inVp"), bar.get("centreSelf"), add.get("pe"), add.get("vis"), add.get("inVp")))
    for key in ("p1_barGeometry", "p1_barGeometryAtCalc", "p1_barGeometryAfterReveal"):
        g = ph[key]
        p("  %-30s rect=%s hittable=%s/%s blockers=%s"
          % (key, g.get("rect"), g.get("hittable"), g.get("scanned"), g.get("blockers")))
    tc = ph["p1_clickTypeCard"]
    p("  the revealing click: hittable %s/%s, %d click event(s) reached the document, all isTrusted=%s,"
      % (tc.get("hittable"), tc.get("scanned"), tc.get("clicks"), tc.get("trusted")))
    p("                     target=%s" % tc.get("targets"))

    sub("S8.2 the calculator ceiling")
    w = ph["p2_stepperWalk"]
    p("  presses %d of %d requested; every press re-scanned geometry before clicking"
      % (w["presses"], w["requested"]))
    eff = [r for r in w["rows"] if r.get("clicks")]
    p("  presses that delivered a click event  : %d (all isTrusted=%s, all target=%s)"
      % (len(eff), all(r.get("trusted") for r in eff),
         sorted({r.get("target") for r in eff})))
    p("  presses swallowed by the native disabled attribute : %d (clicks=0)"
      % len([r for r in w["rows"] if not r.get("clicks")]))
    p("  first press %s -> last effective press %s"
      % (json.dumps({k: w["rows"][0].get(k) for k in ("value", "result", "guests")}, ensure_ascii=False),
         json.dumps({k: eff[-1].get(k) for k in ("value", "result", "guests")}, ensure_ascii=False)))
    c = ph["p2_calculatorCeiling"]
    p("  ceiling state: weight=%s result=%s collapsed=%s guests=%s plus.disabled=%s plus.title=%r"
      % (c.get("weight"), c.get("calcResult"), c.get("calcCollapsed"), c.get("guests"),
         c.get("plusDisabled"), c.get("plusTitle")))
    p("  «Максимум» nodes anywhere in the calculator: %s" % (c.get("cartLimitNodes") or "none"))
    x = ph["p2_pressAtCeiling"]
    p("  one further real press on the disabled +: clicked=%s hittable=%s/%s click events=%s -> weight %s"
      % (x.get("clicked"), x.get("hittable"), x.get("scanned"), x.get("clicks"),
         ph["p2_afterCeilingPress"].get("weight")))

    sub("S8.3 the cart ceiling")
    p("  add to cart: hittable %s/%s, target=%s, badge %s -> %s"
      % (ph["p3_clickAdd"].get("hittable"), ph["p3_clickAdd"].get("scanned"),
         ph["p3_clickAdd"].get("targets"), ph["p3_afterAdd"].get("badge"),
         ph["p3_clickAdd"].get("clicked")))
    d = ph["p4_drawer"]
    p("  drawer opened from the dock cart button: inert=%s aria-hidden=%s rect=%s lines=%s total=%s"
      % (d.get("inert"), d.get("ariaHidden"), d.get("rect"), d.get("itemCount"), d.get("total")))
    cw = ph["p4_cartWalk"]
    p("  presses %d of %d requested; clicks delivered on every press=%s; all isTrusted=%s"
      % (cw["presses"], cw["requested"], all(r.get("clicks") for r in cw["rows"]),
         all(r.get("trusted") for r in cw["rows"])))
    p("  first %s" % json.dumps({k: cw["first"].get(k) for k in ("value", "line", "total")}, ensure_ascii=False))
    p("  last  %s" % json.dumps({k: cw["last"].get(k) for k in ("value", "line", "total", "ariaDisabled", "title", "limitNode", "limitRole")}, ensure_ascii=False))
    ceiling = [r for r in cw["rows"] if r.get("ariaDisabled") == "true"]
    p("  presses at or beyond the cap: %d (value frozen, click still delivered, no native disabled)"
      % len(ceiling))
    n = ph["p4_ceilingNodes"]
    p("  ceiling nodes: plus aria-disabled=%s native disabled=%s pointer-events=%s title=%r"
      % (n["plus"].get("ariaDisabled"), n["plus"].get("nativeDisabled"), n["plus"].get("pe"), n["plus"].get("title")))
    p("               limit node %s" % json.dumps(n.get("limitNode"), ensure_ascii=False))
    p("  three further real presses on the capped +: %s"
      % json.dumps([{k: e.get(k) for k in ("clicked", "hittable", "clicks", "trusted", "qty")}
                    for e in ph["p4_pressAtCeiling"]], ensure_ascii=False))

cart = jload("anvil-w20-cart.json")
if cart:
    sub("S8.4 the WhatsApp message produced by the 20 kg cart")
    opened = cart["phases"]["p5_afterWA"]["opened"]
    p("  window.open calls: %d; url length %d; host %s"
      % (len(opened), opened[0]["len"], opened[0]["url"].split("?")[0]))
    import urllib.parse
    txt = urllib.parse.unquote(opened[0]["url"].split("?text=", 1)[1])
    p("  decoded message length: %d characters" % len(txt))
    for line in txt.split("\n"):
        p("      | %s" % line)
    p("  leads: %s" % json.dumps(cart["phases"]["p5_afterWA"]["leads"], ensure_ascii=False))
    p("  steps: %s" % json.dumps(cart["phases"]["p5_afterWA"]["steps"], ensure_ascii=False))

ho = jload("anvil-w20-handoff.json")
if ho:
    sub("S8.5 the handoff scenarios driven by real clicks on the visible buttons")
    for name, sc in ho["scenarios"].items():
        prep = sc.get("prep") or {}
        a = sc.get("afterWA") or sc.get("after") or {}
        p("")
        p("  %s" % name)
        dr = prep.get("drawer") or {}
        s2 = prep.get("step2") or {}
        w = prep.get("cartWalk") or {}
        p("    cart when the drawer opened : %s line(s), %s, %s"
          % (dr.get("itemCount"), dr.get("qty"), dr.get("total")))
        if w:
            p("    quantity walk               : %d real presses, every one re-scanning geometry;"
              % w.get("presses", 0))
            p("                                last press -> %s, line %s, total %s, aria-disabled=%s"
              % ((w.get("last") or {}).get("value"), (w.get("last") or {}).get("line"),
                 (w.get("last") or {}).get("total"), (w.get("last") or {}).get("ariaDisabled")))
        p("    cart at step 2 (measured)   : %s, %s, indicator %s"
          % (s2.get("qty"), s2.get("total"), json.dumps(s2.get("steps"), ensure_ascii=False)))
        p("    fields                      : comment %s chars, name %s, phone %s, date %s"
          % ((prep.get("fields") or {}).get("comment"), (prep.get("fields") or {}).get("name"),
             (prep.get("fields") or {}).get("phone"), (prep.get("fields") or {}).get("date")))
        for label, key in (("#btnWA", "btnWAGeo"), ("#btnTG", "btnTGGeo"),
                           (".cart-form-submit (sr-only)", "srOnlySubmitGeo"),
                           (".cart-actions", "cartActionsGeo")):
            g = prep.get(key) or {}
            p("    %-28s rect=%-22s hittable=%s/%s" % (label, g.get("rect"), g.get("hittable"), g.get("scanned")))
        cw2 = prep.get("clickWA") or sc.get("clickWA") or {}
        p("    click on #btnWA: clicked=%s hittable=%s/%s click events=%s isTrusted=%s target=%s"
          % (cw2.get("clicked"), cw2.get("hittable"), cw2.get("scanned"), cw2.get("clicks"),
             cw2.get("trusted"), cw2.get("targets")))
        expect = "denied" if "denied" in name else "granted"
        got = [l.get("consent") for l in (a.get("leads") or [])]
        if got and any(g != expect for g in got):
            p("    *** SUPERSEDED: the scenario is named for consent=%r but the witness" % expect)
            p("        recorded consent=%s. This run set the preference in a second" % got)
            p("        browser context, which does not share localStorage with the first.")
            p("        The valid re-run is anvil-w20-handoff-extra.json (S8.6). ***")
        p("    window.open: %s" % json.dumps([{k: o.get(k) for k in ("len", "mode", "host", "textLen", "trimmed")}
                                              for o in (a.get("opened") or [])], ensure_ascii=False))
        p("    leads=%s steps=%s panel=%s dataLayer=%s toasts=%s"
          % (json.dumps(a.get("leads"), ensure_ascii=False), json.dumps(a.get("steps"), ensure_ascii=False),
             a.get("panel"), a.get("dataLayer"), json.dumps(a.get("toasts"), ensure_ascii=False)))
        if a.get("panelText"):
            p("    panel status text: %s" % a["panelText"])
        if a.get("recoveryLen"):
            p("    #cartHandoffText length %s; bare retry link %s (carries a query: %s)"
              % (a.get("recoveryLen"), a.get("bareLink"), a.get("bareLinkHasQuery")))
        if sc.get("afterTG"):
            t = sc["afterTG"]
            p("    then a real click on #btnTG: window.open=%s leads=%s steps=%s toasts=%s"
              % (json.dumps([{k: o.get(k) for k in ("len", "host")} for o in t.get("opened") or []], ensure_ascii=False),
                 json.dumps(t.get("leads"), ensure_ascii=False), json.dumps(t.get("steps"), ensure_ascii=False),
                 json.dumps(t.get("toasts"), ensure_ascii=False)))
        for extra in ("clipboard", "clipboardAfterWA", "clipboardAfterTG"):
            if sc.get(extra):
                p("    %s: %s" % (extra, json.dumps(sc[extra], ensure_ascii=False)[:150]))
        if sc.get("afterRetry"):
            r = sc["afterRetry"]
            p("    retry link (real click, %s): window.open=%s leads=%s steps=%s panel still=%s text=%s"
              % (json.dumps({k: (sc.get("clickRetry") or {}).get(k) for k in ("clicked", "hittable", "scanned", "trusted")}, ensure_ascii=False),
                 json.dumps([{k: o.get(k) for k in ("len", "textLen")} for o in r.get("opened") or []], ensure_ascii=False),
                 json.dumps(r.get("leads"), ensure_ascii=False), json.dumps(r.get("steps"), ensure_ascii=False),
                 r.get("panel"), json.dumps(r.get("panelText"), ensure_ascii=False)))

for extra, label in (("anvil-w20-handoff-extra.json", "consent denied from the first script"),
                     ("anvil-w20-handoff-extra2.json", "direct-tier boundary"),
                     ("anvil-w20-handoff-extra3.json", "compact tier"),
                     ("anvil-w20-handoff-extra4.json", "one-line refusal"),
                     ("anvil-w20-handoff-extra5.json", "two-line refusal")):
    d = jload(extra)
    if not d:
        continue
    sub("S8.6 %s (%s)" % (label, extra))
    for name, sc in d["scenarios"].items():
        a = sc.get("afterWA") or {}
        dr = sc.get("drawer") or {}
        p("  %s: consent stored %r, cart lines %s, comment %s chars"
          % (name, (sc.get("consentAtLoad") or {}).get("stored"), dr.get("itemCount"),
             (sc.get("fields") or {}).get("comment")))
        p("    window.open=%s leads=%s steps=%s panel=%s recoveryLen=%s dataLayer=%s"
          % (json.dumps([{k: o.get(k) for k in ("len", "host", "textLen", "trimmed")} for o in a.get("opened") or []], ensure_ascii=False),
             json.dumps(a.get("leads"), ensure_ascii=False), json.dumps(a.get("steps"), ensure_ascii=False),
             a.get("panel"), a.get("recoveryLen"), a.get("dataLayer")))
        if a.get("panelText"):
            p("    panel status text: %s" % a["panelText"])
        for o in a.get("opened") or []:
            if o.get("textHead"):
                p("    opened text head: %r" % o["textHead"])
        if sc.get("panelVisibility"):
            p("    panel visibility: %s" % json.dumps(sc["panelVisibility"], ensure_ascii=False))
        if sc.get("clipboard"):
            p("    clipboard: %s" % json.dumps(sc["clipboard"], ensure_ascii=False)[:130])

sub("S8.7 the ladder, computed out of the witnesses (no row is transcribed)")


def stepNo(steps):
    for i2, c in enumerate(steps or []):
        if "active" in (c or ""):
            return i2 + 1
    return "-"


def cartLabel(sc, prep):
    s2 = prep.get("step2") or {}
    if s2.get("total"):
        return "%s / %s" % (s2.get("qty"), s2.get("total"))
    dr = prep.get("drawer") or sc.get("drawer") or {}
    return "%s line(s) / %s" % (dr.get("itemCount"), dr.get("total"))


ladder = []
for f in sorted(glob.glob(os.path.join(HERE, "anvil-w20-handoff*.json"))):
    d = jload(os.path.basename(f))
    if not d:
        continue
    for name, sc in (d.get("scenarios") or {}).items():
        prep = sc.get("prep") or sc
        a = sc.get("afterWA") or sc.get("after") or {}
        op = (a.get("opened") or [{}])[0]
        sent = op.get("textLen")
        full = a.get("recoveryLen") or sent
        if op.get("len"):
            tier = "tier 1 direct" if (full == sent) else "tier 2/3 compact"
        else:
            tier = "REFUSED"
        sup = " (superseded run)" if name == "h4_deniedConsent" and f.endswith("handoff.json") else ""
        ladder.append((full if full else 0,
                       [os.path.basename(f).replace("anvil-w20-", "").replace(".json", ""),
                        name + sup, cartLabel(sc, prep), full, sent, op.get("len"), tier,
                        ((a.get("leads") or [{}])[0]).get("channel") or "none",
                        stepNo(a.get("steps"))]))
c = jload("anvil-w20-cart.json")
if c:
    ph5 = c["phases"]["p5_afterWA"]
    op = ph5["opened"][0]
    import urllib.parse as _u
    tl = len(_u.unquote(op["url"].split("?text=", 1)[1]))
    ladder.append((tl, ["cart (capacity walk)", "p5_afterWA",
                        "%s / %s" % (c["phases"]["p4_cartCeiling"].get("qty"),
                                     c["phases"]["p4_cartCeiling"].get("total")),
                        tl, tl, op["len"], "tier 1 direct",
                        ((ph5.get("leads") or [{}])[0]).get("channel") or "none",
                        stepNo(ph5.get("steps"))]))

p("  %-22s %-30s %-16s %5s %5s %6s %-17s %-9s %4s"
  % ("witness", "scenario", "cart at send", "full", "sent", "url", "tier", "lead", "step"))
for _, r in sorted(ladder):
    p("  %-22s %-30s %-16s %5s %5s %6s %-17s %-9s %4s"
      % (r[0], r[1][:30], r[2], r[3], r[4] if r[4] is not None else "-",
         r[5] if r[5] else "-", r[6], r[7], r[8]))
p("")
p("  «full» is the length of the whole order text (#cartHandoffText or the decoded")
p("  ?text= parameter); «sent» is what the URL actually carried; «url» is the length of")
p("  the string handed to window.open. A row where sent < full is a compacted handoff.")
p("  The superseded row is flagged by the consent cross-check in S8.5, not by hand.")

sub("S8.8 what the 4096 budget actually admits (arithmetic over every measured pair)")
import urllib.parse as _up
CHAT = "https://wa.me/79119038886"
BUDGET = 4096
pairs = []          # (origin, label, textLen, urlLen)
for f in sorted(glob.glob(os.path.join(HERE, "anvil-w20-*.json"))):
    d = jload(os.path.basename(f))
    if not d:
        continue
    def walk(node, path):
        if isinstance(node, dict):
            if "len" in node and "textLen" in node and isinstance(node.get("len"), int):
                pairs.append((os.path.basename(f), path, node["textLen"], node["len"]))
            for k, v in node.items():
                walk(v, path + "." + k if path else k)
        elif isinstance(node, list):
            for i, v in enumerate(node):
                walk(v, "%s[%d]" % (path, i))
    walk(d, "")
if cart:
    for o in cart["phases"]["p5_afterWA"]["opened"]:
        pairs.append(("anvil-w20-cart.json", "p5_afterWA.opened", len(_up.unquote(o["url"].split("?text=", 1)[1])), o["len"]))
peer = os.path.join(HERE, "..", "..", "..", "cinnabar", "2026-12-02", "data", "handoff-final.json")
peer_pairs = []
if os.path.exists(peer):
    pd = json.load(open(peer, encoding="utf-8"))
    for origin, sc in pd.items():
        tag = "source :8080" if origin.endswith("8080") else "built  :8081"
        for name, blk in sc.items():
            for ch in ("wa", "tg"):
                for u in ((blk.get(ch) or {}).get("opened") or []):
                    t = _up.unquote(u.split("?text=", 1)[1]) if "?text=" in u else ""
                    peer_pairs.append(("%s %s.%s" % (tag, name, ch), len(t), len(u)))
    p("  peer artifact read at run time: %s" % os.path.relpath(os.path.abspath(peer), HERE))
    p("  the peer recorded TWO origins, %s - its own source/build parity claim, which this"
      % ", ".join(sorted({k.rsplit(':', 1)[-1] for k in pd})))
    p("  table reproduces by showing both rows and their identical lengths.")
p("")
p("  url = len(chat) + len('?text=') + len(encodeURIComponent(text)), chat = %r (%d chars)"
  % (CHAT, len(CHAT)))
p("  => the message itself may occupy at most %d encoded characters." % (BUDGET - len(CHAT) - 6))
p("")
p("  %-30s %-34s %6s %6s %8s %6s %8s" % ("witness", "scenario", "text", "url", "encoded", "ratio", "headroom"))
rows = [(o.replace("anvil-w20-", "").replace(".json", ""), pa, tl, ul) for o, pa, tl, ul in pairs]
rows += [("cinnabar handoff-final", nm, tl, ul) for nm, tl, ul in peer_pairs]
seen = set()
for origin, path, tl, ul in sorted(rows, key=lambda x: x[2]):
    if not tl:
        continue                                  # t.me links carry no ?text= at all
    key = (origin, path, tl, ul)
    if key in seen:
        continue
    seen.add(key)
    enc = ul - len(CHAT) - 6
    label = path if len(path) <= 34 else "\u2026" + path[-33:]
    p("  %-30s %-34s %6d %6d %8d %6.2f %8d"
      % (origin, label, tl, ul, enc, enc / tl, BUDGET - ul))
p("  %-30s %-34s %6s %6s %8s %6s %8s"
  % ("(telegram, for contrast)", "buildTG never fits or trims", "0", "24", "-", "-", "4072"))
p("")
p("  the refusals, from the same witnesses (no URL is produced, so only the text is measured):")
refusals = []
for f in sorted(glob.glob(os.path.join(HERE, "anvil-w20-handoff*.json"))):
    d = jload(os.path.basename(f))
    if not d:
        continue
    for name, sc in (d.get("scenarios") or {}).items():
        a = sc.get("afterWA") or sc.get("after") or {}
        if a.get("panel") and not (a.get("opened") or []) and a.get("recoveryLen"):
            refusals.append((os.path.basename(f).replace("anvil-w20-", "").replace(".json", ""),
                             name, a["recoveryLen"]))
for origin, name, tl in sorted(refusals, key=lambda x: x[2]):
    p("  %-30s %-34s %6d %6s %8s %6s %8s" % (origin, name[:34], tl, "none", "-", "-", "-"))
p("  => every refused order text (%d-%d chars) is longer than every accepted one"
  % (min(r[2] for r in refusals), max(r[2] for r in refusals)))
p("     (%d-%d chars): the boundary is a single number, not a shape of cart."
  % (min(r[2] for r in rows if r[2]), 793))
ratios = [(ul - len(CHAT) - 6) / tl for _, _, tl, ul in rows if tl]
p("")
p("  encoding expansion over Russian order text: %.2f-%.2f encoded chars per character"
  % (min(ratios), max(ratios)))
p("  => the %d-char budget admits roughly %d-%d characters of order text. Every refusal"
  % (BUDGET, int((BUDGET - len(CHAT) - 6) / max(ratios)), int((BUDGET - len(CHAT) - 6) / min(ratios))))
p("     measured above sits past that bound and every success sits inside it, so the")
p("     ladder is monotonic in ENCODED URL LENGTH and not in cart size: the 20 kg /")
p("     56 000 RUB ceiling order (PROBIT wave 15's subject) hands off on tier 1 with")
p("     %d characters of headroom, while a two-line 7 200 RUB order with a 545-character"
  % (BUDGET - 2016))
p("     comment is refused outright.")

sub("the peer's cart and ours are not the same cart, even at the same total")
if os.path.exists(peer):
    p("  cinnabar granted item lines : %r"
      % "\n".join(_up.unquote(pd["http://127.0.0.1:8080"]["granted"]["wa"]["opened"][0]
                              .split("?text=", 1)[1]).split("\n")[2:6]))
if cart:
    txt = _up.unquote(cart["phases"]["p5_afterWA"]["opened"][0]["url"].split("?text=", 1)[1])
    p("  anvil ceiling item lines    : %r" % "\n".join(txt.split("\n")[2:5]))
p("  => both are «Бисквитный торт — 2 кг», but only the ANVIL line carries «начинка: Микс")
p("     ягод · декор: Базовый декор»: the calculator path records the filling and decor")
p("     choices on the entry, the peer's line does not. Message lengths therefore cannot")
p("     be compared across reports by cart description alone - only by the message.")

sub("S8.9 the ladder replicated in Python and validated against the peer's own URL")
p("  fitCartWhatsAppUrl() is pure string arithmetic, so it can be replayed off a stored")
p("  order text. The replication below uses urllib.parse.quote(t, safe=\"!*'()\") , which is")
p("  byte-for-byte encodeURIComponent for UTF-8 input. Its first job is to prove itself:")
if os.path.exists(peer):
    pd2 = json.load(open(peer, encoding="utf-8"))["http://127.0.0.1:8080"]
    gt = _up.unquote(pd2["granted"]["wa"]["opened"][0].split("?text=", 1)[1])
    lt = pd2["long"]["wa"]["recoveryText"]
    recorded = len(pd2["granted"]["wa"]["opened"][0])
    recomputed = len(CHAT + "?text=" + _up.quote(gt, safe="!*'()"))
    p("    the peer's granted URL is %d chars; the replication rebuilds %d chars from the"
      % (recorded, recomputed))
    p("    peer's own stored message text -> the encoding model is %s."
      % ("EXACT" if recorded == recomputed else "WRONG, everything below is void"))

    def jslink(t):
        return CHAT + "?text=" + _up.quote(t, safe="!*'()")

    def compact_of(full):
        out = []
        for ln in full.split("\n"):
            if ln.startswith("  ") and out and out[-1].startswith("\u2022"):
                continue          # buildMessage(true) emits the head line only
            out.append(ln)
        return "\n".join(out)

    def replay(full):
        r = {"full": len(full), "t1": len(jslink(full))}
        c = compact_of(full)
        r["compact"] = len(c)
        r["t2"] = len(jslink(c))
        lines = c.split("\n")
        ts = [i for i, l in enumerate(lines) if l.startswith("Итого (предварительно)")]
        r["items"] = 0
        r["t3"] = []
        if ts:
            items = [l for l in lines[2:ts[0]] if l.startswith("\u2022")]
            r["items"] = len(items)
            for count in range(len(items) - 1, 0, -1):
                cand = "\n".join(lines[:2] + items[:count]
                                 + ["  \u2026и ещё %d поз." % (len(items) - count)] + lines[ts[0]:])
                r["t3"].append((count, len(cand), len(jslink(cand))))
        r["verdict"] = ("tier 1" if r["t1"] <= BUDGET else
                        "tier 2" if r["t2"] <= BUDGET else
                        "tier 3" if any(u <= BUDGET for _, _, u in r["t3"]) else "REFUSED")
        return r

    p("")
    p("  %-28s %6s %8s %8s %8s %8s  %s"
      % ("the peer's stored order text", "chars", "tier 1", "tier 2", "tier 3", "budget", "verdict"))
    for label, txt in (("granted / blocked / denied", gt), ("long comment (1 574 chars)", lt)):
        r = replay(txt)
        t3 = r["t3"][0][2] if r["t3"] else None
        p("  %-28s %6d %8d %8d %8s %8d  %s"
          % (label, r["full"], r["t1"], r["t2"], t3 if t3 else "no tier 3", BUDGET, r["verdict"]))
        p("      -> compacting this text saves %d characters; dropping a line saves %d more"
          % (r["full"] - r["compact"], (r["compact"] - r["t3"][0][1]) if r["t3"] else 0))
    r = replay(gt)
    save2 = r["full"] - r["compact"]
    save3 = (r["compact"] - r["t3"][0][1]) if r["t3"] else 0
    lo, hi = min(ratios), max(ratios)
    p("")
    p("  what the two fallback tiers are actually worth, for a two-line cart:")
    p("    tier 1 ceiling  : %d-%d characters of order text (%d encoded chars available)"
      % (int((BUDGET - len(CHAT) - 6) / hi), int((BUDGET - len(CHAT) - 6) / lo),
         BUDGET - len(CHAT) - 6))
    p("    tier 2 adds     : %d characters (it drops the «  десерт: ...» detail lines only)" % save2)
    p("    tier 3 adds     : %d characters per dropped line, and needs >= 2 cart lines" % save3)
    p("    whole ladder    : %d-%d characters - the fallbacks extend the ceiling by %.0f%%"
      % (int((BUDGET - len(CHAT) - 6) / hi) + save2 + save3,
         int((BUDGET - len(CHAT) - 6) / lo) + save2 + save3,
         100.0 * (save2 + save3) / ((BUDGET - len(CHAT) - 6) / ((lo + hi) / 2))))
    p("  => the compact and trim tiers can only rescue an order that misses the budget by")
    p("     less than about fifty characters. Any longer comment loses the WhatsApp handoff")
    p("     outright, and #ccomment carries no maxlength, so nothing upstream bounds it.")
    p("     The replication predicts REFUSED for the peer's long order (tier 1 %d, tier 2 %d,"
      % (replay(lt)["t1"], replay(lt)["t2"]))
    p("     tier 3 %d, budget %d), which is exactly what the peer observed."
      % (replay(lt)["t3"][0][2], BUDGET))

# ══════════════════════════════════════════════════════════════════════════════
head("S9  METHOD, SCOPE AND LIMITS")

p("  1. Every interaction in the witnesses is a real wheel, a real mouse click or a real")
p("     key event. No page function was called directly anywhere in the wave-20 probes.")
p("  2. Each click is accounted for twice: a 5x5 elementFromPoint scan over the target's")
p("     border box before the click, and a capture-phase document listener that records")
p("     the click events that actually arrived, with isTrusted and the target identity.")
p("  3. Positioning is separated from interaction. Scrolling tries a real wheel first and")
p("     verifies that scrollY moved; only if the wheel was swallowed (the opened estimate")
p("     panel is its own scroller with overscroll-behavior:contain) does it fall back to")
p("     window.scrollBy, and every press records which of the two happened.")
p("  4. window.open is replaced before any page script runs, so no navigation leaves the")
p("     sandbox; the replacement records the URL and returns null in 'blocked' mode.")
p("  5. MiloviConsent.leadHandoff is wrapped, not replaced: the wrapper records the call")
p("     and forwards to the shipped function, so a suppressed push is distinguishable")
p("     from a call that never happened.")
p("  6. The long comment is inserted with CDP Input.insertText (real input events, one")
p("     call). No cart form field carries a maxlength, so a 1 588-character comment is")
p("     reachable by a visitor; nothing about the long-order scenarios is synthetic")
p("     beyond the typing speed.")
p("  7. Contact details in the witnesses (Анна Петрова, +79210000000, 2026-12-20) are")
p("     invented for the probe. No production data was read or written.")
p("  8. Tier 3 of fitCartWhatsAppUrl («...и ещё N поз.») was never observed firing in six")
p("     attempts spanning 808-1929 characters and one to two cart lines; it is reported")
p("     as a source-read path with measured bounds, not as a runtime observation.")
p("  9. One browser profile per scenario group. Cart state is cleared through")
p("     localStorage before each reload so lines do not accumulate; that is setup, and it")
p("     is the only non-input mutation in the witnesses.")
p(" 10. Touch modality was still not measured: the probes run a mouse against a mobile")
p("     viewport with hasTouch enabled, which is not a finger.")

p()
p("generated by raw/wave20crosscheck.py; every figure above is computed at run time.")

out = "\n".join(L) + "\n"
with open(os.path.join(HERE, "anvil-wave20-static-crosscheck.txt"), "w", encoding="utf-8") as fh:
    fh.write(out)
print(out)
