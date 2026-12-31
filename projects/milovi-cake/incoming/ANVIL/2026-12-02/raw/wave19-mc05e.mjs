import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
await ctx.addInitScript(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","denied");localStorage.setItem("mc_theme","light");}catch(e){}});
const page=await ctx.newPage();
await page.goto(BASE+"/",{waitUntil:"load",timeout:60000});
await page.waitForTimeout(3000);
const out=await page.evaluate(()=>{
  const chain=(el)=>{const a=[];let n=el;
    while(n&&n!==document.documentElement){const c=getComputedStyle(n);
      a.push({tag:n.tagName,cls:(n.className||"").toString().slice(0,40),display:c.display,visibility:c.visibility,opacity:c.opacity,
        transform:c.transform.slice(0,40),pointerEvents:c.pointerEvents,h:Math.round(n.getBoundingClientRect().height)});
      n=n.parentElement;}return a;};
  const hittable=(el)=>{let n=el;
    while(n&&n!==document.documentElement){const c=getComputedStyle(n);
      if(c.display==="none"||c.visibility==="hidden"||c.opacity==="0"||c.pointerEvents==="none")return{ok:false,blockedBy:n.tagName+"."+((n.className||"").toString().slice(0,30))+"("+c.display+"/"+c.visibility+"/"+c.opacity+"/"+c.pointerEvents+")"};
      n=n.parentElement;}
    const r=el.getBoundingClientRect();const t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return{ok:!!(t&&(el.contains(t)||t===el)),blockedBy:t?null:"offscreen",topElement:t?t.tagName+"."+((t.className||"").toString().slice(0,26)):null};};
  const badges=[...document.querySelectorAll("a.hero-trust-badge")];
  const subs=[...document.querySelectorAll("a.mm-sublink")];
  const all=[...document.querySelectorAll('a[href],button,[role="button"]')];
  return {
    mobileMenu:(()=>{const m=document.querySelector(".mobile-menu");return m?{chain:chain(m).slice(0,4),hittable:hittable(m)}:null;})(),
    badges:badges.map(b=>{const r=b.getBoundingClientRect();
      const near=all.filter(o=>{if(o===b)return false;const q=o.getBoundingClientRect();if(!q.width||!q.height)return false;
        const cx=r.x+r.width/2,cy=r.y+r.height/2;
        const nx=Math.max(q.x,Math.min(cx,q.x+q.width)),ny=Math.max(q.y,Math.min(cy,q.y+q.height));
        return (nx-cx)**2+(ny-cy)**2<=144;})
        .map(o=>({tag:o.tagName,cls:(o.className||"").toString().slice(0,30),txt:(o.textContent||"").replace(/\s+/g," ").trim().slice(0,22),
          w:Math.round(o.getBoundingClientRect().width),h:Math.round(o.getBoundingClientRect().height),hittable:hittable(o)}));
      return {txt:(b.textContent||"").trim(),w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10,href:b.getAttribute("href"),
        selfHittable:hittable(b),visibleCircleNeighbours:near.filter(n=>n.hittable.ok),allCircleNeighbours:near};}),
    mmSublinkCount:subs.length,
    mmSublinkSample:subs.slice(0,3).map(s=>({txt:(s.textContent||"").trim().slice(0,20),hittable:hittable(s),h:Math.round(s.getBoundingClientRect().height)})),
    reviewsExternalLink:(()=>{const e=document.querySelector("a.reviews-external-link");if(!e)return null;
      const r=e.getBoundingClientRect();return{txt:(e.textContent||"").replace(/\s+/g," ").trim().slice(0,40),w:Math.round(r.width),h:Math.round(r.height),href:e.getAttribute("href"),hittable:hittable(e),chain:chain(e).slice(0,4)};})(),
    googleMapsLinkCount:[...document.querySelectorAll('a[href*="maps.app.goo.gl"],a[href*="google.com/maps"]')].map(a=>({href:a.getAttribute("href").slice(0,50),cls:(a.className||"").toString().slice(0,30),w:Math.round(a.getBoundingClientRect().width),h:Math.round(a.getBoundingClientRect().height),hittable:hittable(a)}))
  };
});
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-mc05e-badges2.json",JSON.stringify(out,null,2));
console.log("mobileMenu:",JSON.stringify(out.mobileMenu));
console.log("\nmm-sublink count:",out.mmSublinkCount);
for(const s of out.mmSublinkSample) console.log("   ",JSON.stringify(s.txt),"hittable="+JSON.stringify(s.hittable),"h="+s.h);
console.log("\nreviewsExternalLink:",JSON.stringify(out.reviewsExternalLink));
console.log("\ngoogleMapsLinks:"); for(const g of out.googleMapsLinkCount) console.log("   ",JSON.stringify(g));
console.log("\nbadges:");
for(const b of out.badges){
  console.log("  %s %sx%s href=%s selfHittable=%s",);
  console.log("    self:",JSON.stringify(b.selfHittable));
  console.log("    all circle neighbours:",b.allCircleNeighbours.length,"visible ones:",b.visibleCircleNeighbours.length);
  for(const n of b.allCircleNeighbours) console.log("      ",n.tag+"."+n.cls,n.w+"x"+n.h,JSON.stringify(n.txt),"hittable="+JSON.stringify(n.hittable));
}
