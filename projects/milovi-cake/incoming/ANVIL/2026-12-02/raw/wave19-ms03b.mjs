import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const out={generated:new Date().toISOString(),
  note:"Paired Cake/School consent-modality probe #2. School dist rebuilt with synthetic PUBLIC_GA_ID=G-ANVILSYNTH00 so AnalyticsConsent.astro emits the shipped /analytics-consent.js. Tab measured BEFORE Escape. wheelCancelable captured from a real mouse wheel via a passive listener.",
  cells:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const SIDE={
  school:{base:"http://localhost:8081",root:"/",dialogSel:".prs-consent",dockSel:'nav[aria-label="Основная навигация"]',ctaSel:'a[href="#archive"]',storageKey:"milovi_school_analytics_consent_v1",h1Sel:".hero-h1-lux"},
  cake:{base:"http://localhost:8080",root:"/svadebnye-torty/",dialogSel:".mc-consent-overlay",dockSel:"#mcNav",ctaSel:null,storageKey:"milovi_analytics_consent_v1",h1Sel:"h1"}
};
const GEOMS=[[390,844],[375,667],[360,640],[320,568]];
for(const side of ["school","cake"]) for(const [vw,vh] of GEOMS){
  const S=SIDE[side];
  const ctx=await browser.newContext({viewport:{width:vw,height:vh},isMobile:true,hasTouch:true});
  await ctx.addInitScript((k)=>{try{localStorage.removeItem(k);}catch(e){}},S.storageKey);
  const page=await ctx.newPage();
  const net=[]; page.on("request",r=>{const u=r.url(); if(/googletagmanager|google-analytics|mc\.yandex|metrika/.test(u)) net.push(u.slice(0,80));});
  await page.goto(S.base+S.root,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(2600);
  const st=await page.evaluate((cfg)=>{
    const dlg=document.querySelector(cfg.dialogSel);
    const dock=document.querySelector(cfg.dockSel);
    const cta=cfg.ctaSel?document.querySelector(cfg.ctaSel):null;
    const h1=document.querySelector(cfg.h1Sel);
    const R=(e)=>{if(!e)return null;const r=e.getBoundingClientRect();return{x:Math.round(r.x*10)/10,y:Math.round(r.y*10)/10,w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10};};
    const cover=(a,b)=>{const ra=a&&a.getBoundingClientRect(),rb=b&&b.getBoundingClientRect();if(!ra||!rb||!ra.width||!ra.height)return null;
      const ix=Math.max(0,Math.min(ra.right,rb.right)-Math.max(ra.left,rb.left));
      const iy=Math.max(0,Math.min(ra.bottom,rb.bottom)-Math.max(ra.top,rb.top));
      return{pct:Math.round(1000*(ix*iy)/(ra.width*ra.height))/10,ix:Math.round(ix),iy:Math.round(iy*10)/10};};
    const top=(e)=>{if(!e)return null;const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return t?{tag:t.tagName,cls:(t.className||"").toString().slice(0,55),selfOrChild:e.contains(t)}:null;};
    const inner=dlg?dlg.querySelector('[role="dialog"]'):null;
    const amEl=(dlg&&dlg.getAttribute("aria-modal")!==null)?dlg:inner;
    return{dialogPresent:!!dlg,dialogRole:dlg?(dlg.getAttribute("role")||(inner?"dialog(nested)":null)):null,
      ariaModal:amEl?amEl.getAttribute("aria-modal"):null,ariaModalWhere:amEl?(amEl===dlg?cfg.dialogSel:"nested[role=dialog]"):null,
      dialogRect:R(dlg),dockRect:R(dock),ctaRect:R(cta),h1Rect:R(h1),
      dockCoveredByDialog:cover(dock,dlg),ctaCoveredByDock:cover(cta,dock),ctaCoveredByDialog:cover(cta,dlg),
      dockTopAtCentre:top(dock),ctaTopAtCentre:top(cta),
      consentClearance:getComputedStyle(document.documentElement).getPropertyValue("--prs-consent-clearance").trim()||null,
      htmlInlineStyle:document.documentElement.getAttribute("style"),
      activeOnLoad:{tag:document.activeElement?document.activeElement.tagName:null,choice:document.activeElement?document.activeElement.getAttribute("data-choice"):null,cls:(document.activeElement?(document.activeElement.className||"").toString():"").slice(0,50)},
      fontStatus:document.fonts?document.fonts.status:null,fontFaces:document.fonts?document.fonts.size:null,
      htmlOvX:getComputedStyle(document.documentElement).overflowX,htmlOvY:getComputedStyle(document.documentElement).overflowY,
      bodyOvY:getComputedStyle(document.body).overflowY,bodyPos:getComputedStyle(document.body).position,
      docHeightEarly:document.documentElement.scrollHeight,
      settingsPill:(()=>{const p=document.querySelector(".prs-consent-settings");if(!p)return null;const c=getComputedStyle(p);const r=p.getBoundingClientRect();
        return{display:c.display,minHeight:c.minHeight,w:Math.round(r.width),h:Math.round(r.height),bottom:c.bottom};})(),
      closeBtn:(()=>{const b=document.querySelector(".mc-consent-close");if(!b)return null;const r=b.getBoundingClientRect();return{w:Math.round(r.width),h:Math.round(r.height)};})(),
      dialogText:(dlg?(dlg.innerText||"").replace(/\s+/g," ").slice(0,170):null)};
  },S);
  // real-wheel cancelable capture
  await page.evaluate(()=>{window.__wc=null;window.addEventListener("wheel",e=>{if(window.__wc===null)window.__wc=e.cancelable;},{passive:true,capture:true});});
  const y0=await page.evaluate(()=>Math.round(window.scrollY));
  await page.mouse.move(Math.round(vw/2),Math.round(vh*0.72));
  await page.mouse.wheel(0,500); await page.waitForTimeout(450);
  const yWheel=await page.evaluate(()=>Math.round(window.scrollY));
  const wheelCancelable=await page.evaluate(()=>window.__wc);
  await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(250);
  await page.keyboard.press("PageDown"); await page.waitForTimeout(450);
  const yPg=await page.evaluate(()=>Math.round(window.scrollY));
  await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(250);
  await page.evaluate(()=>window.scrollBy(0,500)); await page.waitForTimeout(450);
  const ySb=await page.evaluate(()=>Math.round(window.scrollY));
  await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(300);
  // Tab containment WITH the dialog open
  const tabSeq=[];
  for(let i=0;i<6;i++){await page.keyboard.press("Tab");await page.waitForTimeout(150);
    tabSeq.push(await page.evaluate((cfg)=>{const a=document.activeElement;const d=document.querySelector(cfg.dialogSel);
      return{tag:a?a.tagName:null,choice:a?a.getAttribute("data-choice"):null,txt:(a?(a.textContent||"").trim():"").slice(0,24),insideDialog:d?d.contains(a):null};},S));}
  await page.keyboard.press("Escape"); await page.waitForTimeout(500);
  const afterEscape=await page.evaluate((cfg)=>{const d=document.querySelector(cfg.dialogSel);
    return{stillInDom:!!d,visible:d?(d.getBoundingClientRect().height>0&&getComputedStyle(d).display!=="none"):null,
      clearanceNow:getComputedStyle(document.documentElement).getPropertyValue("--prs-consent-clearance").trim()||null};},S);
  await page.waitForTimeout(6000);
  const docHeightLate=await page.evaluate(()=>document.documentElement.scrollHeight);
  out.cells.push({side,viewport:vw+"x"+vh,state:st,dWheel:yWheel-y0,wheelCancelable,dPgDn:yPg-y0,dScrollBy:ySb-y0,
    tabSeq,afterEscape,docHeightLate,analyticsRequests:net.slice(0,4),analyticsRequestCount:net.length});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-ms03b-modality.json",JSON.stringify(out,null,2));
for(const c of out.cells){const s=c.state;
  console.log("\n== "+c.side+" "+c.viewport+" ==");
  console.log("  dialog="+s.dialogPresent+" role="+s.dialogRole+" aria-modal="+s.ariaModal+" @"+s.ariaModalWhere+" clearance="+s.consentClearance);
  console.log("  htmlOv="+s.htmlOvX+"/"+s.htmlOvY+" bodyOvY="+s.bodyOvY+" bodyPos="+s.bodyPos+" docH="+s.docHeightEarly+"→"+c.docHeightLate+" fonts="+s.fontStatus+"/"+s.fontFaces);
  console.log("  dockCoveredByDialog="+(s.dockCoveredByDialog?s.dockCoveredByDialog.pct+"%":"n/a")+" ctaCoveredByDock="+(s.ctaCoveredByDock?s.ctaCoveredByDock.pct+"%":"n/a")+" ctaCoveredByDialog="+(s.ctaCoveredByDialog?s.ctaCoveredByDialog.pct+"%":"n/a"));
  console.log("  h1="+(s.h1Rect?s.h1Rect.h:"-")+"px cta="+JSON.stringify(s.ctaRect)+" dock="+JSON.stringify(s.dockRect));
  console.log("  dWheel="+c.dWheel+" (cancelable="+c.wheelCancelable+") dPgDn="+c.dPgDn+" dScrollBy="+c.dScrollBy+" analyticsReqs="+c.analyticsRequestCount);
  console.log("  activeOnLoad="+JSON.stringify(s.activeOnLoad)+" tab="+c.tabSeq.map(t=>(t.insideDialog?"IN":"OUT")+":"+t.tag+(t.choice?"["+t.choice+"]":"")).join(" "));
  console.log("  afterEscape="+JSON.stringify(c.afterEscape)+" settingsPill="+JSON.stringify(s.settingsPill));}
