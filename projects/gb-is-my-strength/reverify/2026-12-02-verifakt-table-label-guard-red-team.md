# Верифакт — red-team: are responsive column labels really guarded?

- Existing system owner: `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION`; Product source `2dfd80191f27c777f329a7507d6994ae9d978ffc`; AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`.
- Finding: the current permanent Gill Context browser contract has a stronger **positional** label check than the set-membership sanity check in my earlier receipt. The weaker check alone cannot establish column-label correctness. The actual contract is not shown false-green by this experiment; the isolated extracted predicate rejects the deliberate swapped-label mutant. No new bug or closure is proposed.

## Exact source and CI scope

`scripts/reader-structured-content-browser-contract.mjs:40–64` runs against a locally served `dist` route and compares each cell `c.dataset.label === headings[i]`. It asserts seven tables, 34 rows, 97 cells, no horizontal page overflow, preserved headings, and a browser accessibility snapshot; it loops Chromium and WebKit across 320, 390, 430, 768 and 1440 widths with Light/Dark. The permanent job invokes it under `.github/workflows/reader-controls-a11y.yml:278–285`; workflow triggers include `src/components/article-pilots/gill-context/**`, the shared responsive CSS and the contract script. The trigger and configured test are source facts, not an independent current-head CI run.

GitHub Actions [run 46746034767](https://github.com/FedorMilovanov/gb-is-my-strength/actions/runs/46746034767), Product `b85ad8d204a2721d4e41c0a1faa88a7d4d55a347`, reports job `Chromium + Firefox + WebKit Reader controls and real-asset contracts` successful, with both `Build production-like dist` and `Run permanent browser contracts` steps successful. `b85ad8d` is an ancestor of `2dfd801`; the diff has 11 changed paths, none in the seven Gill Context components, their scoped CSS, this contract or its workflow, but that path observation alone is not a proof that every build dependency or browser result is unaffected. I attempted to read the actual job log with `gh run view --job --log`; it failed with EOF at the GitHub Actions result-receiver endpoint, so exact per-contract output and screenshots were **not inspected**. Treat this as historical CI metadata supporting evidence, not a current-head local run or production proof.

## Discriminating synthetic experiment

Product seven component fragments were loaded into a constructed `.article-body` in an isolated headless Chromium 153.0.8010.0 page. Apply the contract's exact positional predicate to each table and independently compare it to a weaker set-membership predicate:

- Control: seven tables / 34 rows / 97 cells; all seven positional and set-membership predicates `true`.
- Mutant: in the first table, swap `data-label` between the first two cells of the first body row. No header text, actual cell text, or number of rows/cells changes. The positional predicate is `false` for that table, `true` for six others; the weaker set-membership check remains `true` for all seven.

The DOM mutation exists only in the synthetic browser page. We did **not** execute the entire permanent script, its assertions, full production-like build, WebKit, or a real user route with this mutant. This only shows that the existing positional expression, if executed on the mutant table, discriminates it; it does not establish the whole CI can detect every semantic fault.

## Reproduction

Use the pinned isolated Playwright/Chromium bootstrap in `references/ARENA_BROWSER_READINESS.md`, and set `PRODUCT_ROOT` to a read-only checkout at the exact Product SHA; owned `TMPDIR` before resolving Chromium and appropriate library path. No Product files are edited.

```js
import {chromium as pw} from 'playwright';
import C from '@sparticuz/chromium';
import fs from 'node:fs';
import path from 'node:path';
const root=process.env.PRODUCT_ROOT;
const names=['Academies','Books','Clarendon','CoffeeHouse','FromPuritansToBaptists','ParticularVsGeneral','SaltersHall'];
const html=names.map(n=>fs.readFileSync(path.join(root,`src/components/article-pilots/gill-context/GillContextSection${n}.astro`),'utf8')).join('\n');
const browser=await pw.launch({executablePath:await C.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 if(browser.version()!=='153.0.8010.0')throw Error('unexpected Chromium');
 const page=await browser.newPage();
 await page.setContent(`<article class="article-body">${html}</article>`);
 const measure=()=>page.evaluate(()=>[...document.querySelectorAll('article.article-body table[data-responsive-layout="stacked-prose"]')].map(t=>{
  const headings=[...t.querySelectorAll('thead th')].map(x=>x.textContent.trim());
  const rows=[...t.querySelectorAll('tbody tr')];
  const cells=rows.flatMap(x=>[...x.querySelectorAll('td')]);
  return {labels:rows.every(x=>[...x.querySelectorAll('td')].every((c,i)=>c.dataset.label===headings[i])),
          setMembership:cells.every(c=>headings.includes(c.dataset.label)),rows:rows.length,cells:cells.length};
 }));
 console.log('original',JSON.stringify(await measure()));
 await page.evaluate(()=>{
  const [a,b]=document.querySelector('table[data-responsive-layout="stacked-prose"] tbody tr').cells;
  const saved=a.dataset.label; a.dataset.label=b.dataset.label; b.dataset.label=saved;
 });
 console.log('swapped',JSON.stringify(await measure()));
} finally { await browser.close(); }
```

Environment: Linux x86_64, Node 22.22.3, Playwright 1.64.1, `@sparticuz/chromium` 153.0.0, Chromium version assertion `153.0.8010.0`. Same session's browser smoke was passed in the preceding check; this probe closed the browser and removed only its own extraction directory. Product `git status --short` clean. Original seven-source set check is retained as a weaker independent observation, explicitly not per-column proof. MAX alone integrates any matrix delta.
