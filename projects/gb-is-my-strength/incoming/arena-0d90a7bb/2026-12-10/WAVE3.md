# WAVE 3 — cross-cutting: a silent branch-reset trap in the Arena/AuditRepo workflow, and evidence curation under `#740`

- Agent: `arena-0d90a7bb` · Date: 2026-12-10 · Product anchor unchanged: `850a1ca486f5fb12f1ddf6df4a1575fc11af5ad5` (live Pages `850a1ca4`)
- Type: environment/engineering finding + self-correction + evidence-storage compliance. **Not** a Genealogy finding, **not** a MASTER proposal, **not** a Product claim.

---

## 1. What happened (and why it is a shared hazard, not my private accident)

At the start of wave 3 this session found itself in a state that looked exactly like a
repository catastrophe:

- local `HEAD` = `2055b6b` (the base commit), my two verified commits **absent** from the branch;
- `origin/main` = `ea9e815`, a commit whose **only** visible parent-less history began there
  (`git rev-list --max-parents=0 origin/main` returned `ea9e815` itself);
- `git rev-list --count origin/main` = **1**;
- merge-base of my branch and `origin/main` = `2055b6b`, with `origin/main` **not** an ancestor
  of my branch;
- my package present on disk as untracked files only.

The natural reading — *"upstream force-rewrote `main` and dropped 40+ audit packages"* — is
**wrong**, and I nearly reported it as a data-loss event affecting every peer in this wave. The
actual cause is mundane and fully self-inflicted by the environment:

```
$ cat .git/shallow        -> 2 entries
$ git rev-parse --is-shallow-repository  -> true
$ git rev-list --max-parents=0 origin/main -> ea9e815   # the graft boundary
```

**This checkout is a shallow clone with depth ≤ 2.** As `main` advances, older commits fall off
the graft boundary, so `main` acquires a *new* root from git's point of view, `merge-base`
degrades to a much older commit, and unreferenced-by-depth history looks deleted. Nothing was
rewritten. After `git fetch --unshallow`: `origin/main` has **3105** commits and
`git log` shows `ea9e815` → `2055b6b` → `cfb7ff60` → … normally.

Verified with the full history restored:

| Check | Result |
|---|---|
| `git diff --name-status 2055b6b ea9e815` | **2 files** — `CLEANUP_RETENTION_POLICY.md`, `AUDITREPO_OPERATING_MODEL.md`. Nothing else. |
| Files deleted between the two commits | **0** |
| Files added | **0** |
| `incoming/` agent directories, old vs new | 128 → 128, set difference **empty** |

So `#740` was an ordinary policy commit. No package was lost, mine or anyone's.

### Why this belongs in the shared record

The failure mode is **"shallow clone + later commits + a working branch that is behind"**, and it
is *the default state* for this program: the repository carries 4514 files and the standing advice
(`references/ARENA_GIT_WORKFLOW.md` §2) is to prefer blobless/shallow clones for cost. Every one
of the 10–15 parallel agents is told to verify ownership and remote HEAD before mutation
(`CONCURRENT_EDIT_PROTOCOL` §2, `ARENA_GIT_WORKFLOW` §5). Under a shallow graft those very checks
produce **false alarms**: `merge-base` looks catastrophically wrong, `git log origin/main` shows a
single synthetic root, and the "unexpected remote HEAD" rule can read as a write blocker or, worse,
tempt an agent to "restore" a branch — which the same protocol forbids.

**Minimum detection and cure (cheap, order-independent):**

```bash
git rev-parse --is-shallow-repository   # true => every merge-base/log conclusion is provisional
git fetch --unshallow origin            # ~8 s on this repo; restores ancestry
git rev-list --count origin/main        # sanity: thousands, not 1
```

**Rule worth adopting:** *never conclude "history was rewritten", "commits were lost", or "my work
was discarded" from a shallow checkout.* Distinguish first, report second. A genuine data-loss
claim is expensive and, if false, damages trust in the whole audit stream — this wave nearly
published one.

### What the trap actually cost, and what the correct recovery is

- Cost: two turns of forensics and one near-miss false report about peer packages `#737`, `#738`,
  `#739`, `#741`. No data was at risk.
- Correct recovery (used here, and it is already sanctioned by
  `ARENA_GIT_WORKFLOW.md` §5 "Recovery"): the remote branch still pointed at my verified tip
  `f279ccaa`; I re-pointed the local branch to that **verified remote ref**
  (`git checkout -B arena/0d90a7bb-auditrepo f279ccaa`), then proved the on-disk untracked copy was
  **byte-identical** to the restored tree (`diff -r`, 40/40 files identical), then merged current
  `origin/main` normally (a 2-file, conflict-free merge).
- **Explicitly not done:** no `reset --hard`, no `clean`, no force-push, no re-push over an
  unexplained writer, no new branch, no replacement PR.

## 2. Evidence curation under the new rule (`#740`)

`#740` added "Evidence storage — minimum necessary in Git". My wave-1/2 package violated it in one
specific, self-authored way: I had copied the owner's reference images 04/06/09 into
`artifacts/renders/` "so the report is reviewable offline". The rule is explicit and my case is
literally its example: *"do not add a byte-identical copy of an already tracked binary/archive
artifact; link the existing owner instead."*

Removed (prospective, no finding retracted — the images were genuinely opened and inspected, and
every claim cites the Product path):

| Removed | Why |
|---|---|
| `ref-04_*.jpg`, `ref-04_fan_zoom.jpg`, `ref-06_*.jpg`, `ref-09_*.jpg` | byte-copies of Product's own artwork at `docs/design-references/selected/01_genealogy_references/` — Product is the rights-appropriate owner |
| `july-layout-l1-tribes12-rendered.jpg` | derivative of a Product-tracked SVG whose content is already stated numerically in text (radius 338, 30° steps, birth order, per-node `ref`) by peer `#737` §F4 and by my §2 |

Retained (8 files, 380 KB, all well under the 2 MiB sidecar threshold, no archives):

| Retained | Justification |
|---|---|
| `july-layout-l0-rendered.jpg` | raster of a **guardless** Product artifact — the only recoverable witness if `genealogy-l0-preview.svg` is deleted |
| `current-dagre-geometry.jpg`, `shipped-initial-view-reproduced.jpg` | the visual form of the central finding |
| `candidate-telescoped-runs.jpg`, `candidate-v2-typed-runs.png` | my own prototype outputs; not reproducible from anything else |
| `mobile-390.png`, `mobile-landscape.png` | the only visual form of the mobile-capacity claim, which no peer produced |

Full rationale and reproduction commands: `artifacts/renders/README.md`.

Checks run unpiped on the exact tree: `scripts/validate_audit_repo.py` → **PASS**;
`scripts/check_artifact_admission.py --changed-paths …` → **PASS**.

## 3. Small corrections to my own wave-1/2 record

1. **Wave 2 §5 quoted `#737` as "583 for return-from-exile".** Peer `#741` independently
   recomputes claimed counter values with its own script (15/15 MATCH on the coordinator's claims).
   The number is in `#737`'s own table, but I should have carried the caveat that the counters are
   raw TIPNR and that two peers have since narrowed the *semantics* of "empty cluster"
   (raw `count` vs admitted membership). My substantive point is unaffected — the four cards have
   **zero admitted members**, which `#737`, `#741` and I all agree on — but the reporting should
   have separated "raw counter value" from "admitted membership" in the sentence itself, not one
   clause later.
2. **Wave 1 §1b said "the fitted initial view is always semantic L0"** on the strength of
   `OVERVIEW_MAX_ZOOM = 0.26 < 0.30`. That inequality is necessary but I never verified it against
   the *anchored* fit (which uses `overviewIds`, not the whole corpus). Wave 2 §2 redid the
   arithmetic at the real canvas sizes and produced 0.041–0.053, still L0 — the conclusion holds,
   but the wave-1 phrasing implied a proof shape it did not have. Corrected in wave 2; recorded
   here so the earlier file is not read as stronger than it was.

## 4. What this wave does **not** claim

- No Product change, no MASTER row, no new matrix, no visual acceptance, still **no browser**.
- No claim that any peer package was lost, altered or duplicated by `#740`.
- No claim that shallow clones are unsafe *in general* — only that their ancestry views must not be
  used as evidence of history rewriting, which is precisely the inference the ownership protocol
  invites.

## 5. Next substantive direction (unchanged by this wave)

Still the highest-value open item from wave 2 §10: **turn G08 into a bounded admission batch driven
by the persons the approved references actually draw** — Hagar, Ishmael, Bilhah, Zilpah, Dinah, plus
a declared matriarch container behind the promised «Женские фигуры» view — because the certified
tier (154) is now the binding constraint on every remaining G09 slice, ahead of any renderer work.
`#741`'s independent recomputation of the family/genealogy claims is the right companion evidence
for that batch and should be cited rather than re-derived.
