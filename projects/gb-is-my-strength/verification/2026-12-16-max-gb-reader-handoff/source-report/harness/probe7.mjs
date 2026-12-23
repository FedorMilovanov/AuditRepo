import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const UA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36";
const c = await browser.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2, userAgent:UA, serviceWorkers:"block", reducedMotion:"reduce" });
async function tap(page,x,y){
  const s=await page.context().newCDPSession(page);
  await s.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x,y,id:1}]});
  await page.waitForTimeout(30);
  await s.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await s.detach().catch(()=>{});
}
async function swipe(page,x0,y0,x1,y1,steps=10){
  const s=await page.context().newCDPSession(page);
  await s.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:x0,y:y0,id:1}]});
  for(let i=1;i<=steps;i++){ await s.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:x0+(x1-x0)*i/steps,y:y0+(y1-y0)*i/steps,id:1}]}); await page.waitForTimeout(10); }
  await s.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await s.detach().catch(()=>{});
}
const out={};
const p = await c.newPage();
const errs=[]; p.on("pageerror",e=>errs.push(String(e).slice(0,200)));
await p.goto("http://127.0.0.1:8090/karty/avraam/?place=ur",{waitUntil:"load"});
await p.waitForTimeout(1500);
// scroll the tab strip to bring "Фото" into view
const tab = await p.evaluate(() => {
  const t=[...document.querySelectorAll(".me-tab")].find(x=>/Фото/i.test(x.textContent));
  if(!t) return null;
  t.scrollIntoView({inline:"center", block:"nearest"});
  const r=t.getBoundingClientRect();
  return {x:r.left+r.width/2, y:r.top+r.height/2, text:t.textContent.trim(), rect:{l:Math.round(r.left),r:Math.round(r.right)}};
});
out.tab = tab;
await p.waitForTimeout(300);
if (tab) { await tap(p, tab.x, tab.y); await p.waitForTimeout(700); }
out.photoContent = await p.evaluate(() => {
  const imgs=[...document.querySelectorAll(".me-clickable-photo")];
  if(!imgs.length) return {imgs:0, html: (document.querySelector(".me-content")?.innerHTML||"").slice(0,200)};
  const first=imgs[0];
  return { imgs: imgs.length, clickable: [...document.querySelectorAll(".me-clickable-photo")].length,
    dataSrc: (first.dataset.src||"").slice(-50), src: (first.src||"").slice(-60),
    hasWidth320: /width=320/.test(first.dataset.src||first.src||""),
    has1280: /width=1280/.test(first.dataset.src||first.src||""),
    slides: document.querySelectorAll(".me-photo-slide").length,
    dots: document.querySelectorAll(".me-photo-dot").length };
});
if (out.photoContent.imgs) {
  const pt = await p.evaluate(() => {
    const im=document.querySelector(".me-clickable-photo");
    im.scrollIntoView({block:"center"});
    const r=im.getBoundingClientRect();
    return {x:r.left+r.width/2, y:r.top+r.height/2, w:Math.round(r.width), h:Math.round(r.height), natural: im.naturalWidth, complete: im.complete};
  });
  out.pt = pt;
  await p.waitForTimeout(250);
  // re-read rect after scroll
  const pt2 = await p.evaluate(() => { const im=document.querySelector(".me-clickable-photo"); const r=im.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
  await tap(p, pt2.x, pt2.y);
  await p.waitForTimeout(800);
  out.modal = await p.evaluate(() => {
    const m=document.querySelector(".me-photo-modal");
    if(!m) return null;
    const im=m.querySelector(".me-photo-modal__img");
    return { open:m.classList.contains("me-photo-modal--open"), src: im?(im.src||""):null, width320: im?/width=320/.test(im.src||""):null, width1280: im?/width=1280/.test(im.src||""):null,
      natural: im?im.naturalWidth:null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,90),
      ariaHidden: m.getAttribute("aria-hidden"), inert: m.hasAttribute("inert") };
  });
  if (out.modal && out.modal.open) {
    await p.screenshot({path:"/tmp/touch-evidence/map-photo-modal.png"});
    await swipe(p, 320, 420, 70, 420, 10);
    await p.waitForTimeout(500);
    out.afterSwipe = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); const im=m.querySelector(".me-photo-modal__img"); return { open:m.classList.contains("me-photo-modal--open"), src: im?(im.src||"").slice(-60):null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,90) }; });
    // pinch attempt
    const s=await p.context().newCDPSession(p);
    await s.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:150,y:420,id:1},{x:240,y:420,id:2}]});
    for(let i=1;i<=5;i++){ await s.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:150-i*10,y:420,id:1},{x:240+i*10,y:420,id:2}]}); await p.waitForTimeout(10); }
    await s.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await s.detach().catch(()=>{});
    out.pinch = await p.evaluate(() => { const im=document.querySelector(".me-photo-modal__img"); return im?{w:Math.round(im.getBoundingClientRect().width), transform:getComputedStyle(im).transform}:null; });
    // swipe down to close?
    await swipe(p, 195, 250, 195, 520, 8);
    await p.waitForTimeout(400);
    out.afterSwipeDown = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); return m?m.classList.contains("me-photo-modal--open"):null; });
  }
}
out.errs=errs;
console.log(JSON.stringify(out,null,1));
await browser.close();
