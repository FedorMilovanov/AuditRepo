import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const out={generated:new Date().toISOString(),base:BASE,badges:null,statAncestors:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});

// (i) hero trust badges: destination + equivalent >=24px control to the same destination on the same page
{
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","denied");localStorage.setItem("mc_theme","light");}catch(e){}});
  const page=await ctx.newPage();
  await page.goto(BASE+"/",{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(3000);
  out.badges=await page.evaluate(()=>{
    const b=[...document.querySelectorAll("a.hero-trust-badge")];
    const all=[...document.querySelectorAll('a[href],button,[role="button"]')];
    return b.map(el=>{
      const rc=el.getBoundingClientRect();
      const href=el.getAttribute("href");
      const same=all.filter(o=>o!==el&&o.getAttribute&&o.getAttribute("href")===href).map(o=>{
        const r=o.getBoundingClientRect();const c=getComputedStyle(o);
        let hidden=null,n=o;
        while(n&&n!==document.documentElement){const cs=getComputedStyle(n);
          if(cs.display==="none"||cs.visibility==="hidden"||cs.opacity==="0"){hidden=n.tagName+"."+(n.className||"").toString().slice(0,30);break;}n=n.parentElement;}
        return {tag:o.tagName,cls:(o.className||"").toString().slice(0,40),txt:(o.textContent||"").replace(/\s+/g," ").trim().slice(0,26),
          w:Math.round(r.width),h:Math.round(r.height),hiddenAncestor:hidden,meets24:r.width>=24&&r.height>=24};});
      const neighbours=all.filter(o=>{if(o===el)return false;const r=o.getBoundingClientRect();
        const cx=rc.x+rc.width/2,cy=rc.y+rc.height/2;
        const nx=Math.max(r.x,Math.min(cx,r.x+r.width)),ny=Math.max(r.y,Math.min(cy,r.y+r.height));
        return (nx-cx)**2+(ny-cy)**2<=144 && r.width>0&&r.height>0;})
        .map(o=>{const r=o.getBoundingClientRect();return{tag:o.tagName,cls:(o.className||"").toString().slice(0,30),
          txt:(o.textContent||"").replace(/\s+/g," ").trim().slice(0,20),w:Math.round(r.width),h:Math.round(r.height)};});
      return {txt:(el.textContent||"").replace(/\s+/g," ").trim().slice(0,30),href,
        w:Math.round(rc.width*10)/10,h:Math.round(rc.height*10)/10,y:Math.round(rc.y),
        sameDestinationControls:same,circleNeighbours:neighbours.slice(0,4)};});
  });
  await ctx.close();
}

// (ii) the four persistently hidden .stat-item nodes with JS disabled: which ancestor hides them
for(const route of ["/","/prigorody/gatchina/"]){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(9000);
  const r=await page.evaluate(()=>{
    const hidden=[...document.querySelectorAll(".reveal")].filter(e=>getComputedStyle(e).opacity==="0");
    return hidden.map(el=>{
      const chain=[];let n=el;
      while(n&&n!==document.documentElement){const c=getComputedStyle(n);
        chain.push({tag:n.tagName,cls:(n.className||"").toString().slice(0,44),id:n.id||null,
          display:c.display,visibility:c.visibility,opacity:c.opacity,hiddenAttr:n.hasAttribute?n.hasAttribute("hidden"):false,
          h:Math.round(n.getBoundingClientRect().height)});
        n=n.parentElement;}
      return {cls:(el.className||"").toString(),txt:(el.textContent||"").replace(/\s+/g," ").trim().slice(0,40),chain:chain.slice(0,7)};});
  });
  out.statAncestors.push({route,count:r.length,nodes:r});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-mc05d-badges.json",JSON.stringify(out,null,2));
console.log("=== hero trust badges ===");
for(const b of out.badges){
  console.log("  badge "+JSON.stringify(b.txt)+" "+b.w+"x"+b.h+" href="+b.href);
  console.log("    circle neighbours: "+b.circleNeighbours.map(n=>n.tag+"."+n.cls.slice(0,20)+"("+n.w+"x"+n.h+")").join(" | "));
  console.log("    same-destination controls: "+b.sameDestinationControls.map(s=>s.tag+"."+s.cls.slice(0,22)+" "+s.w+"x"+s.h+" meets24="+s.meets24+" hidden="+s.hiddenAncestor).join(" | "));
}
console.log("\n=== hidden .reveal ancestor chains (JS disabled, 9 s) ===");
for(const p of out.statAncestors){
  console.log("  "+p.route+" count="+p.count);
  for(const n of p.nodes){
    console.log("    "+JSON.stringify(n.txt)+" ("+n.cls+")");
    for(const c of n.chain) console.log("       "+c.tag+"."+String(c.cls).slice(0,32)+" id="+c.id+" display="+c.display+" vis="+c.visibility+" op="+c.opacity+" hiddenAttr="+c.hiddenAttr+" h="+c.h);
  }
}
