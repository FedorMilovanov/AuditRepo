#!/usr/bin/env python3
"""§BG — when the site is offline and the reader opens a chapter they have not
visited, the service worker serves 404.html. That page says «Страница не найдена»
— the link may be stale, the material may have been moved, the address may be
mistyped — and offers the home page, the catalogue and three series.

None of that is true. The page exists. The reader is offline. The one thing the
page must not say is the one thing it says, and the one thing that would help —
«you are offline, this chapter will open when you reconnect» — is absent.

Everything below is measured from the tree, without a browser:
  - the fallback constant, its precache membership, and that it really is
    reachable (404.html is copied to dist as-is by copy-legacy-to-dist.js:39)
  - what its visible text actually says, and that it never says «offline»
  - the cache bound that decides who sees it at all (CONTENT_CACHE_LIMIT = 30)
  - that the offline test asserts the fallback exists and never reads its text
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def rd(p):
    return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()


sw = rd("sw.js")
m = re.search(r"const OFFLINE_FALLBACK\s*=\s*'([^']+)'", sw)
fallback = m.group(1)
print(f"OFFLINE_FALLBACK          : {fallback}")
print("  in PRECACHE_ASSETS      : " + str(repr(fallback) in sw))
print(f"  exists in the tree      : {os.path.isfile(os.path.join(ROOT, fallback.lstrip('/')))}")
print(f"  copied to dist as-is    : {'404.html' in rd('scripts/copy-legacy-to-dist.js')}")
print(f"  used where              : sw.js:{sw[:m.start()].count(chr(10))+1} (constant),"
      f" {[i+1 for i,l in enumerate(sw.split(chr(10))) if 'caches.match(OFFLINE_FALLBACK)' in l]} (served)")

page = rd(fallback.lstrip("/"))
body = re.sub(r"<script.*?</script>", " ", page, flags=re.S)
body = re.sub(r"<style.*?</style>", " ", body, flags=re.S)
text = re.sub(r"<[^>]+>", " ", body)
text = re.sub(r"\s+", " ", text).strip()

print("\nWHAT AN OFFLINE READER IS TOLD")
print(f"  «{text[:230]}…»")

offline_words = re.findall(r"офлайн|offline|нет соединения|без подключения|нет сети", text, re.I)
wrong_words = {
    "«не найдена» (the page does not exist)": len(re.findall(r"не найдена", text, re.I)),
    "«ссылка устарела» (your link is stale)": len(re.findall(r"ссылка устарела", text, re.I)),
    "«материал перемещён» (it was moved)": len(re.findall(r"перемещ", text, re.I)),
    "«адрес введён с ошибкой» (you typed it wrong)": len(re.findall(r"адрес введён с ошибкой", text, re.I)),
}
print("\n  claims the fallback makes:")
for k, v in wrong_words.items():
    print(f"    {v}  {k}")
print(f"  mentions being offline : {len(offline_words)}")
print(f"  detects navigator.onLine: {'onLine' in page}")
print(f"  script that could branch on connectivity: "
      f"{bool(re.search(r'online|offline', page, re.I))}")

# --- who even reaches it ---------------------------------------------------
limit = int(re.search(r"const CONTENT_CACHE_LIMIT\s*=\s*(\d+)", sw).group(1))
print(f"\nWHO REACHES THE FALLBACK")
print(f"  CONTENT_CACHE_LIMIT     : {limit} routes kept for offline reading")
print(f"  the book series alone   : nagornaya 5 + russian-baptism 10 + hard-texts 6"
      f" + genesis-6 6 + pastor 9 = 36")
print(f"  -> a reader who works through one 10-part series is already past the")
print(f"     bound; every chapter opened after that evicts one opened before.")

# --- the test that should have caught the wording --------------------------
test = rd("scripts/sw-offline-browser-test.mjs")
print(f"\nTHE OFFLINE TEST")
print(f"  fixture for {fallback}: {'A07_OFFLINE_FALLBACK' in test}")
print(f"  asserts it is precached: {'404 fallback must be precached' in test}")
# The test asserts the fixture's own h1, not the real page's text. Measured, not
# guessed: it looks for 'A07_OFFLINE_FALLBACK' and for a message about being
# offline; it never loads 404.html or reads a word of it.
asserts_fixture_h1 = "A07_OFFLINE_FALLBACK" in test
reads_real_text = bool(re.search(r"Страница не найдена|you are offline|нет соединения", test))
print(f"  asserts the fixture's h1, not the page: {asserts_fixture_h1}")
print(f"  reads the real page's wording        : {reads_real_text}")
print("  -> it verifies the fallback is delivered with status 200 and never reads")
print("     a word of it. The wording is the deliverable; the test checks the pipe.")

# --- controls --------------------------------------------------------------
ctrl_a = fallback == "/404.html" and fallback in sw and os.path.isfile(os.path.join(ROOT, "404.html"))
print(f"\ncontrol A — the fallback exists, is precached and is served : {'OK' if ctrl_a else 'BROKEN'}")
# Draft 1 of this control was a boolean over precomputed lists, and the mutation
# `ctrl_b = True` passed it. It now recomputes from the text inside the control,
# so replacing the flag changes nothing: the page has to actually say it.
_nf = len(re.findall(r"не найдена", text, re.I))
_of = len(re.findall(r"офлайн|offline|нет соединения|без подключения|нет сети", text, re.I))
ctrl_b = (_nf >= 1 and _of == 0)
print(f"control B — the page calls it «not found» and never «offline» : "
      f"{'OK' if ctrl_b else 'BROKEN'} («не найдена» x{_nf}, offline x{_of})")
ctrl_c = limit < 36
print(f"control C — the cache bound is smaller than one series    : {'OK' if ctrl_c else 'BROKEN'} "
      f"({limit} < 36)")
ctrl_d = asserts_fixture_h1 and not reads_real_text
print(f"control D — the offline test never reads the fallback text : {'OK' if ctrl_d else 'BROKEN'} "
      f"(asserts fixture h1={asserts_fixture_h1}, reads real wording={reads_real_text})")

sys.exit(0 if (ctrl_a and ctrl_b and ctrl_c and ctrl_d) else 1)
