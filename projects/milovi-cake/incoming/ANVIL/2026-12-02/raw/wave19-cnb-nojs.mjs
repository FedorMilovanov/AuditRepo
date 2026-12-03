import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const out={generated:new Date().toISOString(),base:BASE,javaScriptEnabled:false,viewport:"390x844 isMobile hasTouch",runs:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
for(const route of ["/certificates/","/gallery/","/","/prigorody/gatchina/"]){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(5000);
  const d=await page.evaluate(()=>{
    const vis=(el)=>{const c=getComputedStyle(el);const r=el.getBoundingClientRect();
      return {opacity:c.opacity,visibility:c.visibility,display:c.display,w:Math.round(r.width),h:Math.round(r.height),cls:el.className};};
    const txt=(sel)=>{const e=document.querySelector(sel);return e?(e.textContent||"").trim():null;};
    return {
      jsAvailable:typeof window.IntersectionObserver!=="undefined",
      title:document.title,
      certCards:[...document.querySelectorAll(".cert-card")].map(vis),
      certVisible:document.querySelectorAll(".cert-card.visible").length,
      certNoscript:document.querySelectorAll("noscript").length,
      staticLcp:document.querySelectorAll("[data-static-lcp]").length,
      galleryCards:document.querySelectorAll(".gallery-grid .card").length,
      gxFiltersChildren:(document.querySelector("#gxFilters")||{children:[]}).children.length,
      photoCount:txt("#photoCount"),videoCount:txt("#videoCount"),gxTotalCount:txt("#gxTotalCount"),
      galleryNoscript:[...document.querySelectorAll("noscript")].map(n=>(n.innerHTML||"").trim().slice(0,160)),
      revealHidden:[...document.querySelectorAll(".reveal")].filter(e=>getComputedStyle(e).opacity==="0").length,
      revealTotal:document.querySelectorAll(".reveal").length,
      bodyTextLen:(document.body.innerText||"").length,
      h1:txt("h1"),
      seoCopyMatch:(()=>{const t=document.body.innerText||"";const m=t.match(/(\d+)\s*HD-фотографий[^\d]*(\d+)\s*видео/);return m?{photos:m[1],videos:m[2],full:m[0].slice(0,80)}:null;})(),
      anyText44:(document.body.innerText||"").includes("44")
    };
  });
  out.runs.push({route,...d});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-cnb-nojs.json",JSON.stringify(out,null,2));
for(const r of out.runs){
  console.log("\n== "+r.route+" ==");
  console.log("  certCards="+r.certCards.length+" certVisible="+r.certVisible+" opacities="+r.certCards.map(c=>c.opacity).join(","));
  console.log("  gallery: staticLcp="+r.staticLcp+" cards="+r.galleryCards+" filters="+r.gxFiltersChildren+" photoCount="+JSON.stringify(r.photoCount)+" videoCount="+JSON.stringify(r.videoCount)+" gxTotalCount="+JSON.stringify(r.gxTotalCount));
  console.log("  noscript: cert="+r.certNoscript+" gallery="+JSON.stringify(r.galleryNoscript).slice(0,150));
  console.log("  reveal hidden="+r.revealHidden+"/"+r.revealTotal+"  bodyTextLen="+r.bodyTextLen+"  seoCopy="+JSON.stringify(r.seoCopyMatch));
}
