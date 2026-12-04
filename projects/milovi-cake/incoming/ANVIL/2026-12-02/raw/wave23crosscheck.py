#!/usr/bin/env python3
"""ANVIL wave 23 machine-readable cross-check.

Adjudicates PROBIT WAVE16 / WAVE16b / WAVE17 (landed in PR #647 while ANVIL wave 22 was in
flight) against the SAME anchor they cite, and asserts ANVIL's own three new rows. Every
figure below is recomputed at run time from:

  * the Cake checkout        /tmp/mc  (SOURCE and the built _site)
  * ANVIL's wave-23 witnesses raw/anvil-w23-{theme,rootbg,toggle}.json
  * ANVIL's wave-20 witness   raw/anvil-w20-capacity.json  (the calculator's own price step)
  * PROBIT's own intake text  ../../probit/2026-12-02/WAVE16*.md, WAVE17-verification.md
    so the adjudication cannot drift from the sentences it answers

Determinism: byte-identical on re-run except the two labelled generation-time S0 fields
(this repository's HEAD and dirty count), which cannot include the commit carrying the file.

Run:  python3 wave23crosscheck.py   (writes anvil-wave23-static-crosscheck.txt)
"""
import hashlib, json, os, re, subprocess, sys, glob

HERE = os.path.dirname(os.path.abspath(__file__))
PKG = os.path.abspath(os.path.join(HERE, ".."))
AUDITREPO = os.path.abspath(os.path.join(PKG, "..", "..", "..", ".."))
MC = "/tmp/mc"
PROBIT = os.path.abspath(os.path.join(PKG, "..", "..", "probit", "2026-12-02"))
OUT = os.path.join(HERE, "anvil-wave23-static-crosscheck.txt")

LINES, PASS, FAIL = [], 0, 0
def p(s=""):
    LINES.append(s)
def head(t):
    p(); p("=" * 78); p(t); p("=" * 78)
def asrt(ok, label, detail=""):
    global PASS, FAIL
    if ok:
        PASS += 1; p("  [ok]   %s%s" % (label, (" -- " + detail) if detail else ""))
    else:
        FAIL += 1; p("  [FAIL] %s%s" % (label, (" -- " + detail) if detail else ""))
    return ok

def sha16(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for b in iter(lambda: f.read(65536), b""):
            h.update(b)
    return h.hexdigest()[:16]

def rd(path):
    with open(path, encoding="utf-8", errors="replace") as f:
        return f.read()

def git(repo, *a):
    try:
        return subprocess.run(["git", "-C", repo] + list(a), capture_output=True,
                              text=True, timeout=30).stdout.strip()
    except Exception:
        return ""

def src(*rel):
    return rd(os.path.join(MC, *rel))

# ══════════════════════════════════════════════════════════════════════════════
head("S0  PROVENANCE, ANCHORS AND METHOD")
p("  package directory           : %s" % PKG)
p("  AuditRepo HEAD              : %s" % git(AUDITREPO, "rev-parse", "HEAD"))
p("  AuditRepo dirty files       : %s" % len([x for x in git(AUDITREPO, "status", "--porcelain").splitlines() if x.strip()]))
p("      ^ the two fields above are GENERATION-TIME and are the ONLY non-deterministic ones.")
p("        A file cannot contain the hash of its own commit, and the dirty count includes this")
p("        generator's own output while it is being written. Neither is an evidence anchor; the")
p("        evidence anchor is the Cake checkout below.")
p("  Cake checkout               : %s (%s)" % (MC, "present" if os.path.isdir(MC) else "MISSING"))
p("    HEAD                      : %s" % git(MC, "rev-parse", "HEAD"))
p("    dirty files               : %s" % len([x for x in git(MC, "status", "--porcelain").splitlines() if x.strip()]))
p("    built artifact            : %s (%s)" % (os.path.join(MC, "_site"),
      "present" if os.path.isdir(os.path.join(MC, "_site")) else "MISSING"))
p("  server                      : http://localhost:8080 (local static server, ANVIL-run)")
p("  peer intake adjudicated     : %s" % PROBIT)
p("  viewport / input            : 390x844, isMobile + hasTouch, real CDP touch; Playwright")
p("                                colorScheme emulation for the OS axis; NO mc_theme init script")
p("                                in probe 3, so a stored value there can only come from a click")
W = {}
for n in ("theme", "rootbg", "toggle"):
    fp = os.path.join(HERE, "anvil-w23-%s.json" % n)
    W[n] = json.load(open(fp, encoding="utf-8"))
    p("  witness %-8s              : %s  (%d B, sha256[:16]=%s)" % (
        n, os.path.basename(fp), os.path.getsize(fp), sha16(fp)))
for n in ("theme", "rootbg", "toggle"):
    fp = os.path.join(HERE, "wave23-%s.mjs" % n)
    p("  probe   %-8s              : %s  (%d B, sha256[:16]=%s, node --check run by ANVIL)" % (
        n, os.path.basename(fp), os.path.getsize(fp), sha16(fp)))
W20 = json.load(open(os.path.join(HERE, "anvil-w20-capacity.json"), encoding="utf-8"))
p("  reused witness (wave 20)    : anvil-w20-capacity.json (sha256[:16]=%s)" %
  sha16(os.path.join(HERE, "anvil-w20-capacity.json")))
p("  disclosed environment       : headless Chromium on Linux is not a finger on glass; the")
p("                                browser-chrome half of theme-color is asserted from the DOM and")
p("                                the CSS cascade, never from a photographed device bar.")
p("  wave-22 lib caveat          : wave22-lib.mjs seeded mc_theme=\"light\" into EVERY context, so")
p("                                wave 22 never observed a dark render. Wave 23 uses its own")
p("                                context factories and treats the key as a variable.")

BUILT = sorted(glob.glob(os.path.join(MC, "_site", "**", "*.html"), recursive=True))
def route_of(f):
    rel = os.path.relpath(f, os.path.join(MC, "_site"))
    d = os.path.dirname(rel)
    if os.path.basename(rel) == "index.html":
        return "/" if not d else ("/" + d + "/")
    return "/" + rel
ROUTES = {route_of(f): f for f in BUILT}

# ══════════════════════════════════════════════════════════════════════════════
head("S1  STATIC CENSUS OF THE BUILT ARTIFACT (33 files)")
p("  built html files            : %d" % len(BUILT))
asrt(len(BUILT) == 33, "the built artifact has exactly 33 .html files", str(len(BUILT)))
SRC_HTML = sorted(glob.glob(os.path.join(MC, "**", "*.html"), recursive=True))
SRC_HTML = [f for f in SRC_HTML if "/_site/" not in f and "node_modules" not in f]
asrt(len(SRC_HTML) == 34, "SOURCE has 34 .html files (the 34th is the unbuilt template)", str(len(SRC_HTML)))
asrt(any(os.path.basename(f) == "_template.html" for f in SRC_HTML),
     "the 34th SOURCE file is prigorody/_template.html")
asrt(not any("_template" in f for f in BUILT), "the template is NOT in the built artifact")
BOOT = [f for f in BUILT if "mc_theme" in rd(f)]
asrt(len(BOOT) == 31, "31 of 33 built files carry the mc_theme head bootstrap", str(len(BOOT)))
STUBS = [route_of(f) for f in BUILT if "mc_theme" not in rd(f)]
asrt(set(STUBS) == {"/google7e02f9855e02b89a.html", "/yandex_9bde19424208d2515.html"} or
     all("google" in s or "yandex" in s for s in STUBS) and len(STUBS) == 2,
     "the 2 files without it are the search-engine verification stubs", ", ".join(STUBS))
META = {}
for f in BUILT:
    s = rd(f)
    tot = len(re.findall(r'<meta[^>]+name=["\']theme-color["\']', s))
    med = len(re.findall(r'<meta[^>]+name=["\']theme-color["\'][^>]*media=', s)) + \
          len(re.findall(r'<meta[^>]+media=[^>]*name=["\']theme-color["\']', s))
    META[route_of(f)] = (tot, med)
asrt(all(META[r] == (2, 2) for r in META if META[r][0]),
     "every bootstrapped file has exactly 2 theme-color metas and BOTH are media-scoped")
asrt(sum(1 for r in META if META[r] == (2, 2)) == 31, "31 files, 2 media-scoped metas each", "31")
asrt(all(META[r] == (0, 0) for r in STUBS), "the 2 stubs have no theme-color meta at all")
asrt(not any(t and t != m for (t, m) in META.values()),
     "NO file anywhere has a media-LESS theme-color meta (the selector main.js:32 targets)")
ROOTIN = [route_of(f) for f in BUILT if re.search(r"<html[^>]*style=", rd(f))]
asrt(ROOTIN == ["/prigorody/"], "exactly one built file carries an inline style on <html>",
     ", ".join(ROOTIN))
asrt('<html lang="ru" style="background:#f5f0e8;color-scheme:light">' in src("prigorody", "index.html"),
     "prigorody/index.html:2 is that exact root tag")
asrt("<html lang=\"ru\">" in src("prigorody", "_template.html"),
     "prigorody/_template.html:2 is a bare root tag: the attribute is a hub-page-only edit")
AF = [route_of(f) for f in BUILT if 'id="anti-fouc"' in rd(f)]
asrt(sorted(AF) == ["/call/", "/certificates/", "/meringue-roll/", "/prigorody/"],
     "#anti-fouc appears on exactly 4 routes", ", ".join(sorted(AF)))
AFD = [r for r in AF if re.search(r'id="anti-fouc"[^>]*>(?:(?!</style>).)*?html\[data-theme="dark"\]\s*\{[^}]*background:\s*#1a1108', rd(ROUTES[r]), re.S)]
asrt(sorted(AFD) == ["/call/", "/certificates/", "/prigorody/"],
     "3 of the 4 #anti-fouc blocks reach #1a1108 via html[data-theme=dark]", ", ".join(sorted(AFD)))
INV = [r for r in AF if re.search(r'id="anti-fouc"[^>]*>(?:(?!</style>).)*?\n\s*html\{background:#1a1108', rd(ROUTES[r]), re.S)]
asrt(INV == ["/meringue-roll/"],
     "the 4th is INVERTED: /meringue-roll/ defaults html to #1a1108 and overrides light",
     ", ".join(INV))
asrt(sorted(AFD + INV) == sorted(AF),
     "so all 4 anti-fouc routes do land on #1a1108 in dark, by two hand-maintained rule shapes")
CC = [route_of(f) for f in BUILT if 'id="critical-css"' in rd(f)]
asrt(CC == ["/"], "#critical-css appears on exactly 1 route (the homepage)", ", ".join(CC))
HT = [route_of(f) for f in BUILT if 'id="themeToggleBtn"' in rd(f)]
LP = [route_of(f) for f in BUILT if 'class="lp-theme-toggle"' in rd(f)]
DTS = [route_of(f) for f in BUILT if "data-theme-set=" in rd(f)]
asrt(len(HT) == 16, "#themeToggleBtn markup is on 16 built files", str(len(HT)))
asrt(len(LP) == 12, ".lp-theme-toggle markup is on 12 built files", str(len(LP)))
asrt(len(DTS) == 15, "[data-theme-set] options are on 15 built files", str(len(DTS)))
MAINJS = [r for r, f in ROUTES.items() if re.search(r'src="(?:[^"]*/)?js/main\.js[^"]*"', rd(f))]
asrt(len(MAINJS) == 15 and "/" in MAINJS and "/prigorody/" not in MAINJS,
     "js/main.js loads on exactly 15 routes (/ plus the 14 suburbs), NOT on /prigorody/",
     str(len(MAINJS)))
asrt(any(r == "/gallery/" and "/js/gallery/main.js" in rd(ROUTES[r]) for r in ROUTES),
     "/gallery/ loads /js/gallery/main.js - a different file that defines no theme engine")
asrt("/prigorody/" in HT and "/prigorody/" not in DTS,
     "/prigorody/ has the head toggle and NO mobile-menu theme options")
asrt("/prigorody/" in HT and "/prigorody/" not in MAINJS,
     "/prigorody/'s only theme control is a button whose sync function never loads")

# ══════════════════════════════════════════════════════════════════════════════
head("S2  STATIC ANCHORS: FIVE THEME SIGNALS AND TWO GUEST MODELS")
MJ = src("js", "main.js")
ML = MJ.split("\n")
asrt("localStorage.getItem('mc_theme')" in ML[14], "js/main.js:15 reads mc_theme", ML[14].strip()[:60])
asrt("saved === 'dark' ? 'dark' : 'light'" in ML[16],
     "js/main.js:17 is the hard light default (no OS consultation)", ML[16].strip()[:60])
asrt("not matchMedia" in MJ.lower() or "prefers-color-scheme" not in MJ,
     "js/main.js never consults prefers-color-scheme (PROBIT WAVE16b section 1 confirmed)")
asrt("'Включить светлую тему' : 'Включить тёмную тему'" in ML[30],
     "js/main.js:31 rewrites the head label FROM STATE (label is not static markup)",
     ML[30].strip()[:70])
asrt("meta[name=\"theme-color\"]:not([media])" in ML[31],
     "js/main.js:32 looks for a media-LESS theme-color meta (S1: zero exist)", ML[31].strip()[:70])
asrt("#16100a" in ML[32] and "#f5f0e8" in ML[32],
     "js/main.js:33 would write #16100a / #f5f0e8 - a fourth and fifth chrome colour",
     ML[32].strip()[:70])
asrt("window.toggleTheme = toggleTheme" in MJ and "window.syncThemeControls = syncThemeControls" in MJ,
     "main.js exports toggleTheme/setTheme/syncThemeControls to window")
asrt("Math.round(weight / 0.2)" in ML[2542], "js/main.js:2543 is the calculator's 200 g/guest chip",
     ML[2542].strip()[:70])
asrt("Math.round(w / 0.2)" in ML[2576], "js/main.js:2577 repeats it in the summary chip",
     ML[2576].strip()[:70])
asrt("Math.round(weight / 0.2)" not in ML[2527] and "Math.round(w / 0.2)" not in ML[2561],
     "PROBIT WAVE16's cited lines :2528/:2562 do NOT hold the formula (off by 15)",
     ML[2527].strip()[:50])
SV = src("svadebnye-torty", "index.html")
asrt("var weight = Math.round(guests * 17 / 10) / 10;" in SV,
     "svadebnye-torty/index.html:1478 is the 170 g/guest formula")
asrt("Ориентир — 170 г на гостя" in SV, "the wedding page publishes its rate in prose (line 1112)")
IX = src("index.html")
asrt('<meta name="theme-color" content="#c9934a" media="(prefers-color-scheme: light)" />' in IX,
     "index.html:42 the light media-scoped meta, verbatim")
asrt('<meta name="theme-color" content="#3d2b1f" media="(prefers-color-scheme: dark)" />' in IX,
     "index.html:43 the dark media-scoped meta, verbatim")
asrt("aria-label=\"Переключить тему\"" in IX and "onclick=\"toggleTheme()\"" in IX,
     "index.html:477-479 the head toggle ships a neutral label and an inline onclick")
asrt('aria-pressed="true"' in IX and 'data-theme-set="light"' in IX,
     "index.html:592/596 the mobile-menu pair ships aria-pressed in markup")
PR = src("prigorody", "index.html")
asrt("window.toggleTheme = function" in PR, "prigorody/index.html:19 defines its OWN toggleTheme")
asrt("syncThemeControls" not in PR, "prigorody/index.html never calls syncThemeControls")
SPEC = src("tests", "mobile-menu.spec.js")
asrt("#themeToggleBtn" in SPEC and "Включить тёмную тему" in SPEC,
     "the product's own spec asserts the head label for the LIGHT state (spec line 319),")
p("        corroborating main.js:31: that string cannot appear on a dark render")
asrt(round(10 / 0.2) == 50 and round(50 * 17 / 10) / 10 == 8.5,
     "the two formulas at 50 guests: calculator 10 kg, wedding 8.5 kg")
asrt(8.5 * 3000 == 25500 and 10 * 2800 == 28000,
     "the two money figures: 8.5 kg x 3000 = 25 500, 10 kg x 2800 = 28 000")

# ══════════════════════════════════════════════════════════════════════════════
head("S3  PART A: THE OS x STORED MATRIX, 24 CELLS (ANVIL's second witness for WAVE16b section 2)")
A = {("%s|%s|%s" % (c["route"], c["os"], c["stored"])): c for c in W["theme"]["A"]}
asrt(len(W["theme"]["A"]) == 24, "24 matrix cells recorded", str(len(W["theme"]["A"])))
def cell(r, o, s):
    return A["%s|%s|%s" % (r, o, s)]
SEAM = 0
for (r, o, s) in [("/", "light", "(absent)"), ("/", "dark", "(absent)"),
                  ("/", "light", "dark"), ("/", "dark", "light")]:
    c = cell(r, o, s)
    page_dark = c["dataTheme"] == "dark"
    chrome_dark = (o == "dark")
    if page_dark != chrome_dark:
        SEAM += 1
asrt(SEAM == 3, "3 of the 4 realistic combinations cross the page/chrome seam", str(SEAM))
asrt(cell("/", "light", "(absent)")["rootBg"] == "rgb(245, 240, 232)" and
     cell("/", "light", "(absent)")["metas"][0]["content"] == "#c9934a",
     "WAVE16b row 1 reproduced: light OS, nothing stored -> cream page + gold chrome")
asrt(cell("/", "dark", "(absent)")["dataTheme"] == "light" and
     cell("/", "dark", "(absent)")["rootBg"] == "rgb(245, 240, 232)",
     "WAVE16b row 2 reproduced: dark OS, nothing stored -> cream page")
asrt(cell("/", "light", "dark")["rootBg"] == "rgb(14, 9, 5)",
     "WAVE16b row 3 reproduced: stored dark -> near-black page rgb(14,9,5)")
asrt(cell("/", "dark", "light")["rootBg"] == "rgb(245, 240, 232)",
     "WAVE16b row 4 reproduced: OS dark + stored light -> cream page, dark chrome")
asrt(all(cell("/", o, s)["metas"] == [{"content": "#c9934a", "media": "(prefers-color-scheme: light)"},
     {"content": "#3d2b1f", "media": "(prefers-color-scheme: dark)"}]
     for o in ("light", "dark") for s in ("(absent)", "light", "dark")),
     "the metas never move under any page state: nothing scripted rewrites them")
asrt(all(cell(r, "dark", "(absent)")["dataTheme"] == "light" for r in
         ("/", "/prigorody/", "/prigorody/murino/", "/certificates/")),
     "on all 4 routes a dark-mode phone with nothing stored gets data-theme=light")
for r in ("/", "/prigorody/murino/"):
    for s in ("(absent)", "light", "dark"):
        c = cell(r, "light", s)
        asrt(c["headBtn"]["label"] == ("Включить светлую тему" if c["dataTheme"] == "dark"
              else "Включить тёмную тему"),
             "%s: head label follows state (light OS, stored %s)" % (r, s), c["headBtn"]["label"])
        asrt([o["pressed"] for o in c["themeOpts"]] ==
              (["false", "true"] if c["dataTheme"] == "dark" else ["true", "false"]),
             "%s: aria-pressed on the menu pair follows state (stored %s)" % (r, s))
for s in ("(absent)", "light", "dark"):
    c = cell("/prigorody/", "light", s)
    asrt(c["headBtn"]["label"] == "Переключить тему" and not c["themeOpts"] and
         c["fnSyncThemeControls"] == "undefined",
         "/prigorody/: label static, no menu pair, no sync function (stored %s)" % s)
asrt(all(cell("/certificates/", o, s)["headBtn"] is None and
         cell("/certificates/", o, s)["lpBtn"]["label"] == "Переключить тему"
         for o in ("light", "dark") for s in ("(absent)", "light", "dark")),
     "/certificates/: only .lp-theme-toggle exists and its label never changes")
asrt(all(cell(r, o, s)["medialessMeta"] is False for r in ("/", "/prigorody/", "/prigorody/murino/",
     "/certificates/") for o in ("light", "dark") for s in ("(absent)", "light", "dark")),
     "no route ever has a media-less theme-color meta at runtime")

# ══════════════════════════════════════════════════════════════════════════════
head("S4  W23-1: /prigorody/ RENDERS DARK MODE HALF-APPLIED (cream canvas, light UA scheme)")
d1, d2 = cell("/prigorody/", "light", "dark"), cell("/prigorody/", "dark", "dark")
for tag, c in (("light OS", d1), ("dark OS", d2)):
    asrt(c["dataTheme"] == "dark" and c["rootBg"] == "rgb(245, 240, 232)" and
         c["rootColorScheme"] == "light" and c["bodyBg"] == "rgb(14, 9, 5)",
         "/prigorody/ stored=dark (%s): data-theme dark, root CREAM, color-scheme light, body dark" % tag)
m1 = cell("/prigorody/murino/", "light", "dark")
asrt(m1["dataTheme"] == "dark" and m1["rootBg"] == "rgb(14, 9, 5)" and m1["rootColorScheme"] == "dark",
     "sibling /prigorody/murino/ stored=dark: all three dark (control inside the same family)")
RB = {r["route"]: r for r in W["rootbg"]["routes"]}
sh, rm = RB["/prigorody/"]["asShipped"], RB["/prigorody/"]["inlineStyleRemoved"]
asrt(sh["rootBg"] == "rgb(245, 240, 232)" and sh["rootColorScheme"] == "light",
     "rootbg probe, as shipped: cream root + light color-scheme in dark mode")
asrt(rm["rootBg"] == "rgb(26, 17, 8)" and rm["rootColorScheme"] == "dark",
     "after removing the inline attribute (2.5 s settle): root #1a1108 + dark color-scheme",
     rm["rootBg"])
asrt(RB["/prigorody/"]["animationsStillRunningAfterSettle"] == 0,
     "no animation still running at the settled read (the first run's rgb(42,34,25) was a")
p("        transition in flight; background-color transitions, color-scheme does not)")
asrt(sh["creamVar"] == "#0e0905" and rm["creamVar"] == "#0e0905",
     "--cream resolves to the dark override on /prigorody/ in both states: the variables are fine")
asrt(any(x["sel"] == 'html[data-theme="dark"]' and x["bg"] == "rgb(26, 17, 8)"
         for x in sh["matchingRules"]),
     "the page's own #anti-fouc DOES contain html[data-theme=dark]{background:#1a1108}: the")
p("        inline attribute is what outranks it (inline style beats any non-!important selector)")
cols = {r: RB[r]["asShipped"]["rootBg"] for r in RB}
asrt(len(set(cols.values())) == 3,
     "three different dark canvas colours across four route families", str(sorted(set(cols.values()))))
asrt(cols["/"] == "rgb(14, 9, 5)" and cols["/prigorody/murino/"] == "rgb(14, 9, 5)",
     "29 routes (var(--cream) = #0e0905 from v20-dark-and-fixes.css) -> rgb(14,9,5)")
asrt(cols["/certificates/"] == "rgb(26, 17, 8)",
     "the 4 #anti-fouc routes -> rgb(26,17,8): their hard-coded #1a1108 outranks var(--cream)")
asrt(cols["/prigorody/"] == "rgb(245, 240, 232)", "and /prigorody/ alone -> cream")
TG = {j["route"]: j for j in W["toggle"]["journeys"]}
jp = {s["step"]: s for s in TG["/prigorody/"]["steps"]}
asrt(jp["T3 the page's own theme button tapped"]["dataTheme"] == "dark" and
     jp["T3 the page's own theme button tapped"]["stored"] == "dark" and
     jp["T3 the page's own theme button tapped"]["rootBg"] == "rgb(245, 240, 232)",
     "reachable by ONE real tap: theme and storage flip, the canvas does not")
asrt(jp["T4 after reload"]["stored"] == "dark" and jp["T4 after reload"]["rootBg"] == "rgb(245, 240, 232)",
     "and it survives reload: the half-applied dark render is the stored state")
asrt(any(x["route"] == "/prigorody/" for x in W["rootbg"]["shots"]),
     "the /prigorody/ dark render was screenshotted (shots/w23-dark-prigorody-consent-wall-390.png)")
p("        shots/w23-dark-prigorody-consent-wall-390.png shows WHY the seam is invisible in a")
p("        static viewport: body paints the whole viewport dark, so the cream canvas only shows")
p("        in the mobile overscroll area and in UA-drawn surfaces; the route ships 0 native form")
p("        controls, so color-scheme:light bites where the user sees the bounce, not a widget.")

# ══════════════════════════════════════════════════════════════════════════════
head("S5  W23-2: THE SHIPPED CHROME-SYNC IS DEAD CODE (main.js:32-33)")
C = W["theme"]["C"][0]
asrt(C["asShipped"]["selectorMatches"] is False,
     "as shipped, querySelector('meta[name=\"theme-color\"]:not([media])') matches nothing")
asrt(C["asShipped"]["syncIsAFunction"] == "function", "syncThemeControls itself is loaded and callable")
asrt(C["afterInject"]["injectedContent"] == "#16100a",
     "inject the one media-less meta it looks for, call the product's own function: #16100a")
asrt(C["afterSetThemeLight"]["injectedContent"] == "#f5f0e8",
     "setTheme('light') through the same code path: #f5f0e8")
asrt(C["afterSetThemeLight"]["shippedMetasUnchanged"] ==
     ["#c9934a@(prefers-color-scheme: light)", "#3d2b1f@(prefers-color-scheme: dark)"],
     "the two shipped metas never change: the media query cannot see data-theme")
asrt("#16100a" not in ("#c9934a", "#3d2b1f") and "#f5f0e8" not in ("#c9934a", "#3d2b1f"),
     "the sync's colours match NEITHER shipped meta: 4 chrome colours in one codebase")
asrt(C["afterInject"]["headLabel"] == "Включить светлую тему" and
     C["afterInject"]["pressed"] == ["light=false", "dark=true"],
     "in the same cell the label and aria-pressed prove the sync's other half is alive")

# ══════════════════════════════════════════════════════════════════════════════
head("S6  WAVE 22's OWN TWO PROBE DEFECTS, DISCLOSED WITH THEIR DATA, AND THE FIXED JOURNEYS")
PB = {b["route"]: b for b in W["theme"]["B"]}
asrt(PB["/"]["steps"][1]["centre"] == [0, 0] and
     PB["/"]["steps"][1]["hit"]["cls"].startswith("mc-consent-overlay"),
     "defect 1 data: on / the head toggle's rect is 0x0, so the tap went to (0,0)/the overlay")
asrt(all(s["stored"] is None for s in PB["/"]["steps"] if s["step"].startswith(("B5", "B6", "B7"))),
     "defect 2 data: with an mc_theme init script present, reload re-erased the stored value,")
p("        so probe 1's 'does not persist' readings were ANVIL's harness, not the product")
HG = {g["width"]: g for g in W["toggle"]["headGeometry"]}
asrt(HG[390]["rect"]["w"] == 0 and HG[390]["visible"] is False,
     "at 390 px the head toggle is 0x0 and checkVisibility() is false")
asrt(HG[1440]["rect"]["w"] == 32 and HG[1440]["visible"] is True,
     "at 1440 px it is 32x32 and visible: the label PROBIT quoted is a DESKTOP control's")
J = {s["step"]: s for s in TG["/"]["steps"]}
asrt(J["T3 the mobile menu's DARK option tapped"]["dataTheme"] == "dark" and
     J["T3 the mobile menu's DARK option tapped"]["head"]["label"] == "Включить светлую тему",
     "/, burger path, real tap on the menu's dark option: theme flips AND the label is honest")
asrt(J["T3 the mobile menu's DARK option tapped"]["opts"] ==
     [{"set": "light", "pressed": "false"}, {"set": "dark", "pressed": "true"}] or
     [o["set"] + "=" + o["pressed"] for o in J["T3 the mobile menu's DARK option tapped"]["opts"]]
     == ["light=false", "dark=true"],
     "/, same step: aria-pressed correct on both menu options")
asrt(J["T4 after reload"]["stored"] == "dark" and J["T4 after reload"]["dataTheme"] == "dark",
     "/, reload with NO init script: the choice persists (probe 1's defect 2 corrected)")
JC = {s["step"]: s for s in TG["/certificates/"]["steps"]}
asrt(JC["T3 the page's own theme button tapped"]["rootBg"] == "rgb(26, 17, 8)" and
     JC["T4 after reload"]["stored"] == "dark",
     "/certificates/: the .lp-theme-toggle works and persists")
asrt(jp["T3 the page's own theme button tapped"]["head"]["label"] == "Переключить тему" and
     jp["T4 after reload"]["head"]["label"] == "Переключить тему",
     "/prigorody/: the same journey leaves the label unchanged in both states")
asrt(all(not s["errs"] for j in W["toggle"]["journeys"] for s in j["steps"]),
     "zero page errors across all three corrected journeys (toggleTheme is defined on /prigorody/)")

# ══════════════════════════════════════════════════════════════════════════════
head("S7  WAVE16 (guest model): CONFIRMED MECHANICALLY, TWO LINE CITES CORRECTED")
asrt("js/main.js:2528" in rd(os.path.join(PROBIT, "WAVE16-guest-model.md")) or
     ":2528" in rd(os.path.join(PROBIT, "WAVE16-guest-model.md")),
     "PROBIT WAVE16 cites :2528 and :2562 - S2 shows the formula is at :2543 and :2577")
asrt("Math.round(weight / 0.2)" in rd(os.path.join(PROBIT, "WAVE16-guest-model.md")),
     "PROBIT quotes the calculator formula verbatim and correctly")
asrt("Math.round(guests * 17 / 10) / 10" in rd(os.path.join(PROBIT, "WAVE16-guest-model.md")),
     "PROBIT quotes the wedding formula verbatim and correctly")
W20S = json.dumps(W20, ensure_ascii=False).replace("\u00a0", " ")
p("  note: the witness stores no-break spaces inside money strings; normalised for matching")
asrt("28 000 ₽" in W20S, "ANVIL's wave-20 witness independently recorded the calculator's 28 000 ₽")
asrt("от 2 800 ₽/кг" in W20S, "...and the calculator's OWN published rate label: от 2 800 ₽/кг")
asrt("3 000" in SV, "the wedding page publishes 3 000 ₽/кг (line 1112)")
asrt("2 800" not in SV,
     "the wedding page publishes NO 2 800 rate: two per-kg rates ship side by side")

# ══════════════════════════════════════════════════════════════════════════════
head("S8  CROSS-READING PROBIT's OWN TEXT (the adjudication cannot drift from it)")
P16b = rd(os.path.join(PROBIT, "WAVE16b-theme-sources.md"))
asrt("3 of 4" in P16b, "WAVE16b's headline count is the one ANVIL reproduced in S3")
asrt("light page, dark chrome" in P16b and "dark page, light chrome" in P16b,
     "its two seam verdicts are the two ANVIL confirmed cell by cell")
asrt("«Включить тёмную тему»" in P16b or "Включить тёмную тему" in P16b,
     "section 3 quotes the light-mode label as if it were on a dark render (S6 refutes)")
asrt("no `aria-pressed`" in P16b or "carries no `aria-pressed`" in P16b,
     "section 3 asserts no aria-pressed; S3/S6 show the menu pair maintains it on 15 routes")
asrt("meta[name=\"theme-color\"]:not([media])" in P16b,
     "section 4's fix snippet reuses the EXACT dead selector that ships in main.js:32 -")
p("        as written the fix's chrome sync would silently match nothing, like the code it fixes")
asrt("matchMedia" in P16b, "its fix's OS-consultation half is the one genuinely missing line")
SCH4 = os.path.abspath(os.path.join(PKG, "..", "..", "..", "..", "milovi-school", "incoming",
      "probit", "2026-12-02", "SCHOOL-WAVE4-editorial-gate.md"))
asrt(os.path.exists(SCH4) and "TRUSTED_DOMAINS" in rd(SCH4),
     "PROBIT's School wave 4 (PR #648) is present and is about TRUSTED_DOMAINS, a School-lane")
p("        gate: it touches no ANVIL claim and no ANVIL path; noted here, adjudicated nowhere")

# ══════════════════════════════════════════════════════════════════════════════
head("S9  BOUNDARIES AND DISCLOSURES")
p("  1. headless Chromium on Linux: the chrome half of theme-color is asserted from the DOM")
p("     and the cascade; no physical browser bar was photographed. Same boundary as PROBIT's.")
p("  2. probe 1 (wave23-theme.mjs) Part B carried two self-inflicted defects, disclosed above")
p("     with the data that shows them (0x0 rect; init script erasing on reload). Superseded by")
p("     probe 3 (wave23-toggle.mjs), which keeps no mc_theme init script at all.")
p("  3. probe 2's first run read the root background 200 ms after the ablation and got")
p("     rgb(42,34,25), a background-color transition in flight; the shipped probe settles")
p("     2.5 s and records that no animation is still running at the read.")
p("  4. consent left unset on every matrix cell: the real first visit. Taps at (195,100) dismiss")
p("     the wall (wave 22: 8/8 routes) so the toggle journeys reach real controls.")
p("  5. wave 22's shared lib seeded mc_theme=light everywhere, so nothing wave 22 said about the")
p("     consent lock is affected by theme; but wave 22 never saw a dark render, and says so.")
p()
p("  assertions: %d passed, %d failed, %d total" % (PASS, FAIL, PASS + FAIL))

with open(OUT, "w", encoding="utf-8") as f:
    f.write("\n".join(LINES) + "\n")
print("wrote %s (%d lines)" % (OUT, len(LINES) + 1))
print("assertions: %d passed, %d failed, %d total" % (PASS, FAIL, PASS + FAIL))
sys.exit(0 if FAIL == 0 else 1)
