#!/usr/bin/env python3
"""§AS arm A — how many chain contracts assert on source TEXT?

A "source-text contract" here: a script that (a) reads a file with
readFileSync/readFile and (b) asserts on its contents with assert.match /
assert.doesNotMatch. Such a script cannot distinguish code from comment, and
cannot see anything the text does not literally say.

The census walks the 51 leaf commands of validate:static-publication and
workflows:check, resolves each to the script file it runs, and classifies.
Control: a known source-text contract must be found, and a known runtime test
must not be counted as one — otherwise the classifier is guessing.
"""
import json, os, re, sys

ROOT = os.environ.get("PRODUCT_ROOT", "/tmp/gbs")
pkg = json.load(open(os.path.join(ROOT, "package.json"), encoding="utf-8"))
S = pkg["scripts"]


def expand(name, seen=None):
    seen = seen or set()
    if name in seen or name not in S:
        return []
    seen = seen | {name}
    out = []
    for tok in re.split(r"\s*&&\s*", S[name]):
        tok = tok.strip()
        m = re.fullmatch(r"npm run ([\w:@\-.]+)", tok)
        out += expand(m.group(1), seen) if m else [tok]
    return out


leaves = list(dict.fromkeys(expand("validate:static-publication") + expand("workflows:check")))
files = []
for l in leaves:
    m = re.search(r"([\w\-.]+\.(?:m?js|cjs))", l)
    if m and os.path.exists(os.path.join(ROOT, "scripts", m.group(1))):
        files.append(m.group(1))
files = list(dict.fromkeys(files))

src_text, runtime, other = [], [], []
for f in files:
    body = open(os.path.join(ROOT, "scripts", f), encoding="utf-8").read()
    reads = re.search(r"\b(readFileSync|readFile)\s*\(", body) is not None
    asserts = re.search(r"assert\.(match|doesNotMatch)\(|\.toMatch\(", body) is not None
    if reads and asserts:
        src_text.append(f)
    elif re.search(r"playwright|chromium|webkit|\blaunch\s*\(", body):
        runtime.append(f)
    else:
        other.append(f)

print(f"chain leaf commands                    : {len(leaves)}")
print(f"  distinct script files                : {len(files)}")
print(f"  source-text contracts (read+match)   : {len(src_text)}  {src_text}")
print(f"  runtime/browser tests                : {len(runtime)}")
print(f"  everything else (exit-code logic)    : {len(other)}")

known = "ci-browser-print-stability-contract-test.mjs"
ctrl_runtime = "public-surface-cross-browser-matrix.mjs"
ok_a = known in src_text
ok_b = ctrl_runtime not in src_text
print(f"\ncontrol A — {known} classified as source-text : {ok_a}")
print(f"control B — {ctrl_runtime} NOT classified         : {ok_b}")
sys.exit(0 if (ok_a and ok_b) else 1)
