import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const ctx=await browser.newContext({viewport:{width:390,height:900},deviceScaleFactor:1});
const page=await ctx.newPage();
await page.goto("http://localhost:8080/privacy/",{waitUntil:"domcontentloaded"});
await page.waitForTimeout(2200);
const res=await page.evaluate(()=>{
  const dsw=()=>document.documentElement.scrollWidth;
  document.documentElement.style.overflowX='visible'; document.body.style.overflowX='visible';
  void document.documentElement.offsetWidth;
  const base=dsw();
  const label=(el)=>el.tagName.toLowerCase()+(el.id?'#'+el.id:'')+(typeof el.className==='string'&&el.className?'.'+el.className.split(' ').filter(Boolean).slice(0,2).join('.'):'');
  const panel=document.querySelector('div.privacy-page__panel');
  const kids=[];
  for(const ch of panel.children){
    const prev=ch.style.display; ch.style.display='none'; const v=dsw(); ch.style.display=prev;
    const r=ch.getBoundingClientRect(); const cs=getComputedStyle(ch);
    kids.push({child:label(ch),docSWwhenHidden:v,carries:base-v,rectW:Math.round(r.width),scrollW:ch.scrollWidth,clientW:ch.clientWidth,cssW:cs.width,whiteSpace:cs.whiteSpace,ovX:cs.overflowX,txt:(ch.textContent||'').replace(/\s+/g,' ').trim().slice(0,40)});
  }
  kids.sort((a,b)=>b.carries-a.carries);
  const panelCS=getComputedStyle(panel);
  return {base,panelScrollW:panel.scrollWidth,panelClientW:panel.clientWidth,panelCSS:{width:panelCS.width,paddingL:panelCS.paddingLeft,paddingR:panelCS.paddingRight,ovX:panelCS.overflowX,display:panelCS.display},kids};
});
console.log(JSON.stringify(res,null,1));
await browser.close();
