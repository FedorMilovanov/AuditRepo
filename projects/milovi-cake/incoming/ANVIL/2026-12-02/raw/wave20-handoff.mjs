import fs from "node:fs";
import { newPage, mk, DOCKSTATE, SNAPH, HOOKS } from "./wave20-lib.mjs";
const OUT="/tmp/arena-browser/anvil-w20-handoff.json";
const {browser,page}=await newPage("granted");
const H=mk(page);
const res={probe:"wave20-handoff",anchor:"025b9b24",viewport:"390x844",
  method:"real wheel + real mouse clicks + real keyboard (CDP Input.insertText for long comments) only; window.open intercepted before navigation; leadHandoff wrapped to log calls; dataLayer length read as the analytics-side effect; every scenario rebuilds the cart by real input (separate browser profiles do not share localStorage)",
  scenarios:{}};
const save=()=>fs.writeFileSync(OUT,JSON.stringify(res,null,1));
const snap=()=>page.evaluate(SNAPH);
const reset=()=>page.evaluate(()=>{window.__OPEN.length=0;window.__LEADS.length=0;window.__TOASTS.length=0;});

// Build the same cart as the capacity probe by real input: reveal the dock, open the estimate
// panel, add the biscuit line, open the drawer from the dock cart button, walk it to 20 kg, step 2.
async function toForm(comment,walkTo20){
  const log={};
  // setup (not part of the measured interaction): start each scenario from an empty cart, because
  // one browser context keeps milovicake_cart across reloads and lines would otherwise accumulate.
  await page.evaluate(()=>localStorage.removeItem("milovicake_cart"));
  await page.reload({waitUntil:"load",timeout:60000});
  await page.waitForTimeout(2300);
  await page.evaluate(HOOKS);
  log.wheel=await H.wheelToSelector('#calcType .calc-opt[data-type="biscuit"]');
  log.clickTypeCard=await H.realClick('#calcType .calc-opt[data-type="biscuit"]',"reveal the price dock",180);
  log.clickBar=await H.realClick("#calcCollapsedBar","toggleCalcPanel()",200);
  log.clickAdd=await H.realClick(".calc-add-btn","addCalcToCartOnly(this)");
  log.afterAdd=await page.evaluate(()=>({badge:(document.getElementById("cartCountBadge")||{}).textContent,
    stored:(localStorage.getItem("milovicake_cart")||"").length}));
  // the bottom nav is veiled at the calculator depth; a real wheel reveals it (this also closes the
  // estimate panel, which main.js:2657 does on any scrollY change - the cart is already added)
  await page.mouse.move(60,300);await page.mouse.wheel(0,900);await page.waitForTimeout(900);
  log.navState=await page.evaluate(()=>{const b=document.querySelector("#mcNav .mc-btn--order");const r=b.getBoundingClientRect();
    return{veiled:document.body.classList.contains("mc-nav-veiled"),pe:getComputedStyle(document.getElementById("mcNav")).pointerEvents,
      rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
      badge:(b.querySelector(".mc-nav-badge")||b.querySelector("[class*=badge]")||{}).textContent};});
  log.clickDockCart=await H.realClick("#mcNav .mc-btn--order","open the cart from the dock");
  log.drawer=await page.evaluate(()=>{const d=document.getElementById("cartDrawer");const r=d.getBoundingClientRect();
    const it=document.querySelector("#cartBody .cart-item");
    return{inert:d.hasAttribute("inert"),ariaHidden:d.getAttribute("aria-hidden"),
      rect:[Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height)],
      itemCount:document.querySelectorAll("#cartBody .cart-item").length,
      qty:(document.querySelector("#cartBody .qty-val")||{}).textContent,
      total:(document.getElementById("cartTotal")||{}).textContent,
      name:it?(it.querySelector("h4")||{}).textContent:null,
      step1Footer:!!document.getElementById("cartStep1Footer")};});
  if(walkTo20){
    log.cartWalk=await H.pressLoop("#cartBody .cart-item .qty-btn:nth-of-type(2)",44,
      `(()=>{const it=document.querySelector("#cartBody .cart-item");const b=it.querySelectorAll(".qty-btn")[1];
         return{value:(it.querySelector(".qty-val")||{}).textContent,line:(it.querySelector(".cart-line-total")||{}).textContent,
           ariaDisabled:b.getAttribute("aria-disabled"),title:b.getAttribute("title"),
           total:(document.getElementById("cartTotal")||{}).textContent};})()`,
      "cart line quantity + to the ceiling",250);
  }
  log.checkoutGeo=await H.geoOf("#cartStep1Footer button");
  log.clickCheckout=await H.realClick("#cartStep1Footer button","goToFormStep() via the visible button");
  log.step2=await page.evaluate(()=>({footer:getComputedStyle(document.getElementById("cartFooter")).display,
    body:getComputedStyle(document.getElementById("cartBody")).display,
    steps:[1,2,3].map(n=>(document.getElementById("step"+n)||{}).className),
    qty:(document.querySelector("#cartBody .qty-val")||{}).textContent,
    total:(document.getElementById("cartTotal")||{}).textContent}));
  log.nameClick=await H.realClick("#cname");await page.keyboard.type("Анна Петрова");
  log.phoneClick=await H.realClick("#cphone");await page.keyboard.type("+79210000000");
  await H.realClick("#cdate");
  await page.evaluate(()=>{const e=document.getElementById("cdate");e.value="2026-12-20";
    e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));});
  log.commentClick=await H.realClick("#ccomment");
  await page.keyboard.insertText(comment);
  await page.waitForTimeout(300);
  log.fields=await page.evaluate(()=>({name:document.getElementById("cname").value.length,
    phone:document.getElementById("cphone").value.length,date:document.getElementById("cdate").value,
    comment:document.getElementById("ccomment").value.length}));
  log.btnWAGeo=await H.geoOf("#btnWA");
  log.btnTGGeo=await H.geoOf("#btnTG");
  log.srOnlySubmitGeo=await H.geoOf(".cart-form-submit");
  log.cartActionsGeo=await H.geoOf(".cart-actions");
  return log;
}
const PHRASE="Доставка в центр города в субботу после 14:00, нужна надпись на торте и свечи, позвоните за час до приезда курьера. ";
const cmt=(n)=>{let s="";while(s.length<n)s+=PHRASE;return s.slice(0,n);};
const brief=(o)=>({clicked:o&&o.clicked,hittable:o&&o.hittable,scanned:o&&o.scanned,clicks:o&&o.clicks,trusted:o&&o.trusted,targets:o&&o.targets});

// ── H1: short order (the 383-char message CINNABAR measured), real click on the visible WA button
await reset();
res.scenarios.h1_shortWA={prep:await toForm(cmt(43),true)};
await reset();
res.scenarios.h1_shortWA.clickWA=await H.realClick("#btnWA","the visible footer WhatsApp button");
await page.waitForTimeout(1400);
res.scenarios.h1_shortWA.after=await snap();
res.scenarios.h1_shortWA.dockState=await page.evaluate(DOCKSTATE);
save();

// ── H2: an order too long for the URL — WA refuses, then Telegram on the same order
await reset();
res.scenarios.h2_longWA={prep:await toForm(cmt(1588),true)};
await reset();
res.scenarios.h2_longWA.clickWA=await H.realClick("#btnWA","the visible footer WhatsApp button");
await page.waitForTimeout(1500);
res.scenarios.h2_longWA.afterWA=await snap();
res.scenarios.h2_longWA.panelGeo=await H.geoOf("#cartHandoffRecovery");
res.scenarios.h2_longWA.textGeo=await H.geoOf("#cartHandoffText");
res.scenarios.h2_longWA.retryGeo=await H.geoOf("#cartHandoffRecovery a.btn-tg");
res.scenarios.h2_longWA.clipboardAfterWA=await page.evaluate(()=>navigator.clipboard.readText()
  .then(t=>({len:t.length,head:t.slice(0,80),tail:t.slice(-50)})).catch(e=>({error:String(e).slice(0,90)})));
await reset();
res.scenarios.h2_longWA.clickTG=await H.realClick("#btnTG","the visible footer Telegram button");
await page.waitForTimeout(1500);
res.scenarios.h2_longWA.afterTG=await snap();
res.scenarios.h2_longWA.clipboardAfterTG=await page.evaluate(()=>navigator.clipboard.readText()
  .then(t=>({len:t.length,head:t.slice(0,80)})).catch(e=>({error:String(e).slice(0,90)})));
save();

// ── H3: popup blocked on a short order, then the recovery retry link
await reset();
res.scenarios.h3_blockedWA={prep:await toForm(cmt(43),true)};
await page.evaluate(()=>{window.__OPEN_MODE="blocked";});
await reset();
res.scenarios.h3_blockedWA.clickWA=await H.realClick("#btnWA","the visible footer WhatsApp button");
await page.waitForTimeout(1500);
res.scenarios.h3_blockedWA.after=await snap();
res.scenarios.h3_blockedWA.retryGeo=await H.geoOf("#cartHandoffRecovery a.btn-tg");
await page.evaluate(()=>{window.__OPEN_MODE="success";});
await reset();
res.scenarios.h3_blockedWA.clickRetry=await H.realClick("#cartHandoffRecovery a.btn-tg","the recovery panel retry link");
await page.waitForTimeout(1500);
res.scenarios.h3_blockedWA.afterRetry=await snap();
save();

// ── H4: analytics consent denied on a short order
await page.evaluate(()=>localStorage.setItem("milovi_analytics_consent_v1","denied"));
await reset();
res.scenarios.h4_deniedConsent={prep:await toForm(cmt(43),true)};
await reset();
res.scenarios.h4_deniedConsent.clickWA=await H.realClick("#btnWA","the visible footer WhatsApp button");
await page.waitForTimeout(1500);
res.scenarios.h4_deniedConsent.after=await snap();
res.scenarios.h4_deniedConsent.dataLayerTail=await page.evaluate(()=>Array.isArray(window.dataLayer)?
  window.dataLayer.slice(-3).map(e=>{try{return JSON.stringify(e).slice(0,150);}catch(x){return String(e);}}):null);
save();
console.log(JSON.stringify(Object.fromEntries(Object.entries(res.scenarios).map(([k,v])=>{
  const a=v.after||v.afterWA||{};
  return [k,{add:brief(v.prep.clickAdd),openCart:brief(v.prep.clickOpenCart),checkout:brief(v.prep.clickCheckout),
    cartQty:v.prep.drawer&&v.prep.drawer.qty,walkLast:v.prep.cartWalk&&v.prep.cartWalk.last,
    fields:v.prep.fields,btnWA:v.prep.btnWAGeo&&{rect:v.prep.btnWAGeo.rect,hit:v.prep.btnWAGeo.hittable+"/"+v.prep.btnWAGeo.scanned},
    srOnly:v.prep.srOnlySubmitGeo&&{rect:v.prep.srOnlySubmitGeo.rect,hit:v.prep.srOnlySubmitGeo.hittable+"/"+v.prep.srOnlySubmitGeo.scanned},
    clickWA:brief(v.clickWA),opened:a.opened,leads:a.leads,steps:a.steps,panel:a.panel,panelText:a.panelText,
    recoveryLen:a.recoveryLen,bareLink:a.bareLink,toasts:a.toasts,dataLayer:a.dataLayer,
    afterTG:v.afterTG&&{opened:v.afterTG.opened,leads:v.afterTG.leads,steps:v.afterTG.steps,toasts:v.afterTG.toasts},
    afterRetry:v.afterRetry&&{opened:v.afterRetry.opened,leads:v.afterRetry.leads,steps:v.afterRetry.steps}}];})),null,1));
await browser.close();
