import { chromium as playwright } from 'playwright';
import Chromium from '@sparticuz/chromium';
import fs from 'node:fs';
const axe = fs.readFileSync('/tmp/arena-browser/node_modules/axe-core/axe.min.js','utf8');
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless:true, args:['--no-sandbox','--disable-dev-shm-usage'] });
const out = { anchor:'025b9b241c0d51156157f54f7f65320918dc7179', when:new Date().toISOString(), contrast:{}, landmarks:{}, nojs:{} };
try {
  for (const theme of ['light','dark']) {
    for (const city of ['gatchina','kolpino','krasnoe-selo','kronshtadt','kudrovo','lomonosov','murino','pavlovsk','peterhof','pushkin','sestroretsk','shushary','tosno','vsevolozhsk']) {
      const ctx = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await ctx.addInitScript(t=>{localStorage.setItem('mc_theme',t);localStorage.setItem('milovi_analytics_consent_v1','denied');},theme);
      const page = await ctx.newPage();
      await page.goto('http://127.0.0.1:8082/prigorody/'+city+'/',{waitUntil:'load'});
      await page.waitForTimeout(2800);
      await page.addScriptTag({content:axe});
      const r = await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
      out.contrast[theme+'/'+city] = r.violations.flatMap(v=>v.nodes.map(n=>({rule:v.id,target:n.target,summary:n.failureSummary,data:n.any.map(a=>a.data).filter(Boolean)})));
      await ctx.close();
    }
  }
  for (const theme of ['light','dark']) {
    for (const route of ['/certificates/','/meringue-roll/','/call/','/404.html','/svadebnye-torty/']) {
      const ctx = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      await ctx.addInitScript(t=>{localStorage.setItem('mc_theme',t);localStorage.setItem('milovi_analytics_consent_v1','denied');},theme);
      const page = await ctx.newPage();
      await page.goto('http://127.0.0.1:8082'+route,{waitUntil:'load'});
      await page.waitForTimeout(2500);
      await page.addScriptTag({content:axe});
      const r = await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa']}}));
      out.landmarks[theme+route] = r.violations.flatMap(v=>v.nodes.map(n=>({rule:v.id,target:n.target,summary:n.failureSummary})));
      await ctx.close();
    }
  }
  for (const route of ['/','/prigorody/gatchina/','/certificates/','/gallery/','/meringue-roll/']) {
    const ctx = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,javaScriptEnabled:false});
    const page = await ctx.newPage();
    await page.goto('http://127.0.0.1:8082'+route,{waitUntil:'load'});
    await page.waitForTimeout(3000);
    out.nojs[route] = await page.evaluate(()=>({
      h1:document.querySelector('h1')?.innerText,
      bodyText:document.body.innerText,
      hidden:[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.opacity==='0'&&c.visibility==='visible'&&r.width>50&&r.height>20&&e.children.length<30}).map(e=>({tag:e.tagName,cls:e.className?.toString(),h:Math.round(e.getBoundingClientRect().height),text:(e.innerText||'').trim().slice(0,120)})),
      photos:document.querySelector('#photoCount')?.textContent,
      videos:document.querySelector('#videoCount')?.textContent,
      staticCards:document.querySelectorAll('[data-static-lcp]').length,
      certCards:document.querySelectorAll('.cert-card').length,
      certVisible:[...document.querySelectorAll('.cert-card')].filter(e=>getComputedStyle(e).opacity==='1').length
    }));
    const name = route==='/'?'home':route.replaceAll('/','_').replace(/^_+|_+$/g,'');
    await page.screenshot({path:'/tmp/arena-browser/shots/current-nojs-'+name+'.png',fullPage:true});
    await ctx.close();
  }
} finally { await browser.close(); }
fs.writeFileSync('/tmp/arena-browser/cinnabar-current.json',JSON.stringify(out,null,2));
console.log(JSON.stringify({contrast:Object.fromEntries(Object.entries(out.contrast).map(([k,v])=>[k,v.length])),landmarks:Object.fromEntries(Object.entries(out.landmarks).map(([k,v])=>[k,v.length])),nojs:Object.fromEntries(Object.entries(out.nojs).map(([k,v])=>[k,{hidden:v.hidden.length,photos:v.photos,videos:v.videos,staticCards:v.staticCards,certCards:v.certCards,certVisible:v.certVisible}]))},null,2));