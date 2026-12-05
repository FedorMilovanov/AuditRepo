# Independent counter-control: implicit keyboard focus on scroll regions

- Existing row: `SYS-READING-TABLE-KEYBOARD-SCROLL`; Product source reference `2dfd80191f27c777f329a7507d6994ae9d978ffc`, AuditRepo base `bf26b8fe6a30f54a4badd6e8cf8cb2d8878c6b2d`.
- Outcome: **do not close the row**. In this Chromium version the claim that a region is skipped by Tab cannot be inferred solely from missing authored `tabindex`. This is a synthetic browser-control result, not a test of a built or live product route, and does not establish name, visible focus, resize, reverse traversal or cross-engine accessibility.

## Why this check

MASTER's closure asks for actual overflow, named focusable regions, visible focus, keyboard pan and two-engine forward/reverse testing. Another agent observed seven Gill Context `.table-scroll` source wrappers lack `tabindex`. The missing attribute is true at the Product source anchor (`GillContextSectionAcademies.astro:11`, `...Books.astro:19`, `...Clarendon.astro:13`, `...CoffeeHouse.astro:7`, `...FromPuritansToBaptists.astro:14`, `...ParticularVsGeneral.astro:5`, `...SaltersHall.astro:7`); these findings alone do not establish actual Tab order in a given engine. Earlier real-browser findings in MASTER are historical witnesses, not disproved by a different browser and synthetic DOM.

## Independent observations

Linux x86_64, Node 22.22.3, Playwright 1.64.1, `@sparticuz/chromium` 153.0.0; launched headless Chromium `153.0.8010.0`. Before probe, asserted exact browser version, title and page text, and took an isolated smoke screenshot. Probe: one 390×700 page; a preceding button, 300px-wide `overflow-x:auto` region with 900px content, and a following button; focus preceding button, press Tab, ArrowRight, wait 200ms, then two further Tabs. `tabIndex` is the DOM property's value, not an assertion about sequential-focus behavior.

| Synthetic fixture | Authored tabindex / measured overflow | Sequential focus after prior button | ScrollLeft after first Tab + ArrowRight |
|---|---|---|---:|
| No focusable descendant | absent / 900−300px | region → after → BODY | 40px |
| One link inside | absent / 900−300px | inside link → after → BODY | 40px |
| Explicit tabindex=0 | 0 / 900−300px | region → after → BODY | 40px |
| No overflow | absent / 300−300px | after → BODY → before | 0px |

For the first two cases the region's DOM `tabIndex` property reports `-1` even though the first region is reached by Tab, or the contained link can receive focus and scroll the ancestor. These observations are not a guarantee for real tables, alternate CSS, dynamic DOM, settings, print, browser versions, Firefox, WebKit or assistive technologies. Positive-control and no-overflow fixture distinguish native behavior from a hard-coded focus assumption. The Product source was not modified. Browser/context closed in `finally` and owned extraction temp was removed; no foreground browser was opened.

## Reproduction

Bootstrap the pinned standalone packages and Debian library archive by `references/ARENA_BROWSER_READINESS.md`, with an owned `TMPDIR` exported before `Chromium.executablePath()`; preserve existing `LD_LIBRARY_PATH`. This code is a synthetic fixture, not Product route content:

```js
import { chromium as pw } from 'playwright';
import C from '@sparticuz/chromium';
const browser = await pw.launch({executablePath: await C.executablePath(), headless: true, args:['--no-sandbox','--disable-dev-shm-usage']});
try {
  if (browser.version() !== '153.0.8010.0') throw Error('unexpected version');
  const page = await browser.newPage({viewport:{width:390,height:700}});
  for (const mode of ['no-descendant','link-descendant','explicit-tabindex','no-overflow']) {
    const tab = mode === 'explicit-tabindex' ? 'tabindex="0"' : '';
    const inner = mode === 'link-descendant' ? '<a id="inside" href="#inside">link</a>' : 'text';
    const width = mode === 'no-overflow' ? 200 : 900;
    await page.setContent(`<!doctype html><style>.table-scroll{width:300px;overflow-x:auto;border:1px solid}.wide{width:${width}px}</style><button id="before">before</button><div class="table-scroll" id="scroll" ${tab}><div class="wide">${inner}</div></div><button id="after">after</button>`);
    const scroller = page.locator('#scroll');
    const start = await scroller.evaluate(e => ({attr:e.getAttribute('tabindex'),tabIndex:e.tabIndex,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}));
    await page.locator('#before').focus(); const sequence=[];
    for (let i=0; i<3; i++) {
      await page.keyboard.press('Tab');
      sequence.push(await page.evaluate(() => document.activeElement.id || document.activeElement.tagName));
      if (i===0) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(200); }
    }
    console.log(JSON.stringify({mode,start,sequence,scrollLeft:await scroller.evaluate(e=>e.scrollLeft)}));
  }
} finally { await browser.close(); }
```

## Handoff

Cross-review [PR #618](https://github.com/FedorMilovanov/AuditRepo/pull/618#issuecomment-7347582049): the missing-attribute source census remains valid, but rendered built-route and named/focus/resize checks are necessary before claiming the current reader surface is unreachable. Suggested disposition remains **selected-for-current-check / HOLD for real route and required engines**, not closure or new defect. MAX integrates any resulting MASTER changes.
