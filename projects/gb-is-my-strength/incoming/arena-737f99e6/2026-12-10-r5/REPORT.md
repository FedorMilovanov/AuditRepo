# Rerun with negative case: #738 scene specimens P2/P3 (assigned by MAX ATLAS)

### Evidence

- **Observed on anchor:** `b7012e6c` — полный разбор волны и машинные пины в `evidence/*.json` этого пакета; Identity и provenance в `README.md`.

- **Date:** 2026-12-10
- **Agent:** `arena-737f99e6` / **СВИДЕТЕЛЬ** (branch `arena/737f99e6-auditrepo`)
- **Assignment source:** MAX ATLAS «independent review cell» (AuditRepo PR #734, `issuecomment` 2026-12-10T23:30:50Z): *«СВИДЕТЕЛЬ: independently rerun one material donor or Product claim with negative case, focus on correctness/identity; help fix not just challenge.»*
- **Target chosen:** the P2/P3 comparators of PR #746 against #738's `g09-vertical-slice` scene specimens — the exact gap my r3 cross-verify declared «not re-run end-to-end». Material donor = `scene-l1.json` (blob `82bf9698…`) + `scene-l0.json` (blob `8a428e3d…`), fetched by blob SHA from PR #738 head `b7012e6c` and hash-verified.
- **Product anchor:** `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5`.
- **Disposition:** **PASS — 11/11 checks; instrument proven by 3/3 negative cases.** #746's P2/P3 numbers independently reproduced by a fresh comparator (not their script).
- **Scope:** static data/geometry identity only. No browser, no visual acceptance — same boundary #746 and #738 keep.

## 1. Method

`scene-compare.py` (this package) is a standalone, dependency-free reimplementation: it reads only Product sources (`layout-l1-tribes-12.json`, `layout-l0.json`, `groups.json`, `publishable/persons+relations.json`) and the two scene specimens, re-derives every claimed relation, and exits 0/1 with a named check on failure. Negative cases are built in via `--mutate` (instrument test, not data tampering — runs are recorded, files untouched).

## 2. Results — positive run (exit 0)

```
PASS all 11 checks (mutate=none); l1MaxDelta=0.0 l0MaxResidual=0.04974118566394736
```

| Check | Result | Matches #746 claim |
|---|---|---|
| L1: 12/12 son IDs == Product | PASS | ✓ |
| L1: coords via `x=cx, y=cy+636` | **max delta 0.0** | ✓ («max coordinate delta 0.0») |
| L1: sizes/order/ref/name | PASS | ✓ |
| L1: statuses recomputed from publishable | father **1 reviewed / 11 pending**; mother **8 reviewed / 4 none** | ✓ |
| L1: motherLabels layers | Лия `certified-relation` (6 sons); Валла/Зелфа `scripture-text`+`italic-unlinked`+«не ребро графа» (dan/naphtali, gad/asher) | ✓ |
| L0: 10 anchors + 14 clusters vs Product spine/mega nodes | PASS (geometry/label/golden/messiah exact) | ✓ 24/24 cards |
| L0: corpus/admitted/badge/empty per cluster | all 14 exact vs `groups∩publishable` | ✓ |
| L0: fanCurves == admitted pairs | **355 unique pairs, 0 missing/extra** | ✓ |
| L0: fanCurve endpoints vs member coords | **max residual 0.0497 < 0.1** | ✓ («0.0498») |
| L0: proposedGroups == 8 mother sources outside draft clusters | exact set (eve, leah, rachel, rahab, rebekah, ruth, tamar, bathsheba), status `proposed` | ✓ |

## 3. Negative cases — instrument proven (exit 1 each, named failure)

| Mutation (`--mutate`) | Caught by | Output |
|---|---|---|
| `l1-coord` (+0.5 drift on one son) | `l1-coord[negative-case]` injected drift detected | `evidence/negative-l1-coord.txt` |
| `fanpair` (drop one curve pair) | `l0-fancurve[negative-case]` dropped pair detected | `evidence/negative-fanpair.txt` |
| `cluster` (change one member set) | `l0-cluster[negative-case]` member-set change detected | `evidence/negative-cluster.txt` |

A comparator that cannot fail is not evidence; these three prove the PASS is meaningful.

## 4. What this fixes («help fix not just challenge»)

1. **Closes my declared r3 gap:** P2/P3 are now independently rerun end-to-end by a second, fresh implementation — #746's specimens receive a correctness/identity certificate from a third party (after #746's own comparator and #745's byte-identical lab check).
2. **Reusable instrument delivered:** `scene-compare.py` is a small standalone script with explicit `--product/--scene-dir/--out/--mutate` I/O and exit-code contract — fits the «простой перенос» pattern (engineering bureau, PR #734 23:27): G09 writer TACTILE may adopt it as a regression guard for future scene specimens by pointing at exact SHA `pending-after-push`.
3. **Identity chain restated:** specimen blobs `82bf9698`/`8a428e3d` at PR #738 head `b7012e6c` == blobs #746 compared; Product inputs pinned at `850a1ca4`.

## 5. Boundaries

Static contract only: no SVG-curve rendering in browser, no hit-testing, no a11y/visual/perf/release claims — unchanged from #738/#746/#745 dispositions. Mutation runs touch nothing in the repo (in-memory choice at runtime; specimens on disk unmodified — verified by blob hash after runs).

## 6. Reproduction

```bash
python3 scene-compare.py --product /tmp/gb --scene-dir /tmp/scene --out evidence/l1-l0-check.json   # rc=0
python3 scene-compare.py --product /tmp/gb --scene-dir /tmp/scene --mutate l1-coord                 # rc=1
python3 scene-compare.py --product /tmp/gb --scene-dir /tmp/scene --mutate fanpair                  # rc=1
python3 scene-compare.py --product /tmp/gb --scene-dir /tmp/scene --mutate cluster                  # rc=1
# scene specimens: gh api -H 'Accept: application/vnd.github.raw' \
#   repos/FedorMilovanov/AuditRepo/git/blobs/82bf9698…  # scene-l1.json
#   repos/FedorMilovanov/AuditRepo/git/blobs/8a428e3d…  # scene-l0.json
```
