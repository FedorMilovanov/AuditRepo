import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const UA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36";
const c = await browser.newContext({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true, deviceScaleFactor:2, userAgent:UA, serviceWorkers:"block", reducedMotion:"reduce" });
// tiny 1x1 png
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==","base64");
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
await p.route(/commons\.wikimedia\.org/, route => route.fulfill({status:200, contentType:"image/png", body:PNG}));
const errs=[]; p.on("pageerror",e=>errs.push(String(e).slice(0,200)));
await p.goto("http://127.0.0.1:8090/karty/avraam/?place=ur",{waitUntil:"load"});
await p.waitForTimeout(1500);
const tab = await p.evaluate(() => { const t=[...document.querySelectorAll(".me-tab")].find(x=>/Фото/i.test(x.textContent)); if(!t) return null; t.scrollIntoView({inline:"center",block:"nearest"}); const r=t.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
await p.waitForTimeout(300);
if (tab) { await tap(p, tab.x, tab.y); await p.waitForTimeout(600); }
out.gate = await p.evaluate(() => ({ buttons: [...document.querySelectorAll(".me-content button")].map(b=>b.textContent.trim()), cards: document.querySelectorAll(".me-content article").length }));
const loadBtn = await p.evaluate(() => { const b=[...document.querySelectorAll(".me-content button")].find(x=>/Загрузить фото/.test(x.textContent)); if(!b) return null; b.scrollIntoView({block:"center"}); const r=b.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
out.loadBtn = loadBtn;
if (loadBtn) { await p.waitForTimeout(200); await tap(p, loadBtn.x, loadBtn.y); await p.waitForTimeout(700); }
out.afterLoad = await p.evaluate(() => { const im=[...document.querySelectorAll(".me-clickable-photo")]; return im.map(i=>({ src:(i.src||"").slice(-60), dataSrc:(i.dataset.src||"").slice(-70), w:Math.round(i.getBoundingClientRect().width), h:Math.round(i.getBoundingClientRect().height), loaded: i.complete && i.naturalWidth>0 })); });
const img = await p.evaluate(() => { const i=document.querySelector(".me-clickable-photo"); if(!i) return null; i.scrollIntoView({block:"center"}); const r=i.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; });
out.imgPt = img;
if (img) { await p.waitForTimeout(200); const pt=await p.evaluate(()=>{const i=document.querySelector(".me-clickable-photo"); const r=i.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2};}); await tap(p, pt.x, pt.y); await p.waitForTimeout(700); }
out.modal = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); if(!m) return null; const im=m.querySelector(".me-photo-modal__img"); return { open:m.classList.contains("me-photo-modal--open"), src: im?(im.src||"").slice(-80):null, width320: im?/width=320/.test(im.src||""):null, width1280: im?/width=1280/.test(im.src||""):null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,90) }; });
if (out.modal && out.modal.open) {
  await p.screenshot({path:"/tmp/touch-evidence/map-photo-modal.png"});
  await swipe(p, 320, 420, 70, 420, 10);
  await p.waitForTimeout(600);
  out.afterSwipeLeft = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); const im=m.querySelector(".me-photo-modal__img"); return { open:m.classList.contains("me-photo-modal--open"), src: im?(im.src||"").slice(-80):null, caption:(m.querySelector(".me-photo-modal__caption")?.textContent||"").slice(0,90) }; });
  await swipe(p, 195, 250, 195, 560, 8);
  await p.waitForTimeout(400);
  out.afterSwipeDown = await p.evaluate(() => { const m=document.querySelector(".me-photo-modal"); return m?m.classList.contains("me-photo-modal--open"):null; });
}
out.errs=errs;
console.log(JSON.stringify(out,null,1));
await browser.close();
