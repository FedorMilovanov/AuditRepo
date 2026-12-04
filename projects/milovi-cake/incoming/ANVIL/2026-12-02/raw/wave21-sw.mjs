import { launch, newCtx, BASE, CACHES, matchOne, SWSTATE } from "./wave21-lib.mjs";
import { writeFileSync } from "fs";
const OUT=process.env.OUT||"/tmp/arena-browser/out-w21-sw.json";
const R={probe:"wave21-sw",base:BASE,started:new Date().toISOString()};
const browser=await launch();
const ctx=await newCtx(browser);
const page=await ctx.newPage();
const reqs=[],swlogs=[];
page.on("response",async (res)=>{
  const u=res.url();
  if(!u.startsWith(BASE)) return;
  let bytes=null; try{const b=await res.body();bytes=b.length;}catch(e){}
  reqs.push({url:u.replace(BASE,""),status:res.status(),bytes,
             type:(res.headers()["content-type"]||"").split(";")[0]});
});
ctx.on("console",(m)=>{const t=m.text();if(/SW|precache|service/i.test(t))swlogs.push(m.type()+": "+t.slice(0,160));});
ctx.on("weberror",(e)=>swlogs.push("weberror: "+String(e.error()).slice(0,160)));

await page.goto(BASE+"/",{waitUntil:"load",timeout:60000});
R.loadRequests=reqs.length;
R.sw=await page.evaluate(SWSTATE);
/* give install+activate time */
for(let i=0;i<12;i++){
  await page.waitForTimeout(2500);
  const s=await page.evaluate(SWSTATE);
  if(s.active&&s.active.state==="activated"){R.sw=s;R.activationWaitMs=(i+1)*2500;break;}
  R.sw=s;
}
R.caches=await page.evaluate(CACHES);
R.pageRequested=reqs.slice();
/* For every same-origin GET the page actually made: is it in the cache? */
R.matchPageRequests=[];
for(const r of R.pageRequested){
  if(r.status!==200) continue;
  const m=await matchOne(page,BASE+r.url);
  R.matchPageRequests.push({url:r.url,bytes:r.bytes,type:r.type,
    exact:m.exact?m.exact.bytes:null, ignoreSearch:m.ignoreSearch?m.ignoreSearch.bytes:null});
}
/* For every entry the SERVED sw.js precaches: hit or miss? */
const swText=await page.evaluate(`fetch("/sw.js",{cache:"no-store"}).then(r=>r.text())`);
R.servedSw={cacheName:(swText.match(/CACHE_NAME = '([^']+)'/)||[])[1]};
const pre=swText.slice(swText.indexOf("const PRECACHE"),swText.indexOf("];",swText.indexOf("const PRECACHE")));
R.precache=[...pre.matchAll(/^  '([^']+)'/gm)].map(m=>m[1]);
R.matchPrecache=[];
for(const e of R.precache){
  const m=await matchOne(page,BASE+e);
  R.matchPrecache.push({entry:e,exact:m.exact?m.exact.bytes:null,ignoreSearch:m.ignoreSearch?m.ignoreSearch.bytes:null});
}
R.swlogs=swlogs.slice(0,40);
/* Controller after a reload: is the page SW-controlled? */
await page.reload({waitUntil:"load",timeout:60000});
await page.waitForTimeout(2000);
R.swAfterReload=await page.evaluate(SWSTATE);
R.cachesAfterReload=await page.evaluate(`(async()=>{const k=await caches.keys();return k;})()`);
R.finished=new Date().toISOString();
writeFileSync(OUT,JSON.stringify(R,null,1));
const st=R.caches.stores||{};
console.log("SW active:",R.sw.active?R.sw.active.state:"none","| controller:",R.swAfterReload.controller?"yes":"no");
console.log("cache keys:",JSON.stringify(R.cachesAfterReload));
for(const k of Object.keys(st))console.log("  store",k,"entries",st[k].count,"bytes",st[k].bytes);
console.log("page requests (same-origin, 200):",R.matchPageRequests.length);
console.log("  cached exact:",R.matchPageRequests.filter(x=>x.exact!==null).length,
            "| only via ignoreSearch:",R.matchPageRequests.filter(x=>x.exact===null&&x.ignoreSearch!==null).length,
            "| absent:",R.matchPageRequests.filter(x=>x.exact===null&&x.ignoreSearch===null).length);
console.log("precache entries:",R.matchPrecache.length,
            "| hit exact:",R.matchPrecache.filter(x=>x.exact!==null).length,
            "| only ignoreSearch:",R.matchPrecache.filter(x=>x.exact===null&&x.ignoreSearch!==null).length,
            "| miss:",R.matchPrecache.filter(x=>x.exact===null&&x.ignoreSearch===null).length);
console.log("misses:",JSON.stringify(R.matchPrecache.filter(x=>x.exact===null).map(x=>x.entry)));
console.log("swlogs:",JSON.stringify(R.swlogs.slice(0,6)));
console.log("OUT="+OUT);
await ctx.close();await browser.close();
