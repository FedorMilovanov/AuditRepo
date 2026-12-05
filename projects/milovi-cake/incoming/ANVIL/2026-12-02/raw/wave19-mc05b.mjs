import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const out={generated:new Date().toISOString(),base:BASE,
  phases:{},
  note:"Phase A: WCAG 2.5.8 exception classification for every sub-24px target on the routes that produced spacing hits. Phase B: identity of the .reveal nodes that stay at opacity:0 with JS disabled (CINNABAR negative finding). Phase C: why one /meringue-roll/ summary is 22px and its four siblings are 44px."};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});

// ---------- Phase A ----------
const A_ROUTES=["/certificates/","/gallery/","/o-konditere/","/prigorody/gatchina/","/meringue-roll/","/"];
out.phases.A=[];
for(const route of A_ROUTES){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","denied");localStorage.setItem("mc_theme","light");}catch(e){}});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(3000);
  const r=await page.evaluate(()=>{
    const SEL='a[href],button,summary,input,select,textarea,[role="button"],[tabindex]:not([tabindex="-1"])';
    const items=[...document.querySelectorAll(SEL)].map(e=>{const rc=e.getBoundingClientRect();const c=getComputedStyle(e);
      return{el:e,tag:e.tagName,cls:(e.className||"").toString().slice(0,44),txt:(e.textContent||"").replace(/\s+/g," ").trim().slice(0,40),
        x:rc.x,y:rc.y,w:rc.width,h:rc.height,display:c.display,pos:c.position};})
      .filter(i=>i.w>0&&i.h>0);
    const MIN=24,R=12;
    const hit=(cx,cy,self)=>items.filter(i=>{if(i.el===self)return false;
      const nx=Math.max(i.x,Math.min(cx,i.x+i.w)),ny=Math.max(i.y,Math.min(cy,i.y+i.h));
      return (nx-cx)**2+(ny-cy)**2<=R*R;}).map(i=>({tag:i.tag,cls:i.cls,txt:i.txt,w:Math.round(i.w),h:Math.round(i.h)}));
    const small=items.filter(i=>i.w<MIN||i.h<MIN);
    return {tapMin:getComputedStyle(document.documentElement).getPropertyValue("--tap-min").trim()||null,
      targetTotal:items.length,smallTotal:small.length,
      classified:small.map(i=>{
        const p=i.el.parentElement;
        const pText=p?(p.textContent||"").replace(/\s+/g," ").trim():"";
        const own=(i.el.textContent||"").replace(/\s+/g," ").trim();
        const surroundingText=pText.length-own.length;
        const inlineException=(i.display==="inline"||i.display==="inline-block")&&surroundingText>=12;
        const uaDefault=/^(summary|input|select|textarea)$/i.test(i.tag)&&i.display==="list-item";
        const h=hit(i.x+i.w/2,i.y+i.h/2,i.el);
        return {tag:i.tag,cls:i.cls,txt:own.slice(0,40),w:Math.round(i.w*10)/10,h:Math.round(i.h*10)/10,
          display:i.display,parentTag:p?p.tagName:null,surroundingTextChars:surroundingText,
          inlineException,uaDefault,spacingHits:h.length,firstHits:h.slice(0,2),
          verdict:inlineException?"exempt-inline":(h.length?"CANDIDATE-2.5.8":"sub-24-spacing-ok")};})};
  });
  const tally={};for(const c of r.classified) tally[c.verdict]=(tally[c.verdict]||0)+1;
  out.phases.A.push({route,tapMin:r.tapMin,targetTotal:r.targetTotal,smallTotal:r.smallTotal,tally,
    candidates:r.classified.filter(c=>c.verdict==="CANDIDATE-2.5.8").slice(0,14)});
  await ctx.close();
}

// ---------- Phase B ----------
out.phases.B=[];
for(const route of ["/","/prigorody/gatchina/","/prigorody/kolpino/"]){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(5000);
  const r=await page.evaluate(()=>({revealTotal:document.querySelectorAll(".reveal").length,
    hidden:[...document.querySelectorAll(".reveal")].filter(e=>getComputedStyle(e).opacity==="0").map(e=>({
      tag:e.tagName,cls:(e.className||"").toString().slice(0,60),id:e.id||null,
      txt:(e.textContent||"").replace(/\s+/g," ").trim().slice(0,50),
      insideCalc:!!e.closest("#calculator,.calculator,[id*=calc],[class*=calc]"),
      insideCart:!!e.closest("#cartDrawer,[id*=cart],[class*=cart]")}))}));
  out.phases.B.push({route,...r});
  await ctx.close();
}

// ---------- Phase C ----------
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","denied");localStorage.setItem("mc_theme","light");}catch(e){}});
  const page=await ctx.newPage();
  await page.goto(BASE+"/meringue-roll/",{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(2500);
  out.phases.C=await page.evaluate(()=>{
    const S=[...document.querySelectorAll(".mr-faq-item summary, summary")];
    return {count:S.length,tapMin:getComputedStyle(document.documentElement).getPropertyValue("--tap-min").trim()||null,
      sheets:[...document.querySelectorAll('link[rel="stylesheet"]')].map(l=>(l.getAttribute("href")||"").split("/").slice(-1)[0].split("?")[0]),
      rows:S.map(s=>{const c=getComputedStyle(s);const r=s.getBoundingClientRect();
        const range=document.createRange();range.selectNodeContents(s);
        const lines=range.getClientRects().length;
        return{txt:(s.textContent||"").replace(/\s+/g," ").trim().slice(0,52),w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10,
          minH:c.minHeight,padTop:c.paddingTop,padBot:c.paddingBottom,lineHeight:c.lineHeight,fontSize:c.fontSize,
          display:c.display,textRectCount:lines,
          parentMinH:s.parentElement?getComputedStyle(s.parentElement).minHeight:null,
          parentPad:s.parentElement?getComputedStyle(s.parentElement).padding:null};})};
  });
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-mc05b-targetsize.json",JSON.stringify(out,null,2));
console.log("=== PHASE A: 2.5.8 exception classification ===");
for(const a of out.phases.A){console.log("  %-24s tapMin=%-5s targets=%-4d sub24=%-4d %s"%(a.route,a.tapMin||"-",a.targetTotal,a.smallTotal,JSON.stringify(a.tally)));
  for(const c of a.candidates.slice(0,6)) console.log("      CAND %-7s %-22s %sx%-4s disp=%-12s surr=%-4d hits=%d %s"%(c.tag,c.cls.slice(0,22),c.w,c.h,c.display,c.surroundingTextChars,c.spacingHits,JSON.stringify(c.txt).slice(0,34)));}
console.log("\n=== PHASE B: persistent hidden .reveal with JS off ===");
for(const b of out.phases.B){console.log("  %-24s hidden=%d/%d"%(b.route,b.hidden.length,b.revealTotal));
  for(const h of b.hidden) console.log("      %-6s %-42s calc=%s cart=%s %s"%(h.tag,h.cls.slice(0,42),h.insideCalc,h.insideCart,JSON.stringify(h.txt).slice(0,30)));}
console.log("\n=== PHASE C: /meringue-roll/ summary heights ===");
console.log("  tapMin="+out.phases.C.tapMin+" sheets="+out.phases.C.sheets.join(","));
for(const r of out.phases.C.rows) console.log("   %-54s %sx%-5s minH=%-5s lh=%-8s fs=%-7s textRects=%s pad=%s/%s"%(JSON.stringify(r.txt).slice(0,54),r.w,r.h,r.minH,r.lineHeight,r.fontSize,r.textRectCount,r.padTop,r.padBot));
