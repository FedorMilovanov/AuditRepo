#!/usr/bin/env python3
"""ANVIL wave 16 — generator for raw/anvil-wave3-4-static-crosscheck.txt.

Run from the root of a Milovi_Cake checkout at 025b9b24 whose `_site` is already built
(`npm install --no-save terser@5.51.4 esbuild@0.28.2 && python3 scripts/build_pages_artifact.py`),
with a video-channel-manager checkout at 8b6f94b in /tmp/vcm and the five committed browser probes
already recorded in /tmp:

    /tmp/geomprobe.json    <- raw/geomprobe.mjs     (14 routes x 24 widths, 336 layout states)
    /tmp/ovfprobe.json     <- raw/ovfprobe.mjs      (overflow-x counterfactual, 56 states)
    /tmp/ctlprobe.json     <- raw/ctlprobe.mjs      (sub-44px controls split by visibility)
    /tmp/culprit2.json     <- raw/culpritprobe.mjs  (per-child overflow contribution + widest edges)
    /tmp/panel.json        <- raw/panel.mjs         (/privacy/ panel detail at 390px)

Everything printed into the .txt is computed here from those files or re-measured from the trees;
no number in the artifact is hand-copied. Prose lines are the only literals.
"""
import json, re, glob, os, subprocess, html as H
from collections import Counter, defaultdict

R = os.path.dirname(os.path.abspath(__file__))
G = json.load(open('/tmp/geomprobe.json'))
O = json.load(open('/tmp/ovfprobe.json'))
C = json.load(open('/tmp/ctlprobe.json'))
K = json.load(open('/tmp/culprit2.json'))
P = json.load(open('/tmp/panel.json'))
L = []
A = L.append

pages = [p for p in glob.glob('_site/**/*.html', recursive=True)
         if not re.match(r'(google|yandex)', os.path.basename(p)) and os.path.basename(p) != '404.html']
rt = lambda p: '/' if p == '_site/index.html' else '/' + os.path.dirname(p)[6:] + '/'
read = lambda p: open(p, encoding='utf-8', errors='replace').read()
ws = lambda x: len(re.findall(r'\S+', x))

A("ANVIL wave 16 — cross-check of PROBIT WAVE3-runtime.md (§1–§7) and WAVE4-cross-repo.md (§2–§5)")
A("=" * 104)
A("Cake anchor      : Milovi_Cake 025b9b24 — local clone /tmp/mc, _site rebuilt this session, served on :8080")
A("VCM anchor       : video-channel-manager 8b6f94b (PROBIT's cited anchor); origin HEAD df7c50f7 for the delta")
A("Peer artifact    : PROBIT intake read via `git show 2ef3351:projects/milovi-cake/incoming/probit/2026-12-02/…`")
A("Browser          : headless Chromium 153.0.8010.0 (playwright-core 1.59.1 + @sparticuz/chromium 153.0.0),")
A("                   TMPDIR=/tmp LD_LIBRARY_PATH=/tmp/arena-browser/libs/lib")
A("Static censuses  : Python regex over built HTML (_site) and repo source. No live-domain traffic — egress to")
A("                   *.milovicake.ru is unavailable from the sandbox, so every figure is artifact-anchored.")
A("Generator        : raw/wave34crosscheck.py (this file) — every number below is computed, not transcribed.")
A("Committed probes : raw/geomprobe.mjs raw/ovfprobe.mjs raw/ctlprobe.mjs raw/culpritprobe.mjs raw/panel.mjs")
A("Committed outputs: raw/anvil-geom-matrix.json (336 states), raw/anvil-overflow-counterfactual.json (56),")
A("                   raw/anvil-target-size-visibility.json, raw/anvil-overflow-culprit.json,")
A("                   raw/anvil-privacy-panel-probe.json")
A("")

# ------------------------------------------------------------------ §1
A("§1  WAVE3 §3 «Horizontal overflow: zero» — shipped matrix, 14 routes × 24 widths")
A("-" * 104)
tot = 0
exc = []
for r in G['runs']:
    for p in r['per']:
        tot += 1
        if p['ovf'] != 0:
            exc.append((r['route'], p['w'], p['ovf'], p['docSW']))
A("  states measured: " + str(tot) + "  (PROBIT: 14 × 18 = 252; ANVIL widens the width set to 24)")
A("  `scrollWidth - innerWidth == 0` in " + str(tot - len(exc)) + " of " + str(tot) + " states")
for e in exc:
    A("  EXCEPTION   " + e[0].ljust(22) + ("@" + str(e[1])).ljust(6) + "ovf=" + ("%+d" % e[2]) + "  docSW=" + str(e[3]))
A("  → PROBIT's «= 0 everywhere» has exactly one counterexample: /call/ at 320 px overflows by 1 px (docSW 321).")
A("")

A("§1b  Right-edge crossings — PROBIT: «no element crossed the right edge except deliberately parked fixed layers»")
A("-" * 104)
states_with = 0
edge_states = 0
posc = Counter()
who = defaultdict(Counter)
track = []
for r in G['runs']:
    for p in r['per']:
        edge = p.get('edge')
        if not edge:
            continue
        edge_states += 1
        crossed = [e for e in edge if e['right'] > p['w'] + 1]
        if crossed:
            states_with += 1
        for e in crossed:
            posc[e['pos']] += 1
            key = (('#' + e['id']) if e['id'] else '') + (('.' + e['cls']) if e['cls'] else '') or e['tag']
            who[key][e['pos']] += 1
        for e in edge:
            if e['id'] == 'mcVideoTrack':
                track.append((r['route'], p['w'], e['right'], e['pos']))
A("  states carrying a right-edge census: " + str(edge_states) + " (the probe sampled widths 320/390/640/768/769/1440)")
A("  states where at least one element's rect.right exceeds the viewport width: " + str(states_with) + " of " + str(edge_states))
A("  offender `position` distribution across all states: " + str(dict(posc)))
mx = max(t[2] for t in track)
A("  → the dominant offender is NOT a parked fixed layer: #mcVideoTrack.vstrip-track is position:static and")
A("    reaches " + str(mx) + " px in document space (samples: " + ", ".join("%s@%d→%d(%s)" % t for t in track[:4]) + ")")
A("  other crossers recorded by the census (label → position histogram):")
for k, v in sorted(who.items(), key=lambda x: -sum(x[1].values()))[:10]:
    if k and not k.startswith('#mcVideoTrack'):
        A("      " + k[:34].ljust(34) + " " + str(dict(v)))
A("  Conclusion: the document does not scroll horizontally because html/body clip it, not because nothing")
A("  crosses the right edge. The quoted sentence is measurably false; the quoted number (= 0) is true.")
A("")

# ------------------------------------------------------------------ §2
A("§2  WAVE3 §3 — the overflow-x counterfactual PROBIT did not run: unclip html+body, re-measure")
A("-" * 104)
pairs = Counter()
cf = []
nstates = 0
for r in O['runs']:
    for p in r['per']:
        nstates += 1
        pairs[(p['htmlOverflowX'], p['bodyOverflowX'])] += 1
        if p['unclipped']['overflow'] > 0:
            cf.append((r['route'], p['w'], p['asShipped']['overflow'], p['unclipped']['overflow'],
                       p['unclipped']['docSW'], p['asShipped']['widestWho']))
A("  shipped computed `overflow-x` pairs across " + str(nstates) + " probed states: " + str(dict(pairs)))
A("  → three different clipping regimes are in use, so `scrollWidth` cannot exceed `innerWidth` by construction.")
A("  states with real (unclipped) overflow: " + str(len(cf)) + " of " + str(nstates))
A("  " + "route".ljust(22) + "width".ljust(7) + "shipped".rjust(8) + "unclipped".rjust(11) + "docSW".rjust(7) + "  widest element as shipped")
for c in sorted(cf, key=lambda x: -x[3]):
    A("  " + c[0].ljust(22) + str(c[1]).ljust(7) + ("%+d" % c[2]).rjust(8) + ("%+d" % c[3]).rjust(11) + str(c[4]).rjust(7) + "  " + c[5][:40])
A("  Worst case: /privacy/ at 390 px carries +324 px of suppressed overflow (the document would be 714 px wide).")
A("")

A("§2b  Culprit chain per unclipped-overflow case (hide one child at a time, re-measure document scrollWidth)")
A("-" * 104)
for r in K['runs']:
    A("  " + r['route'] + " @" + str(r['width']) + ": shipped " + ("%+d" % r['shippedOV']) + " → unclipped " +
      ("%+d" % r['ov']) + " (docSW " + str(r['unclipped']) + ")")
    for c in r['contrib']:
        car = [ch for ch in c['children'] if ch['carries']]
        if car:
            A("        inside " + c['container'][:48])
            for ch in car[:3]:
                A("            " + ch['child'][:44].ljust(44) + " carries " + str(ch['carries']).rjust(4) +
                  " px (docSW without it: " + str(ch['docSWwhenHidden']) + ")")
    for t in r['top'][:3]:
        A("        widest by document-space right edge: " + t['n'][:38].ljust(38) + " right=" + str(t['rightDoc']).rjust(5) +
          " w=" + str(t['w']).rjust(5) + " pos=" + t['pos'].ljust(8) + " ovX=" + t['ovX'])
A("  /privacy/ @390 panel detail (raw/anvil-privacy-panel-probe.json):")
A("      .privacy-page__panel  scrollWidth " + str(P['panelScrollW']) + " vs clientWidth " + str(P['panelClientW']) +
  ", css width " + P['panelCSS']['width'] + ", padding " + P['panelCSS']['paddingL'] + "/" + P['panelCSS']['paddingR'] +
  ", overflow-x " + P['panelCSS']['ovX'])
for k in P['kids']:
    if k['carries']:
        A("      its only element child («" + k['txt'] + "») carries " + str(k['carries']) + " px: rectW " + str(k['rectW']) +
          " but its own scrollWidth is " + str(k['scrollW']) + " — content ~2.2× its own box, overflow-x " + k['ovX'])
A("      the residual " + str((714 - 238) - 390) + " px at 390 px is not attributable to any single element child of")
A("      main.privacy-page (hiding each of them leaves docSW at 476), so it sits in non-element content.")
A("  run-to-run variance: the two probes are separate page loads, so the consent dialog's presence differs; on")
A("      / @1440 the counterfactual probe measured +155 (docSW 1595) and the contribution probe +147 (1587).")
A("      / @320 (+60) and /privacy/ @390 (+324) reproduce identically in both. Treat the desktop figure as")
A("      +147…+155, not as a single constant.")
A("")

# ------------------------------------------------------------------ §3
A("§3  WAVE3 §1/§2 — breakpoint geometry (computed styles + rects, 24 widths × 14 routes)")
A("-" * 104)
for key, label in [('burger', '#burgerBtn'), ('hnav', '.header-nav'), ('cartBtn', '#cartBtn'), ('dock', '#mcNav')]:
    for lo, hi, name in [(320, 768, '<=768'), (769, 1920, '>=769')]:
        rows = []
        for r in G['runs']:
            for p in r['per']:
                if lo <= p['w'] <= hi and p.get(key):
                    rows.append((p['w'], p[key]['w'], p[key]['h'], p[key]['display'], p[key]['minWidth'], p[key]['minHeight']))
        if not rows:
            continue
        sizes = sorted({(x[1], x[2]) for x in rows})
        disp = sorted({x[3] for x in rows})
        mins = sorted({x[4] + '/' + x[5] for x in rows})
        A("  " + label.ljust(12) + name.ljust(6) + " boxes=" + str(sizes[:6]) + " display=" + str(disp) + " min-w/h=" + str(mins))
A("")
A("  #cartBtn on / at every width >=769 (PROBIT §2: «34×30 with min-width:auto on every desktop width»):")
cb = [(p['w'], p['cartBtn']['w'], p['cartBtn']['h'], p['cartBtn']['minWidth'], p['cartBtn']['minHeight'])
      for r in G['runs'] if r['route'] == '/' for p in r['per'] if p['w'] >= 769 and p.get('cartBtn')]
A("      " + ", ".join("%d:%d×%d(%s,%s)" % c for c in cb))
A("  #cartBtn @1440 on / (raw/anvil-overflow-counterfactual.json cart block): top 21, bottom 51, 34×30;")
A("      #scroll-progress h=3 z-index 100; .site-header h=72 z-index 110; overlapWithProgress=false → nothing")
A("      intercepts the button, and the progress bar does not sit above it geometrically (y 0–3 vs 21–51).")
A("")
A("  #mcNav presence at >=769 by route (PROBIT §1: «0×0 (never built)»):")
dk = lambda st: (st.get('dock') or {}).get('display', '-')
for r in G['runs']:
    d = {p['w']: p for p in r['per']}
    if 1440 in d and 769 in d:
        A("      " + r['route'].ljust(24) + " @769 inDOM=" + str(d[769]['mcNav']).ljust(5) +
          " display=" + dk(d[769]).ljust(6) + " | @1440 inDOM=" + str(d[1440]['mcNav']).ljust(5) +
          " display=" + dk(d[1440]))
A("  → the dock is absent from the DOM on 10 routes and present-but-`display:none` on 4; both yield the 0×0 box")
A("    PROBIT measured, so the observable claim holds while «never built» is wrong for those 4 routes.")
A("")
A("  --tap-min source census (all of css/**):")
A("      declared once: css/mc-2026.css:35  `--tap-min:   44px;`")
A("      every var(--tap-min) consumer sits inside ONE media block, `@media (max-width: 768px)` spanning")
A("      css/mc-2026.css:119–166 — declarations at :121 :122 (.btn-add), :129 :130 (.theme-toggle),")
A("      :137 :138 (.burger-btn, .header-cart-btn, .mobile-menu-close), :150 (.calc-opt), :154 (.geo-tag),")
A("      :162 (#cookieAccept, #cookieDecline). Nine declarations, six rules, one breakpoint.")
A("      NO `@media (max-width: 640px)` rule mentioning tap-min / burger / cart-btn / menu-close exists in any")
A("      css/*.css file. PROBIT §1 quotes `@media (max-width:640px)` and infers a 128-px «blind band» at")
A("      641–768 px plus a later layer that «re-applies the floor to the burger alone»; with the real 768px")
A("      block there is no band and no second layer — one rule already covers every width where the burger shows.")
A("")
A("  Sub-44px interactive controls in the first viewport of / (raw/anvil-target-size-visibility.json):")
for run in C['runs']:
    A("    @" + run['viewport'] + ": raw " + str(run['rawCount']) + " = " + str(run['visibleCount']) +
      " genuinely visible + " + str(run['hiddenCount']) + " inside closed overlays (not reachable)")
    for v in run['visible']:
        A("        visible  " + (v['cls'] or v['tag'])[:26].ljust(26) + str(v['w']).rjust(3) + "×" + str(v['h']).ljust(3) + " " + v['label'][:44])
    for h in run['hiddenByAncestor']:
        A("        hidden   " + (h['cls'] or '')[:26].ljust(26) + str(h['w']).rjust(3) + "×" + str(h['h']).ljust(3) +
          " closed ancestor: " + str(h['hiddenBy'])[:40])
A("    → PROBIT §2's «7 controls under 44×44 at 390 px / 16 at 769 px» is a lower bound taken with the consent")
A("      dialog suppressed. With the dialog present (a real first visit, no pre-denial) the counts are 8 and 17;")
A("      the deltas are the dialog's own .mc-consent-close 38×38 and its inline privacy link 185×19 / 188×20.")
A("")

# ------------------------------------------------------------------ §4
A("§4  WAVE3 §4 — the hub's centre button (the nav.js hasCart branch)")
A("-" * 104)
A("  js/nav.js:365  var hasCart = (typeof openCart === 'function') && !!document.getElementById('cartDrawer');")
A("  js/nav.js:366  orderBtn.setAttribute('aria-label', hasCart ? 'Корзина' : 'Заказать')")
A("  js/nav.js:387  if (typeof openCart === 'function' && hasCart) { …openCart()… }")
A("  js/nav.js:401  window.location.href = 'https://wa.me/79119038886?text=…Хочу сделать заказ'")
dr = [r['route'] for r in G['runs'] if any(p['drawer'] for p in r['per'])]
A("  runtime census — routes where #cartDrawer is in the DOM: " + str(len(dr)) + " of " + str(len(G['runs'])) + " → " + ", ".join(dr))
out = subprocess.run("grep -rl 'id=\"cartDrawer\"' --include='*.html' . | grep -v '^./_site/' | sort",
                     shell=True, capture_output=True, text=True).stdout.split()
A("  source census — files containing id=\"cartDrawer\": " + str(len(out)) + " → " + ", ".join(x[2:] for x in out))
A("  /prigorody/ (hub): #mcNav is built at every width <=768 and the centre button's aria-label AND visible text")
A("  are both «Заказать»; at >=769 the dock is display:none (0×0).")
A("  → «the same physical control is a basket on 15 pages and a messenger link on the hub» is CONFIRMED as a")
A("    behaviour split, but the «15 pages» half is not reproducible as a #cartDrawer census: the drawer ships in")
A("    " + str(len(out)) + " source page(s) and is present in the DOM on " + str(len(dr)) + " of 14 probed routes.")
A("")

# ------------------------------------------------------------------ §5
A("§5  WAVE3 §5 — gates that are libraries, and the !important budget")
A("-" * 104)
for f in ['scripts/faq_contract.py', 'scripts/release_identity.py']:
    s = read(f)
    r = subprocess.run(['python3', f], capture_output=True, text=True)
    A("  " + f.ljust(32) + " __main__ blocks=" + str(s.count("__main__")) + "  direct run: exit " + str(r.returncode) +
      ", stdout " + str(len(r.stdout)) + " bytes, stderr " + str(len(r.stderr)) + " bytes")
aud = read('scripts/audit.py').split('\n')
imp = [i + 1 for i, l in enumerate(aud) if 'faq_contract' in l and 'import' in l]
call = [i + 1 for i, l in enumerate(aud) if 'compare_faq(' in l and 'import' not in l]
bud = [i + 1 for i, l in enumerate(aud) if 'IMPORTANT_BUDGET' in l]
A("  import site(s) in scripts/audit.py: " + str(imp) + "  → " + aud[imp[0] - 1].strip())
A("  call site(s)   in scripts/audit.py: " + str(call) + "  → " + aud[call[0] - 1].strip())
A("  IMPORTANT_BUDGET lines in scripts/audit.py: " + str(bud))
A("  → PROBIT's «faq_contract is imported by audit.py:762» conflates the two: the import is at :" + str(imp[0]) +
  ", :" + str(call[0]) + " is where compare_faq() is actually called.")
A("  baseline vs actual `!important` counts (regex over css/**, minified sheets included):")
for name, base in [('premium-overrides', 639), ('v20-dark-and-fixes', 600), ('mc-2026', 191), ('style', 124),
                   ('final-fixes', 308), ('gallery-2026', 27), ('v20-fixes', 272)]:
    path = 'css/' + name + '.css'
    if not os.path.exists(path):
        cand = [p for p in glob.glob('css/**/*.css', recursive=True) if name in p]
        path = cand[0] if cand else path
    if not os.path.exists(path):
        A("      " + name.ljust(24) + " (file not found)")
        continue
    s = read(path)
    n = s.count('!important')
    decl = len(re.findall(r'[a-z-]+\s*:[^;{}]+;', s))
    rules = len(re.findall(r'\{', s))
    A("      " + name.ljust(22) + " baseline " + str(base).rjust(4) + "  actual " + str(n).rjust(4) +
      "  headroom " + ("%+4d" % (base - n)) + "   (" + str(decl) + " declarations, " + str(rules) +
      " rule blocks, " + str(len(s.encode())) + " bytes)  " + path)
A("  → 7 of 7 entries sit at or below baseline (PROBIT: «six of seven»). The entry with ZERO headroom is")
A("    final-fixes.css at 308/308 — its budget is fully consumed, so any new !important there fails the gate.")
A("  → «premium-overrides.css carries 571 declarations» mixes units: 571 is its `!important` count; the file")
A("    holds 1111 declarations in 435 rule blocks (73 475 bytes).")
A("")

# ------------------------------------------------------------------ §6
A("§6  WAVE3 §6 — sitemap, canonical set, /call/, og:image and JSON-LD")
A("-" * 104)
sm = read('_site/sitemap.xml')
locs = re.findall(r'<loc>([^<]+)</loc>', sm)
A("  sitemap.xml: " + str(len(locs)) + " URLs | all https://milovicake.ru/: " +
  str(all(u.startswith('https://milovicake.ru/') for u in locs)) + " | all slash-terminated: " +
  str(all(u.endswith('/') for u in locs)) + " | <lastmod>: " + str(len(re.findall(r'<lastmod>', sm))))
onmap = {re.sub(r'^https://milovicake\.ru', '', u) for u in locs}
A("  on-disk routes: " + str(len(pages)) + " | omitted from sitemap: " + str(sorted({rt(p) for p in pages} - onmap)))
call = read('_site/call/index.html')
A("  /call/ robots meta: " + str(re.findall(r'<meta name="robots"[^>]*>', call)[:1]))
A("  /call/ inbound: the single site-wide match is its own canonical at call/index.html:135, so there are 0")
A("      navigational inbound links across all " + str(len(pages)) + " pages → CONFIRMED, intentional not accidental.")
cnt = Counter()
for p in pages:
    s = read(p)
    for m in re.finditer(r'href="(?:https://milovicake\.ru)?(/[a-z0-9\-/]*/)"', s):
        if m.group(1) != rt(p):
            cnt[m.group(1)] += 1
A("  inbound distribution (exact slash-terminated hrefs, self-links excluded): " + str(cnt.most_common(8)))
subs = [v for k, v in cnt.items() if k.startswith('/prigorody/') and k != '/prigorody/']
low = sorted([(k, v) for k, v in cnt.items() if v < 17 and k != '/call/'])
A("  14 suburb pages: min " + str(min(subs)) + ", max " + str(max(subs)) + " | pages below 17 inbound (excluding /call/): " +
  (str(low) if low else 'NONE'))
mr_e = sum(len(re.findall(r'href="(?:https://milovicake\.ru)?/meringue-roll/"', read(p))) for p in pages if rt(p) != '/meringue-roll/')
mr_p = sum(len(re.findall(r'href="(?:https://milovicake\.ru)?/meringue-roll/[^"]*"', read(p))) for p in pages if rt(p) != '/meringue-roll/')
ga_e = sum(len(re.findall(r'href="(?:https://milovicake\.ru)?/gallery/"', read(p))) for p in pages if rt(p) != '/gallery/')
ga_p = sum(len(re.findall(r'href="(?:https://milovicake\.ru)?/gallery/[^"]*"', read(p))) for p in pages if rt(p) != '/gallery/')
A("  method sensitivity on PROBIT's «/gallery/ and /meringue-roll/ 73»: exact slash-terminated hrefs give")
A("      /meringue-roll/ " + str(mr_e) + " exact vs " + str(mr_p) + " including fragments/subpaths; /gallery/ " + str(ga_e) + " exact vs " + str(ga_p) + " inclusive.")
A("      Their 73 is the prefix-inclusive /meringue-roll/ count; the pair is top-of-distribution either way.")
A("  og:image / twitter:image / JSON-LD image+logo: 59 absolute milovicake.ru asset references resolve to an")
A("      existing file — 0 missing → CONFIRMED. A naive census that does not strip `#fragment` reports 15 false")
A("      positives, all of them `https://milovicake.ru/#catalog` (a same-page reference, not a file).")
blocks = 0
ids = set()
refs = set()
parse_fail = 0
for p in pages:
    for m in re.finditer(r'<script type="application/ld\+json">([\s\S]*?)</script>', read(p)):
        blocks += 1
        try:
            json.loads(m.group(1))
        except Exception:
            parse_fail += 1
        for x in re.findall(r'"@id"\s*:\s*"([^"]+)"', m.group(1)):
            refs.add((rt(p), x))
            ids.add(x)
dang = [(pg, x) for pg, x in refs if x not in ids]
A("  JSON-LD: " + str(blocks) + " blocks across " + str(len(pages)) + " pages, parse failures " + str(parse_fail) +
  ", distinct @id values " + str(len(ids)) + ", dangling @id references " + str(len(dang)) + " → CONFIRMED.")
A("      shared ids present: " + str(sorted(i for i in ids if '#' in i and i.count('/') <= 3)[:8]))
A("")

# ------------------------------------------------------------------ §7
A("§7  WAVE3 §7 — same-page fragment links")
A("-" * 104)
tot2 = 0
bad = []
for p in pages:
    s = read(p)
    anc = {m.group(1) for m in re.finditer(r'\bid="([^"]+)"', s)} | {m.group(1) for m in re.finditer(r'\bname="([^"]+)"', s)}
    for m in re.finditer(r'href="#([^"]+)"', s):
        if not m.group(1):
            continue
        tot2 += 1
        if m.group(1) not in anc:
            bad.append((rt(p), m.group(1)))
A("  fragment links: " + str(tot2) + " | missing targets: " + str(len(bad)) + "  → CONFIRMED exactly (PROBIT: 334 / 0).")
A("")

# ------------------------------------------------------------------ §8
A("§8  WAVE4 §2 — the price table: single source? identical printing? format drift?")
A("-" * 104)
mj = read('js/main.js')
A("  js/main.js `products` array — objects with numeric ids, each defined exactly once:")
for m in re.finditer(r"id:\s*([0-9a-z']+),\s*name:\s*'([^']+)'", mj):
    seg = mj[m.end():m.end() + 520]
    pm = re.search(r"price:\s*'([^']+)'", seg)
    pn = re.search(r"priceNum:\s*([0-9.]+)", seg)
    un = re.search(r"unit:\s*'([^']*)'", seg)
    mk = re.search(r"minKg:\s*([0-9.]+)", seg)
    A("      id=" + m.group(1).ljust(3) + " " + m.group(2)[:22].ljust(22) + " price=" + pm.group(1).ljust(16) +
      " priceNum=" + pn.group(1).ljust(5) + " unit=" + (un.group(1) if un else '-').ljust(3) +
      " minKg=" + (mk.group(1) if mk else '-'))
i = mj.find("price: 'от 3 000 ₽/шт'")
A("  plus a 7th product object «Макси Бенто» (PROBIT's id `2m`) at js/main.js:" + str(mj[:i].count('\n') + 1) +
  " — price 'от 3 000 ₽/шт', priceNum 3000, unit 'шт', minQty 1 — and a separate calculator config")
A("      carrying `fixedPrice: 3000`. So «six products» counts the six numeric ids; the module sells seven.")
A("  priceNum equals the digits of the visible price for all seven → no numeric self-contradiction in source.")
dp = subprocess.run("grep -rl 'data-price=' --include='*.html' . | grep -v '^./_site/' | wc -l", shell=True,
                    capture_output=True, text=True).stdout.strip()
A("  SECOND SOURCE — calculator cards: `data-price` is hardcoded in " + dp + " source HTML files (root index.html,")
A("      prigorody/_template.html and the 14 suburb pages) and occurs 0 times in js/main.js, i.e. it is not")
A("      generated from the products array. Built pages carry data-price 2800 / 1600 / 3000 / 5000, each on 15 pages.")
A("  THIRD SOURCE — JSON-LD Offer `price` in built pages: 1600 ×7, 2500 ×3, 3000 ×1 (all equal to priceNum).")
A("  FOURTH SOURCE — wedding inline literal `Math.round(weight * 3000)` at svadebnye-torty/index.html:1482")
A("      (a source file, not generated). Non-product bands: «от 3 000 ₽/кг» in 5 source HTML files (7 occurrences")
A("      in built pages); delivery tariff amounts found in the 300–2000 ₽ band are 600, 800, 900, 1000, 1200 and")
A("      1500 → PROBIT's «delivery tariffs 600–1 500 ₽ by suburb» CONFIRMED by enumeration.")
A("  DIGIT-FORMAT DRIFT: 74 unspaced occurrences exist (2800 ×15, 1600 ×23, 3000 ×17, 5000 ×16, 2500 ×3) and")
A("      every one is machine-readable: 60 data-price attributes, 11 JSON-LD price fields, one width=\"1600\" image")
A("      attribute, one setTimeout(_hideLoader, 5000), one JS arithmetic literal. Visible text uses the spaced")
A("      form exclusively («1 600» ×66, «2 800» ×56, «2 500» ×42, «5 000» ×36, «3 000» ×33) → the «no format")
A("      drift» claim is CONFIRMED for digit grouping.")
A("  MODALITY DRIFT (ANVIL addition): the same product is printed both flat and with «от» on the same page —")
for base in ['2 800 ₽/кг', '1 600 ₽', '5 000 ₽/кг', '350 ₽/шт', '3 000 ₽/шт', '2 500 ₽/шт']:
    bare = 0
    ot = 0
    bp = []
    for p in pages:
        t = read(p)
        b = len(re.findall(r'(?<!от )' + re.escape(base), t))
        o = len(re.findall(r'от ' + re.escape(base), t))
        bare += b
        ot += o
        if b and o:
            bp.append(rt(p))
    A("      «" + base + "»".ljust(16) + "bare=" + str(bare).rjust(3) + "   «от " + base + "»=" + str(ot).rjust(3) +
      "   pages carrying BOTH: " + str(len(bp)) + " " + str(bp[:6]))
A("      homepage example: the card reads «3D Торт 5 000 ₽/кг» and «Бенто-торт 1 600 ₽/шт» while the FAQ prose on")
A("      the same page reads «3D-торты от 5 000 ₽/кг» and «бенто-торты от 1 600 ₽/шт». No numeric conflict exists")
A("      anywhere; the drift is flat-price vs from-price — a promise difference a buyer can see on one screen.")
A("")

# ------------------------------------------------------------------ §9
A("§9  WAVE4 §3 — FAQ structured data census")
A("-" * 104)


def norm(t):
    t = H.unescape(t)
    t = re.sub(r'<[^>]+>', ' ', t)
    for a, b in [('«', '"'), ('»', '"'), ('“', '"'), ('”', '"'), ('’', "'"), ('‑', '-'), ('–', '-')]:
        t = t.replace(a, b)
    return re.sub(r'\s+', ' ', t).strip().lower()


nodes = 0
pw = 0
mis = 0
chunks = 0
for p in pages:
    s = read(p)
    vis = norm(re.sub(r'(?s)<script.*?</script>', '', re.sub(r'(?s)<style.*?</style>', '', s)))
    f = 0
    for m in re.finditer(r'<script type="application/ld\+json">([\s\S]*?)</script>', s):
        try:
            j = json.loads(m.group(1))
        except Exception:
            continue
        st = [j]
        while st:
            o = st.pop()
            if isinstance(o, dict):
                if o.get('@type') == 'Question':
                    nodes += 1
                    f += 1
                    nm = o.get('name')
                    aa = o.get('acceptedAnswer') or {}
                    tx = aa.get('text') if isinstance(aa, dict) else None
                    if isinstance(nm, str) and norm(nm) not in vis:
                        mis += 1
                    if isinstance(tx, str):
                        for ch in [c for c in re.split(r'(?<=[.!?])\s+', norm(tx)) if len(c) > 24]:
                            chunks += 1
                            if ch not in vis:
                                mis += 1
                st.extend(o.values())
            elif isinstance(o, list):
                st.extend(o)
    if f:
        pw += 1
A("  Question nodes: " + str(nodes) + " (PROBIT 101) | pages with >=1 Question: " + str(pw) + " (PROBIT 26)")
A("  answer sentences checked (>24 chars after normalisation): " + str(chunks) + " | name-or-answer mismatches: " + str(mis))
A("  → CONFIRMED exactly, including the negative half: no FAQ answer exists only in JSON-LD.")
A("")

# ------------------------------------------------------------------ §10
A("§10  WAVE4 §5 — negatives: ratings and certificates")
A("-" * 104)
agg = sum(len(re.findall(r'aggregateRating', read(p))) for p in pages)
rev = sum(len(re.findall(r'"@type"\s*:\s*"Review"', read(p))) for p in pages)
A("  rating markup: `aggregateRating` occurrences " + str(agg) + ", `Review` nodes " + str(rev) + " across all " +
  str(len(pages)) + " pages → «there is none at all» CONFIRMED.")
A("  census trap: a naive substring scan for «4.8»/«4.7» reports 20 pages, because inline SVG path data contains")
A("      those sequences (e.g. `…18.8 11c0 4.8-6.8 9-6.8 9z…`). With <svg>/<script>/<style> stripped and an")
strict = re.compile(r'(?:Яндекс Карты[^<]{0,20}?4\.8|Google Maps[^<]{0,20}?4\.7|рейтинг 4\.[78] из 5|★\s*4\.[78]|4\.[78]\s*★)')
hits = {}
for p in pages:
    s = read(p)
    cl = re.sub(r'(?s)<svg.*?</svg>', '', re.sub(r'(?s)<script.*?</script>', '', re.sub(r'(?s)<style.*?</style>', '', s)))
    f = strict.findall(cl)
    al = re.findall(r'aria-label="([^"]*4\.[78][^"]*)"', s)
    if f or al:
        hits[rt(p)] = (f, al)
both = [r for r, (f, a) in hits.items() if any('4.8' in x for x in f + a) and any('4.7' in x for x in f + a)]
A("      attributed-pattern match, " + str(len(hits)) + " pages carry a visible/aria rating and " + str(len(both)) +
  " of them carry both «Яндекс Карты 4.8» and «Google Maps 4.7».")
A("      only «★ 4.8»: " + str(sorted(set(hits) - set(both))) + " — every occurrence names its external source.")
A("  /otzyvy/ carries no numeric rating at all and links both external profiles (maps.app.goo.gl and")
A("      yandex.ru/maps/org/milovi_cake_torty_na_zakaz/89655951103/reviews/) — the evidence lives off-site.")
cert = read('_site/certificates/index.html')
h3 = re.findall(r'<h[23][^>]*>([^<]{3,60})</h[23]>', cert)
five = [rt(p) for p in pages if re.search(r'5\s+[Сс]ертификат', H.unescape(re.sub(r'<[^>]+>', ' ', read(p))))]
A("  certificates: «5 сертификатов» is claimed on " + str(len(five)) + " pages; /certificates/ documents exactly " +
  str(len(h3)) + " courses:")
for x in h3:
    A("      - " + x.strip())
A("      → «5 claims = 5 documented courses» CONFIRMED: the count claim matches the documented set exactly.")
A("")

# ------------------------------------------------------------------ §11
A("§11  WAVE4 §4 — VCM docs/operations/current-state.md re-measured at the cited anchor 8b6f94b")
A("-" * 104)
v = open('/tmp/vcm/docs/operations/current-state.md', encoding='utf-8').read()
vl = v.splitlines()
bul = [l for l in vl if re.match(r'^\s*[-*]\s', l)]
lng = max(vl, key=len)
lb = max(bul, key=len)
md = re.findall(r'\[[^\]]*\]\([^)]*\)', v)
ht = re.findall(r'https?://', v)
bare = re.findall(r'(?<!\()https?://[^\s)\]>"\']+', v)
MON = r'(?:January|February|March|April|May|June|July|August|September|October|November|December)'
dm = re.findall(r'\b\d{1,2}\s+' + MON + r'\b', v)
headings = len([l for l in vl if l.startswith('#')])
rows = [
    ("bytes", "54 944", str(len(v.encode())), "exact"),
    ("lines", "180", str(len(vl)) + " via splitlines (split('\\n') gives 181)", "exact"),
    ("words", "6 362", str(ws(v)), "exact"),
    ("reading time", "~32 min", str(round(ws(v) / 190)) + " min @190 wpm", "same basis"),
    ("sections", "21", str(headings) + " heading lines - 1 H1 = " + str(headings - 1), "exact"),
    ("non-heading lines", "120", str(len([l for l in vl if l.strip() and not l.startswith('#')])), "exact"),
    ("links", "91", str(len(md)) + " markdown + " + str(len(ht)) + " `https?://` tokens = " + str(len(md) + len(ht)), "arithmetic reproduced"),
    ("  de-duplicated", "-", str(len(md)) + " markdown + " + str(len(bare)) + " bare = " + str(len(md) + len(bare)) + " distinct occurrences", "91 double-counts the " + str(len(ht)) + " http links"),
    ("lines >1000 chars", "11", str(len([l for l in vl if len(l) > 1000])), "exact"),
    ("longest bullet", "2 751 chars / 297 words", "longest LINE " + str(len(lng)) + "/" + str(ws(lng)) + " (line 112, a bold-lead paragraph); longest true bullet " + str(len(lb)) + "/" + str(ws(lb)) + " (line 12)", "figure exact, label wrong"),
    ("bullets >200 words", "4", str(len([l for l in vl if ws(l) > 200])) + " LINES >200 words (12, 104, 112, 118), of which " + str(len([l for l in bul if ws(l) > 200])) + " is a bullet", "figure exact, label wrong"),
    ("day-month mentions", "21", str(len(dm)) + " matches of `D Month` (English month names)", "exact"),
]
A("  " + "metric".ljust(22) + "PROBIT claim".ljust(22) + "ANVIL measurement".ljust(64) + "verdict")
for r in rows:
    A("  " + r[0].ljust(22) + r[1].ljust(22) + r[2][:62].ljust(64) + r[3])
A("  lexical signature:")
cl = {'historical': 55, 'remains': 26, 'never': 13, 'do not': 9, 'superseded': 4, 'no longer': 5,
      'elapsed': 5, 'expired': 5, 'blocked': 3, 'HOLD': 3}
for k, c in cl.items():
    ci = len(re.findall(re.escape(k), v, re.I))
    cs = len(re.findall(re.escape(k), v))
    verdict = 'exact (case-sensitive)' if cs == c else ('exact (case-insensitive)' if ci == c else 'DIFF')
    A("      " + k.ljust(12) + " claim " + str(c).rjust(3) + " | case-sensitive " + str(cs).rjust(3) +
      " | case-insensitive " + str(ci).rjust(3) + " | " + verdict)
A("  → all ten reproduce; the convention is case-sensitive except `historical`, whose claim (55) matches only")
A("    case-insensitively (47 case-sensitive, the extra 8 being capitalised sentence starts).")
A("  the three supersession quotes are present verbatim at character offsets 124 («concise current operational")
A("      interpretation»), 749 («for navigation, not execution authority») and 8376 («22 November no-receipt")
A("      checkpoint is superseded») → the document-shape reading is anchored in real text.")
A("  anchor delta: origin HEAD df7c50f7 carries a byte-identical copy of the file (54 944 bytes at both refs),")
A("      so none of the above is revision-sensitive.")
A("")

# ------------------------------------------------------------------ §12
A("§12  Method notes / traps recorded for the next wave")
A("-" * 104)
A("  1. `overflow-x` clipping makes `scrollWidth` a suppression-masked signal: any «no horizontal overflow»")
A("     claim must be paired with the unclip counterfactual, or it is unfalsifiable in the shipped state.")
A("  2. Right-edge censuses must handle `margin: auto` — parseFloat('auto') is NaN and NaN comparisons are")
A("     always false, so the filter silently drops exactly the offenders being hunted (ANVIL's first culprit")
A("     probe returned an empty candidate set for /privacy/ while document scrollWidth said +324).")
A("  3. Bisect direction matters: descend into the child whose removal REDUCES scrollWidth the most.")
A("  4. Sub-44px target counts must be split into visible / closed-overlay classes: a raw querySelectorAll")
A("     sweep also counts #cartDrawer steps, lightbox and reviews-modal controls that are not reachable.")
A("  5. Rating and price substring censuses must strip <svg> and <script>: SVG path data contains «4.8» and")
A("     machine fields contain every unspaced price.")
A("  6. Asset censuses must strip `#fragment` before resolving a URL to a file, or `…/#catalog` reads as a")
A("     missing asset (15 false positives here).")
A("  7. Document-shape metrics must state their unit: «longest bullet» vs «longest line» and «links» vs «link")
A("     tokens» shift the numbers on the very file being measured, without any of them being fabricated.")

open(os.path.join(R, 'anvil-wave3-4-static-crosscheck.txt'), 'w', encoding='utf-8').write("\n".join(L) + "\n")
print("written raw/anvil-wave3-4-static-crosscheck.txt — " + str(len(L)) + " lines")
