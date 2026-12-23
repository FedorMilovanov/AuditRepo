import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const UA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36";
async function ctx(viewport){ return browser.newContext({ viewport, hasTouch:true, isMobile:true, deviceScaleFactor:2, userAgent:UA, serviceWorkers:"block", reducedMotion:"reduce" }); }
async function swipe(page,x0,y0,x1,y1,steps=10){
  const c=await page.context().newCDPSession(page);
  await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:1}]});
  for(let i=1;i<=steps;i++){ await c.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+(x1-x0)*i/steps,y:y0+(y1-y0)*i/steps,id:1}]}); await page.waitForTimeout(10); }
  await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await c.detach().catch(()=>{});
}
async function tap(page,x,y){
  const c=await page.context().newCDPSession(page);
  await c.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:1}]});
  await page.waitForTimeout(30);
  await c.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await c.detach().catch(()=>{});
}
const out={};

// 1. Gill chrome auto-hide / tap toggle / scroll-up restore
{
  const c = await ctx({width:390,height:844});
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:8090/articles/dzhon-gill-chast-1-chelovek/",{waitUntil:"load"});
  await p.waitForTimeout(700);
  const state = () => p.evaluate(() => {
    const top=document.querySelector(".mobile-top-bar[data-gill-mobile-bar]");
    const bot=document.querySelector(".mobile-bottom-bar[data-gill-mobile-bar]");
    const world=document.querySelector(".gbs2-world");
    const r = top ? top.getBoundingClientRect() : null;
    return { scrollY: Math.round(window.scrollY), topCls: top&&top.className, botCls: bot&&bot.className, worldCls: world&&world.className,
      topRect: r?{top:Math.round(r.top),h:Math.round(r.height)}:null,
      topPosition: top?getComputedStyle(top).position:null, topVisible: r? (r.bottom>0 && getComputedStyle(top).visibility!=="hidden" && getComputedStyle(top).display!=="none" && Number(getComputedStyle(top).opacity)>0.05) : null };
  });
  out.chrome0 = await state();
  await p.evaluate(() => window.scrollTo(0, 600));
  await p.waitForTimeout(400);
  out.chrome600 = await state();
  await p.evaluate(() => window.scrollTo(0, 1200));
  await p.waitForTimeout(400);
  out.chrome1200 = await state();
  await p.evaluate(() => window.scrollTo(0, 1700));
  await p.waitForTimeout(500);
  out.chrome1700 = await state();
  // tap in article text
  const ty = await p.evaluate(() => { const el=document.querySelector("article p"); const r=el.getBoundingClientRect(); return Math.min(500, Math.max(180, r.top+20)); });
  await tap(p, 195, ty);
  await p.waitForTimeout(500);
  out.chromeAfterTap = await state();
  // scroll up small amount
  await p.evaluate(() => window.scrollBy(0, -120));
  await p.waitForTimeout(500);
  out.chromeAfterScrollUp = await state();
  await p.screenshot({path:"/tmp/touch-evidence/gill-chrome-scrollup.png"});
  await p.close();
  await c.close();
}

// 2. map photo modal (MAP-P1-18) - need place with >=2 photos; open via marker
{
  const c = await ctx({width:390,height:844});
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:8090/karty/avraam/",{waitUntil:"load"});
  await p.waitForTimeout(1200);
  // click a place marker that has photos: inspect data-place-id and find one with photos; click via evaluate list
  const marker = await p.evaluate(() => {
    const els=[...document.querySelectorAll("[data-place-id]")];
    const cand = els.find(e => e.getAttribute("data-place-id")==="ur") || els[0];
    if(!cand) return null;
    cand.scrollIntoView({block:"center"});
    const r=cand.getBoundingClientRect();
    return {id:cand.getAttribute("data-place-id"), x:r.left+r.width/2, y:r.top+r.height/2, w:r.width, h:r.height};
  });
  out.marker = marker;
  if (marker) { await tap(p, marker.x, marker.y); await p.waitForTimeout(900); }
  out.panelOpen = await p.evaluate(() => { const pn=document.querySelector(".me-panel"); return pn ? {cls:pn.className, rect: (()=>{const r=pn.getBoundingClientRect(); return {top:Math.round(r.top),h:Math.round(r.height)}})(), tabs: [...document.querySelectorAll(".me-tab")].map(t=>t.textContent.trim()) } : null; });
  // tap Photos tab
  const tab = await p.evaluate(() => { const t=[...document.querySelectorAll(".me-tab")].find(x=>/Фото/.test(x.textContent)); if(!t) return null; const r=t.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,text:t.textContent.trim()}; });
  out.photoTab = tab;
  if (tab) { await tap(p, tab.x, tab.y); await p.waitForTimeout(600); }
  const img = await p.evaluate(() => {
    const i=document.querySelector(".me-clickable-photo");
    if(!i) return null;
    const r=i.getBoundingClientRect();
    return {x:r.left+r.width/2, y:r.top+r.height/2, dataSrc:(i.dataset.src||"").slice(-40), hasWidth320:/width=320/.test(i.dataset.src||"")};
  });
  out.photoImg = img;
  if (img) { await tap(p, img.x, img.y); await p.waitForTimeout(700); }
  out.modalOpen = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); if(!m) return null; const im=m.querySelector(".me-photo-modal__img"); return { open:m.classList.contains("me-photo-modal--open"), imgSrc: im?(im.src||"").slice(-60):null, has320: im?/width=320/.test(im.src):null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,80) }; });
  // swipe left on modal -> next photo
  if (out.modalOpen && out.modalOpen.open) {
    await swipe(p, 300, 420, 80, 420, 10);
    await p.waitForTimeout(500);
    out.modalAfterSwipe = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); const im=m.querySelector(".me-photo-modal__img"); return { open:m.classList.contains("me-photo-modal--open"), imgSrc: im?(im.src||"").slice(-60):null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,80) }; });
    await p.screenshot({path:"/tmp/touch-evidence/map-photo-modal.png"});
  }
  await p.close();
  await c.close();
}

// 3. landscape map opened panel MAP-P1-19
{
  const c = await ctx({width:844,height:390});
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:8090/karty/avraam/",{waitUntil:"load"});
  await p.waitForTimeout(1200);
  const marker = await p.evaluate(() => { const cand=[...document.querySelectorAll("[data-place-id]")].find(e=>e.getAttribute("data-place-id")==="ur")||document.querySelector("[data-place-id]"); if(!cand) return null; const r=cand.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  out.landMarker = marker;
  if (marker) { await tap(p, marker.x, marker.y); await p.waitForTimeout(900); }
  out.landPanel = await p.evaluate(() => {
    const pn=document.querySelector(".me-panel");
    if(!pn) return null;
    const r=pn.getBoundingClientRect(); const cs=getComputedStyle(pn);
    return { cls:pn.className, top:Math.round(r.top), bottom:Math.round(r.bottom), left:Math.round(r.left), right:Math.round(r.right), w:Math.round(r.width), h:Math.round(r.height), transform:cs.transform, vh:window.innerHeight, vw:window.innerWidth, mediaMatch: matchMedia("(min-width: 640px)").matches };
  });
  await p.screenshot({path:"/tmp/touch-evidence/map-landscape-open.png"});
  // check close button reachable?
  out.landClose = await p.evaluate(() => { const b=document.querySelector(".me-panel__close"); if(!b) return null; const r=b.getBoundingClientRect(); return {top:Math.round(r.top), bottom:Math.round(r.bottom), visible: r.bottom>0 && r.top<window.innerHeight}; });
  await p.close();
  await c.close();
}

// 4. speedrail: badge open, drag scroll, chip tap
{
  const c = await ctx({width:390,height:844});
  const p = await c.newPage();
  await p.goto("http://127.0.0.1:8090/articles/dzhon-gill-chast-1-chelovek/",{waitUntil:"load"});
  await p.waitForTimeout(700);
  const badge = await p.evaluate(() => {
    const b=document.querySelector(".mobile-top-bar .reader-mobile-speed-badge, .mobile-top-bar [class*=speed-badge], .mobile-top-bar [data-reader-speed-badge]");
    const all=[...document.querySelectorAll(".mobile-top-bar button, .mobile-top-bar [role=button]")].map(e=>({cls:e.className.slice(0,60), aria:e.getAttribute("aria-label"), id:e.id}));
    return { badge: b?{x:(()=>{const r=b.getBoundingClientRect(); return r.left+r.width/2})(), y:(()=>{const r=b.getBoundingClientRect(); return r.top+r.height/2})(), aria:b.getAttribute("aria-label")}:null, buttons: all.slice(0,12) };
  });
  out.speedBadge = badge;
  // open rail by clicking the speed badge if found
  if (badge.badge) { await tap(p, badge.badge.x, badge.badge.y); await p.waitForTimeout(400); }
  out.speedRail = await p.evaluate(() => {
    const bar=document.querySelector(".mobile-top-bar");
    const rail=document.querySelector("#mobileSpeedrail, .mobile-speedrail");
    if(!rail) return {bar:bar&&bar.className, rail:null};
    const r=rail.getBoundingClientRect(); const cs=getComputedStyle(rail);
    return { barCls: bar&&bar.className, railCls: rail.className, ariaHidden: rail.getAttribute("aria-hidden"), inert: rail.inert, scrollLeft: rail.scrollLeft, scrollWidth: rail.scrollWidth, clientWidth: rail.clientWidth, opacity: cs.opacity, rect:{x:Math.round(r.left),y:Math.round(r.top),w:Math.round(r.width),h:Math.round(r.height)}, chips:[...rail.querySelectorAll("[data-speed]")].map(c=>c.dataset.speed) };
  });
  // drag rail leftwards
  const rb = out.speedRail.rect;
  if (rb && out.speedRail.opacity !== "0") {
    const cdp=await p.context().newCDPSession(p);
    await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:rb.x+rb.w-40,y:rb.y+rb.h/2,id:1}]});
    for(let i=1;i<=8;i++){ await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:rb.x+rb.w-40-i*15,y:rb.y+rb.h/2,id:1}]}); await p.waitForTimeout(12); }
    out.dragMid = await p.evaluate(() => { const rail=document.querySelector("#mobileSpeedrail, .mobile-speedrail"); return rail?{scrollLeft:rail.scrollLeft, dragging:rail.classList.contains("is-dragging")}:null; });
    await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await cdp.detach().catch(()=>{});
    await p.waitForTimeout(300);
    out.dragEnd = await p.evaluate(() => { const rail=document.querySelector("#mobileSpeedrail, .mobile-speedrail"); return rail?{scrollLeft:rail.scrollLeft, dragging:rail.classList.contains("is-dragging")}:null; });
  }
  await p.screenshot({path:"/tmp/touch-evidence/gill-speedrail.png"});
  await p.close();
  await c.close();
}

console.log(JSON.stringify(out,null,1));
await browser.close();
