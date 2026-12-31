import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from 'node:fs';
const executablePath=await Chromium.executablePath();
const browser=await playwright.launch({executablePath,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const out={};
async function scenario(base, consent, allowPopup, longOrder=false) {
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await ctx.addInitScript(({consent,allowPopup})=>{
   localStorage.setItem('milovi_analytics_consent_v1',consent);
   window.__opened=[];window.__goals=[];window.__allowPopup=allowPopup;
   window.gtag=(...args)=>window.__goals.push(args);window.ym=()=>{};
   window.open=(url)=>{window.__opened.push(String(url));return window.__allowPopup?{}:null;};
 },{consent,allowPopup});
 const page=await ctx.newPage();
 await page.goto(base+'/prigorody/gatchina/',{waitUntil:'domcontentloaded'});
 await page.evaluate(()=>{localStorage.removeItem('milovi_cake_cart_v1');window.addToCart(1);window.addToCart(2);window.openCart();window.goToFormStep();});
 await page.locator('#cname').fill('Тестовый покупатель');
 await page.locator('#cphone').fill('+7 911 555 44 33');
 await page.locator('#cdate').fill('2026-12-10');
 await page.locator('#ccomment').fill(longOrder?'Подробности оформления и доставки. '.repeat(45):'Локальный тест, не отправлять');
 await page.evaluate(()=>window.buildWA({preventDefault(){}}));
 await page.waitForTimeout(900);
 const wa=await page.evaluate(()=>({opened:window.__opened,goals:window.__goals.filter(([t,n])=>t==='event'&&n==='generate_lead'),recovery:document.querySelector('#cartHandoffRecovery')?.innerText,recoveryText:document.querySelector('#cartHandoffText')?.value,activeStep:document.querySelector('.cart-step.active')?.textContent,body:document.querySelector('#cartFooter')?.innerText.slice(-1000)}));
 await page.evaluate(()=>{window.__opened=[];document.getElementById('cartHandoffRecovery')?.remove();});
 await page.evaluate(()=>window.buildTG({preventDefault(){}}));
 await page.waitForTimeout(900);
 const tg=await page.evaluate(()=>({opened:window.__opened,goals:window.__goals.filter(([t,n])=>t==='event'&&n==='generate_lead'),recovery:document.querySelector('#cartHandoffRecovery')?.innerText,recoveryText:document.querySelector('#cartHandoffText')?.value,activeStep:document.querySelector('.cart-step.active')?.textContent}));
 await ctx.close();
 return {wa,tg};
}
try{
 for(const base of ['http://127.0.0.1:8080','http://127.0.0.1:8081']){
  out[base]={granted:await scenario(base,'granted',true),blocked:await scenario(base,'granted',false),denied:await scenario(base,'denied',true),long:await scenario(base,'granted',true,true)};
  console.log('\nBASE',base,JSON.stringify(out[base],null,2));
 }
}finally{await browser.close()}
fs.writeFileSync('/tmp/arena-browser/handoff-final.json',JSON.stringify(out,null,2));
