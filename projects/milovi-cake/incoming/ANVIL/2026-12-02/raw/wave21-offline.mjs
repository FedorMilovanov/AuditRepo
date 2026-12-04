import { launch, newCtx, BASE, SWSTATE, matchOne } from "./wave21-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w21-offline.json";
const R={probe:"wave21-offline",base:BASE,started:new Date().toISOString()};
const SNAP=`(()=>{const q=(s)=>document.querySelector(s);const t=(e)=>e?(e.textContent||"").trim().replace(/\\s+/g," ").slice(0,90):null;
  const img=q("img.hero-img, .hero img, picture img, img[src*='hero'], img[src*='head']");
  let fonts={};try{fonts={jost:document.fonts.check("16px Jost"),
    cormorant:document.fonts.check("16px \\"Cormorant Garamond\\""),
    loaded:[...document.fonts].filter(f=>f.status==="loaded").length,
    total:document.fonts.size};}catch(e){fonts={error:String(e).slice(0,60)};}
  const cs=getComputedStyle(document.body);
  return {href:location.href,path:location.pathname,title:document.title.slice(0,90),
    h1:t(q("h1")),hasNav:!!q("#mcNav"),navLinks:document.querySelectorAll("#mcNav a").length,
    sections:document.querySelectorAll("section").length,stylesheets:document.styleSheets.length,
    heroSrc:img?(img.currentSrc||img.src||"").replace(location.origin,"").slice(0,70):null,
    heroNatural:img?img.naturalWidth:null,heroComplete:img?img.complete:null,
    bodyBg:cs.backgroundColor,bodyFont:cs.fontFamily.slice(0,50),fonts,
    consentGlobal:typeof window.MiloviConsent!=="undefined",
    productsGlobal:(typeof window!=="undefined"&&Array.isArray(window.products))?window.products.length:null,
    cartBtn:!!q("#mcNav .mc-btn--order")};})()`;
const browser=await launch();
const ctx=await newCtx(browser);
const page=await ctx.newPage();
const failed=[],offlineReqs=[];
let offline=false;
page.on("requestfailed",(rq)=>{if(offline)failed.push({url:rq.url().replace(BASE,"").slice(0,90),failure:(rq.failure()||{}).errorText});});
page.on("response",(res)=>{if(offline)offlineReqs.push({url:res.url().replace(BASE,"").slice(0,90),status:res.status(),fromSW:!!(res.request().serviceWorker&&res.request().serviceWorker()===null?0:1)});});

await page.goto(BASE+"/",{waitUntil:"load",timeout:60000});
for(let i=0;i<14;i++){await page.waitForTimeout(2500);
  const s=await page.evaluate(SWSTATE);R.sw=s;
  if(s.active&&s.active.state==="activated"&&s.controller)break;}
R.online={snapshot:await page.evaluate(SNAP),swController:R.sw.controller};

/* ---- go offline ---- */
offline=true;
await ctx.setOffline(true);
R.offlineMode=await page.evaluate(`(async()=>{const k=await caches.keys();return {cacheKeys:k,online:navigator.onLine};})()`);
R.reloadHome={};
try{await page.reload({waitUntil:"load",timeout:45000});R.reloadHome.ok=true;}
catch(e){R.reloadHome.ok=false;R.reloadHome.error=String(e).slice(0,140);}
await page.waitForTimeout(3000);
R.reloadHome.snapshot=await page.evaluate(SNAP);
R.reloadHome.requests=offlineReqs.slice();
R.reloadHome.failed=failed.slice();

/* ---- offline navigations to routes that are NOT precached ---- */
R.routes=[];
for(const p of ["/gallery/","/call/","/privacy/","/prigorody/murino/","/catalog/","/no-such-page-404/"]){
  offlineReqs.length=0;failed.length=0;
  const rec={path:p};
  try{const resp=await page.goto(BASE+p,{waitUntil:"load",timeout:30000});
    rec.navStatus=resp?resp.status():null;rec.ok=true;}
  catch(e){rec.ok=false;rec.error=String(e).slice(0,120);}
  await page.waitForTimeout(1200);
  try{rec.snapshot=await page.evaluate(SNAP);}catch(e){rec.snapshot={error:String(e).slice(0,80)};}
  rec.failed=failed.slice(0,8);
  R.routes.push(rec);
}
/* ---- offline: does the precached home HTML still hand off? (no network needed to build the URL) ---- */
try{await page.goto(BASE+"/",{waitUntil:"load",timeout:30000});}catch(e){}
await page.waitForTimeout(1500);
R.offlineMatchChecks={};
for(const u of ["/img/hero-poster-cake.webp?v=20261116r22","/fonts/jost-latin-wght-normal.woff2","/icon-192.png","/img/head.webp"]){
  const m=await matchOne(page,BASE+u);
  R.offlineMatchChecks[u]={exact:m.exact?m.exact.bytes:null,ignoreSearch:m.ignoreSearch?m.ignoreSearch.bytes:null};
}
/* ---- back online ---- */
offline=false;
await ctx.setOffline(false);
try{await page.goto(BASE+"/privacy/",{waitUntil:"load",timeout:45000});R.recovery={ok:true};}
catch(e){R.recovery={ok:false,error:String(e).slice(0,120)};}
await page.waitForTimeout(1500);
R.recovery.snapshot=await page.evaluate(SNAP);
R.finished=new Date().toISOString();
writeFileSync(OUT,JSON.stringify(R,null,1));
const f=(s,l)=>console.log("  %-26s %s"%(l||"",s));
console.log("SW active:",R.sw.active&&R.sw.active.state,"| controller:",R.online.swController?"yes":"no");
console.log("OFFLINE reload /:",R.reloadHome.ok?"navigation OK":"FAILED "+R.reloadHome.error);
const h=R.reloadHome.snapshot||{};
console.log("  home offline: title=%s h1=%s nav=%s sections=%s stylesheets=%s hero=%s/%s fontsLoaded=%s/%s",
  JSON.stringify(h.title),JSON.stringify(h.h1),h.hasNav,h.sections,h.stylesheets,h.heroSrc,h.heroNatural,h.fonts&&h.fonts.loaded,h.fonts&&h.fonts.total);
console.log("  home offline failed requests:",R.reloadHome.failed.length,JSON.stringify(R.reloadHome.failed.slice(0,6)));
console.log("OFFLINE routes:");
for(const r of R.routes){const s=r.snapshot||{};
  console.log("  %-22s nav=%s status=%s -> path=%s title=%s h1=%s sections=%s failed=%s",
    r.path,r.ok?"ok":"ERR",r.navStatus,s.path,JSON.stringify((s.title||"").slice(0,34)),JSON.stringify((s.h1||"").slice(0,26)),s.sections,r.failed.length);}
console.log("offline cache match:",JSON.stringify(R.offlineMatchChecks));
console.log("RECOVERY /privacy/ online:",R.recovery.ok?"ok":"FAIL",JSON.stringify((R.recovery.snapshot||{}).title));
console.log("OUT="+OUT);
await ctx.close();await browser.close();
