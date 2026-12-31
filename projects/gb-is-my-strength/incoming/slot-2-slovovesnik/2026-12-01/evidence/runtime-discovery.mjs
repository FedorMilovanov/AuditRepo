/* Bounded local-only diagnostic for a production-like dist made in a disposable
 * gitless export. Run with the export's Node: node runtime-discovery.mjs
 * /absolute/export /absolute/browser-deps /absolute/output.json
 * Launches one nonstandard Chromium headless, binds one ephemeral loopback
 * server, aborts all other requests, closes browser/server in finally.
 * Collection is not an all-routes test or a deployed-site witness.
 */
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const [root, browserDeps, out, mode] = process.argv.slice(2);
if (!root || !browserDeps || !out || !path.isAbsolute(root) || !path.isAbsolute(browserDeps) || !path.isAbsolute(out)) throw new Error('absolute export, browser-deps and output required');
const require = createRequire(path.join(root, 'package.json'));
const { chromium: playwright } = require('playwright');
const { default: chromium } = await import(pathToFileURL(path.join(browserDeps, 'node_modules/@sparticuz/chromium/build/index.js')).href);
const dist = path.join(root, 'dist');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const decoded = decodeURIComponent(url.pathname);
    let target = path.resolve(dist, '.' + decoded);
    if (target !== dist && !target.startsWith(dist + path.sep)) { res.writeHead(403).end(); return; }
    let stat = await fs.stat(target);
    if (stat.isDirectory()) { target = path.join(target, 'index.html'); stat = await fs.stat(target); }
    if (!stat.isFile()) throw new Error('not file');
    res.writeHead(200, { 'content-type': mime[path.extname(target)] || 'application/octet-stream' });
    res.end(await fs.readFile(target));
  } catch { res.writeHead(404).end(); }
});
let browser;
const result = { kind:'discovery', input:'b3b054c3126a1f15f3a4107764127584c44932c0 git archive', chromiumPackage:'@sparticuz/chromium@152.0.0 (non Playwright-pinned)', browserVersion:null, pages:[], errors:[] };
try {
 await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
 const origin = `http://127.0.0.1:${server.address().port}`;
 browser = await playwright.launch({executablePath:await chromium.executablePath(),args:chromium.args.filter(arg=>!['--disable-web-security','--allow-running-insecure-content'].includes(arg)),headless:true});
 result.browserVersion = browser.version();
 const context = await browser.newContext({ viewport:{width:1366,height:900}, serviceWorkers:'block' });
 await context.route('**/*', route => new URL(route.request().url()).origin === origin ? route.continue() : route.abort());
 for (const route of (mode==='--mobile-only'?[]:['/articles/petr-i-iuda-padenie-ili-otstuplenie/','/hard-texts/angely-pod-mrakom-iuda-6-7-2-petra-2/','/hard-texts/mozhno-li-doveryat-1-enohu-kanonicheskiy-audit/','/articles/kogda-uhodit-kogda-ostavatsya/','/articles/anatomiya-padeniya-pyat-stadiy/','/articles/dzhon-gill-chast-2-uchenyi/','/articles/serdce-i-iskushenie/','/articles/serdce-pod-skorbyu/','/articles/tma-na-serdce/','/nagornaya/chast-2/'])) {
  const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(origin+route,{waitUntil:'load',timeout:30000});
  await page.waitForTimeout(1800);
  const snapshot=await page.evaluate(()=>{
   const vis=el=>{const s=getComputedStyle(el),r=el.getBoundingClientRect();return !!(r.width&&r.height&&s.visibility!=='hidden'&&s.display!=='none')};
   return {
    title:document.title,
    readerOverviews:[...document.querySelectorAll('.np-u-central-overview')].map(el=>({visible:vis(el),open:el.open,summary:el.querySelector('summary')?.innerText,points:[...el.querySelectorAll('li')].map(li=>li.innerText)})),
    quizLaunch:[...document.querySelectorAll('#quizLaunch')].map(el=>({visible:vis(el),text:el.textContent,hiddenAncestor:!!el.closest('[hidden], details:not([open])')})),
    relevantDetails:[...document.querySelectorAll('details')].filter(el=>/Проверь себя|Коротко/.test(el.querySelector('summary')?.innerText||'')).slice(0,8).map(el=>({open:el.open,summary:el.querySelector('summary')?.innerText,visible:vis(el)})),
    selectedClaim:[...document.querySelectorAll('[data-claim-id="green-ipsissima-vox-model"]')].map(el=>({visible:vis(el),text:el.innerText.slice(0,450)})),
    relatedDark:[...document.querySelectorAll('.related-articles__item')].filter(el=>el.querySelector('a[href*="tma-na-serdce"]')).map(el=>({visible:vis(el),text:el.innerText})),
    visible34:[...document.querySelectorAll('span')].filter(el=>el.textContent.trim()==='⏱ 34 мин').map(el=>({visible:vis(el),text:el.textContent})),
    gillRelevant:[...document.querySelectorAll('p')].filter(el=>el.textContent.includes('сквозь огонь и воду')).slice(0,4).map(el=>({visible:vis(el),text:el.innerText})),
    readerIndicators:[...document.querySelectorAll('[data-reader-mode], [data-np-u-mode]')].slice(0,5).map(el=>({tag:el.tagName,mode:el.getAttribute('data-reader-mode')||el.getAttribute('data-np-u-mode')})),
   };
  });
  let expandedOverview=null, study=null;
  if (await page.locator('.np-u-central-overview > summary').count()) {
   await page.locator('.np-u-central-overview > summary').click();
   expandedOverview=await page.locator('.np-u-central-overview').evaluate(el=>({open:el.open,points:[...el.querySelectorAll('li')].map(li=>({text:li.innerText,rects:li.getClientRects().length}))}));
  }
  if (route.includes('kogda-uhodit') || route.includes('anatomiya-padeniya')) {
   const summary=page.locator('#gbAnalyticsStudy > summary');
   if(await summary.count()) {
    await summary.click();
    const answers=route.includes('kogda-uhodit')?[1,0,3,2,0]:[2,0,0,1];
    const history=[];
    for(let i=0;i<answers.length;i++) {
     const text=await page.locator('#gbAnalyticsQuiz h4').innerText();
     const selected=page.locator('#gbAnalyticsQuiz .gb-study-options button').nth(answers[i]);
     const chosenText=await selected.innerText();
     await selected.click();
     const feedback=await page.locator('#gbAnalyticsQuiz .gb-study-feedback').innerText();
     history.push({step:i+1,question:text,chosenIndex:answers[i],chosenText,feedback});
     if(i<answers.length-1)await page.locator('#gbAnalyticsQuiz .gb-study-next').click();
    }
    study={open:true,history};
   }
  }
  result.pages.push({route,status:response?.status(),snapshot,expandedOverview,study,pageerrors:errors});
  await page.close();
 }
 result.mobile=[];
 for(const route of ['/articles/petr-i-iuda-padenie-ili-otstuplenie/','/hard-texts/angely-pod-mrakom-iuda-6-7-2-petra-2/','/hard-texts/mozhno-li-doveryat-1-enohu-kanonicheskiy-audit/']) {
  const page=await context.newPage();await page.setViewportSize({width:390,height:844});const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const response=await page.goto(origin+route,{waitUntil:'load',timeout:30000});await page.waitForTimeout(1800);
  const snapshot=await page.evaluate(()=>({overviews:[...document.querySelectorAll('.np-u-central-overview')].map(el=>({visible:!!(el.getBoundingClientRect().width&&el.getBoundingClientRect().height),open:el.open})), authoredShort:[...document.querySelectorAll('h2')].filter(el=>el.textContent.trim()==='Коротко').map(el=>({text:el.textContent,visible:!!(el.getBoundingClientRect().width&&el.getBoundingClientRect().height)}))}));
  result.mobile.push({route,status:response?.status(),snapshot,pageerrors:errors});await page.close();
 }
 await context.close();
} catch(e) { result.errors.push(String(e.stack||e)); process.exitCode=1; }
finally { if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));await fs.writeFile(out, JSON.stringify(result,null,2)+'\n'); }
