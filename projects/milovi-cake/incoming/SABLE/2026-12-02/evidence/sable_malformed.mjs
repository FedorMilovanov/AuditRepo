import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
const executablePath = await Chromium.executablePath();
const browser = await playwright.launch({ executablePath, headless:true, args:["--no-sandbox","--disable-dev-shm-usage"] });
const routes=['/','/prigorody/gatchina/','/gallery/','/svadebnye-torty/','/meringue-roll/'];
const out=[];
for(const route of routes){
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 const page=await context.newPage();
 await page.goto('http://localhost:8090'+route,{waitUntil:'load'});
 await page.waitForTimeout(1200);
 await page.evaluate(()=>document.getElementById('catalog')?.scrollIntoView());
 await page.waitForTimeout(800);
 // open cart with pavlova
 await page.evaluate(()=>{ if(typeof addToCart==='function' && document.getElementById('card-5')) { addToCart(5,{}); } });
 await page.waitForTimeout(500);
 const data=await page.evaluate(()=>{
   const bad=[];
   for(const el of document.querySelectorAll('*')){
     for(const a of el.attributes){
       if(a.name.includes('"')||a.name.includes('=')||a.name.includes('Павлова')||/^Павлова/.test(a.name)) bad.push({tag:el.tagName,name:a.name,value:a.value,outer:el.outerHTML.slice(0,180)});
       if(a.value==='=') bad.push({tag:el.tagName,name:a.name,value:a.value,outer:el.outerHTML.slice(0,180)});
     }
   }
   return bad;
 });
 out.push({route,bad:data});
 await page.close(); await context.close();
}
console.log(JSON.stringify(out,null,1).slice(0,12000));
await browser.close();
