import fs from "node:fs";
import { newPage, mk, DOCKSTATE, SNAPH, HOOKS } from "./wave20-lib.mjs";
const OUT="/tmp/arena-browser/anvil-w20-handoff-extra5.json";
const res={probe:"wave20-handoff-extra",anchor:"025b9b24",viewport:"390x844",
  method:"real wheel + real mouse clicks + real keyboard only; window.open intercepted; leadHandoff wrapped; dataLayer tail dumped to name the analytics event",
  scenarios:{}};
const save=()=>fs.writeFileSync(OUT,JSON.stringify(res,null,1));
const PHRASE="Доставка в центр города в субботу после 14:00, нужна надпись на торте и свечи, позвоните за час до приезда курьера. ";
const cmt=(n)=>{let s="";while(s.length<n)s+=PHRASE;return s.slice(0,n);};

async function runScenario(key,consent,comment,products){
  const {browser,page}=await newPage(consent);
  const H=mk(page);
  const log={consent,commentLen:comment.length,products};
  const snap=()=>page.evaluate(SNAPH);
  const dl=()=>page.evaluate(()=>Array.isArray(window.dataLayer)?window.dataLayer.slice(-3).map(e=>{
    try{return JSON.stringify(e).slice(0,170);}catch(x){return String(e);}}):null);
  await page.evaluate(()=>localStorage.removeItem("milovicake_cart"));
  await page.reload({waitUntil:"load",timeout:60000});
  await page.waitForTimeout(2300);
  await page.evaluate(HOOKS);
  log.consentAtLoad=await page.evaluate(()=>({stored:(localStorage.getItem("milovi_analytics_consent_v1")||"").trim(),
    api:window.MiloviConsent?Object.keys(window.MiloviConsent):null,
    state:window.MiloviConsent&&window.MiloviConsent.getConsentState?(()=>{try{return window.MiloviConsent.getConsentState();}catch(e){return String(e);}})():null,
    dialogVisible:(()=>{const d=document.querySelector(".mc-consent-dialog");if(!d)return null;const c=getComputedStyle(d);
      return{vis:c.visibility,op:c.opacity,h:Math.round(d.getBoundingClientRect().height)};})()}));
  log.dataLayerAtLoad=await dl();
  // reveal the dock with a real click on the first product card
  log.wheel=await H.wheelToSelector('#calcType .calc-opt[data-type="'+products[0]+'"]');
  for(let i=0;i<products.length;i++){
    const t=products[i];
    log["card"+t]=await H.realClick('#calcType .calc-opt[data-type="'+t+'"]',"select "+t+(i===0?" + reveal the dock":""),180);
    // While the estimate panel is open, #calcPanelBackdrop covers the page and its own click
    // listener only closes the panel: a real visitor has to tap the card twice. Reproduce that.
    if(log["card"+t].blockers&&log["card"+t].blockers.indexOf("calcPanelBackdrop")>=0){
      log["card"+t+"_backdropRetry"]=await H.realClick('#calcType .calc-opt[data-type="'+t+'"]',
        "second tap on the same card after the backdrop swallowed the first",180);}
    const open0=await page.evaluate(()=>document.body.classList.contains("calc-panel-open"));
    if(open0&&i>0){log["collapseBefore"+t]=await H.realClick("#calcCollapsedBar","collapse the panel before the next card",200);}
    log["bar"+t]=await H.realClick("#calcCollapsedBar","toggleCalcPanel()",200);
    log["add"+t]=await H.realClick(".calc-add-btn","add "+t+" to the cart");
    // collapse the estimate panel before switching product: its backdrop covers the type cards
    const po=await page.evaluate(()=>document.body.classList.contains("calc-panel-open"));
    if(po) log["collapse"+t]=await H.realClick("#calcCollapsedBar","collapse the panel before switching product",200);
    log["badge"+t]=await page.evaluate(()=>({badge:(document.getElementById("cartCountBadge")||{}).textContent,
      weight:(document.getElementById("calcWeightVal")||{}).textContent,
      qty:(document.getElementById("calcQtyVal")||{}).textContent,
      result:(document.getElementById("calcResult")||{}).textContent}));
  }
  await page.mouse.move(60,300);await page.mouse.wheel(0,900);await page.waitForTimeout(900);
  log.clickDockCart=await H.realClick("#mcNav .mc-btn--order","open the cart from the dock");
  log.drawer=await page.evaluate(()=>({itemCount:document.querySelectorAll("#cartBody .cart-item").length,
    lines:[...document.querySelectorAll("#cartBody .cart-item")].map(it=>({
      name:(it.querySelector("h4")||{}).textContent,qty:(it.querySelector(".qty-val")||{}).textContent,
      line:(it.querySelector(".cart-line-total")||{}).textContent})),
    total:(document.getElementById("cartTotal")||{}).textContent}));
  log.clickCheckout=await H.realClick("#cartStep1Footer button","goToFormStep()");
  await H.realClick("#cname");await page.keyboard.type("Анна Петрова");
  await H.realClick("#cphone");await page.keyboard.type("+79210000000");
  await H.realClick("#cdate");
  await page.evaluate(()=>{const e=document.getElementById("cdate");e.value="2026-12-20";
    e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));});
  await H.realClick("#ccomment");
  await page.keyboard.insertText(comment);
  await page.waitForTimeout(300);
  log.fields=await page.evaluate(()=>({name:document.getElementById("cname").value.length,
    phone:document.getElementById("cphone").value.length,date:document.getElementById("cdate").value,
    comment:document.getElementById("ccomment").value.length}));
  log.btnWAGeo=await H.geoOf("#btnWA");
  log.dataLayerBeforeClick=await dl();
  await page.evaluate(()=>{window.__OPEN.length=0;window.__LEADS.length=0;window.__TOASTS.length=0;});
  log.clickWA=await H.realClick("#btnWA","the visible footer WhatsApp button");
  await page.waitForTimeout(1500);
  log.afterWA=await snap();
  // Is the recovery panel actually visible on the step the handoff left the drawer on?
  log.panelVisibility=await page.evaluate(()=>{const f=document.getElementById("cartFooter");
    const p=document.getElementById("cartHandoffRecovery");const cs=getComputedStyle(f);
    const pr=p?p.getBoundingClientRect():null;const ps=p?getComputedStyle(p):null;
    const s3=document.getElementById("step3");
    return{footerDisplay:cs.display,footerVisibility:cs.visibility,footerOpacity:cs.opacity,
      panelRect:pr?[Math.round(pr.x),Math.round(pr.y),Math.round(pr.width),Math.round(pr.height)]:null,
      panelDisplay:ps?ps.display:null,panelVisibility:ps?ps.visibility:null,panelOpacity:ps?ps.opacity:null,
      step3Class:s3?s3.className:null,step3Text:s3?(s3.textContent||"").replace(/\s+/g," ").trim().slice(0,140):null};});
  log.dataLayerAfterWA=await dl();
  log.panelVisibility=await page.evaluate(()=>{const f=document.getElementById("cartFooter");
    const p=document.getElementById("cartHandoffRecovery");const cs=getComputedStyle(f);
    const pr=p?p.getBoundingClientRect():null;const ps=p?getComputedStyle(p):null;const s3=document.getElementById("step3");
    return{footerDisplay:cs.display,footerVisibility:cs.visibility,
      panelRect:pr?[Math.round(pr.x),Math.round(pr.y),Math.round(pr.width),Math.round(pr.height)]:null,
      panelDisplay:ps?ps.display:null,panelVisibility:ps?ps.visibility:null,
      step3Class:s3?s3.className:null,step3Text:s3?(s3.textContent||"").replace(/\s+/g," ").trim().slice(0,120):null};});
  log.clipboard=await page.evaluate(()=>navigator.clipboard.readText()
    .then(t=>({len:t.length,head:t.slice(0,80)})).catch(e=>({error:String(e).slice(0,90)})));
  res.scenarios[key]=log;save();
  await browser.close();
  return log;
}

// H4 — analytics consent DENIED from the very first script
// H4 already captured in the previous run (anvil-w20-handoff-extra.json)
// H5 — three cart lines and a long comment: the fit() tier that trims items ("…и ещё N поз.")
await runScenario("h6_trimTier","granted",cmt(545),["biscuit","bento"]);
const summary={};
for(const [k,v] of Object.entries(res.scenarios)){
  summary[k]={consentAtLoad:v.consentAtLoad,fields:v.fields,drawer:v.drawer,
    btnWA:{rect:v.btnWAGeo.rect,hit:v.btnWAGeo.hittable+"/"+v.btnWAGeo.scanned},
    clickWA:{clicked:v.clickWA.clicked,hit:v.clickWA.hittable+"/"+v.clickWA.scanned,clicks:v.clickWA.clicks,
      trusted:v.clickWA.trusted,targets:v.clickWA.targets},
    afterWA:{opened:v.afterWA.opened.map(o=>({len:o.len,host:o.host,textLen:o.textLen,textHead:o.textHead,trimmed:o.trimmed})),
      leads:v.afterWA.leads,steps:v.afterWA.steps,panel:v.afterWA.panel,panelText:v.afterWA.panelText,
      recoveryLen:v.afterWA.recoveryLen,bareLink:v.afterWA.bareLink,toasts:v.afterWA.toasts,
      dataLayer:v.afterWA.dataLayer,consent:v.afterWA.consent},
    clipboard:v.clipboard,dataLayerAfterWA:v.dataLayerAfterWA,panelVisibility:v.panelVisibility};
}
console.log(JSON.stringify(summary,null,1));
