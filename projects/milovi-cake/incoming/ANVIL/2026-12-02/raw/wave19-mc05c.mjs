import fs from "node:fs";
import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
const BASE="http://localhost:8080";
const out={generated:new Date().toISOString(),base:BASE,phaseA:[],phaseB:[]};
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});

// Phase A: validity of the six 2.5.8 candidates (are they actually hittable targets?)
const CAND={ "/certificates/":['a'], "/prigorody/gatchina/":['button.lightbox-close','button.lb-x'], "/":['a.hero-trust-badge','button.lb-x'] };
for(const route of Object.keys(CAND)){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await ctx.addInitScript(()=>{try{localStorage.setItem("milovi_analytics_consent_v1","denied");localStorage.setItem("mc_theme","light");}catch(e){}});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(3000);
  const r=await page.evaluate((sels)=>{
    const res=[];
    for(const sel of sels){
      for(const el of [...document.querySelectorAll(sel)]){
        const rc=el.getBoundingClientRect(); const c=getComputedStyle(el);
        let hiddenAncestor=null,ariaHiddenAncestor=null,inertAncestor=null,offParentNull=false;
        let n=el;
        while(n&&n!==document.documentElement){
          const cs=getComputedStyle(n);
          if(cs.display==="none"||cs.visibility==="hidden"||cs.opacity==="0"){hiddenAncestor={tag:n.tagName,cls:(n.className||"").toString().slice(0,40),display:cs.display,visibility:cs.visibility,opacity:cs.opacity};break;}
          if(n.hasAttribute&&n.hasAttribute("aria-hidden")&&n.getAttribute("aria-hidden")==="true")ariaHiddenAncestor={tag:n.tagName,cls:(n.className||"").toString().slice(0,40)};
          if(n.inert)inertAncestor={tag:n.tagName,cls:(n.className||"").toString().slice(0,40)};
          n=n.parentElement;
        }
        offParentNull=el.offsetParent===null&&c.position!=="fixed";
        const centre=document.elementFromPoint(rc.x+rc.width/2,rc.y+rc.height/2);
        res.push({sel,txt:(el.textContent||"").replace(/\s+/g," ").trim().slice(0,30),
          w:Math.round(rc.width*10)/10,h:Math.round(rc.height*10)/10,y:Math.round(rc.y),
          inViewport:rc.y>=0&&rc.y<window.innerHeight&&rc.height>0,
          hiddenAncestor,ariaHiddenAncestor,inertAncestor,offParentNull,
          hitTestAtCentre:centre?{tag:centre.tagName,cls:(centre.className||"").toString().slice(0,40),selfOrChild:el.contains(centre)}:null,
          lightboxOpen:(()=>{const lb=document.querySelector(".lightbox,[class*=lightbox]");return lb?{cls:(lb.className||"").toString().slice(0,50),display:getComputedStyle(lb).display,opacity:getComputedStyle(lb).opacity,h:Math.round(lb.getBoundingClientRect().height)}:null;})()});
      }
    }
    return res;
  },CAND[route]);
  out.phaseA.push({route,candidates:r});
  await ctx.close();
}

// Phase B: why do four .stat-item.reveal nodes stay at opacity 0 with JS disabled?
for(const route of ["/"]){
  const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,javaScriptEnabled:false});
  const page=await ctx.newPage();
  await page.goto(BASE+route,{waitUntil:"load",timeout:60000});
  await page.waitForTimeout(10000);
  const r=await page.evaluate(()=>{
    const all=[...document.querySelectorAll(".reveal")];
    const info=(el)=>{const c=getComputedStyle(el);const rc=el.getBoundingClientRect();
      return{cls:(el.className||"").toString(),op:c.opacity,anim:c.animationName,dur:c.animationDuration,delay:c.animationDelay,
        fill:c.animationFillMode,trans:c.transitionProperty.slice(0,40),vis:c.visibility,h:Math.round(rc.height),y:Math.round(rc.y),
        parentCls:el.parentElement?(el.parentElement.className||"").toString().slice(0,40):null,
        parentOp:el.parentElement?getComputedStyle(el.parentElement).opacity:null};};
    // CSSOM scan: every rule that sets opacity and mentions .reveal or .stat-item
    const rules=[];
    for(const sh of document.styleSheets){
      let rl;try{rl=sh.cssRules;}catch(e){rules.push({src:sh.href||"?",error:String(e).slice(0,50)});continue;}
      const src=sh.href?sh.href.split("/").slice(-1)[0].split("?")[0]:(sh.ownerNode&&sh.ownerNode.id?"style#"+sh.ownerNode.id:"inline<style>");
      const walk=(list,media)=>{for(const x of list){
        if(x.selectorText===undefined&&x.cssRules){walk(x.cssRules,x.media?x.media.mediaText:media);continue;}
        if(!x.selectorText)continue;
        if(/\.reveal|\.stat-item/.test(x.selectorText)&&/opacity|animation/.test(x.style.cssText))
          rules.push({src,media:media||null,sel:x.selectorText.slice(0,90),css:x.style.cssText.slice(0,150)});}};
      walk(rl,null);
    }
    const noscript=[...document.querySelectorAll("noscript")].map(n=>(n.innerHTML||"").replace(/\s+/g," ").slice(0,200));
    return {total:all.length,stillHidden:all.filter(e=>getComputedStyle(e).opacity==="0").map(info),
      revealedSample:all.filter(e=>getComputedStyle(e).opacity!=="0").slice(0,3).map(info),
      revealRules:rules,noscriptBlocks:noscript};
  });
  out.phaseB.push({route,waitMs:10000,...r});
  await ctx.close();
}
await browser.close();
fs.writeFileSync("/tmp/arena-browser/anvil-mc05c-validity.json",JSON.stringify(out,null,2));
console.log("=== PHASE A validity ===");
for(const p of out.phaseA){console.log(" "+p.route);for(const c of p.candidates)
  console.log("   %-22s %sx%-5s y=%-6s inVP=%-5s hiddenAnc=%s ariaHiddenAnc=%s inert=%s offParentNull=%s centre=%s"%(
    c.sel,c.w,c.h,c.y,c.inViewport,c.hiddenAncestor?c.hiddenAncestor.tag+"."+c.hiddenAncestor.cls.slice(0,18)+"("+c.hiddenAncestor.display+"/"+c.hiddenAncestor.visibility+"/"+c.hiddenAncestor.opacity+")":"-",
    c.ariaHiddenAncestor?c.ariaHiddenAncestor.tag+"."+c.ariaHiddenAncestor.cls.slice(0,16):"-",c.inertAncestor?"YES":"-",c.offParentNull,
    c.hitTestAtCentre?c.hitTestAtCentre.tag+"."+String(c.hitTestAtCentre.cls).slice(0,18)+" self="+c.hitTestAtCentre.selfOrChild:"-"));}
console.log("\n=== PHASE B (JS disabled, 10 s) ===");
for(const p of out.phaseB){
  console.log(" "+p.route+" stillHidden="+p.stillHidden.length+"/"+p.total);
  for(const h of p.stillHidden) console.log("   HIDDEN %-46s op=%s anim=%s/%s/%s vis=%s h=%s y=%s parentOp=%s"%(h.cls.slice(0,46),h.op,h.anim,h.dur,h.delay,h.vis,h.h,h.y,h.parentOp));
  for(const v of p.revealedSample) console.log("   SHOWN  %-46s op=%s anim=%s/%s/%s"%(v.cls.slice(0,46),v.op,v.anim,v.dur,v.delay));
  console.log("   reveal/stat-item opacity+animation rules found in CSSOM: "+p.revealRules.length);
  for(const r of p.revealRules.slice(0,14)) console.log("     [%s%s] %s {%s}"%(r.src,r.media?" @"+r.media:"",r.sel,r.css));
  console.log("   noscript blocks: "+JSON.stringify(p.noscriptBlocks).slice(0,220));}
