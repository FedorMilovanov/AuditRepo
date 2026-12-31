# GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT — independent stale-row re-verification

**Checked:** 2026-12-10
**Agent:** `arena-737f99e6` (branch `arena/737f99e6-auditrepo`, AuditRepo)
**Product anchor:** `main` `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (blobless clone HEAD verified equal)
**Subject:** PR #739 (arena/8533aa13) highlight — «GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT (OPEN-CURRENT) is stale», also PR #741 claim 2 («CHRONOLOGY row OPEN is stale»).
**Disposition:** **PROVEN — row is stale.** All six closure-boundary items of the row now hold at source + executed-contract + built-artifact level; the anchor that recorded the OPEN state predates the repair by ~16.5 h. Residual: hydrated DOM text of the `client:only` island is not executed here (boundary below).
**Scope:** independent re-verification only. No Product file was changed; no MASTER_BUG_MATRIX edit (row not owned by this agent — exact proposed wording lives in this document for the integrator channel).

## 1. Why the row is stale — ancestry receipts

| Evidence | Command / API | Result |
|---|---|---|
| Row anchor | `gh api repos/FedorMilovanov/AuditRepo/commits/bf6e40b3…` | `2026-12-08T21:33:15Z` |
| Repair PR #2515 | `gh api repos/FedorMilovanov/gb-is-my-strength/pulls/2515` | merged `2026-12-09T14:04:01Z`, head `b4725e370`, 8 files `+1991/-1` |
| `b4725e370` ⊂ main | `git merge-base --is-ancestor b4725e370… 850a1ca4…` | exit 0 (ahead 8 / behind 0) |
| anchor ⊂ fix | `git merge-base --is-ancestor bf6e40b3… b4725e370…` | exit 0 (fix ahead 12) |

The OPEN-CURRENT state recorded at `bf6e40b3` (2026-12-08 21:33Z) was written **before** the repair merged (2026-12-09 14:04Z); no counter-evidence commit exists between fix and main. Per §6 of the row's own stale-audit discipline (no counter-evidence on subsequent main) the OPEN wording no longer describes current main.

## 2. Closure-boundary item 1 — correct canonical Abram/Isaac/Jacob MT dates

Exact values read from Product main (all three layers agree):

| Record | `data/genealogy/genealogy.json` (v1) | `data/genealogy/v2/publishable/persons.json` | G07 requirement (row) |
|---|---|---|---|
| Terah | birth 1878 / death 2083, ageAtSon 70, lifespan 205 | `terah--gen-11-26` mt `{ageAtSon:70, lifespan:205, birthAM:1878, deathAM:2083}` | unchanged ✓ |
| Abraham | birth 2008 / death 2183, ageAtSon 100 | `abraham--gen-11-26` mt `{100, 175, birthAM:2008, deathAM:2183}` | **2008 ✓** |
| Isaac | birth 2108 / death 2288, ageAtSon 60 | `isaac--gen-21-26` mt `{60, 180, birthAM:2108, deathAM:2288}` | **2108 ✓** |
| Jacob (Gen line) | birth 2168 / death 2315 | `israel--gen-25-26` mt `{130, 147, birthAM:2168, deathAM:2315}` | **2168 ✓** |

`ageAtSon 70` semantics preserved as «Terah began fathering sons» — row requirement met (contract asserts `ageAtSon === 70`, §3).

## 3. Closure-boundary items 2–4 — bounded contract, publishable regeneration, AM 2298 anchor

The row required: bounded textual chronology contract Terah→Abraham→Isaac→Jacob + publishable regenerate through build-publishable-projection + AM 2298 Egypt anchor.

- **Contract exists and was executed** at main: `node scripts/genealogy-publishable-runtime-contract.mjs` → `rc=0`, `{"status":"genealogy-publishable-runtime-parity-ok","persons":154,"materializedParentRelations":170,…,"runtimeRelationEvidence":181}` (56 asserts total).
- **Instrument validated by negative control (this agent's addition):** locally reverting publishable Abraham to the pre-fix `{birthAM:1948, deathAM:2123}` makes the same contract fail `rc=1` with `Publishable runtime parity drift: [{"id":"abram","field":"chronology","expected":{…birthAM 2008…},"actual":{…birthAM 1948…}}]` — the guard detects the exact original defect class; restored afterwards (`git checkout --`).
- **Bounded asserts present in the contract** (source lines): Terah/Abram/Sarah bounds; `abram.chronology.mt.birthAM + 75 === terah.chronology.mt.deathAM` (Acts 7:4); Egypt anchor `chronologyAnchor('jacob-egypt') === jacob.chronology.mt.birthAM + 130` → **2168 + 130 = AM 2298** ✓ (row's required anchor).
- **Publishable regenerated, not hand-patched:** #2515 updated `v2/publishable/meta.json` `sourceHashes` (curatedV1/v2Persons/v2Meta hashes changed together with data), consistent with running the projection pipeline.

## 4. Runtime path to the node and detail panel (row item 6)

`src/pages/rodosloviye/index.astro` (Product main):

```
import publishablePersons from '../../../data/genealogy/v2/publishable/persons.json';
const persons = adaptPublishableGenealogy({ persons: publishablePersons, relations: publishableRelations });
<GenealogyTree client:only="react" persons={persons} eras={eras} relations={relationEvidence}>
```

- **Adapter executed over real data** (this agent, Node 22.22.3): `adaptPublishableGenealogy` → 154 runtime persons, `adaptPublishableRelationEvidence` → 181 evidence records — exactly the contract's expected counts; runtime `abram` chronology `{mt:{ageAtSon:100, lifespan:175, birthAM:2008, deathAM:2183}}`; the island-props-shaped JSON contains `"birthAM":2008` and not `1948`.
- **Built artifact (W3):** full `npm run astro:build` at exact main `850a1ca4` → `dist/rodosloviye/index.html` (332 593 B, 1 `<astro-island>`). Decoding its serialized `props` attribute: `birthAM` multiset includes **1878, 2008, 2108, 2168**; `deathAM` includes **2083, 2183, 2288, 2315**; **`birthAM:1948` absent**. The props are the island's sole data input (index.astro above), so node and detail-panel values are fed corrected chronology.
- **Environment note (no guard bypass):** sandbox Node was 22.22.3 while Product `engines.node >=22.23.4` (their own `astro7-satteri-contract` gate refused the first build attempt). A matching binary was obtained from the whitelisted npm registry (`node-linux-x64@22.23.4`), the build then passed the Product gate unchanged (`rc=0`).

**Honest boundary:** the hydrated DOM text rendered by the `client:only` React island after hydration was not executed — no browser runtime in this sandbox (playwright browser CDN is outside the allowed hosts; live gospod-bog.ru unreachable from the sandbox). Everything up to and including the island's props payload is proven; only the final render step remains a browser-level (W3-browser) witness for whoever has live access.

## 5. Secondary check — L1 maternal-edge census (REF09 four-mother claim)

Independently confirmed #739/#741 L1 against `v2/publishable`:

- `israel--gen-25-26` has exactly **12 children** (the 12 sons).
- Mother-role parent edges (23 total project-wide): **Leah → 6** (reuben, simeon, levi, judah, issachar, zebulun), **Rachel → 2** (joseph, benjamin) = 8/12 sons covered.
- **Dan, Naphtali, Gad, Asher have no mother edge; `bilhah` and `zilpah` are not person ids in publishable at all.**
- Consequence confirmed: REF09's four-mother grouping cannot be sourced from current publishable data without new reviewed evidence; a radial/spatial reading (ref06) that needs no maternal edges is fully supported. Also matches the legacy `jacob--mat-1-15` person carrying `chronology: null` (Matthew-line duplicate, not a defect).

## 6. Proposed disposition wording (for the integrator; not applied here)

> **GBS-GENEALOGY-PATRIARCH-CHRONOLOGY-SHIFT** — closed at source+contract+artifact-props level on 2026-12-10: anchor `bf6e40b3` predates fix #2515 `b4725e370` (merged 2026-12-09T14:04Z, ancestor of main `850a1ca4`); contract `genealogy-publishable-runtime-contract.mjs` passes at main and fails under pre-fix values (negative control); built `/rodosloviye/` island props carry birthAM 2008/2108/2168 (1948 absent). Residual: hydrated DOM witness (W3-browser) pending live-access session — optional, props are the island's sole input. Receipts: `projects/gb-is-my-strength/reverify/2026-12-10-genealogy-patriarch-chronology-stale-row-arena-737f99e6.md`.

## 7. Command appendix (reproduction)

```bash
# ancestry
gh api repos/FedorMilovanov/AuditRepo/commits/bf6e40b3… --jq .commit.committer.date
gh api repos/FedorMilovanov/gb-is-my-strength/pulls/2515 --jq '[.merged_at,.head.sha]'
git merge-base --is-ancestor <fix-sha> 850a1ca4…; git merge-base --is-ancestor bf6e40b3… <fix-sha>

# contract + negative control
node scripts/genealogy-publishable-runtime-contract.mjs            # rc=0 parity-ok
# (mutate publishable abram birthAM→1948) → rc=1 drift expected-2008-actual-1948; restore

# build + artifact witness
PATH=<node-22.23.4-bin>:$PATH npm run astro:build                   # 113 pages, rc=0
python3 -c "import html,re; … # decode astro-island props, count birthAM multiset"
```
