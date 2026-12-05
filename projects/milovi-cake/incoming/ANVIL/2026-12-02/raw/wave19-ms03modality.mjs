import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";

const out={generated:new Date().toISOString(),note:"Paired Cake/School consent-modality probe, one launch config, fresh context per cell",
  cells:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});

const SIDE={
  school:{base:"http://localhost:8081",root:"/",dialogSel:".prs-consent",dockSel:'nav[aria-label="Основная навигация"]',ctaSel:'a[href="#archive"]',storageKey:"prs_analytics_consent_v1"},
  cake:{base:"http://localhost:8080",root:"/svadebnye-torty/",dialogSel:".mc-consent-overlay",dockSel:"#mcNav",ctaSel:null,storageKey:"milovi_analytics_consent_v1"}
};
const GEOMS=[[390,844],[375,667],[360,640],[320,568]];

const rect=(page,sel)=>page.evaluate((s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();const c=getComputedStyle(e);
  return {sel:s,found:true,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),pos:c.position,z:c.zIndex,display:c.display,vis:c.visibility};},sel);

for(const side of ["school","cake"]) for(const [vw,vh] of GEOMS){
  const S=SIDE[side];
  const ctx=await browser.newContext({viewport:{width:vw,height:vh},isMobile:true,hasTouch:true});
  await ctx.addInitScript((k)=>{try{localStorage.removeItem(k);}catch(e){}},S.storageKey);
  const page=await ctx.newPage();
  await page.goto(S.base+S.root,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(2500);

  const state=await page.evaluate((cfg)=>{
    const dlg=document.querySelector(cfg.dialogSel);
    const dock=document.querySelector(cfg.dockSel);
    const cta=cfg.ctaSel?document.querySelector(cfg.ctaSel):null;
    const R=(e)=>{if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height};};
    const cover=(a,b)=>{const ra=R(a),rb=R(b);if(!ra||!rb||!ra.w||!ra.h)return null;
      const ix=Math.max(0,Math.min(ra.x+ra.w,rb.x+rb.w)-Math.max(ra.x,rb.x));
      const iy=Math.max(0,Math.min(ra.y+ra.h,rb.y+rb.h)-Math.max(ra.y,rb.y));
      return {pct:Math.round(1000*(ix*iy)/(ra.w*ra.h))/10,ix:Math.round(ix),iy:Math.round(iy)};};
    const top=(e)=>{if(!e)return null;const r=e.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
      return t?{tag:t.tagName,cls:(t.className||"").toString().slice(0,60),isSelfOrChild:e.contains(t)||t===e}:null;};
    const role=dlg?dlg.getAttribute("role")||(dlg.querySelector('[role="dialog"]')?"dialog(nested)":null):null;
    const inner=dlg?dlg.querySelector('[role="dialog"]'):null;
    const amEl=dlg&&dlg.getAttribute("aria-modal")!==null?dlg:(inner||null);
    return {
      dialogPresent:!!dlg,dialogRole:role,
      ariaModal:amEl?amEl.getAttribute("aria-modal"):null,
      ariaModalOn:amEl?(amEl===dlg?cfg.dialogSel:"nested[role=dialog]"):null,
      dialogRect:R(dlg),dockRect:R(dock),ctaRect:R(cta),
      dockCoveredByDialog:cover(dock,dlg),ctaCoveredByDock:cover(cta,dock),ctaCoveredByDialog:cover(cta,dlg),
      dockTopAtCentre:top(dock),ctaTopAtCentre:top(cta),
      activeElement:{tag:document.activeElement?document.activeElement.tagName:null,
        choice:document.activeElement?document.activeElement.getAttribute("data-choice"):null,
        cls:(document.activeElement?(document.activeElement.className||"").toString():"").slice(0,60)},
      htmlOvX:getComputedStyle(document.documentElement).overflowX,htmlOvY:getComputedStyle(document.documentElement).overflowY,
      bodyOvY:getComputedStyle(document.body).overflowY,bodyPos:getComputedStyle(document.body).position,
      docHeight:document.documentElement.scrollHeight,
      scrollingElement:document.scrollingElement?document.scrollingElement.tagName:null,
      settingsPill:(()=>{const p=document.querySelector(".prs-consent-settings");if(!p)return null;const c=getComputedStyle(p);const r=p.getBoundingClientRect();
        return{display:c.display,w:Math.round(r.width),h:Math.round(r.height),bottom:c.bottom};})(),
      dialogText:(dlg?(dlg.innerText||"").replace(/\s+/g," ").slice(0,150):null)
    };
  },S);

  const before=await page.evaluate(()=>Math.round(window.scrollY));
  await page.mouse.move(Math.round(vw/2),Math.round(vh*0.75));
  await page.mouse.wheel(0,500); await page.waitForTimeout(450);
  const afterWheel=await page.evaluate(()=>Math.round(window.scrollY));
  await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(250);
  const cancelable=await page.evaluate(()=>new Promise(res=>{let c=null;const h=e=>{c=e.cancelable;};
    window.addEventListener("wheel",h,{once:true,capture:true});
    window.dispatchEvent(new WheelEvent("wheel",{deltaY:500,cancelable:true}));
    setTimeout(()=>res(c),120);}));
  await page.keyboard.press("PageDown"); await page.waitForTimeout(450);
  const afterPgDn=await page.evaluate(()=>Math.round(window.scrollY));
  await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(250);
  await page.evaluate(()=>window.scrollBy(0,500)); await page.waitForTimeout(450);
  const afterScrollBy=await page.evaluate(()=>Math.round(window.scrollY));
  await page.evaluate(()=>window.scrollTo(0,0)); await page.waitForTimeout(200);

  // Escape + Tab containment
  await page.keyboard.press("Escape"); await page.waitForTimeout(500);
  const afterEscape=await page.evaluate((cfg)=>{const d=document.querySelector(cfg.dialogSel);
    return {dialogStillPresent:!!d,dialogOpen:d?getComputedStyle(d).display!=="none"&&d.getBoundingClientRect().height>0:null};},S);
  const tabSeq=[];
  for(let i=0;i<6;i++){ await page.keyboard.press("Tab"); await page.waitForTimeout(140);
    tabSeq.push(await page.evaluate((cfg)=>{const a=document.activeElement;const d=document.querySelector(cfg.dialogSel);
      return {tag:a?a.tagName:null,txt:(a?(a.textContent||"").trim():"").slice(0,28),cls:(a?(a.className||"").toString():"").slice(0,45),
        insideDialog:d?d.contains(a):null};},S)); }
  out.cells.push({side,viewport:vw+"x"+vh,state,before,afterWheel,dWheel:afterWheel-before,wheelCancelable:cancelable,
    afterPgDn,dPgDn:afterPgDn-before,afterScrollBy,dScrollBy:afterScrollBy-before,afterEscape,tabSeq});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-ms03-modality.json",JSON.stringify(out,null,2));
for(const c of out.cells){const s=c.state;
  console.log("\n== "+c.side+" "+c.viewport+" ==");
  console.log("  dialog="+s.dialogPresent+" role="+s.dialogRole+" aria-modal="+s.ariaModal+" (on "+s.ariaModalOn+")");
  console.log("  htmlOv="+s.htmlOvX+"/"+s.htmlOvY+" bodyOvY="+s.bodyOvY+" bodyPos="+s.bodyPos+" docH="+s.docHeight);
  console.log("  dockCoveredByDialog="+(s.dockCoveredByDialog?s.dockCoveredByDialog.pct+"%":"n/a")+" ctaCoveredByDock="+(s.ctaCoveredByDock?s.ctaCoveredByDock.pct+"%":"n/a")+" ctaCoveredByDialog="+(s.ctaCoveredByDialog?s.ctaCoveredByDialog.pct+"%":"n/a"));
  console.log("  dWheel="+c.dWheel+" dPgDn="+c.dPgDn+" dScrollBy="+c.dScrollBy+" wheelCancelable="+c.wheelCancelable);
  console.log("  activeOnLoad="+JSON.stringify(s.activeElement)+" afterEscape="+JSON.stringify(c.afterEscape));
  console.log("  tabSeq="+c.tabSeq.map(t=>(t.insideDialog?"IN:":"OUT:")+t.tag).join(" "));
  if(s.settingsPill) console.log("  settingsPill="+JSON.stringify(s.settingsPill));
}
