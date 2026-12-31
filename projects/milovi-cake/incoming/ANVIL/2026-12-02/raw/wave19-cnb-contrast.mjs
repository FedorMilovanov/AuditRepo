import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const AXE = fs.readFileSync("/tmp/axe/node_modules/axe-core/axe.min.js","utf8");
const AXEV = JSON.parse(fs.readFileSync("/tmp/axe/node_modules/axe-core/package.json","utf8")).version;
const BASE="http://localhost:8080";
const ROUTES=["/meringue-roll/","/call/","/404.html","/","/certificates/","/svadebnye-torty/"];
const THEMES=["light","dark"];
const out={generated:new Date().toISOString(),axeVersion:AXEV,base:BASE,rule:"color-contrast only",routes:ROUTES,runs:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
for(const theme of THEMES) for(const route of ROUTES){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript((t)=>{try{localStorage.setItem("mc_theme",t);localStorage.setItem("milovi_analytics_consent_v1","denied");}catch(e){}},theme);
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(4000);
  await page.addScriptTag({content:AXE});
  const res=await page.evaluate(async()=>{
    const r=await axe.run(document,{runOnly:{type:"rule",values:["color-contrast"]}});
    const pick=(n)=>({target:(n.target||[]).join(" "),html:(n.html||"").slice(0,110),
      data:(n.any&&n.any[0]&&n.any[0].data)||{}, msg:(n.any&&n.any[0]&&n.any[0].message||"").slice(0,150)});
    return {violations:r.violations.flatMap(v=>v.nodes.map(pick)),incomplete:r.incomplete.flatMap(v=>v.nodes.map(pick))};
  });
  const dom=await page.evaluate(()=>({themeAttr:document.documentElement.getAttribute("data-theme"),
    bodyBg:getComputedStyle(document.body).backgroundColor,
    hasThemeTokens:!!document.querySelector('[data-theme]'),
    btnHome:(()=>{const b=document.querySelector(".btn-home");if(!b)return null;const c=getComputedStyle(b);return{color:c.color,bg:c.backgroundColor};})(),
    btnWa:(()=>{const b=document.querySelector(".btn-wa");if(!b)return null;const c=getComputedStyle(b);return{color:c.color,bg:c.backgroundColor};})()}));
  out.runs.push({theme,route,violationNodes:res.violations.length,incompleteNodes:res.incomplete.length,violations:res.violations,incomplete:res.incomplete.slice(0,8),dom});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-cnb-contrast.json",JSON.stringify(out,null,2));
console.log("runs:",out.runs.length);
for(const r of out.runs){console.log(" ",r.theme.padEnd(5),r.route.padEnd(20),"violations="+r.violationNodes,"incomplete="+r.incompleteNodes);
  for(const v of r.violations.slice(0,6)) console.log("      ",(v.data.contrastRatio||"?")+":1",(v.data.fgColor||"")+" on "+(v.data.bgColor||""),v.target.slice(0,70));}
