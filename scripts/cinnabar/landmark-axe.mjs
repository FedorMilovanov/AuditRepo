import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from 'node:fs';
const axe=fs.readFileSync('/tmp/arena-browser/node_modules/axe-core/axe.min.js','utf8');
const executablePath=await Chromium.executablePath();const browser=await playwright.launch({executablePath,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const routes=['/','/prigorody/gatchina/','/certificates/','/gallery/','/meringue-roll/','/svadebnye-torty/','/bento-torty/','/o-konditere/','/otzyvy/','/dostavka-i-oplata/','/privacy/','/call/','/404.html'];
const out={};
try{for(const theme of ['light','dark']) for(const route of routes){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await ctx.addInitScript(t=>{localStorage.setItem('mc_theme',t);localStorage.setItem('milovi_analytics_consent_v1','denied')},theme);
 const page=await ctx.newPage();await page.goto('http://127.0.0.1:8081'+route,{waitUntil:'load'});await page.waitForTimeout(1500);
 await page.addScriptTag({content:axe});
 const r=await page.evaluate(async()=>await axe.run(document,{runOnly:{type:'rule',values:['landmark-one-main','region','landmark-unique','landmark-banner-is-top-level','landmark-contentinfo-is-top-level','landmark-no-duplicate-banner','landmark-no-duplicate-contentinfo','landmark-complementary-is-top-level']}}));
 const nodes=r.violations.flatMap(v=>v.nodes.map(n=>({rule:v.id,target:n.target,summary:n.failureSummary})));
 out[theme+route]=nodes;console.log(theme,route,nodes.length,JSON.stringify(nodes.slice(0,8)));
 await ctx.close();
}}finally{await browser.close()}
fs.writeFileSync('/tmp/arena-browser/landmark-axe.json',JSON.stringify(out,null,2));
