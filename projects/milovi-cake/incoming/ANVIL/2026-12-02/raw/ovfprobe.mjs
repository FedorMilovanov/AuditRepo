import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const browser = await chromium.launch({ executablePath: await Chromium.executablePath(), headless: true, args: ["--no-sandbox","--disable-dev-shm-usage"] });
const BASE="http://localhost:8080";
const ROUTES=["/","/gallery/","/meringue-roll/","/prigorody/","/prigorody/pushkin/","/bento-torty/","/svadebnye-torty/","/o-konditere/","/otzyvy/","/certificates/","/dostavka-i-oplata/","/call/","/privacy/","/zakazat-tort-spb/"];
const WIDTHS=[320,390,768,1440];
const out={anchor:"025b9b2 local _site",question:"is zero horizontal overflow real, or suppressed by overflow-x:hidden on html+body?",runs:[]};
for (const route of ROUTES) {
  const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"domcontentloaded",timeout:60000});
  await page.waitForTimeout(2000);
  const per=[];
  for (const w of WIDTHS) {
    await page.setViewportSize({width:w,height:w<=768?844:900});
    await page.waitForTimeout(450);
    const before = await page.evaluate(()=>({
      htmlOverflowX:getComputedStyle(document.documentElement).overflowX,
      bodyOverflowX:getComputedStyle(document.body).overflowX,
      docSW:document.documentElement.scrollWidth, bodySW:document.body.scrollWidth, iw:window.innerWidth,
      widest:(()=>{let m=0,who=null;for(const el of document.querySelectorAll("body *")){const r=el.getBoundingClientRect();if(r.right>m){m=r.right;who=(el.id?"#"+el.id:"")+(typeof el.className==="string"&&el.className?"."+el.className.split(" ").filter(Boolean).slice(0,2).join("."):"")+"<"+el.tagName.toLowerCase()+">";}}return {right:Math.round(m),who};})(),
    }));
    const after = await page.evaluate(()=>{
      const h=document.documentElement.style.overflowX, b=document.body.style.overflowX;
      document.documentElement.style.overflowX='visible'; document.body.style.overflowX='visible';
      void document.documentElement.offsetWidth;
      const res={docSW:document.documentElement.scrollWidth, bodySW:document.body.scrollWidth,
                 overflow:document.documentElement.scrollWidth-window.innerWidth,
                 maxRight:(()=>{let m=0;for(const el of document.querySelectorAll("body *")){const r=el.getBoundingClientRect();if(r.right>m)m=r.right;}return Math.round(m);})()};
      document.documentElement.style.overflowX=h; document.body.style.overflowX=b;
      return res;
    });
    per.push({w, htmlOverflowX:before.htmlOverflowX, bodyOverflowX:before.bodyOverflowX,
              asShipped:{docSW:before.docSW, overflow:before.docSW-before.iw, widestRight:before.widest.right, widestWho:before.widest.who},
              unclipped:{docSW:after.docSW, overflow:after.overflow, maxRight:after.maxRight}});
  }
  // cart button vertical context at 1440 (the "only 3px of scroll-progress above it" claim)
  await page.setViewportSize({width:1440,height:900}); await page.waitForTimeout(400);
  const cart = await page.evaluate(()=>{
    const c=document.getElementById("cartBtn"); const sp=document.getElementById("scroll-progress");
    const h=document.querySelector(".site-header");
    const r=c?c.getBoundingClientRect():null; const rr=r?{top:Math.round(r.top),bottom:Math.round(r.bottom),left:Math.round(r.left),right:Math.round(r.right),w:Math.round(r.width),h:Math.round(r.height)}:null;
    const cs=c?getComputedStyle(c):null;
    return {cartBtn:rr, minHeight:cs?cs.minHeight:null, minWidth:cs?cs.minWidth:null,
            scrollProgress: sp?{h:Math.round(sp.getBoundingClientRect().height), z:getComputedStyle(sp).zIndex}:null,
            header: h?{h:Math.round(h.getBoundingClientRect().height), z:getComputedStyle(h).zIndex}:null,
            overlapWithProgress: (rr&&sp)? (rr.top < sp.getBoundingClientRect().bottom) : null};
  });
  out.runs.push({route, per, cartAt1440:cart});
  await ctx.close();
}
console.log(JSON.stringify(out));
await browser.close();
