import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { createHash } from 'node:crypto';
const [sourcePath, baseUrl, mode] = process.argv.slice(2);
assert(sourcePath && baseUrl && ['baseline', 'candidate'].includes(mode), 'Usage: node regression.mjs SOURCE_MAIN_JS BASE_URL baseline|candidate');
assert(['http:', 'https:'].includes(new URL(baseUrl).protocol));
const original=fs.readFileSync(sourcePath,'utf8');
const sourceSha256=createHash('sha256').update(original).digest('hex');
assert.equal(sourceSha256,'5228900af38543c87ac41cb67d5a5ffbc375aede446af38071c62a9d356414c6','This candidate is anchored to Product 025b9b2 main.js; rebase/review explicitly for another source');
let candidate=original;
if (mode === 'candidate') for(const [before,after] of [
 ['alt="${p.name}"','alt="${escapeCartHtml(p.name)}"'],
 ['aria-label="Предыдущее фото — ${p.name}"','aria-label="Предыдущее фото — ${escapeCartHtml(p.name)}"'],
 ['aria-label="Следующее фото — ${p.name}"','aria-label="Следующее фото — ${escapeCartHtml(p.name)}"'],
 ['alt="${variant.name}"','alt="${escapeCartHtml(variant.name)}"']
]) { assert.equal(candidate.split(before).length,2,before); candidate=candidate.replace(before,after); }
// Test hook exposes only a closure-local fixture; never included in candidate.patch.
assert.equal(candidate.split('let cart = {};').length, 2);
candidate=candidate.replace('let cart = {};', `window.__sableVariantProbe = name => { const p=products.find(x=>x.id===2); p.maxiVariant.name=name; switchBentoTab(2,'maxi'); return document.querySelector('#slider-2 img').alt; };\nlet cart = {};`);
const browser=await chromium.launch({...(process.env.CHROMIUM_EXECUTABLE_PATH ? {executablePath:process.env.CHROMIUM_EXECUTABLE_PATH} : {}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const routes=['/',...['gatchina','kolpino','krasnoe-selo','kronshtadt','kudrovo','lomonosov','murino','pavlovsk','peterhof','pushkin','sestroretsk','shushary','tosno','vsevolozhsk'].map(c=>`/prigorody/${c}/`)];
const results=[];
try {
for(const route of routes){
 const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 await context.route('**/js/main.js*',r=>r.fulfill({status:200,contentType:'application/javascript',body:candidate}));
 const page=await context.newPage();
 await page.goto(new URL(route,baseUrl).href,{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#card-5 img');
 const dom=await page.evaluate(()=>{
 const card=document.querySelector('#card-5');
 return {alts:[...card.querySelectorAll('img')].map(e=>e.alt),labels:[...card.querySelectorAll('.slide-btn')].map(e=>e.getAttribute('aria-label')),malformed:[...card.querySelectorAll('*')].flatMap(e=>[...e.attributes].filter(a=>/павлова/i.test(a.name)).map(a=>a.name))};
 });
 assert.deepEqual(dom.alts,Array(3).fill('Пирожное "Павлова"'));
 assert.deepEqual(dom.labels,['Предыдущее фото — Пирожное "Павлова"','Следующее фото — Пирожное "Павлова"']);
 assert.equal(dom.malformed.length,0);
 await page.evaluate(()=>document.querySelector('#card-5').scrollIntoView());
 const cdp=await context.newCDPSession(page);
 const {nodes}=await cdp.send('Accessibility.getFullAXTree');
 for(const label of dom.labels) assert(nodes.some(n=>!n.ignored&&n.role?.value==='button'&&n.name?.value===label),label);
 assert(nodes.some(n=>!n.ignored&&n.role?.value==='image'&&n.name?.value==='Пирожное \"Павлова\"'),'Full Pavlova image AX name');
 // Quote-bearing Bento variant exercises the separate re-render sink.
 for (const name of ['Макси \"Бенто\" & <тест>', `O'Reilly &quot;Бенто&quot; &#39; &amp;`]) {
   const variant=await page.evaluate(name=>window.__sableVariantProbe(name),name);
   assert.equal(variant,name,'Variant attribute must round-trip once without entity decoding loss');
 }
 results.push({route,...dom,axArrowNames:'PASS',axImageName:'PASS',quoteBearingVariant:'PASS',literalEntityVariant:'PASS'});
 await context.close();
}
console.log(JSON.stringify({status:'PASS',mode,sourceSha256,boundary:'Runtime response substitution only; uncommitted candidate, not repaired/deployed Product and not closure evidence',baseProductSha:'025b9b241c0d51156157f54f7f65320918dc7179',routes:results.length,results},null,2));
}finally{await browser.close();}
