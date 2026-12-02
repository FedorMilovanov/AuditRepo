# Верифакт — document authority ordering: adversarial control

- Existing ID: `SYS-DOCUMENT-AUTHORITY-ORDER-CONTRADICTION`. Product main `2dfd80191f27c777f329a7507d6994ae9d978ffc`; AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`.
- Suggested disposition: **current-local** for the bounded source contradiction and the specific validator blind spot. Retain existing row; owner must adjudicate the intended hierarchy. No Product mutation, new competing policy, new row or unilateral MASTER edit.

## Current source vs scope of claim

`AGENTS.md:11–18` ranks current owner instruction first, current main second, source owners third and `OWNER-INVARIANTS` fourth for owner-sensitive decisions. `docs/DOCUMENT_AUTHORITY.md:12–20` likewise places Product tree and machine/source owners above registered normative documents. `docs/OWNER-INVARIANTS.md:10–18` explicitly ranks the current invariants and normative AGENTS above current main. `docs/WORK_MODES.md:32–39` provides a shorter pre-mutation list without that invariant. This is a literal ordering inconsistency; it does not prove every ordering category is semantically commensurate, an actual agent chose the wrong action, or which interpretation the owner intends. The distinction between implementation facts and owner-prescribed intent must remain explicit.

On the real, read-only Product checkout, `node scripts/document-authority-audit.mjs` returns 0 (`31 managed documents, 1 operational root`) and `node scripts/repository-control-plane-audit.mjs --no-report` returns 0 (`86 workflows, 158 npm scripts, 2188 local references, 18 required governance documents`, 7 adversarial workflow-permission fixtures). These controls currently pass despite the textual ordering discrepancy; green validates their own encoded contracts, not precedence consistency. No CI run or owner approval is implied.

Blob anchors: `scripts/document-authority-audit.mjs` = `cec3c1cae6bd6bb04755ac6e576d1ca11fb2db00`; `AGENTS.md` = `6fef162e5d08c9a438934953a371123cd8deeb75`; `docs/OWNER-INVARIANTS.md` = `c3c67df164420efc3a948c435d8f1fd142701098`; `docs/DOCUMENT_AUTHORITY.md` = `83bb2ff2c38e152169335cb1c0af41bbacc941e4`; `data/document-authority.json` = `52314a95ed6270c832f3f9cab51d813561dcfd5b`.

## Controlled executable counterexample

Copy the script, registry, all registered documents and the operational entrypoints to a disposable `/tmp/verifakt-authority` tree (33 targeted path names; script checks 31 registered docs). The script uses its own location as root and does not require a Product worktree. Test its real CLI:

| Case | Mutation | Actual `node scripts/document-authority-audit.mjs` |
|---|---|---|
| Original copied files | none | exit 0, `Document authority: PASS` |
| Adversarial precedence | in **copied** `AGENTS.md`, exchange the first and sixth list contents so historical/provenance is first and direct current owner instruction sixth | exit 0, same PASS |
| Negative control | retain the adversarial list, and change registered `AGENTS.md` from `current` to `historical` while leaving it normative and required | exit 1, four lifecycle/operational-root violations |

The permutation is an intentionally unacceptable test fixture, not a recommendation to lower owner instructions. The first experiment proves **this document-authority validator alone** cannot detect that semantic precedence inversion, while its lifecycle checks detect the control mutation. `.github/workflows/document-authority.yml` is configured to run this validator and the distinct repository-control-plane audit on `AGENTS.md` and docs changes.

**Follow-up composite check:** copied the entire Product working tree (excluding `.git`) to another owned scratch directory, made the same first/sixth permutation in its `AGENTS.md` only, and ran both workflow validation commands sequentially. `node scripts/document-authority-audit.mjs` exit 0, followed by `node scripts/repository-control-plane-audit.mjs --no-report` exit 0, both reporting PASS. This is local execution of the two workflow validator commands on a synthetic copy, not a GitHub Actions run. The workflow's separate `git diff --exit-code` step and any other CI checks were not executed on the mutant; the scratch copy has no `.git`. Do not present the synthetic mutation as a current actual owner decision.

### Reproduce

Use a fresh owned scratch path and pinned, read-only Product checkout; replace the two explicit `/path/...` values:

```sh
PRODUCT=/path/to/pinned/product SCRATCH=/path/to/owned/scratch python3 - <<'PY'
import json,os,shutil
from pathlib import Path
src=Path(os.environ['PRODUCT']); dst=Path(os.environ['SCRATCH'])
r=json.loads((src/'data/document-authority.json').read_text())
paths={x['path'] for x in r['documents']}|{'scripts/document-authority-audit.mjs','data/document-authority.json','README.md','AGENTS.md','AGENTS-REFERENCE.md'}
for p in paths:
 f=src/p
 if f.is_file():
  out=dst/p; out.parent.mkdir(parents=True,exist_ok=True); shutil.copy2(f,out)
PY
cd /path/to/owned/scratch
node scripts/document-authority-audit.mjs # expect 0
python3 - <<'PY'
p='AGENTS.md'; s=open(p).read()
a='1. текущая инструкция владельца;'; b='6. historical/provenance material только как evidence.'
assert s.count(a)==s.count(b)==1
open(p,'w').write(s.replace(a,'1. historical/provenance material только как evidence.').replace(b,'6. текущая инструкция владельца;'))
PY
node scripts/document-authority-audit.mjs # actual 0 despite inversion
python3 - <<'PY'
import json
p='data/document-authority.json'; d=json.load(open(p)); d['documents'][0]['status']='historical'
open(p,'w').write(json.dumps(d,ensure_ascii=False,indent=2))
PY
node scripts/document-authority-audit.mjs # expect 1 from registry control
```

For the follow-up, copy the pinned Product checkout into a separate fresh owned scratch tree without `.git` (e.g. `tar -C "$PRODUCT" --exclude='./.git' -cf - . | tar -C "$SCRATCH" -xf -`, with `set -o pipefail`), apply the same two-line AGENTS mutation shown above, then run both `node scripts/document-authority-audit.mjs` and `node scripts/repository-control-plane-audit.mjs --no-report` in that tree. Each produced exit 0.

Environment: Linux x86_64, Node 22.22.3, Python 3.11.2; all observations local. `git status --short` of Product was clean. Minimal closure remains owner-approved normative precedence (including fact/intent distinction), one current authority and a test that rejects a deliberately inverted precedence, without imposing a parallel governance stack. MAX owns integration.
