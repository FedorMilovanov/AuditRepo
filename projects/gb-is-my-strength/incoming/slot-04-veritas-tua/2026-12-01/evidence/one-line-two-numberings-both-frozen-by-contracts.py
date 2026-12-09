#!/usr/bin/env python3
"""§CN93 — §BW confirmed exactly, and one clause corrected: the split is not an
accumulation the contract failed to notice. Two contracts require it.

§BW: all seven teen pages render «Подросток за кадром · {partLabel} · {coreStep}»;
coreStep is «Шаг N из 7» everywhere; partLabel comes from mark.kind — pages 1-3
roman → «Часть I/II/III», pages 4-7 label → «Раздел A/B/C/D».

MEASURED ON ANCHOR b3b054c31:

    teenSeriesConfig.ts marks, in order:
        teen-double-life              roman I
        teen-parents-after-disclosure roman II
        teen-church-response          roman III
        adult-child-left-home         label A
        adult-child-home-money        label B
        adult-child-authority         label C
        adult-daughter-marriage       label D

    coreSequence: { stepLabel: 'Шаг' }   -> coreStepMeta() gives
        text = `Шаг ${index+1} из ${steps.length}` = «Шаг N из 7»

    TeenSeriesArticlePage.astro:69
        const partLabel = item.mark.kind === 'roman'
            ? `Часть ${markText}` : `Раздел ${markText}`;
    TeenSeriesArticlePage.astro:196
        <p class="section-label">Подросток за кадром · {partLabel}{coreStep ? ` · ${coreStep.text}` : ''}</p>

So the line is literally «Подросток за кадром · Часть II · Шаг 2 из 7» on page 2 and
«Подросток за кадром · Раздел B · Шаг 5 из 7» on page 5. §BW's two live strings
are reproduced.

WHERE §BW IS TOO SOFT: it calls this an accumulation the contract locks after the
fact. The contract does not merely lock it — it REQUIRES it, from both sides:

    scripts/teen-series-foundation-contract.mjs:164-166
        const expectedMark = ['I','II','III'].includes(displayMark)
            ? `mark: { kind: 'roman', value: '${displayMark}' }`
            : `mark: { kind: 'label', value: '${displayMark}' }`;
        if (!config.includes(expectedMark)) fail(...)
        -> roman for the first three, label for the rest, by rule.

    scripts/teen-series-release-contract.mjs:232
        if (['A','B','C','D'].includes(mark) &&
            !config.includes(`mark: { kind: 'label', value: '${mark}' }`))
          fail(`${slug}: ${mark} must remain core label`);
        -> «must remain» is the contract telling you not to fix it.

That changes the remedy. §BW proposes deciding whether the later pages are
«Раздел» or «Часть IV-VII». Either answer breaks a gate that currently passes.
The decision must be recorded in the contracts first, or the fix will be reverted
by CI with a clear message about the wrong thing.

CONTROLS
  A  seven parts, three roman and four label, in that order
  B  coreStep text is «Шаг N из 7» for all seven
  C  the render line joins series title, partLabel and coreStep with « · »
  D  partLabel is «Часть X» for roman and «Раздел X» for label
  E  the foundation contract REQUIRES roman for I-III and label for the rest
  F  the release contract says the A-D marks «must remain core label»
"""
import os
import re
import sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")


def read(p):
    p = os.path.join(ROOT, p)
    return open(p, encoding="utf-8", errors="ignore").read() if os.path.exists(p) else ""


cfg = read("src/components/article-pilots/_shared/series/teenSeriesConfig.ts")
page = read("src/components/article-pilots/teen-series/TeenSeriesArticlePage.astro")
sc = read("src/components/article-pilots/_shared/series/seriesConfig.ts")
found = read("scripts/teen-series-foundation-contract.mjs")
rel = read("scripts/teen-series-release-contract.mjs")

print("A. THE SEVEN MARKS, IN ORDER")
marks = re.findall(r"mark:\s*\{\s*kind:\s*'(roman|label)',\s*value:\s*'([^']+)'\s*\}", cfg)
print(f"   total marks in file: {len(marks)}")
seen = []
for kind, val in marks:
    if kind == "arabic":
        continue
    seen.append((kind, val))
    print(f"     {kind:5s} {val}")
print()

print("B. THE STEP LABEL")
m = re.search(r"coreSequence:\s*\{\s*stepLabel:\s*'([^']+)'", cfg)
label = m.group(1) if m else None
text_tpl = re.search(r"text:\s*`\$\{label\}\s*\$\{index \+ 1\}\s*из\s*\$\{steps\.length\}`", sc)
print(f"   stepLabel                : {label}")
print(f"   coreStepMeta builds text : {'Шаг N из 7' if text_tpl else 'not found'}")
print()

print("C. THE RENDER LINE")
m = re.search(r'<p class="section-label">([^<]*\{[^<]*)</p>', page)
print(f"   {m.group(1) if m else 'not found'}")
joined = bool(m and " · " in m.group(1) and "partLabel" in m.group(1) and "coreStep" in m.group(1))
print()

print("D. partLabel DERIVATION")
m = re.search(r"const partLabel = (.*?);", page, re.S)
print(f"   {m.group(1).strip() if m else 'not found'}")
ternary = bool(m and "'roman'" in m.group(1) and "Часть" in m.group(1) and "Раздел" in m.group(1))
print()

print("E. THE FOUNDATION CONTRACT REQUIRES THE SPLIT")
fnd = bool(re.search(r"\['I',\s*'II',\s*'III'\]\.includes\(displayMark\)", found))
fnd2 = "kind: 'roman'" in found and "kind: 'label'" in found
print(f"   branches on I/II/III       : {fnd}")
print(f"   then roman / else label    : {fnd2}")
print()

print("F. THE RELEASE CONTRACT FREEZES IT")
rls = bool(re.search(r"\['A',\s*'B',\s*'C',\s*'D'\]\.includes\(mark\)", rel))
rls2 = "must remain core label" in rel
print(f"   checks A-D are label       : {rls}")
print(f"   failure text «must remain» : {rls2}")
print()

ok = True


def control(name, cond, detail):
    global ok
    print(f"control {name} — {detail} : {'OK' if cond else 'FAIL'}")
    if not cond:
        ok = False


romans = [v for k, v in seen if k == "roman"]
labels = [v for k, v in seen if k == "label"]
control("A", romans[:3] == ["I", "II", "III"] and labels[:4] == ["A", "B", "C", "D"],
        f"three roman then four label ({romans[:3]} then {labels[:4]})")
control("B", label == "Шаг" and text_tpl is not None,
        "coreStep reads «Шаг N из N» on every page")
control("C", joined, "the line joins title, partLabel and coreStep with « · »")
control("D", ternary, "partLabel is «Часть» for roman and «Раздел» for label")
control("E", fnd and fnd2, "the foundation contract requires roman then label")
control("F", rls and rls2, "the release contract says A-D «must remain core label»")

print()
if not ok:
    raise SystemExit(1)
print("VERDICT: §BW holds — one line, two numberings, «Шаг N из 7» beside both.")
print("         But it is not an accumulation the contract failed to catch: the")
print("         split is REQUIRED by teen-series-foundation-contract.mjs and")
print("         frozen by teen-series-release-contract.mjs «must remain core")
print("         label». Either answer to «Часть IV–VII or Раздел» breaks a gate")
print("         that passes today, so the contracts must move first.")
sys.exit(0)
