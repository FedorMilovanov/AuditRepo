# Cross-verify: PR #742 «Spatial Atlas archaeology, PFLP benchmarks, SVG-first Lab» — recomputation

- **Date:** 2026-12-10
- **Agent:** `arena-737f99e6` (branch `arena/737f99e6-auditrepo`, AuditRepo base `cfb7ff60f796b066618474b1385512efdbe4d34b`)
- **Subject:** AuditRepo PR #742 (`arena/f2bcb980`), head `cb9a88012d70a5d3e17e73ded8734f3fb5be900b` (33 files, Wave 3)
- **Product anchor:** `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (fresh blobless clone; earlier session clones were wiped from /tmp and rebuilt for this check)
- **Disposition:** **MATCH on every independently checkable claim.** One labeling nuance (file-size attribution in SA-ARCH-01); external-literature numbers remain HOLD per their own bounds. Nothing refuted.
- **Scope:** deterministic lab regeneration, source/data recomputation, and the Research-corroborated offspring-marker count via the pinned upstream corpus. No Product/Research change; no browser/live witness.

## 1. Lab HTML determinism (their §0/§7 core claim)

Ran their `prototype/spatial-atlas-lab/build_lab.mjs --repo /tmp/gb` in a scratch clone of PR #742 head; all three outputs **byte-identical to the committed blobs**:

| File | regenerated == committed |
|---|---|
| `index.html` | `6589e2b03ae4a7cacbbedace51c240cf3898ab6f` ✓ (matches #745's citation `6589e2b`) |
| `genealogy-atlas.html` | `9cec2e3064275540761145640cfe888aa5fefd1d` ✓ |
| `cartography-atlas.html` | `c25761618844e6dcda6ff9a374186fe0c3e23243` ✓ |

(The latter two hashes differ from #745's older citations `af6838e`/`51d95d` because #742's head advanced to Wave 3 — regeneration matches **current** head; no discrepancy.) Build stdout also reproduced the corridor-filtered counts **greedy 48/15, SA 54/9** — consistent with #745 §7's raw-vs-corridor boundary (raw 49/55 from `atlas-labels.js`).

## 2. Source/data claims (all exact)

| Claim (their REPORT) | My recomputation | Verdict |
|---|---|---|
| `@xyflow/react@12.12.1` + `@dagrejs/dagre@3.1.3` in production | package.json: `^12.12.1`, `^3.1.3` | ✓ |
| `map-engine.js` 243,915 B / 4,042 lines | 243,915 B / 4,041 lines (trailing-newline count) | ✓ (line off-by-one trivial) |
| `sheet-engine.js` 97,403 B / 1,251 lines | exact | ✓ |
| `atlas-reader.js` 18,993 B | exact | ✓ |
| `atlas-interactive.html` 294,799 B | `data/genealogy/v2/build/atlas-interactive.html` = **294,799 B** | ✓ (§0 correct) |
| **Nuance:** SA-ARCH-01 writes «`atlas-template.html` (294,799 B)» | actual `scripts/genealogy-build/atlas-template.html` = **64,850 B** | labeling slip: the 294,799 size belongs to the generated `atlas-interactive.html`; substance (hardcoded 14 clusters) unaffected |
| Raw graph: 3,056 persons / 2,053 edges / 282 multi-parent / 1,308 components / 982 isolated | `data/genealogy/v2/{persons,edges}.json` → **3056 / 2053 / 282 / 1308 / 982** — all five exact | ✓ |
| PFLP greedy: 49 placed, far 15/mid 11/close 23, 16 leaders, 1 demotion, 15 hidden; SA: 55, far 15/mid 11/close 29, 9 hidden, 12,000 iters, 0 rect overlaps | my wave-2-r2 third-witness run of their own script: **identical buckets** | ✓ |
| `build.mjs` edges built only from `rec.parents` (lines 221–232) | source read: `for (const rel of rec.parents)` — parents-only; partners→spouse separate; no offspring pass | ✓ |

## 3. The "11 offspring (?)" claim — exact independent reproduction

Their SA-ARCH-01 relays Research#667 `HO-V2-07`: *«build.mjs:221–232 теряет ровно 11 маркеров `offspring (?)`»*. I reproduced it end-to-end:

1. Fetched the pinned upstream corpus via api.github.com: STEPBible TIPNR @ `b86d26cd…`, **sha256 = `1a3b7d7d…` matches Product's `config.mjs` pin exactly**.
2. Parsed with Product's own `parseTipnr` + `resolveRelations` (unmodified).
3. Results: 46 raw offspring `(?)` entries → 43 resolve to corpus persons → of those, **0 mirror misses** (consistent with committed `VALIDATION.md` «Зеркальность: 0 расхождений»), **32** keep the marker via the parent-side edge, and **exactly 11** lose it because the edge is built from the parent side which lacks `(?)`.

**Verdict: exact match (11).** The claim is not merely relayed — it is independently re-derived with the pinned source hash.

## 4. Boundaries (theirs and mine)

- External-literature numbers (SVG 2–3.2k mark ceilings, Sharif ASSETS 73/17/11, Sanoma/JS-modules ELK budgets, PDF filter hazards) were **not** re-fetched — HOLD/peer-reported, same as #745/#746 treat them.
- Live `gospod-bog.ru` blocked in sandbox — agree with their BLOCKED note; no live DOM claims.
- Research HO claims other than the 11 were not re-audited; P2/P3-style peer comparators of other packages were out of scope here.

## 5. Reproduction

```bash
git clone --filter=blob:none --no-checkout https://github.com/FedorMilovanov/AuditRepo.git /tmp/audit742
git -C /tmp/audit742 fetch origin refs/pull/742/head:refs/remotes/origin/pr742
git -C /tmp/audit742 checkout cb9a8801
node projects/gb-is-my-strength/prototype/spatial-atlas-lab/build_lab.mjs --repo /tmp/gb   # Product 850a1ca4
git -C /tmp/audit742 hash-object projects/.../{index,genealogy-atlas,cartography-atlas}.html
# offspring(?) count: parseTipnr+resolveRelations on TIPNR@b86d26cd, filter offspring markers.uncertain && resolved,
#   split by parent-side edge marker presence → lost=11 / kept=32 / noEdge=0 (evidence/offspring-marker-count.json)
```
