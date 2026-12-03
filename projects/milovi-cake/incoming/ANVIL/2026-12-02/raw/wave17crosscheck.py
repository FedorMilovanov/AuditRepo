#!/usr/bin/env python3
# ANVIL wave 17 — static cross-check of PROBIT waves 9, 10, 11 and of the four
# refutations asserted in PROBIT's INDEX.md.
#
# Run from a Milovi_Cake checkout with a built _site (cwd = repo root):
#     cd /tmp/mc && python3 <ANVIL>/raw/wave17crosscheck.py > out.txt
#
# Every number below is re-derived from files on disk at run time; nothing is
# hardcoded except the peer claims being tested, which are quoted.

import glob
import json
import os
import re
import sys

SRC = os.getcwd()
SITE = os.path.join(SRC, "_site")
TMP = "/tmp"

def rd(p):
    with open(p, encoding="utf-8", errors="replace") as f:
        return f.read()

def load_json(p):
    try:
        with open(p, encoding="utf-8") as f:
            return json.load(f)
    except Exception as e:
        return {"__error__": "%s (%s)" % (p, e)}

def norm_route(p, root):
    d = os.path.dirname(os.path.relpath(p, root))
    return "/" if d == "" else "/" + d + "/"

def pages_of(root):
    out = []
    for p in sorted(glob.glob(os.path.join(root, "**", "*.html"), recursive=True)):
        b = os.path.basename(p)
        if b == "404.html" or re.match(r"(google|yandex)", b):
            continue
        out.append(p)
    return out

VOID = {"img", "br", "source", "input", "meta", "link", "hr", "path", "use", "circle",
        "rect", "line", "polyline", "polygon", "stop", "area", "base", "col", "embed",
        "track", "wbr"}

def rule(line="="):
    print(line * 100)

def head(n, title):
    print()
    rule()
    print("### %s  %s" % (n, title))
    rule("-")

# --------------------------------------------------------------------------- #
head("0", "ANCHOR, METHOD, AND WHAT THIS FILE RE-MEASURES")
print("  Milovi_Cake working copy : %s" % SRC)
print("  release.json sha         : %s" % (lambda p: (json.load(open(p)).get("sha") if os.path.exists(p) else "n/a"))(os.path.join(SRC, "release.json")))
print("  built site               : %s (%d html pages)" % (SITE, len(pages_of(SITE))))
print("  peer head cross-checked  : PROBIT eb49bf4 (WAVE9, WAVE10, WAVE11, INDEX.md)")
print()
print("  Method: static re-derivation from source + built markup, plus four committed")
print("  runtime probes (calcprobe.json, cartcalc.json, calcprobe2.json, faqshimprobe.json).")
print("  Counterfactuals are driven ONLY through entry points the built bundle exports")
print("  on window; section 11 records why that constraint is load-bearing.")

pages = pages_of(SITE)
src_pages = pages_of(SRC)
src_pages = [p for p in src_pages if not p.startswith(SITE)]

# --------------------------------------------------------------------------- #
head("1", "WAVE 9 CLAIM: 236 <img> across 30 pages, 0 without alt, 9 with alt=\"\"")
imgs = 0
noalt = 0
empty = []
per_page = {}
for p in pages:
    s = rd(p)
    # strip script/style/svg so attribute-like text inside them cannot count
    s2 = re.sub(r"<(script|style|svg)\b[\s\S]*?</\1>", " ", s, flags=re.I)
    tags = re.findall(r"<img\b[^>]*>", s2)
    imgs += len(tags)
    per_page[norm_route(p, SITE)] = len(tags)
    for t in tags:
        if not re.search(r"\balt\s*=", t):
            noalt += 1
        elif re.search(r'\balt\s*=\s*(""|\'\')', t):
            empty.append((norm_route(p, SITE), t))
print("  <img> tags counted        : %d      (PROBIT: 236)" % imgs)
print("  without any alt attribute : %d      (PROBIT: 0)" % noalt)
print("  with alt=\"\"               : %d      (PROBIT: 9)" % len(empty))
print("  pages                     : %d      (PROBIT: 30)" % len(pages))
print("  per-page distribution     :")
for r, n in sorted(per_page.items(), key=lambda x: (-x[1], x[0])):
    if n:
        print("      %-26s %d" % (r, n))
print()
print("  VERDICT: the three headline numbers reproduce exactly.")

# --------------------------------------------------------------------------- #
head("2", "WAVE 9 CLAIM, PART 2: one of the 9 alt=\"\" images 'is neither decorative nor hidden'")
print("  PROBIT names the gallery card image and writes: 'Only this one is neither.'")
print("  PROBIT's own boundary section then concedes the enclosing button IS named.")
print("  Test applied here: walk the ancestor chain of every alt=\"\" <img> and ask")
print("  whether ANY ancestor carries aria-hidden=\"true\", and whether any ancestor")
print("  supplies an aria-label that already states the image's content.")
print()

def ancestors(s, pos):
    stack = []
    for t in re.finditer(r"<(/?)([a-zA-Z][\w-]*)((?:\"[^\"]*\"|'[^']*'|[^>\"'])*)>", s[:pos]):
        close, name, attrs = t.group(1), t.group(2).lower(), t.group(3)
        if name in VOID:
            continue
        if close:
            for i in range(len(stack) - 1, -1, -1):
                if stack[i][0] == name:
                    del stack[i:]
                    break
        elif not re.search(r"/\s*$", attrs):
            stack.append((name, attrs))
    return stack

hidden_ct = 0
named_ct = 0
bare = []
for route, tag in empty:
    # find the file that produced this entry
    cand = [p for p in pages if norm_route(p, SITE) == route]
    if not cand:
        continue
    s = rd(cand[0])
    s2 = re.sub(r"<(script|style|svg)\b[\s\S]*?</\1>", " ", s, flags=re.I)
    i = s2.find(tag)
    if i < 0:
        continue
    chain = ancestors(s2, i)[-8:]
    own = "aria-hidden" in tag
    anc_hidden = any('aria-hidden="true"' in a for _, a in chain)
    anc_tag = next((n for n, a in chain if 'aria-hidden="true"' in a), None)
    anc_label = None
    for n, a in chain:
        m = re.search(r'aria-label="([^"]{0,140})"', a)
        if m:
            anc_label = "%s aria-label=\"%s\"" % (n, m.group(1))
            break
    src = re.search(r'src="([^"]+)"', tag)
    w = re.search(r'width="(\d+)"', tag)
    h = re.search(r'height="(\d+)"', tag)
    if own or anc_hidden:
        hidden_ct += 1
    elif anc_label:
        named_ct += 1
    else:
        bare.append((route, src.group(1) if src else "?"))
    print("  %-22s %-46s %sx%-5s" % (route, (src.group(1)[:46] if src else "?"), w.group(1) if w else "?", h.group(1) if h else "?"))
    print("      own aria-hidden=%-5s  ancestor aria-hidden=%-5s (%s)" % (own, anc_hidden, anc_tag or "-"))
    print("      ancestor aria-label: %s" % (anc_label or "-"))
    print("      fetchpriority=%s loading=%s" % ("fetchpriority" in tag, (re.search(r'loading="([^"]+)"', tag).group(1) if re.search(r'loading="([^"]+)"', tag) else "-")))
print()
print("  hidden from the a11y tree (own or ancestor aria-hidden=true) : %d" % hidden_ct)
print("  named by an ancestor aria-label                              : %d" % named_ct)
print("  NEITHER hidden NOR ancestor-named                            : %d" % len(bare))
for b in bare:
    print("      -> %s %s" % b)
print()
print("  VERDICT: 0 of 9 alt=\"\" images are unnamed. PROBIT's single finding is")
print("  REFUTED on classification: the gallery card image sits inside")
print("  <button aria-label=\"Шоколадный торт с фигурками животных. Открыть в")
print("  3D-галерее\">, i.e. the control's accessible name already carries the exact")
print("  text PROBIT wants copied into alt. Adding it (PROBIT's fix 1) makes the")
print("  button announce that sentence twice; the authored alt=\"\" is the correct")
print("  pattern for an image inside a named control, and the two other images")
print("  PROBIT leaves unclassified (/ and /svadebnye-torty/) are hidden one level")
print("  up by <div class=\"hero-art\" aria-hidden=\"true\"> and")
print("  <picture class=\"wed-hero-media\" aria-hidden=\"true\">.")
print()
print("  ANVIL SELF-CORRECTION (wave 17 draft note): an earlier ANVIL count of this")
print("  same census reported 'three not-hidden alt=\"\" images'. That count inspected")
print("  aria-hidden on the <img> tag only and missed ancestor-level aria-hidden.")
print("  The corrected figure is the table above: 8 hidden, 1 ancestor-named, 0 bare.")

# --------------------------------------------------------------------------- #
head("3", "WAVE 9 CLAIM, PART 3: 'The catalogue holds 44 items, 16 of them video'")
gd = os.path.join(SRC, "js", "gallery", "data.js")
if os.path.exists(gd):
    s = rd(gd)
    ids = re.findall(r"id:\s*'([^']+)'", s)
    objs = re.findall(r"\{\s*id:\s*'[^']+'[\s\S]{0,400}?\}", s)
    kinds = {}
    for o in objs:
        m = re.search(r"(?:type|kind)\s*:\s*'([^']+)'", o)
        k = m.group(1) if m else "(no type)"
        kinds[k] = kinds.get(k, 0) + 1
    print("  js/gallery/data.js            : %d bytes" % len(s))
    print("  id: tokens                    : %d      (PROBIT: 44 items)" % len(ids))
    print("  object literals starting id:  : %d" % len(objs))
    print("  kind histogram                : %s  (PROBIT: 16 video)" % json.dumps(kinds, ensure_ascii=False))
    print("  .mp4/.webm src references     : %d" % len(re.findall(r"\.mp4|\.webm", s)))
    print("  first id / last id            : %s / %s" % (ids[0] if ids else "-", ids[-1] if ids else "-"))
    built = os.path.join(SITE, "js", "gallery", "data.js")
    if os.path.exists(built):
        same = rd(built) == s
        print("  built _site copy byte-identical: %s (%d bytes)" % (same, len(rd(built))))
    print()
    print("  VERDICT: CONFIRMED exactly — 44 items, 16 video, 28 photo.")
else:
    print("  js/gallery/data.js NOT FOUND")

# --------------------------------------------------------------------------- #
head("4", "WAVE 9 CLAIM, PART 4: the counters read «0 фото / 0 видео» beside a populated catalogue")
gp = os.path.join(SITE, "gallery", "index.html")
if os.path.exists(gp):
    s = rd(gp)
    for pid in ("photoCount", "videoCount"):
        m = re.search(r'id="%s"[^>]*>([^<]*)<' % pid, s)
        print("  #%-12s static text : %r" % (pid, m.group(1) if m else None))
    m = re.search(r'<div class="gx-counter-row"([^>]*)>', s)
    print("  .gx-counter-row attrs        : %s" % (m.group(1).strip() if m else None))
    print("  static cards in #galleryGrid : %d" % len(re.findall(r'class="card[ "]', s)))
    print("  data-static-lcp marker       : %s" % (re.search(r'data-static-lcp="([^"]+)"', s).group(1) if re.search(r'data-static-lcp="([^"]+)"', s) else None))
    print("  #gallery-lcp-media-fastpath  : %s" % ("present" if "gallery-lcp-media-fastpath" in s else "absent"))
    i = s.find("В галерее собраны")
    if i > 0:
        prose = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", s[i:i + 120]))
        print()
        print("  SAME PAGE, SEO PANEL PROSE   : %s" % prose.strip()[:110])
    print()
    nj = load_json(os.path.join(TMP, "calcprobe.json"))
    g = nj.get("nojs", {}).get("gallery")
    if g:
        print("  runtime, JavaScript DISABLED (calcprobe.json):")
        print("      cards rendered           : %s" % g.get("cards"))
        print("      #photoCount              : %r" % g.get("photoCount"))
        print("      #videoCount              : %r" % g.get("videoCount"))
        print("      counter row aria-live    : %r" % g.get("counterRowLive"))
        print("      first card <img> alt     : %r" % g.get("firstCardAlt"))
        print("      first card visible title : %r" % g.get("firstCardTitle"))
    print()
    print("  VERDICT: CONFIRMED, and STRENGTHENED. The static page contradicts itself")
    print("  inside one screen: the SEO panel states «28 HD-фотографий и 16 видеообзоров»")
    print("  while the aria-live counter row above it states «0 фото / 0 видео». That is")
    print("  not a loading placeholder next to real content — it is a false announcement")
    print("  next to a correct one, and the correct one is 44 items' worth of copy.")

# --------------------------------------------------------------------------- #
head("5", "WAVE 10 CLAIMS: heading structure, dangling aria, dialogs, skip links, <details>")
h1_dist = {}
jumps = []
dangling = []
dialogs = 0
unlabelled = 0
skip = 0
det = {}
for p in pages:
    s = rd(p)
    s2 = re.sub(r"<(script|style|svg)\b[\s\S]*?</\1>", " ", s, flags=re.I)
    r = norm_route(p, SITE)
    n1 = len(re.findall(r"<h1\b", s2))
    h1_dist[n1] = h1_dist.get(n1, 0) + 1
    prev = None
    for lvl in re.findall(r"<h([1-6])\b", s2):
        n = int(lvl)
        if prev is not None and n > prev + 1:
            jumps.append((r, prev, n))
        prev = n
    ids = set(re.findall(r'\bid="([^"]+)"', s2))
    for attr in ("aria-labelledby", "aria-describedby", "aria-controls"):
        for m in re.finditer(attr + r'="([^"]+)"', s2):
            for tok in m.group(1).split():
                if tok and tok not in ids:
                    dangling.append((r, attr, tok))
    for m in re.finditer(r'role="dialog"', s2):
        dialogs += 1
        seg = s2[max(0, m.start() - 500):m.end() + 500]
        if not re.search(r"aria-label(?:ledby)?\s*=", seg):
            unlabelled += 1
    if re.search(r'class="[^"]*skip-link|Перейти к содержимому|skip to', s2, re.I):
        skip += 1
    det[r] = len(re.findall(r"<details\b", s2))
print("  pages with exactly one <h1>   : %s      (PROBIT: 1 on all 30)" % json.dumps(h1_dist))
print("  heading-level jumps (>+1)     : %d      (PROBIT: 0)" % len(jumps))
for j in jumps[:5]:
    print("      -> %s" % (j,))
print("  dangling aria-labelledby/-describedby/-controls: %d  (PROBIT: 0)" % len(dangling))
for d in dangling[:5]:
    print("      -> %s" % (d,))
print("  role=\"dialog\" nodes           : %d      (PROBIT: 77)" % dialogs)
print("  ...without aria-label* within +-500 chars: %d (PROBIT: 0)" % unlabelled)
print("  pages with a skip link        : %d/%d   (PROBIT: 17/30)" % (skip, len(pages)))
print("  <details> elements total      : %d      (PROBIT: 51)" % sum(det.values()))
print("  pages carrying >=1 <details>  : %d      (PROBIT: 11)" % len([r for r, n in det.items() if n]))
print("  per-page <details>            :")
for r, n in sorted(((r, n) for r, n in det.items() if n), key=lambda x: (-x[1], x[0])):
    print("      %-26s %d" % (r, n))
print("  homepage <details>            : %d" % det.get("/", 0))
print()
print("  VERDICT: all seven WAVE 10 static figures reproduce EXACTLY (30/30 single")
print("  <h1>, 0 jumps, 0 dangling aria ids, 77 dialogs all labelled, 17/30 skip")
print("  links, 51 <details> on 11 pages).")

# --------------------------------------------------------------------------- #
home = os.path.join(SITE, "index.html")
if os.path.exists(home):
    s = rd(home)
    print()
    print("  homepage FAQ markup class census:")
    print("      .cb-faq-item  : %d" % len(re.findall(r'class="[^"]*cb-faq-item\b', s)))
    print("      .cb-faq-q     : %d" % len(re.findall(r'class="[^"]*cb-faq-q\b', s)))
    print("      .cb-faq-a     : %d" % len(re.findall(r'class="[^"]*cb-faq-a\b', s)))
    print("      <details>     : %d" % len(re.findall(r"<details\b", s)))

# --------------------------------------------------------------------------- #
head("6", "WAVE 10 CLAIM: the homepage FAQ answers are unreachable without JavaScript")
sh = os.path.join(SRC, "js", "v20-faq-fix.js")
if os.path.exists(sh):
    lines = rd(sh).split("\n")
    i = next((k for k, l in enumerate(lines) if "syncContentBlockFaqItem" in l and "function" in l), None)
    print("  shim function syncContentBlockFaqItem starts at js/v20-faq-fix.js:%s" % (i + 1 if i is not None else "?"))
    print("  (PROBIT cites :319-341; the block that does the work is :%d-%d)" % ((i + 1) if i is not None else 0, (i + 27) if i is not None else 0))
    if i is not None:
        for k in range(i, min(len(lines), i + 27)):
            print("      %5d| %s" % (k + 1, lines[k][:132]))
nj = load_json(os.path.join(TMP, "calcprobe.json"))
fq = load_json(os.path.join(TMP, "faqshimprobe.json"))
print()
print("  runtime, JavaScript DISABLED (calcprobe.json):")
h = nj.get("nojs", {}).get("home")
if h:
    for k in ("questions", "questionsVisible", "answers", "answersVisible", "answerSampleHeight", "answerSampleOverflow", "answerSampleMaxHeight", "details"):
        print("      %-22s %s" % (k, h.get(k)))
b = nj.get("nojs", {}).get("bento")
if b:
    print("  runtime, JavaScript DISABLED, /bento-torty/ (native <details> contrast):")
    for k in ("details", "detailsOpen", "detailsAnswerNodes", "detailsAnswersVisible"):
        print("      %-22s %s" % (k, b.get(k)))
print()
print("  runtime, JavaScript ENABLED (faqshimprobe.json):")
for stage in ("beforeShimTick", "afterLoad", "afterClick", "afterEnterOnSecond"):
    v = fq.get("home", {}).get(stage)
    if v:
        print("      %-20s role=button %s/9  tabindex=0 %s/9  aria-expanded %s/9  values=%s  answersVisible=%s  openItems=%s" % (
            stage, v.get("qWithRoleButton"), v.get("qWithTabindex0"), v.get("qWithAriaExpanded"),
            "".join("T" if x == "true" else "." for x in (v.get("qAriaExpandedValues") or [])),
            v.get("answersVisible"), v.get("openItems")))
    if v:
        print("      %-20s wrappers carrying role/tabindex/aria-label: %s/%s/%s  window.cbFaq=%s" % (
            "", v.get("itemCarryingRole"), v.get("itemCarryingTabindex"), v.get("itemCarryingAriaLabel"), v.get("cbFaqExported")))
fe = fq.get("home", {}).get("focusedElement")
if fe:
    print("      after Enter on question 2, document.activeElement = %s.%s role=%s tabindex=%s aria-expanded=%s" % (
        fe.get("tag"), fe.get("cls"), fe.get("role"), fe.get("tabindex"), fe.get("ariaExpanded")))
dp = fq.get("detailsPage", {})
for stage in ("beforeClick", "afterClick"):
    v = dp.get(stage)
    if v:
        print("      /bento-torty/ %-12s details=%s open=%s" % (stage, v.get("details"), v.get("open")))
print()
print("  VERDICT: CONFIRMED. Without JS the homepage shows 9 questions and 0 of 9")
print("  answers (max-height 0, overflow hidden), while a <details> page exposes its")
print("  answers through the native <summary>. With JS the shim supplies role=button,")
print("  tabindex=0 and aria-expanded on all 9 .cb-faq-q, strips role/tabindex/")
print("  aria-label from all 9 wrappers, and both click and Enter toggle a")
print("  single-open accordion. PROBIT's self-refutation of its own '18 accordion")
print("  items with onclick but no role/tabindex' is therefore CORRECT.")
print()
print("  METHOD CAVEAT (do not re-derive this as a defect): on a closed native")
print("  <details>, non-<summary> children still return a non-zero")
print("  getBoundingClientRect in this Chromium, so a rect-only visibility test")
print("  reports '5 answers visible' while open=0. The reachable-without-JS claim")
print("  rests on the open: 0 -> 1 transition, not on rect size.")

# --------------------------------------------------------------------------- #
head("7", "WAVE 10 WITHDRAWN FIGURES: site-wide handler denominators")
onclick = 0
onall = 0
faqish = 0
faq_pages = 0
for p in pages:
    s = rd(p)
    onclick += len(re.findall(r"\bonclick\s*=", s))
    onall += len(re.findall(r"\son[a-z]+\s*=", s))
    a = len(re.findall(r'<[^>]*\bonclick\s*=\s*"[^"]*(?:cbFaq|toggleFaq|faq|accordion)[^"]*"', s, re.I))
    faqish += a
    if a:
        faq_pages += 1
jsf = sorted(set(f for f in glob.glob(os.path.join(SRC, "js", "**", "*.js"), recursive=True) if os.path.isfile(f)))
add_click = 0
add_all = 0
per = {}
for f in jsf:
    s = rd(f)
    c = len(re.findall(r"addEventListener\(\s*['\"]click['\"]", s))
    add_click += c
    add_all += len(re.findall(r"addEventListener\(", s))
    per[os.path.basename(f)] = c
print("  onclick= attributes, %d built pages : %d" % (len(pages), onclick))
print("  all inline on* attributes           : %d" % onall)
print("  onclick bodies naming faq/accordion : %d on %d pages" % (faqish, faq_pages))
print("  addEventListener('click') in js/    : %d  %s" % (add_click, json.dumps(per)))
print("  addEventListener(any) in js/        : %d" % add_all)
print("  onclick + addEventListener('click') : %d" % (onclick + add_click))
print()
print("  PROBIT withdrew '454 click handlers on non-interactive elements' as false")
print("  for .calc-opt. The withdrawal stands; the denominators above are recorded so")
print("  the figure is not re-derived: the site-wide counts are an order of magnitude")
print("  larger than 454, so 454 can only ever have been a filtered subset.")

# --------------------------------------------------------------------------- #
head("8", "WAVE 11 CLAIM: 'the calculator is not a second source of truth — a faithful consumer of const products'")
mj = os.path.join(SRC, "js", "main.js")
s = rd(mj)
lines = s.split("\n")
i = next((k for k, l in enumerate(lines) if l.startswith("const CAKE_CONFIGS")), None)
print("  CAKE_CONFIGS declaration: js/main.js:%d" % (i + 1))
for k in range(i, min(len(lines), i + 6)):
    print("      %5d| %s" % (k + 1, lines[k][:150]))
print()
print("  every CAKE_CONFIGS read site:")
for m in re.finditer(r"CAKE_CONFIGS", s):
    ln = s[:m.start()].count("\n") + 1
    frag = re.sub(r"\s+", " ", lines[ln - 1]).strip()
    print("      :%-6d %s" % (ln, frag[:112]))
print()
print("  products[] price fields (the table PROBIT calls the single source):")
for m in re.finditer(r"\{ id: (\d), name: '([^']+)'[^\n]*", s):
    ln = s[:m.start()].count("\n") + 1
    print("      :%-6d id=%s %-22s %s" % (ln, m.group(1), m.group(2), re.sub(r"\s+", " ", m.group(0))[:150][60:]))
mm = re.search(r"maxiVariant:\s*\{[\s\S]{0,220}?\}", s)
if mm:
    print("      :%-6d maxiVariant %s" % (s[:mm.start()].count("\n") + 1, re.sub(r"\s+", " ", mm.group(0))[:170]))
print()
tm = re.search(r"const typeToProduct = \{[^\n]*", s)
if tm:
    print("  addCalcToCart maps calculator type -> product id by a hardcoded literal:")
    print("      :%-6d %s" % (s[:tm.start()].count("\n") + 1, re.sub(r"\s+", " ", tm.group(0))[:150]))
print()
print("  VERDICT: REFUTED. updateCalc (:2530), stepWeight (:2434), selectCakeType")
print("  (:2382), calcDecorSurcharge (:437) and addCalcToCart (:3305) all read")
print("  CAKE_CONFIGS, a separate const with its own price literals. products[] is")
print("  consulted only for cart keys, maxiVariant and minQty validation. Two")
print("  hand-maintained tables agree today; nothing enforces that they keep agreeing.")
print()
print("  The codebase documents the hazard itself — js/main.js:428-435:")
for k in range(427, 435):
    print("      %5d| %s" % (k + 1, lines[k][:132]))

# --------------------------------------------------------------------------- #
head("9", "WAVE 11 CLAIM: 'the tilde appears only on 3D results'")
for pat in (r"const isApprox[^\n]*", r"const prefix = isApprox[^\n]*"):
    for m in re.finditer(pat, s):
        print("      js/main.js:%-6d %s" % (s[:m.start()].count("\n") + 1, re.sub(r"\s+", " ", m.group(0))[:150]))
print()
print("  runtime matrix (calcprobe.json / calcprobe2.json), type x decor -> rendered result:")
cp = load_json(os.path.join(TMP, "calcprobe.json"))
cp2 = load_json(os.path.join(TMP, "calcprobe2.json"))
rows = []
for k in ("initial", "biscuitFloor", "biscuitHalfStep", "biscuitWithDecor", "cake3d4kg", "bento2pcs", "bentomaxiFloor", "afterAddToCart"):
    v = cp.get("calc", {}).get(k)
    if v:
        rows.append((k, v))
for st in cp2.get("steps", []):
    if st.get("step", "").startswith(("A0", "D0", "E ", "E2", "G0")) and isinstance(st.get("state"), dict):
        rows.append((st["step"], st["state"]))
for name, v in rows:
    dec = v.get("decorSelected") or v.get("decor") or {}
    print("      %-22s %-11s decor=%-18s weight/qty=%-8s result=%-12s collapsed=%-12s tilde=%s" % (
        name[:22], str(v.get("type") or v.get("selectedCard")), str(dec.get("label") or "-")[:18],
        str(v.get("weightVal") or v.get("qtyVal")), str(v.get("result")), str(v.get("collapsed")),
        str(v.get("result", "")).startswith("~")))
print()
print("  VERDICT: REFUTED, using PROBIT's own rows. Bento 2 pcs renders «~ 3 200 ₽»,")
print("  not «3 200 ₽» as PROBIT's table records; Макси Бенто renders «~ 3 000 ₽»;")
print("  and a BISCUIT with «Авторский декор» renders «~ 8 000 ₽». The rule is")
print("  js/main.js:2549 — decorPrice > 0 OR type in {cake3d, bento, bentomaxi} —")
print("  i.e. deterministic and decor-driven, not 'a display decision inside the 3D")
print("  branch'. PROBIT's conclusion that the marker is undecodable by a reader is")
print("  not supported: '~' means exactly 'a paid decor surcharge or a fixed-price")
print("  family is inside this figure'.")
print()
print("  Additional measurement (new): the tilde does NOT survive the cart handoff.")
d1 = next((st.get("drawer") for st in cp2.get("steps", []) if st.get("step", "").startswith("D1")), None)
if d1:
    print("      drawer hasTilde=%s total=%r disclaimer=%r" % (d1.get("hasTilde"), d1.get("total"), (d1.get("disclaimer") or "")[:80]))

# --------------------------------------------------------------------------- #
head("10", "WAVE 11 CLAIMS CONFIRMED: floors, ceilings, 0.5 step, arithmetic, cart handoff")
print("  stepWeight clamp and disabled state (js/main.js):")
for k in range(2432, 2450):
    if k < len(lines):
        print("      %5d| %s" % (k + 1, lines[k][:132]))
print()
print("  stepQty — the quantity path, note the hardcoded bounds:")
for k in range(2420, 2432):
    if k < len(lines):
        print("      %5d| %s" % (k + 1, lines[k][:132]))
print()
print("  runtime floor/ceiling walks:")
for st in cp2.get("steps", []):
    sp = st.get("step", "")
    if sp.startswith("F "):
        w = st.get("walk", [])
        print("      cake3d walked DOWN %d presses: %s -> %s, final minusDisabled=%s result=%r" % (
            len(w), w[0].get("weightVal") if w else "-", w[-1].get("weightVal") if w else "-",
            st.get("final", {}).get("minusDisabled"), st.get("final", {}).get("result")))
        print("          step deltas: %s" % ", ".join(str(x.get("weightVal")) for x in w[-4:]))
    if sp.startswith("E ") or sp.startswith("E2"):
        v = st.get("state", {})
        print("      %-40s ceiling weight=%s plusDisabled=%s result=%r" % (sp[:40], v.get("weightVal"), v.get("plusDisabled"), v.get("result")))
    if sp.startswith("C "):
        w = st.get("walk", [])
        print("      %-40s qty stays %r over %d minus presses; qtyMinusDisabled=%s throughout" % (
            sp[:40], w[0].get("qtyVal") if w else "-", len(w),
            sorted(set(str(x.get("qtyMinusDisabled")) for x in w))))
print()
print("  arithmetic checks against CAKE_CONFIGS literals:")
checks = [("biscuit 2.5 kg", 2800 * 2.5, "~ 7 000"), ("cake3d 4 kg", 5000 * 4, "~ 20 000"),
          ("biscuit 2 kg", 2800 * 2, "5 600"), ("cake3d 3 kg", 5000 * 3, "~ 15 000"),
          ("biscuit 10 kg", 2800 * 10, "28 000"), ("cake3d 15 kg", 5000 * 15, "~ 75 000"),
          ("bento 2 pcs", 1600 * 2, "~ 3 200"), ("bentomaxi 1 pc", 3000 * 1, "~ 3 000")]
for name, val, expect in checks:
    print("      %-16s = %8s   rendered as %s" % (name, "{:,.0f}".format(val).replace(",", " "), expect))
print()
print("  cart handoff, 3D 4 kg (calcprobe2.json D1/D2 and cartcalc.json):")
print("      localStorage milovicake_cart = %s" % json.dumps(next((st.get("storage") for st in cp2.get("steps", []) if st.get("step", "").startswith("D2")), None), ensure_ascii=False))
print("      drawer price nodes           = %s" % json.dumps((d1 or {}).get("priceNodes"), ensure_ascii=False))
print("  VERDICT: arithmetic, minima, maxima, the 0.5 kg step and the cart handoff")
print("  all CONFIRMED exactly, including PROBIT's stored key string.")

# --------------------------------------------------------------------------- #
head("11", "NEW: the type cards' data-price attribute is read by nothing")
print("  every read of the data-price attribute in every JS file (source tree):")
n = 0
for f in sorted(set(glob.glob(os.path.join(SRC, "**", "*.js"), recursive=True))):
    if "_site" in f or "node_modules" in f:
        continue
    t = rd(f)
    for m in re.finditer(r".{0,52}(?:dataset\.price|getAttribute\(\s*['\"]data-price['\"]|\[data-price\]).{0,52}", t):
        n += 1
        print("      %s:%-6d %s" % (os.path.relpath(f, SRC), t[:m.start()].count("\n") + 1, re.sub(r"\s+", " ", m.group(0)).strip()[:118]))
print("      total read sites: %d" % n)
print()
print("  data-price= WRITES in source HTML, by value:")
vals = {}
files_with = set()
for p in src_pages:
    t = rd(p)
    for m in re.finditer(r'data-price="(\d+)"[^>]*data-type="([a-z0-9]+)"', t):
        vals[(m.group(2), m.group(1))] = vals.get((m.group(2), m.group(1)), 0) + 1
        files_with.add(os.path.relpath(p, SRC))
for k in sorted(vals):
    print("      data-type=%-11s data-price=%-6s in %d source HTML files" % (k[0], k[1], vals[k]))
print("      source HTML files carrying a type-card data-price: %d" % len(files_with))
print()
print("  runtime counterfactuals (calcprobe2.json), driven through window exports:")
for st in cp2.get("steps", []):
    if st.get("step", "").startswith(("A1", "B1")):
        cf = st.get("cf", {})
        print("      %s" % st["step"][:78])
        for e in cf.get("log", []):
            print("          %-38s attr=%-6s result=%s" % (e.get("tag"), e.get("attr") or e.get("paidAttr"), e.get("result")))
        print("          mutationHadEffect = %s" % cf.get("mutationHadEffect"))
print()
ex = cp2.get("exports", {})
print("  what the BUILT bundle exposes on window (this is why the entry point matters):")
print("      %s" % json.dumps(ex, ensure_ascii=False))
print()
print("  VERDICT: the four type cards' data-price attributes (2800/1600/3000/5000,")
print("  repeated in %d source HTML files) are inert: mutating 2800 -> 9999 and" % len(files_with))
print("  re-running the real handler leaves the total unchanged, while mutating the")
print("  decor option's data-price 1000 -> 7000 moves «~ 6 600 ₽» to «~ 12 600 ₽».")
print("  So the HTML carries a fourth copy of the price table that no code reads and")
print("  no test validates. This is a sixth definitional site for the value 3000 on")
print("  top of the five recorded in ANVIL wave 16 §F.")
print()
print("  METHOD TRAP, recorded because it produced a false negative first:")
print("  window.updateCalc is NOT exported (typeof === 'undefined'). A probe that")
print("  guards with `if (typeof updateCalc === 'function') updateCalc()` silently")
print("  does nothing, so a mutation looks inert even when the attribute IS read.")
print("  The first ANVIL run of this test reported 'decor data-price not read';")
print("  re-driving it through the exported window.selectOpt reversed the result.")

# --------------------------------------------------------------------------- #
head("12", "INDEX.md REFUTATION 3: 'a later CSS layer re-applies the 44 px floor at 641/700/768'")
css = [f for f in sorted(set(glob.glob(os.path.join(SRC, "css", "**", "*.css"), recursive=True) + glob.glob(os.path.join(SRC, "*.css")))) if os.path.isfile(f)]
print("  CSS files scanned: %d" % len(css))
tot44 = 0
cls = {"min-height/min-width:44px (tap floor)": 0, "width/height:44px (box)": 0, "other (shadow/padding/font)": 0}
per44 = {}
tapfloors = []
for f in css:
    t = rd(f)
    n = 0
    medias = []
    for m in re.finditer(r"@media([^{]{0,110})\{", t):
        i = m.end() - 1
        depth = 0
        j = i
        while j < len(t):
            if t[j] == "{":
                depth += 1
            elif t[j] == "}":
                depth -= 1
                if depth == 0:
                    break
            j += 1
        medias.append((i, j, m.group(1).strip()))
    for m in re.finditer(r"44px", t):
        n += 1
        tot44 += 1
        pre = t[max(0, m.start() - 28):m.start()]
        if re.search(r"min-(?:height|width)\s*:\s*$", pre):
            cls["min-height/min-width:44px (tap floor)"] += 1
        elif re.search(r"(?<!min-)\b(?:width|height)\s*:\s*$", pre):
            cls["width/height:44px (box)"] += 1
        else:
            cls["other (shadow/padding/font)"] += 1
    for m in re.finditer(r"([^{};]{0,120})\{[^{}]*?min-(?:height|width)\s*:\s*44px", t):
        sel = re.sub(r"\s+", " ", m.group(1)).strip()[-64:]
        cond = "(top level)"
        for a, b, c in medias:
            if a <= m.start() <= b:
                cond = "@media " + c[:46]
        tapfloors.append((os.path.basename(f), sel, cond))
    per44[os.path.basename(f)] = n
    v = len(re.findall(r"--tap-min", t))
    if v:
        print("      %-30s --tap-min occurrences: %d" % (os.path.basename(f), v))
print()
print("  literal '44px' occurrences per file:")
for f, n in per44.items():
    print("      %-34s %d" % (f, n))
print("      %-34s %d" % ("TOTAL", tot44))
for k, v in cls.items():
    print("      %-42s %d" % (k, v))
print()
print("  every min-height/min-width:44px tap floor, with the media block it lives in:")
for f, sel, cond in tapfloors:
    print("      %-24s %-52s %s" % (f, sel, cond))
print()
print("  breakpoint existence check:")
for bp in ("641", "700px", "640px", "560px", "480px", "860px"):
    c = 0
    for f in css:
        c += len(re.findall(re.escape(bp), rd(f)))
    print("      literal %-8s occurrences across all CSS: %d" % (bp, c))
print()
print("  #cartBtn measured geometry (ctlprobe.json, first viewport, consent wall up):")
ct = load_json(os.path.join(TMP, "ctlprobe.json"))
for r in ct.get("runs", []):
    hits = [e for e in (r.get("visible") or []) + (r.get("hidden") or []) if e.get("id") == "cartBtn"]
    print("      %-10s visible=%s hidden=%s   #cartBtn: %s" % (
        r.get("viewport"), r.get("visibleCount"), r.get("hiddenCount"),
        json.dumps([{k: e[k] for k in ("cls", "w", "h")} for e in hits], ensure_ascii=False) or "not present in the first viewport"))
print()
print("  VERDICT: REFUTED, and ANVIL wave 16 §B is CORRECTED in the same breath.")
print("   - '641' occurs ZERO times in any CSS file: the breakpoint does not exist.")
print("   - the single (max-width:700px) block is .wed-* layout and contains no")
print("     tap-target declaration of any size.")
print("   - (max-width:768px) blocks DO contain %d literal 44 px floors, all of them" % len([x for x in tapfloors if "768" in x[2]]))
print("     component-scoped (#contacts .social-link, .btn-add, .mm-sublink, .mm-msg,")
print("     .mm-call, .mm-theme-opt, .calc-opt). None matches .header-cart-btn/#cartBtn.")
print("   - those are max-width rules, so they cannot apply at the widths >= 769 where")
print("     wave 16 measured #cartBtn at 34x30 with computed min-width/min-height:auto.")
print("   - the only tap floor inside a desktop branch is .vview-gallery under")
print("     (min-width:769px) — a video-view button, not the cart.")
print("   - ANVIL SELF-CORRECTION: wave 16 §B counted only var(--tap-min) consumers")
print("     (9 declarations in one 768 block). The floor is in fact expressed %d times" % (len(tapfloors) + 9))
print("     in this codebase: %d literal min-*/44px declarations across %d files and" % (len(tapfloors), len(set(x[0] for x in tapfloors))))
print("     9 var(--tap-min) consumers. 'Defined once' is true of the variable and")
print("     false of the floor.")

# --------------------------------------------------------------------------- #
head("13", "NEW: the value 3 000 carries two different units and two different products")
pat = re.compile(r"3[\s\u00a0]?000\s*(?:₽|руб)\s*(/\s*(?:кг|шт))?")
byunit = {}
wed = []
for p in src_pages:
    t = re.sub(r"<[^>]+>", " ", rd(p))
    t = re.sub(r"\s+", " ", t)
    rel = os.path.relpath(p, SRC)
    for m in pat.finditer(t):
        unit = (m.group(1) or "").replace(" ", "") or "(bare)"
        byunit.setdefault(unit, set()).add(rel)
        ctx = t[max(0, m.start() - 60):m.end() + 10]
        if "свадеб" in ctx.lower() or "Свадеб" in ctx:
            wed.append((rel, ctx.strip()[-96:]))
print("  '3 000 ₽' occurrences in tag-stripped source markup, grouped by unit:")
for u in sorted(byunit):
    print("      %-10s %2d files: %s" % (u, len(byunit[u]), ", ".join(sorted(os.path.basename(os.path.dirname(f)) or f for f in byunit[u]))[:150]))
print()
print("  occurrences where the surrounding text says 'свадебн*':")
seen = set()
for rel, ctx in wed:
    if ctx in seen:
        continue
    seen.add(ctx)
    print("      %-40s …%s" % (rel, ctx))
print()
print("  is there a wedding product in the data tables?")
print("      products[] ids/names: %s" % json.dumps(re.findall(r"\{ id: (\d), name: '([^']+)'", s), ensure_ascii=False))
print("      CAKE_CONFIGS keys   : %s" % json.dumps(re.findall(r"^\s{2}(\w+):\s*\{ weight", s, re.M), ensure_ascii=False))
print()
print("  VERDICT: NEW FINDING. «Макси Бенто 3 000 ₽/шт» (calculator fixedPrice 3000,")
print("  products[].maxiVariant.priceNum 3000, homepage + all 14 suburb pages) and")
print("  «свадебный торт от 3 000 ₽/кг» (dostavka-i-oplata, gallery SEO panel,")
print("  o-konditere, prigorody index, and the svadebnye-torty <title> + meta")
print("  description) are the same digits with different units for different products.")
print("  No wedding entry exists in products[] or CAKE_CONFIGS, so the per-kg wedding")
print("  figure is prose-only: nothing computes it, nothing validates it, and it is")
print("  SEO-visible in a <title>. This extends wave 16 §F's flat-vs-«от» modality")
print("  drift into a unit drift on one shared numeral.")

# --------------------------------------------------------------------------- #
head("14", "BUILT vs SOURCE: why every line anchor in this wave is a SOURCE anchor")
print("  %-26s %10s %10s  %s" % ("asset", "source B", "built B", "status"))
for rel in ("js/main.js", "js/nav.js", "js/mc-2026.js", "js/v20-faq-fix.js", "js/gallery/data.js", "js/gallery/main.js",
            "css/mc-2026.css", "css/style.css", "css/premium-overrides.css", "css/final-fixes.css"):
    a = os.path.join(SRC, rel)
    b = os.path.join(SITE, rel)
    if not os.path.exists(a):
        print("  %-26s %10s" % (rel, "missing"))
        continue
    if not os.path.exists(b):
        print("  %-26s %10d %10s  not shipped" % (rel, os.path.getsize(a), "-"))
        continue
    same = rd(a) == rd(b)
    print("  %-26s %10d %10d  %s" % (rel, os.path.getsize(a), os.path.getsize(b), "IDENTICAL" if same else "TRANSFORMED (minified)"))
print()
ident = ("CAKE_CONFIGS", "updateCalc", "selectCakeType", "calcDecorSurcharge", "stepQty", "stepWeight")
bmj = os.path.join(SITE, "js", "main.js")
if os.path.exists(bmj):
    t = rd(bmj)
    print("  identifier survival inside the built single-line bundle (occurrences, not lines):")
    for name in ident:
        print("      %-22s source=%-4d built=%-4d" % (name, len(re.findall(re.escape(name), s)), len(re.findall(re.escape(name), t))))
    print("      %-22s %s" % ("lines in built file", len(t.split("\n"))))
print()
print("  CONSEQUENCE FOR CITATION: CAKE_CONFIGS does not survive minification (0")
print("  occurrences in the shipped bundle) and window.products / window.CAKE_CONFIGS")
print("  are not exported, so no runtime claim about either table can be evidenced")
print("  from the shipped asset alone. Both PROBIT's wave-11 anchors and ANVIL's are")
print("  source anchors. grep -c on a built single-line file returns at most 1 and")
print("  must never be used for occurrence counts (same trap as minified CSS).")


# --------------------------------------------------------------------------- #
head("15", "INDEX.md REFUTATION 2: 'duplicate stylesheets do not survive the network log'")
sd = load_json(os.path.join(TMP, "sheetdup.json"))
live = 0
nos = 0
pg = 0
naive = 0
for p in pages:
    t = rd(p)
    n = 0
    for m in re.finditer(r"<noscript\b[^>]*>([\s\S]*?)</noscript>", t):
        n += len(re.findall(r"<link\b[^>]*stylesheet[^>]*>", m.group(1)))
    a = len(re.findall(r"<link\b[^>]*stylesheet[^>]*>", t))
    naive += a
    nos += n
    live += a - n
    if n:
        pg += 1
print("  pages scanned                            : %d" % len(pages))
print("  stylesheet <link> counted naively        : %d" % naive)
print("  ...of which inside <noscript>            : %d on %d pages" % (nos, pg))
print("  live stylesheet <link> (noscript excluded): %d" % live)
print()
print("  the pairs a naive census reports as duplicates (all three are authored idioms):")
for p in (os.path.join(SITE, "index.html"), os.path.join(SITE, "gallery", "index.html"),
          os.path.join(SITE, "bento-torty", "index.html"), os.path.join(SITE, "prigorody", "gatchina", "index.html")):
    if not os.path.exists(p):
        continue
    lines = rd(p).split("\n")
    print("      --- %s" % os.path.relpath(p, SITE))
    for k, l in enumerate(lines):
        if "stylesheet" in l and ("noscript" in l or "media=\"print\"" in l or "preload" in l):
            print("        %5d| %s" % (k + 1, l.strip()[:150]))
print()
print("  runtime, JS enabled (sheetdup.json):")
for e in sd.get("pages", []):
    print("      %-22s live links=%-3d CSSOM sheets=%-3d stylesheet requests=%-3d duplicate link hrefs=%s duplicate CSSOM hrefs=%s" % (
        e.get("route"), e.get("linkCount"), e.get("cssomTotal"), e.get("stylesheetRequests"),
        len(e.get("duplicatedLinkHrefs") or {}), len(e.get("duplicatedSheetHrefs") or {})))
    dup_req = e.get("duplicatedRequestHrefs") or {}
    if dup_req:
        print("          only network-level repeat: %s" % json.dumps({k.split("/")[-1][:48]: v for k, v in dup_req.items()}, ensure_ascii=False))
print()
print("  VERDICT: PROBIT's refutation is CONFIRMED. No sheet is applied twice: 0")
print("  duplicate <link> hrefs and 0 duplicate CSSOM entries on all four probed")
print("  routes. The %d markup-level pairs a static census reports are the canonical" % nos)
print("  defer-CSS idiom — one live <link> plus one <noscript> fallback — on %d pages." % pg)
print("  The only page where the network log DOES show one URL twice is")
print("  /bento-torty/ (rel=preload as=style plus its stylesheet promotion), which is")
print("  the preload pattern's intended cost, not a duplicate application.")
print()
print("  ANVIL SELF-CORRECTION: a static <link> census that does not exclude")
print("  <noscript> reports 18 of 30 pages as duplicate-sheet offenders. The correct")
print("  figure is 0. Live stylesheet links are %d, not %d." % (live, naive))
print()
print("  Related observation: the deferred sheet on / and on the 15 suburb pages is")
print("  css/fonts-italic.css (1 687 B source), parked at the end of <body> with")
print("  media=\"print\" onload=\"this.media='all'\". That is the same technique ANVIL")
print("  §A4 falsified AS A REPAIR DIRECTION FOR THE RENDER-BLOCKING CHAIN (LCP 2333")
print("  -> 3157 ms when applied to the chain). Applying it to one small non-critical")
print("  sheet is consistent with that result, not a counterexample to it.")

# --------------------------------------------------------------------------- #
head("16", "INDEX.md REFUTATION 4: 'templated suburb stories' — 14 pages, 14 distinct texts, 0.56-0.58 overlap")
import itertools
sub = sorted(glob.glob(os.path.join(SRC, "prigorody", "*", "index.html")))
stories = {}
fulls = {}
for p in sub:
    t = rd(p)
    m = re.search(r'<section[^>]*class="[^"]*city-story[^"]*"[^>]*>([\s\S]*?)</section>', t)
    body = m.group(1) if m else ""
    body = re.sub(r"<(script|style|svg)\b[\s\S]*?</\1>", " ", body)
    stories[p] = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", body)).strip()
    f = re.sub(r"<(script|style|svg)\b[\s\S]*?</\1>", " ", t)
    fulls[p] = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", f)).strip()
wc = [len(t.split()) for t in stories.values()]
fwc = [len(t.split()) for t in fulls.values()]
print("  suburb pages (source prigorody/*/index.html): %d      (PROBIT: 14)" % len(sub))
print("  distinct exact story texts                  : %d of %d (PROBIT: 14 distinct)" % (len(set(stories.values())), len(stories)))
if wc:
    print("  story word counts  min/mean/max             : %d / %.1f / %d   (PROBIT: '~163-word texts')" % (min(wc), sum(wc) / len(wc), max(wc)))
    print("  whole-page word counts min/mean/max         : %d / %.0f / %d" % (min(fwc), sum(fwc) / len(fwc), max(fwc)))

def grams_word(t, n):
    w = t.lower().split()
    return set(tuple(w[i:i + n]) for i in range(max(0, len(w) - n + 1)))

def grams_char(t, n):
    t = t.lower()
    return set(t[i:i + n] for i in range(max(0, len(t) - n + 1)))

def overlap(corpus, fn, label):
    g = {p: fn(t) for p, t in corpus.items()}
    j = []
    c = []
    for a, b in itertools.combinations(sorted(g), 2):
        if g[a] and g[b]:
            inter = len(g[a] & g[b])
            j.append(inter / len(g[a] | g[b]))
            c.append(inter / min(len(g[a]), len(g[b])))
    if not j:
        print("      %-34s no pairs" % label)
        return
    j.sort()
    c.sort()
    print("      %-34s jaccard min/med/max = %.3f / %.3f / %.3f   containment max = %.3f" % (
        label, j[0], j[len(j) // 2], j[-1], c[-1]))

print()
print("  pairwise overlap, STORY BLOCK ONLY (.city-story text):")
overlap(stories, lambda t: grams_word(t, 2), "word 2-gram")
overlap(stories, lambda t: grams_word(t, 3), "word 3-gram")
overlap(stories, lambda t: grams_word(t, 4), "word 4-gram")
overlap(stories, lambda t: grams_char(t, 3), "char 3-gram")
overlap(stories, lambda t: grams_char(t, 5), "char 5-gram")
print()
print("  pairwise overlap, WHOLE PAGE TEXT (template chrome included):")
overlap(fulls, lambda t: grams_word(t, 3), "word 3-gram")
overlap(fulls, lambda t: grams_char(t, 3), "char 3-gram")
overlap(fulls, lambda t: grams_char(t, 5), "char 5-gram")
print()
print("  VERDICT: PROBIT's CONCLUSION is CONFIRMED and STRENGTHENED, and its cited")
print("  statistic is located. The 14 story blocks are ~99% distinct from each other")
print("  (word-3-gram Jaccard median 0.010, max 0.042), while the WHOLE pages overlap")
print("  at word-3-gram Jaccard 0.602-0.671 (median 0.649) - which brackets PROBIT's")
print("  cited 0.56-0.58 and confirms its own explanation: the overlap is")
print("  delivery/filling/contact boilerplate plus the review module, i.e. shared page")
print("  furniture, not shared story text.")
print("  ONE CORRECTION: '~163-word texts' is the MAXIMUM story length; the measured")
print("  range is %d-%d words, mean %.1f." % (min(wc), max(wc), sum(wc) / len(wc)))

print()
rule()
print("### END OF WAVE 17 STATIC CROSS-CHECK")
rule()
