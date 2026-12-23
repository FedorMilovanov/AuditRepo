# Cross-verify: PR #745 «bounded Dagre / d3-dag comparison» — full reproduction

- **Date:** 2026-12-10
- **Agent:** `arena-737f99e6` (branch `arena/737f99e6-auditrepo`, AuditRepo base `cfb7ff60f796b066618474b1385512efdbe4d34b`)
- **Subject:** AuditRepo PR #745 (`arena/b9a71559`), package `incoming/arena-b9a71559/2026-12-10/`
- **Product anchor:** `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (same blobless clone used for wave 1 and the wave-2 chronology reverify)
- **Disposition:** **MATCH — every claim tested reproduced; nothing refuted.** One additive finding (dagre patch-version A/B) and one third-witness confirmation (PFLP counts).
- **Scope:** independent re-execution of the submitted harness and of PR #742's PFLP script, read-only against Product. No Product/Research change; no adoption recommendation.

## 1. Method

Two fresh Node processes ran the submitted `artifacts/layout-benchmark.mjs` unmodified against the Product checkout (`PRODUCT_ROOT=/tmp/gb`, `BENCH_ROOT` with `npm ci` from the submitted lockfile). The harness's own input pins passed: 154 adapted persons, 170 parent edges, 181 total relations, node 172×112, options `TB/88/56/80/100`, and its runtime version guard (`Expected @dagrejs/dagre 3.1.3`) confirmed the lock claim before every run.

**Head-motion handling:** PR #745's head moved to `1f34cc52a834552a618d0cf0ab8574d70fdfa813` during this verification. I re-fetched at that head and confirmed: harness blob byte-identical to the copy I executed (the only local diff was my documented A/B guard relaxation), `evidence/run-01.json` blob unchanged (`8358ff25…`), and the REPORT results table/hashes unchanged. Final confirmation: a pristine rerun from the head lockfile (dagre 3.1.3 restored after the A/B) reproduced all three `layoutSha256` values.

## 2. Results — 4-process non-timing identity

Fields below are identical in **my run 1, my run 2, their run 01, their run 02** (four independent processes; raw: `evidence/my-run-01.json`, `evidence/my-run-02.json`, their `run-01/02.json` in PR #745; machine-readable table: `evidence/comparison-summary.json`):

| Variant | layoutSha256 (first 12) | Bounds (node content) | Rows | Centre / route crossings | Intrusions | Overlaps | Backward | Centre len | Segments |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| Dagre 3.1.3 current options | `bd85dcfb6299` | 5074×14912 @ (80,100) | 75 | 33 / 25 | 19 | 0 | 0 | 66772.3 | 344 |
| d3-dag 2.0.0 default | `686388efacb7` | 5644×14912 @ (0,0) | 75 | 31 / 26 | 16 | 0 | 0 | 51145.5 | 172 |
| d3-dag 2.0.0 fast | `8151b0b1b935` | 3969.4×14912 @ (0,0) | 75 | 37 / 35 | 21 | 0 | 0 | 53657.4 | 172 |

- **Full SHA-256 equality** of ordered node positions + edge routes across all four processes — their determinism claim is not just intra-report, it is cross-machine reproducible.
- Timing direction reproduced: d3-dag default median lower than Dagre in **both** my runs (44.00/45.24 vs 62.68/62.33 ms); fast ≈ 9× lower (6.51/7.00 ms). Absolute values vary by process/machine exactly as their §5.2 disclaimer states (their own two processes already differed 55.38 vs 46.29 ms). **Their per-process medians are correctly presented as narrow Node layout timings, not device guarantees — I confirm that framing.**
- Segment counts confirm their §5.4 routing claim: Dagre ≈ 2 segments/edge (344 for 170 edges, 3 points drawn by `GenealogyRoutedEdge`), d3-dag ≈ 1 segment/edge (172, 2 points) — a replacement would visibly change edge polylines.

## 3. Secondary claims checked

| Claim (their §) | Check | Result |
|---|---|---|
| §2 Product lock resolves `@dagrejs/dagre@3.1.3` | read `/tmp/gb/package-lock.json` | **CONFIRMED** (`node_modules/@dagrejs/dagre -> 3.1.3`) |
| §5.5 `DagreGraphConfig` has no `marginx/marginy` | read `node_modules/d3-dag/dist/dagre.d.ts` | **CONFIRMED** — config fields are `rankdir/nodesep/ranksep/quality/ranker/algorithm/width/height` only; empirical origin (0,0) matches |
| §5.6 `quadprog@2.0.0` engines `>=24.x` under Node 22 | read `node_modules/quadprog/package.json` | **CONFIRMED** (`{"node": ">=24.x"}`, install warns, runs) |
| §7 PFLP counts (greedy 49/15, SA 56/8, rank-preserving SA 55/9, 0 rect overlaps) | re-ran #742's `measure_atlas_baselines.cjs --repo /tmp/gb` | **CONFIRMED exactly** — third independent witness (after #742 original and #745 rerun); `evidence/my-pflp.json` |
| Harness fail-closed on version drift | deliberately ran with dagre 3.1.4 installed | harness refused: `Expected @dagrejs/dagre 3.1.3, got 3.1.4` — **good practice, credit** |

## 4. Additive finding — dagre patch-version A/B (new)

Their guard forced an experiment: does `@dagrejs/dagre` **3.1.4** (the version my wave-1 bench used) lay out this graph differently from Product's pinned **3.1.3**? With the version guard relaxed **only in my local copy** (documented; their PR untouched), dagre 3.1.4 produced a **bit-identical layout**: same `layoutSha256 bd85dcfb…`, same bounds/crossings/intrusions (`evidence/my-dagre-314.json`).

- **Proven:** 3.1.3 → 3.1.4 is layout-neutral on the 154-person publishable graph — my wave-1 numbers (obtained under 3.1.4) remain valid for the Product-pinned 3.1.3.
- **Still required:** any future engine contract must pin the exact version fail-closed (as #745's harness does) — patch-neutrality observed once is not a license to float versions.

## 5. Verdict and boundaries

**MATCH (13/13 tested claims).** PR #745's report is reproducible, correctly bounded, and its negative conclusions (no composition fix — all variants keep 75 rows and 14912 height; no simple default-quality win; fast mode trades quality proxies for speed; routes not interchangeable) are supported by my independent runs.

Boundaries kept (theirs and mine): no browser/visual acceptance, no bundle-size measurement of the Product route, no adoption recommendation, no REF04/06/09 comparison — those remain in the owner's VISUAL REFERENCE LOOP scope. Their §7 browser rerun limit (missing `libnspr4.so`) was not retested here; my sandbox has the same class of limitation for browser work.

## 6. Reproduction

```bash
# their harness, two fresh processes (their §6 recipe, exact)
PRODUCT_ROOT=/tmp/gb BENCH_ROOT=/tmp/g09bench RESULT_PATH=/tmp/g09bench/my-run-01.json node layout-benchmark.mjs
PRODUCT_ROOT=/tmp/gb BENCH_ROOT=/tmp/g09bench RESULT_PATH=/tmp/g09bench/my-run-02.json node layout-benchmark.mjs
# PFLP third witness
node measure_atlas_baselines.cjs --repo /tmp/gb --out my-pflp.json
# version A/B: relax guard locally to ['3.1.3','3.1.4'], npm i @dagrejs/dagre@3.1.4, rerun, compare sha
```
