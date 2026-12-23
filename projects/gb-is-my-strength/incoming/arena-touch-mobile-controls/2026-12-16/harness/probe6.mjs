import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const UA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36";
async function ctx(viewport){ return browser.newContext({ viewport, hasTouch:true, isMobile:true, deviceScaleFactor:2, userAgent:UA, serviceWorkers:"block", reducedMotion:"reduce" }); }
async function tap(page,x,y){
  const c=await page.context().newCDPSession(page);
  await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:1}]});
  await page.waitForTimeout(30);
  await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await c.detach().catch(()=>{});
}
async function swipe(page,x0,y0,x1,y1,steps=10){
  const c=await page.context().newCDPSession(page);
  await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:1}]});
  for(let i=1;i<=steps;i++){ await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+(x1-x0)*i/steps,y:y0+(y1-y0)*i/steps,id:1}]}); await page.waitForTimeout(10); }
  await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await c.detach().catch(()=>{});
}
const out={};
// 1. Map with deep link place=ur
{
  const c = await ctx({width:390,height:844});
  const p = await c.newPage();
  const errs=[]; p.on("pageerror",e=>errs.push(String(e).slice(0,200)));
  await p.goto("http://127.0.0.1:8090/karty/avraam/?place=ur",{waitUntil:"load"});
  await p.waitForTimeout(1500);
  out.mapDeep = await p.evaluate(() => {
    const pn=document.querySelector(".me-panel");
    return { panelCls: pn&&pn.className, tabs:[...document.querySelectorAll(".me-tab")].map(t=>t.textContent.trim()), intro: !!document.querySelector(".me-intro"), introVisible: (()=>{const i=document.querySelector(".me-intro"); if(!i) return null; const cs=getComputedStyle(i); return cs.display!=="none" && cs.opacity!=="0";})(), dialogsOpen: [...document.querySelectorAll(".me-intro, .me-panel")].map(e=>e.className) };
  });
  await p.screenshot({path:"/tmp/touch-evidence/map-deeplink.png"});
  // if intro visible, click its button
  const introBtn = await p.evaluate(() => { const b=document.querySelector(".me-intro__btn"); if(!b) return null; const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,text:b.textContent.trim()}; });
  out.introBtn = introBtn;
  if (introBtn) { await tap(p, introBtn.x, introBtn.y); await p.waitForTimeout(800); }
  out.afterIntro = await p.evaluate(() => ({ panel: (()=>{const pn=document.querySelector(".me-panel"); if(!pn) return null; const r=pn.getBoundingClientRect(); return {cls:pn.className, top:Math.round(r.top), h:Math.round(r.height)}})(), tabs:[...document.querySelectorAll(".me-tab")].map(t=>t.textContent.trim()), introExpanded: (()=>{const i=document.querySelector(".me-intro"); if(!i) return null; const r=i.getBoundingClientRect(); return {top:Math.round(r.top), h:Math.round(r.height), pe:getComputedStyle(i).pointerEvents};})() }));
  // find photo tab and tap
  const tab = await p.evaluate(() => { const t=[...document.querySelectorAll(".me-tab")].find(x=>/Фото/i.test(x.textContent)); if(!t) return null; const r=t.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,text:t.textContent.trim(), visible: r.width>0&&r.height>0}; });
  out.photoTab = tab;
  if (tab && tab.visible) { await tap(p, tab.x, tab.y); await p.waitForTimeout(600); }
  out.afterTab = await p.evaluate(() => {
    const im=document.querySelector(".me-clickable-photo");
    if(!im) return {photos:0};
    const r=im.getBoundingClientRect();
    return {photos:document.querySelectorAll(".me-clickable-photo").length, x:r.left+r.width/2, y:r.top+r.height/2, dataSrc:(im.dataset.src||""), src:(im.src||"").slice(-80), rect:{w:Math.round(r.width),h:Math.round(r.height)}};
  });
  if (out.afterTab.photos) {
    // scroll into view if needed and tap
    await p.evaluate(() => { const im=document.querySelector(".me-clickable-photo"); im && im.scrollIntoView({block:"center"}); });
    await p.waitForTimeout(200);
    const pt = await p.evaluate(() => { const im=document.querySelector(".me-clickable-photo"); const r=im.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2, inPanel: (()=>{const pn=document.querySelector(".me-panel").getBoundingClientRect(); return r.top>=pn.top&&r.bottom<=pn.bottom;})()}; });
    out.photoTapPoint = pt;
    await tap(p, pt.x, pt.y);
    await p.waitForTimeout(700);
    out.modal = await p.evaluate(() => {
      const m=document.querySelector(".me-photo-modal");
      if(!m) return null;
      const im=m.querySelector(".me-photo-modal__img");
      return { open:m.classList.contains("me-photo-modal--open"), src: im?(im.src||""):null, width320: im?/width=320/.test(im.src||""):null, natural: im?im.naturalWidth:null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,90), hasPrevNext: !!m.querySelector(".me-photo-modal__nav, .me-photo-modal__prev, .me-photo-modal__next") };
    });
    if (out.modal && out.modal.open) {
      await swipe(p, 310, 420, 70, 420, 10);
      await p.waitForTimeout(600);
      out.modalAfterSwipe = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); const im=m.querySelector(".me-photo-modal__img"); return { open:m.classList.contains("me-photo-modal--open"), src: im?(im.src||"").slice(-70):null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,90) }; });
      await p.screenshot({path:"/tmp/touch-evidence/map-photo-modal.png"});
      // try pinch on photo modal
      const cdp=await p.context().newCDPSession(p);
      await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:150,y:420,id:1},{x:240,y:420,id:2}]});
      for(let i=1;i<=5;i++){ await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:150-i*10,y:420,id:1},{x:240+i*10,y:420,id:2}]}); await p.waitForTimeout(10); }
      await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      await cdp.detach().catch(()=>{});
      out.modalAfterPinch = await p.evaluate(() => { const im=document.querySelector(".me-photo-modal__img"); return im?{w:Math.round(im.getBoundingClientRect().width), transform:getComputedStyle(im).transform}:null; });
    }
  }
  out.errs = errs;
  await p.close(); await c.close();
}
// 2. table swipe on Gill chast-1
{
  const c = await ctx({width:390,height:844});
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:8090/articles/dzhon-gill-chast-1-chelovek/",{waitUntil:"load"});
  await p.waitForTimeout(700);
  const t = await p.evaluate(() => {
    const el=document.querySelector("table.manuscript-table");
    if(!el) return null;
    el.scrollIntoView({block:"center"});
    const r=el.getBoundingClientRect();
    return {x:r.left+r.width/2, y:r.top+r.height/2, sw:el.scrollWidth, cw:el.clientWidth, rect:{w:Math.round(r.width),h:Math.round(r.height)}};
  });
  out.table = t;
  await p.waitForTimeout(200);
  if (t) {
    out.tableBefore = await p.evaluate(() => { const el=document.querySelector("table.manuscript-table"); return {sl:el.scrollLeft, url:location.pathname}; });
    await swipe(p, 300, t.y, 90, t.y, 10);
    await p.waitForTimeout(700);
    out.tableAfter = await p.evaluate(() => { const el=document.querySelector("table.manuscript-table"); return {sl:el.scrollLeft, url:location.pathname}; });
  }
  // shelf-track swipe
  const sh = await p.evaluate(() => { const el=document.querySelector(".shelf-track"); if(!el) return null; el.scrollIntoView({block:"center"}); const r=el.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2, sw:el.scrollWidth, cw:el.clientWidth}; });
  out.shelf = sh;
  await p.waitForTimeout(200);
  if (sh) {
    out.shelfBefore = await p.evaluate(() => document.querySelector(".shelf-track").scrollLeft);
    await swipe(p, 300, sh.y, 60, sh.y, 10);
    await p.waitForTimeout(600);
    out.shelfAfter = await p.evaluate(() => ({sl:document.querySelector(".shelf-track").scrollLeft, url:location.pathname}));
  }
  await p.close(); await c.close();
}
// 3. bottom bar geometry on scroll (Gill)
{
  const c = await ctx({width:390,height:844});
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:8090/articles/dzhon-gill-chast-1-chelovek/",{waitUntil:"load"});
  await p.waitForTimeout(700);
  await p.evaluate(() => window.scrollTo(0, 1400));
  await p.waitForTimeout(500);
  out.bottomBarScroll = await p.evaluate(() => {
    const bot=document.querySelector(".mobile-bottom-bar[data-gill-mobile-bar]");
    const top=document.querySelector(".mobile-top-bar[data-gill-mobile-bar]");
    const world=document.querySelector(".gbs2-world");
    const br=bot?bot.getBoundingClientRect():null;
    const tr=top?top.getBoundingClientRect():null;
    const bcs=bot?getComputedStyle(bot):null;
    return { worldCls: world&&world.className, topCls: top&&top.className, botCls: bot&&bot.className,
      topRect: tr?{top:Math.round(tr.top),h:Math.round(tr.height)}:null, botRect: br?{top:Math.round(br.top),h:Math.round(br.height),bottom:Math.round(br.bottom)}:null,
      botTransform: bcs&&bcs.transform, botOpacity: bcs&&bcs.opacity, botVisibility: bcs&&bcs.visibility };
  });
  await p.screenshot({path:"/tmp/touch-evidence/gill-hidden-bars-1400.png"});
  await p.close(); await c.close();
}
console.log(JSON.stringify(out,null,1));
await browser.close();
