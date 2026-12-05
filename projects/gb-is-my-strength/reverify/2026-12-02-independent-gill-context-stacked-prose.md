# Independent check: Gill Context responsive table scope

- Existing owners: `SYS-STRUCTURED-CONTENT-RESPONSIVE-PRESENTATION` and `SYS-READING-TABLE-KEYBOARD-SCROLL`. Product `2dfd80191f27c777f329a7507d6994ae9d978ffc`, AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`. Product read-only.
- Recommendation to MAX: refine **Gill Context scope**; not a claim that either site-wide row is closed. A separate review reported only one Gill Context table converted. At this anchor all seven named components below are marked for the shared stacked-prose renderer. Seven raw `.table-scroll` wrappers without `tabindex` cannot be treated as seven proven current mobile horizontal scrollers.

## Source

`src/components/article-pilots/gill-context/GillContextArticleBody.astro:10` imports `src/styles/reader-responsive-tables.css`. The following direct table elements all have `data-responsive-layout="stacked-prose"`, wrapped by `.table-scroll`: `GillContextSectionAcademies.astro:11–12`, `Books:19–20`, `Clarendon:13–14`, `CoffeeHouse:7–8`, `FromPuritansToBaptists:14–15`, `ParticularVsGeneral:5–6`, `SaltersHall:7–8`. The shared CSS `:32–40` makes these wrappers `overflow:visible` at max-width 700px, and `:42–53` makes tables blocks. Conditional selector requires an `.article-body` ancestor and direct `table` child; do not generalize to other owners or unsupported browsers.

As an additional **source-only** sanity check, Python `html.parser` gathered the text of each table's `<thead><th>` and each `<td data-label>`: seven tables / 97 data cells, zero missing labels, zero labels outside their own table's header-text set. This verifies set membership only, not correct per-column association, browser accessibility tree, visibility, or semantic quality. Reproduce in the Product root:

```sh
python3 - <<'PY'
from html.parser import HTMLParser
from pathlib import Path
class P(HTMLParser):
 def __init__(self): super().__init__(); self.headers=[]; self.cells=[]; self.cur=None; self.inhead=False; self.t=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='table' and a.get('data-responsive-layout')=='stacked-prose': self.t+=1
  if self.t and tag=='thead': self.inhead=True
  if self.t and tag=='th' and self.inhead: self.cur=[]
  if self.t and tag=='td': self.cells.append(a.get('data-label'))
 def handle_data(self,d):
  if self.cur is not None: self.cur.append(d)
 def handle_endtag(self,tag):
  if self.t and tag=='th' and self.cur is not None: self.headers.append(' '.join(''.join(self.cur).split())); self.cur=None
  if tag=='thead': self.inhead=False
  if tag=='table' and self.t: self.t-=1
for f in sorted(Path('src/components/article-pilots/gill-context').glob('GillContextSection*.astro')):
 text=f.read_text()
 if 'data-responsive-layout="stacked-prose"' not in text: continue
 p=P(); p.feed(text); print(f.name, len(p.cells), sum(x is None for x in p.cells), sum(x is not None and x not in p.headers for x in p.cells))
PY
```

## Local browser experiment

One bounded headless Chromium 153.0.8010.0 probe, 390px and 1280px viewports; exact seven source component texts inserted as markup inside a deliberately constructed `.article-body` with exact `css/site.css` and `src/styles/reader-responsive-tables.css`. No Product JS, route build, actual layout wrapper, route-specific CSS, or network assets were used; browser closed and owned `TMPDIR` removed. At 390px, all seven yielded `overflow-x: visible`, wrapper `clientWidth=390` and `scrollWidth=390`, table `display:block`, with no authored `tabindex`. At 1280px in the **same constructed fixture**, all seven yielded `overflow-x:auto`, `clientWidth=scrollWidth=1280`, table `display:block`; this is not evidence of real desktop layout. Source HTML + synthetic surrounding context are not built-route or production proof, and viewport width is not real mobile-device evidence.

A separate Academy-fragment control at 390px distinguished the opt-in rule: with both CSS files and the attribute, wrapper overflow was `visible`, 390/390px; omitting the responsive stylesheet **or** omitting only the `data-responsive-layout` attribute gave `overflow-x:auto`, 422/422px in this artificial container. The control confirms the selected CSS/attribute changes the wrapper presentation in the harness; 422px is not a production-page measurement. Without that stylesheet/attribute the header had `display:none`; with it the header computed `display:block` (an absolutely positioned box; this is not an accessibility-tree check). Do not turn this controlled omission into a current defect. To repeat, use the harness below at 390px with `names=['Academies']`, then repeat once with `css=read('css/site.css')` only, and once with both CSS files but `html=read(...).replace('data-responsive-layout="stacked-prose"','')`; additionally inspect `getComputedStyle(t.querySelector('thead')).display`.

### Reproduce

Bootstrap pinned standalone Playwright 1.64.1 / `@sparticuz/chromium` 153.0.0 using `references/ARENA_BROWSER_READINESS.md`, with a job-owned `TMPDIR` set before `executablePath()`. Run the following from an isolated Playwright project, with `PRODUCT_ROOT` set to a read-only checkout of the exact SHA; preserve `LD_LIBRARY_PATH` per the readiness guide.

```js
import {chromium as pw} from 'playwright';
import C from '@sparticuz/chromium';
import fs from 'node:fs';
import path from 'node:path';
const root=process.env.PRODUCT_ROOT;
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const css=read('css/site.css')+'\n'+read('src/styles/reader-responsive-tables.css');
const names=['Academies','Books','Clarendon','CoffeeHouse','FromPuritansToBaptists','ParticularVsGeneral','SaltersHall'];
const browser=await pw.launch({executablePath:await C.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 if(browser.version()!=='153.0.8010.0')throw Error('unexpected Chromium');
 const page=await browser.newPage();
 for(const width of [390,1280]) {
  await page.setViewportSize({width,height:800});
  for(const name of names) {
   const html=read(`src/components/article-pilots/gill-context/GillContextSection${name}.astro`);
   await page.setContent(`<!doctype html><style>${css}</style><button>before</button><article class="article-body">${html}</article><button>after</button>`);
   const result=await page.locator('.table-scroll').first().evaluate(e=>{
    const t=e.querySelector('table');
    return {tabindex:e.getAttribute('tabindex'),overflowX:getComputedStyle(e).overflowX,
      clientWidth:e.clientWidth,scrollWidth:e.scrollWidth,display:getComputedStyle(t).display,
      layout:t.getAttribute('data-responsive-layout')};
   });
   console.log(JSON.stringify({width,name,...result}));
  }
 }
} finally { await browser.close(); }
```

## Outstanding

Real production-like built route and its CSS loading, multi-route viewport census, actual focus order and accessible names in Chromium and WebKit, no-JS, and live release remain **not independently tested** here. Existing historical measured issues outside this cohort remain unrefuted. The real significance of sitewide responsive work needs current full-scope evidence; do not extrapolate seven fragment checks to the site. Review correction sent to [PR #618](https://github.com/FedorMilovanov/AuditRepo/pull/618#issuecomment-7347980256); MAX owns integration.
