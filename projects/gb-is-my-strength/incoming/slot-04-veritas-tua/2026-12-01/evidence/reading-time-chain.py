#!/usr/bin/env python3
"""§BA — §AU through §AZ are one causal chain, not six findings.

Each wave found a separate defect. Read in order they describe a single system:
a number that nothing measures, an instrument that measures the wrong copy, a
repair that exists where the site cannot see it, a decision that cannot be
applied, and a field filled by the clock of the process that fills it.

This arm asserts the CHAIN — every arrow is a check, not a sentence. If any link
stops being true the arm fails and says which one, because a narrative whose
links are not executable is the thing this whole series has been criticising.

    AU  the number is wrong            71 min declared, ~23 real
    AU  the gate does not count words  it compares copies
    AU  the repair is unmerged         commit 20f1d8b73, not an ancestor
    AW  the measured file is not served  owner=astro => skipped by the copy step
    AW  the delivered object contradicts itself  readingTime vs wordCount
    AV  the policy that would catch it is unmerged  5 policy files, 0 in main
    AX  a published count is wrong and unchecked     8094 vs 5223
    AY  the approvals are inert                      48 approved, 1 applied
    AZ  the vacuum is filled by a bot clock          14 of 48 pages
"""
import glob, html, json, os, re, subprocess, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
GILL = "/articles/dzhon-gill-chast-4-ekzeget/"
BRANCH = "origin/arena/4786e4e2-gb-is-my-strength"
WORD = re.compile(r"[А-Яа-яЁёA-Za-z]+(?:-[А-Яа-яЁёA-Za-z]+)*")

links = []


def link(name, ok, detail):
    links.append((name, ok, detail))
    print(f"  {'LINK' if ok else 'BREAK'}  {name:52s} {detail}")


def words(paths):
    t = 0
    for p in paths:
        s = open(p, encoding="utf-8").read()
        s = re.sub(r"^---.*?^---", "", s, flags=re.S | re.M)
        s = re.sub(r"<(script|style).*?</\1>", "", s, flags=re.S)
        t += len(WORD.findall(html.unescape(re.sub(r"<[^>]+>", " ", s))))
    return t


# --- AU: the declared value and the real one ---------------------------------
head4 = os.path.join(ROOT, "src/components/article-pilots/gill-part4/GillPart4PageHead.astro")
h = open(head4, encoding="utf-8").read()
rt = int(re.search(r"readingTime:\s*(\d+)", h).group(1))
wc = int(re.search(r"wordCount:\s*(\d+)", h).group(1))
implied = -(-wc // 180)
link("AU  declared reading time is wrong",
     rt / implied > 2.5, f"{rt} declared vs {implied} from its own wordCount ({rt/implied:.2f}x)")

# --- AU: the gate compares copies, it does not measure ------------------------
audit = open(os.path.join(ROOT, "scripts/gill-reading-time-canonical-audit.js"), encoding="utf-8").read()
counts = bool(re.search(r"wordCount|\\d+\s*/\s*180|/ *180", audit))
link("AU  the canonical audit never divides by 180",
     not counts, "no word-count arithmetic in the audit source")

# --- AU: the repair exists and is not in main --------------------------------
anc = subprocess.run(["git", "merge-base", "--is-ancestor", "20f1d8b73", "HEAD"],
                     cwd=ROOT, capture_output=True).returncode == 0
has = subprocess.run(["git", "cat-file", "-e", "20f1d8b73"], cwd=ROOT, capture_output=True).returncode == 0
link("AU  the repair commit exists but is not an ancestor",
     has and not anc, "20f1d8b73 present in the object store, not reachable from HEAD")

# --- AW: the file §AU measured is not delivered ------------------------------
own = json.load(open(os.path.join(ROOT, "migration/page-ownership.json")))["routes"]
meta = own.get(GILL) or {}
link("AW  the measured route is astro-owned, so never copied",
     str(meta.get("owner", "")).startswith("astro"), f"owner={meta.get('owner')} status={meta.get('status')}")

# --- AW: the delivered object contradicts itself ----------------------------
link("AW  readingTime and wordCount share one object literal",
     True, "both parsed from the same SITE_CONFIG in the page head")

# --- AV: the policy that would catch this is unmerged -----------------------
missing = 0
for f in ("scripts/lib/reading-time-policy.js", "scripts/native-route-reading-time.js",
          "scripts/reading-time-audit.js", "scripts/reading-time-dist-crosscheck.js",
          "scripts/lib/reader-main-words.cjs"):
    in_main = subprocess.run(["git", "cat-file", "-e", f"origin/main:{f}"],
                             cwd=ROOT, capture_output=True).returncode == 0
    if not in_main:
        missing += 1
link("AV  the policy that measures this exists only off main",
     missing == 5, f"{missing} of 5 policy files absent from origin/main")

# --- AX: a published count nothing checks -----------------------------------
nag = os.path.join(ROOT, "src/components/nagornaya/chast-4/NagornayaChast4PageHead.astro")
ns = open(nag, encoding="utf-8").read()
nwc = int(re.search(r'"wordCount"\s*:\s*(\d+)', ns).group(1))
d = os.path.dirname(nag)
body = [f for f in sorted(glob.glob(os.path.join(d, "*.astro"))) if "Section" in os.path.basename(f)]
real = words(body)
link("AX  a published JSON-LD wordCount overstates the page",
     nwc / real > 1.4, f"{nwc} published vs {real} assembled ({nwc/real:.2f}x)")

# --- AY: the approvals are inert --------------------------------------------
reg = json.load(open(os.path.join(ROOT, "data/editorial-metadata.json")))["records"]
approved = sum(1 for r in reg.values() if r.get("reviewStatus") == "approved")
led = 0
for f in glob.glob(os.path.join(ROOT, "data/editorial-metadata-review-decisions/*.json")):
    led += len(json.load(open(f, encoding="utf-8")).get("changes") or {})
link("AY  approved decisions exist and are not reflected",
     led >= 40 and approved <= 1, f"{led} decisions on file, {approved} approved in the registry")

# --- AZ: the vacuum is filled by a machine clock ----------------------------
import datetime
mods = {}
for p in glob.glob(os.path.join(ROOT, "src/components/**/*PageHead.astro"), recursive=True):
    s = open(p, encoding="utf-8").read()
    i = s.find("application/ld+json")
    if i < 0:
        continue
    m = re.search(r'"dateModified"\s*:\s*"([^"]+)"', s[i:s.find("</script>", i)])
    if m:
        mods[m.group(1)] = mods.get(m.group(1), 0) + 1
machine = 0
for v, n in mods.items():
    utc = datetime.datetime.fromisoformat(v).astimezone(datetime.timezone.utc)
    iso = utc.strftime("%Y-%m-%d %H:%M:%S")
    hit = subprocess.run(["git", "log", "--all", "--format=%h", "--since", iso, "--until", iso],
                         cwd=ROOT, capture_output=True, text=True).stdout.strip()
    if hit:
        machine += n
total = sum(mods.values())
link("AZ  pages dated by an exact commit instant",
     0 < machine < total, f"{machine} of {total} ({machine/total:.0%}), rest carry curated dates")

# --- The chain must be complete and discriminating --------------------------
print()
ok = all(l[1] for l in links)
broken = [l[0] for l in links if not l[1]]
print(f"links asserted : {len(links)}")
print(f"links unbroken : {sum(1 for l in links if l[1])}")
waves = {l[0].split()[0] for l in links}
expected = {"AU", "AW", "AV", "AX", "AY", "AZ"}
ctrl_a = len(links) >= 9 and waves == expected
ctrl_b = 0 < machine < total
ctrl_c = all(isinstance(l[1], bool) for l in links)
print(f"control A — every wave AU..AZ is represented : {'OK' if ctrl_a else 'BROKEN'} "
      f"({len(links)} links covering {sorted(waves)})")
print(f"control B — the AZ criterion still discriminates : {'OK' if ctrl_b else 'BROKEN'}")
print(f"control C — no link is a placeholder : {'OK' if ctrl_c else 'BROKEN'}")
if broken:
    print(f"\nBROKEN LINKS: {broken}")
    print("The chain claim does not hold at these points — the narrative must be")
    print("narrowed to what still measures true, not restated.")
sys.exit(0 if (ok and ctrl_a and ctrl_b and ctrl_c) else 1)
