#!/usr/bin/env python3
"""§BW — the teen series shows two numbering systems side by side, and one of
them is fractional.

WHAT THE READER GETS. All seven teen pages render the same breadcrumb line:

    <p class="section-label">Подросток за кадром · {partLabel} · {coreStep}</p>

with `coreStep` = «Шаг N из 7» on every page, and `partLabel` taken from the
item's mark:

    pages 1–3   mark kind 'roman'  ->  «Часть I»  «Часть II»  «Часть III»
    pages 4–7   mark kind 'label'  ->  «Раздел A» «Раздел B» «Раздел C» «Раздел D»

So one page states two positions:
    page 2  «Подросток за кадром · Часть II · Шаг 2 из 7»
    page 5  «Подросток за кадром · Раздел B · Шаг 5 из 7»

A reader on page 3 is told «Часть III» and has no IV–VII to look for; a reader on
page 4 is told «Раздел A» after three «Часть» pages, which reads as a different
document, not step 4 of the same series.

WHY IT PERSISTS. scripts/teen-series-release-contract.mjs pins the split:

    if (['A','B','C','D'].includes(mark)
        && !config.includes(`mark: { kind: 'label', value: '${mark}' }`))
      fail(`${slug}: ${mark} must remain core label`);

so changing A–D to IV–VII breaks the build. The same contract asserts «Шаг N из 7»
on every page and forbids the legacy «Часть N из 3» — it guards the step count and
forbids one stale variant, while locking the very label that makes the two counts
disagree. The config's own comment says the marks I–III/A–D are kept
«без перенумерации», i.e. the split is a decision — but the decision was never
written where a reader or a check can see that I–III is not a series of three.

Controls are chosen so the arm can fail:
  A  the two mark kinds really both occur, and split 3 / 4 — a split, not one
     stray item
  B  every page really states «Шаг N из 7», so the second number is real and the
     two positions coexist on the same line
  C  the split is locked by the release contract (the reason it persists), and the
     lock is specifically on the A–D labels
  D  the step label is rendered from the item's mark, not from a count — so the
     «Часть»/«Раздел» wording is a second, independent numbering
  E  the landing page and the article pages agree on «Шаг N из 7», so the step
     numbering itself is not the defect — the defect is the label beside it
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
CFG = "src/components/article-pilots/_shared/series/teenSeriesConfig.ts"
PAGE = "src/components/article-pilots/teen-series/TeenSeriesArticlePage.astro"
LANDING = "src/pages/podrostok-za-kadrom/index.astro"
CONTRACT = "scripts/teen-series-release-contract.mjs"


def read(p):
    try:
        return open(os.path.join(ROOT, p), encoding="utf-8", errors="ignore").read()
    except OSError:
        return ""


cfg = read(CFG)
# only the TEEN config body, not other series in the same file
body = cfg.split("export const TEEN_DOUBLE_LIFE_SERIES")[1] if "export const TEEN_DOUBLE_LIFE_SERIES" in cfg else ""
marks = re.findall(r"mark:\s*\{\s*kind:\s*'(\w+)',\s*value:\s*'([^']+)'\s*\}", body)

roman = [(v) for k, v in marks if k == "roman"]
label = [(v) for k, v in marks if k == "label"]
print("THE TWO MARK SCHEMES IN ONE SEVEN-PART SERIES")
print(f"  items                       : {len(marks)}")
print(f"  kind 'roman' (I, II, III)   : {len(roman)}  {roman}")
print(f"  kind 'label' (A, B, C, D)   : {len(label)}  {label}")

page = read(PAGE)
renders_mark = "item.mark.kind === 'roman'" in page and "`Часть ${markText}`" in page and "`Раздел ${markText}`" in page
print(f"\n  partLabel built from the mark : {renders_mark}")
m = re.search(r'<p class="section-label">([^<]{0,120})</p>', page)
line = m.group(1) if m else ""
print(f"  the reader's line             : {line}")

landing = read(LANDING)
landing_step = bool(re.search(r"Шаг\s*\{?\s*index \+ 1\}?\s*из\s*\{?\s*cards\.length", landing))
print(f"  landing renders «Шаг index+1 из N» : {landing_step}")

contract = read(CONTRACT)
lock = re.search(
    r"if \(\['A','B','C','D'\]\.includes\(mark\)[\s\S]{0,160}?must remain core label", contract)
print(f"  release contract locks A–D as 'label' : {bool(lock)}")
asserts_step = "Шаг ${rowIndex + 1} из ${ITEMS.length}" in contract
forbids_legacy = "Часть \\\\d+ из 3" in contract or "Часть \\d+ из 3" in contract
print(f"  release contract asserts «Шаг N из 7» on every page : {asserts_step}")
print(f"  release contract forbids the legacy «Часть N из 3»  : {forbids_legacy}")

print("\nWHAT A READER ACTUALLY SEES")
for i, (k, v) in enumerate(marks, 1):
    part = ("Часть " + v) if k == "roman" else ("Раздел " + v)
    print(f"  step {i}: «Подросток за кадром · {part} · Шаг {i} из 7»")

# ---- controls --------------------------------------------------------------
print()
ctrl_a = len(roman) == 3 and len(label) == 4
print(f"control A — both kinds occur and split 3/4 : {'OK' if ctrl_a else 'BROKEN'} "
      f"({len(roman)}/{len(label)})")
ctrl_b = "coreStep" in line and "partLabel" in line
print(f"control B — both positions stand on the same line : {'OK' if ctrl_b else 'BROKEN'}")
ctrl_c = bool(lock) and "'A','B','C','D'" in contract and "must remain core label" in contract
print(f"control C — the split is locked by the release contract : {'OK' if ctrl_c else 'BROKEN'}")
ctrl_d = renders_mark and "coreStepMeta" in page
print(f"control D — the label comes from the mark, the step from a count : {'OK' if ctrl_d else 'BROKEN'}")
ctrl_e = landing_step and asserts_step
print(f"control E — landing and article pages agree on the step count : {'OK' if ctrl_e else 'BROKEN'}")

ok = ctrl_a and ctrl_b and ctrl_c and ctrl_d and ctrl_e
sys.exit(0 if ok else 1)
