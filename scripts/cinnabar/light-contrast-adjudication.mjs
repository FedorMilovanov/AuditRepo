import { chromium as playwright } from 'playwright';
import Chromium from '@sparticuz/chromium';
import fs from 'node:fs';
const axe = fs.readFileSync('/tmp/arena-browser/node_modules/axe-core/axe.min.js','utf8');
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless:true, args:['--no-sandbox','--disable-dev-shm-usage'] });
const routes = ['/meringue-roll/','/call/','/404.html','/','/certificates/','/svadebnye-torty/'];
const reps = {
  '/meringue-roll/':['.split-text--light > .ingredients .ingredient-name','.split-text--light','.split-text--light > .sec-title'],
  '/call/':['h1','main a[href="/"], .container a[href="/"]','body'],
  '/404.html':['body > p','.btn-home','.btn-wa','.brand'],
  '/':['.about-compact-block:nth-child(1) > p','.about-compact-block:nth-child(1) > h3','body'],
  '/certificates/':['body','h1'],
  '/svadebnye-torty/':['body','h1']
};
const out = {anchor:'025b9b241c0d51156157f54f7f65320918dc7179', when:new Date().toISOString(), scope:'targeted light-theme contrast adjudication only; not a full-route certification', routes:{}};
try {
  for (const theme of ['light','dark']) for (const route of routes) {
    const ctx = await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'ru-RU'});
    await ctx.addInitScript(t=>{localStorage.setItem('mc_theme',t);localStorage.setItem('milovi_analytics_consent_v1','denied');},theme);
    const page = await ctx.newPage();
    await page.goto('http://127.0.0.1:8082'+route,{waitUntil:'load'});
    await page.waitForTimeout(2800);
    await page.addScriptTag({content:axe});
    const r = await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'rule',values:['color-contrast']}}));
    const nodes = r.violations.flatMap(v=>v.nodes.map(n=>({rule:v.id,target:n.target,summary:n.failureSummary,data:n.any.map(a=>a.data).filter(Boolean)})));
    const rep = {};
    for (const sel of reps[route]) {
      rep[sel] = await page.locator(sel).first().evaluate(e=>{
        const cs=getComputedStyle(e);
        let n=e, bg=null; const chain=[];
        while(n){const c=getComputedStyle(n); chain.push({tag:n.tagName,cls:typeof n.className==='string'?n.className.slice(0,100):'',bg:c.backgroundColor,color:c.color}); if(!bg && c.backgroundColor && c.backgroundColor!=='rgba(0, 0, 0, 0)') bg=c.backgroundColor; n=n.parentElement;}
        return {exists:true,text:(e.innerText||'').trim().slice(0,90),fontSize:cs.fontSize,fontWeight:cs.fontWeight,color:cs.color,background:cs.backgroundColor,effectiveBg:bg,vars:Object.fromEntries(['--mm-ink','--mm-ink-soft','--text','--text-muted','--cream','--gold','--gold-ink','--card-bg'].map(v=>[v,cs.getPropertyValue(v).trim()])),chain:chain.slice(0,5)};
      }).catch(()=>({exists:false}));
    }
    out.routes[theme+route] = {themeAttr:await page.evaluate(()=>document.documentElement.getAttribute('data-theme')),contrastNodes:nodes,representatives:rep};
    console.log(theme,route,'nodes='+nodes.length, nodes.map(n=>n.target.join(' ')).join(' | '));
    await ctx.close();
  }
} finally { await browser.close(); }
fs.writeFileSync(process.env.CINNABAR_LIGHT_OUT || '/tmp/arena-browser/light-contrast-adjudication.json',JSON.stringify(out,null,2));
console.log('WROTE /tmp/arena-browser/light-contrast-adjudication.json');