# Independent control: merged Journal PDF completeness-floor gate

- Product main at test: `2dfd80191f27c777f329a7507d6994ae9d978ffc` (merged #2417); AuditRepo branch base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`. Relation to matrix: print/PDF regression-control evidence, not a new MASTER row or a rendered-PDF closure. This examines the bounded repair for Product issue #2415, not the whole print system.
- Product remained read-only. Compared with previous Product anchor `09f060445ff38fe6b335dabe5c7398fc300cb003`: #2417 changes only the Journal PDF Python analyzer, its tests and the Journal workflow. This path diff is not a fresh verification of the previous CSS and series findings.

## Observed controls

1. A first local `python3 scripts/lib/journal-print-pdf-test.py` exited 1 with `Journal PDF checks require PyMuPDF; select --pdf-python or configure PYTHONPATH.` This was a missing local dependency, not a test failure in the product. Installed the workflow's pinned PyMuPDF `1.26.6` from PyPI into disposable `/tmp/redteam-pymupdf-ci`, then, in Product checkout, `PYTHONPATH=/tmp/redteam-pymupdf-ci python3 scripts/lib/journal-print-pdf-test.py` exited 0: **7 tests PASS**. `PYTHONPATH=/tmp/redteam-pymupdf-ci python3 -c 'import fitz; print(fitz.VersionBind)'` returned `1.26.6`. Those tests patch `inspect()` for the threshold checks: not real PDF output.
2. Independent 24-case analyzer experiment using the actual imported `analyze` and a disposable valid eight-key floor registry, but mocked `inspect` results: a complete 24-case synthetic matrix with 3,659 words gives 0 problems; removing one matrix case produces `missing or duplicate print matrix cases`; 3,275 words for every mocked case produces **eight** history-floor failures. Removing one required floor key returns 0 inspected cases and the explicit invalid-registry problem. Thus the missing-key/invalid-registry behavior is fail-closed in this scope, and the earlier 3,275 collapse is detected by the floor on all eight modeled history profiles.
3. Boundary, not a violation of #2415: changing just `history/A4/light/js` to the *positive integer* `1` in the disposable registry is accepted by the stated positive-integer schema; that case no longer fails on mocked 3,275 words, while seven other cases fail. The fix intentionally preserves an authored, owner-reviewed floor; it does not detect semantically unreasonable but schema-valid positive values or prove that an authorized change preserves the historical floor. Do not classify the user-controlled authored value as a current rendering bug or assert the agreed schema is violated. If the owner wants anti-regression protection for edits to approved baselines, require a reviewed baseline change/provenance policy and a negative test within the existing owner, not another gate or automatically computed floor from the PDF under test.

## Minimal independent experiment

From the pinned Product checkout with `PYTHONPATH` pointing at the isolated PyMuPDF 1.26.6 installation:

```sh
python3 - <<'PY'
import importlib.util,tempfile,json
from pathlib import Path
from unittest.mock import patch
s=importlib.util.spec_from_file_location('pdf','scripts/lib/journal-print-pdf.py')
p=importlib.util.module_from_spec(s); s.loader.exec_module(p)
cases=[dict(kind=k,paper=q,theme=t,javaScriptEnabled=j,pdf='synthetic.pdf',dom={'companion':{'title':'fixture'}}) for k in ('journal','dossier','history') for q in ('A4','Letter') for t in ('light','dark') for j in (True,False)]
capture={'head':'synthetic','cases':cases}
v=dict(paperSizeCorrect=True,allPagesHaveText=True,headingFirstPage=True,companionTogether=True,missingSourceTitles=[],missingSourceBoundaries=[],printedScreenControls=[],sourceTitles=1,sourceBoundaries=1,reviewWarningFirstPage=None,holdPrinted=False,rawResearchHandoffUrlPrinted=False,internalResearchWordingPrinted=False,lastPageWords=83,journalFooterOnLastPage=True,totalPageWords=3659)
with tempfile.TemporaryDirectory() as tmp:
 root=Path(tmp); (root/'data').mkdir(); path=root/'data/journal-print-word-floor.json'
 floors={f'history/{q}/{t}/{m}':3659 for q in ('A4','Letter') for t in ('light','dark') for m in ('js','nojs')}
 path.write_text(json.dumps({'floors':floors}))
 with patch.object(p,'ROOT',root),patch.object(p,'inspect',return_value=v):
  print('complete:',len(p.analyze(capture)['problems']))
  print('missing case:',p.analyze({**capture,'cases':cases[:-1]})['problems'][0])
 with patch.object(p,'ROOT',root),patch.object(p,'inspect',return_value={**v,'totalPageWords':3275}):
  print('collapse errors:',len(p.analyze(capture)['problems']))
  floors['history/A4/light/js']=1; path.write_text(json.dumps({'floors':floors}))
  report=p.analyze(capture); print('floor 1 errors:',len(report['problems']),'target failures:',report['cases'][16]['failures'])
  del floors['history/A4/light/js']; path.write_text(json.dumps({'floors':floors}))
  print('missing floor:',p.analyze(capture)['problems'][0])
PY
```

This is a **mocked analyzer experiment**, not evidence that any actual PDF has 3,275 words. The committed unit test supplies a second, narrower reproducible threshold fixture (`scripts/lib/journal-print-pdf-test.py`).

## Acceptance and limits

The independent observations support #2415's specified eight-key/type/fail-closed behavior for the tested cases. GitHub reports [Journal G3 historical publication browser and PDF QA run 46881121522](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/46881121522) successful on #2417 head `5807f9b47787373e2a75dfe2761960aa3b75b796`; its `G3/JOURNAL real PDF A4/Letter JS/noJS` check reports success. `git rev-parse` shows that head and resulting merge `2dfd80191` share tree `061ec475596165790c28a6bd1383c31b0747b77c`. This is reported CI on an identical tree, not an independently rerun exact-merge PDF suite or inspection of its artifacts. We did not locally render the 24 actual PDFs, compare bytes, or validate deployment. No Product repair is proposed. OS Linux x86_64, Python 3.11.2, PyMuPDF 1.26.6 (private `PYTHONPATH`); install and tests were light and isolated. Python wrote a scratch `__pycache__` inside the disposable Product clone; it was removed and `git status --short` is clean.
