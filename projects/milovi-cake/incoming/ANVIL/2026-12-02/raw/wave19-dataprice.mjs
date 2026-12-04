import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await ctx.addInitScript(()=>{
  try{localStorage.setItem("milovi_analytics_consent_v1","denied");localStorage.setItem("mc_theme","light");}catch(e){}
  window.__PRICE_READS=[];window.__SELECTOPT_CALLS=[];window.__GETATTR_PRICE=[];
  const desc=Object.getOwnPropertyDescriptor(HTMLElement.prototype,"dataset");
  Object.defineProperty(HTMLElement.prototype,"dataset",{configurable:true,get(){
    const real=desc.get.call(this);const el=this;
    return new Proxy(real,{get(t,k,r){
      if(k==="price"){
        let grp="";try{const c=el.closest("#calcType,#calcFill,#calcFillBento,#calcFill3d,#calcDecor");grp=c?c.id:"";}catch(e){}
        window.__PRICE_READS.push({how:"dataset.price",el:el.tagName+"."+String(el.className||"").slice(0,26),
          dataType:el.getAttribute("data-type")||"",dataPrice:el.getAttribute("data-price")||"",group:grp,
          stack:(new Error().stack||"").split("\n").slice(2,5).join(" | ").slice(0,180)});
      }
      return Reflect.get(t,k,r);
    }});
  }});
  const ga=Element.prototype.getAttribute;
  Element.prototype.getAttribute=function(n){
    if(n==="data-price"){let grp="";try{const c=this.closest("#calcType,#calcFill,#calcFillBento,#calcFill3d,#calcDecor");grp=c?c.id:"";}catch(e){}
      window.__GETATTR_PRICE.push({how:"getAttribute",el:this.tagName+"."+String(this.className||"").slice(0,26),group:grp});}
    return ga.call(this,n);
  };
});
const page=await ctx.newPage();
await page.goto(BASE+"/",{waitUntil:"load",timeout:60000});
await page.waitForTimeout(2500);
await page.evaluate(()=>{const o=window.selectOpt;window.selectOpt=function(el,g){window.__SELECTOPT_CALLS.push(String(g));return o.apply(this,arguments);};});
const snap=()=>page.evaluate(()=>({
  result:(document.getElementById("calcResult")||{}).textContent||null,
  resultCollapsed:(document.getElementById("calcResultCollapsed")||{}).textContent||null,
  hint:(document.getElementById("calcDecorHint")||{}).className||null,
  typeCards:[...document.querySelectorAll("#calcType .calc-opt")].map(e=>({t:e.getAttribute("data-type"),p:e.getAttribute("data-price"),sel:e.classList.contains("selected")})),
  decorCards:[...document.querySelectorAll("#calcDecor .calc-opt")].map(e=>({p:e.getAttribute("data-price"),sel:e.classList.contains("selected"),label:(e.textContent||"").trim().slice(0,28)})),
  reads:window.__PRICE_READS.slice(),selectOptCalls:window.__SELECTOPT_CALLS.slice(),getAttr:window.__GETATTR_PRICE.slice()
}));
const clear=()=>page.evaluate(()=>{window.__PRICE_READS=[];window.__SELECTOPT_CALLS=[];window.__GETATTR_PRICE=[];});
const setTypePrice=(t,v)=>page.evaluate(([t,v])=>{const e=document.querySelector('#calcType .calc-opt[data-type="'+t+'"]');if(!e)throw new Error("no type card "+t);e.setAttribute("data-price",v);},[t,v]);
const setDecorPrice=(i,v)=>page.evaluate(([i,v])=>{const e=document.querySelectorAll("#calcDecor .calc-opt")[i];if(!e)throw new Error("no decor "+i);e.setAttribute("data-price",v);},[i,v]);
const clickType=(t)=>page.evaluate((t)=>{const e=document.querySelector('#calcType .calc-opt[data-type="'+t+'"]');e.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window}));},t);
const clickDecor=(i)=>page.evaluate((i)=>{document.querySelectorAll("#calcDecor .calc-opt")[i].dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window}));},i);
const out={probe:"w19dataprice",anchor:"025b9b24",viewport:"390x844",question:"is the type-card data-price read by any consumer (PROBIT WAVE14 §5 claims :2495 calcDecorHint)?",phases:{}};
await clear(); out.phases.p0_baseline=await snap();
await setTypePrice("biscuit","9999"); await clear(); await clickType("biscuit"); await page.waitForTimeout(400);
out.phases.pA_type_2800_to_9999_then_click=await snap();
await setTypePrice("biscuit","2800");
await setDecorPrice(1,"7000"); await clear(); await clickDecor(1); await page.waitForTimeout(400);
out.phases.pB_decor_1000_to_7000_then_click=await snap();
await setTypePrice("biscuit","0"); await clear(); await clickType("biscuit"); await page.waitForTimeout(400);
out.phases.pC_type_price_0_while_hint_visible_then_click=await snap();
await setTypePrice("biscuit","2800"); await setDecorPrice(1,"1000");
out.summary={
  typeCardReads_phaseA:out.phases.pA_type_2800_to_9999_then_click.reads.filter(r=>r.group==="calcType").length,
  typeCardReads_phaseC:out.phases.pC_type_price_0_while_hint_visible_then_click.reads.filter(r=>r.group==="calcType").length,
  selectOptCalls_phaseA:out.phases.pA_type_2800_to_9999_then_click.selectOptCalls.length,
  selectOptCalls_phaseC:out.phases.pC_type_price_0_while_hint_visible_then_click.selectOptCalls.length,
  getAttrReads_phaseA:out.phases.pA_type_2800_to_9999_then_click.getAttr.filter(r=>r.group==="calcType").length,
  anyRead_phaseB:out.phases.pB_decor_1000_to_7000_then_click.reads.length,
  decorRead_phaseB:out.phases.pB_decor_1000_to_7000_then_click.reads.filter(r=>r.group==="calcDecor").length,
  hint_p0:out.phases.p0_baseline.hint,hint_pA:out.phases.pA_type_2800_to_9999_then_click.hint,
  hint_pB:out.phases.pB_decor_1000_to_7000_then_click.hint,hint_pC:out.phases.pC_type_price_0_while_hint_visible_then_click.hint,
  result_p0:out.phases.p0_baseline.result,result_pA:out.phases.pA_type_2800_to_9999_then_click.result,
  result_pB:out.phases.pB_decor_1000_to_7000_then_click.result,result_pC:out.phases.pC_type_price_0_while_hint_visible_then_click.result
};
fs.writeFileSync("/tmp/arena-browser/anvil-probit-dataprice.json",JSON.stringify(out,null,1));
console.log(JSON.stringify(out.summary,null,1));
await browser.close();
