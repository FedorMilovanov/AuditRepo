import { chromium } from "playwright-core";
import Chromium from "@sparticuz/chromium";
export const VP={width:390,height:844};
export const BASE="http://localhost:8080";

export async function launch(){
  return chromium.launch({executablePath:await Chromium.executablePath(),headless:true,
    args:["--no-sandbox","--disable-dev-shm-usage"]});
}
export async function newCtx(browser,opts){
  const ctx=await browser.newContext(Object.assign({viewport:VP,isMobile:true,hasTouch:true},opts||{}));
  return ctx;
}
/* Page-side: enumerate every Cache Storage entry (url, status, bytes, type). */
export const CACHES=`(async () => {
  if(!self.caches) return {error:"Cache Storage unavailable (insecure context?)"};
  const keys=await caches.keys();
  const out={keys,stores:{}};
  for(const k of keys){
    const c=await caches.open(k);
    const reqs=await c.keys();
    const rows=[];
    for(const r of reqs){
      let bytes=null,status=null,type=null;
      try{const res=await c.match(r);
        if(res){status=res.status;type=res.headers.get("content-type");
          const b=await res.clone().arrayBuffer();bytes=b.byteLength;}}catch(e){}
      rows.push({url:r.url,status,type,bytes});
    }
    out.stores[k]={count:rows.length,bytes:rows.reduce((a,x)=>a+(x.bytes||0),0),rows};
  }
  return out;
})()`;
/* Does caches.match() find this exact URL, and would it with ignoreSearch? */
export async function matchOne(page,url){
  return page.evaluate(async (u)=>{
    if(!self.caches) return {error:"no Cache Storage"};
    const keys=await caches.keys();
    const res={url:u,exact:null,ignoreSearch:null};
    for(const k of keys){const c=await caches.open(k);
      const a=await c.match(u);
      if(a&&!res.exact){res.exact={status:a.status,bytes:(await a.clone().arrayBuffer()).byteLength,key:k};}
      const bb=await c.match(u,{ignoreSearch:true});
      if(bb&&!res.ignoreSearch){res.ignoreSearch={status:bb.status,bytes:(await bb.clone().arrayBuffer()).byteLength,key:k};}
    }
    return res;
  },url);
}
/* Page-side: SW registration state. */
export const SWSTATE=`(async () => {
  if(!("serviceWorker" in navigator)) return {supported:false};
  const reg=await navigator.serviceWorker.getRegistration();
  const d=(w)=>w?{state:w.state,scriptURL:w.scriptURL}:null;
  return {supported:true,registered:!!reg,scope:reg?reg.scope:null,
    installing:d(reg&&reg.installing),waiting:d(reg&&reg.waiting),active:d(reg&&reg.active),
    controller:navigator.serviceWorker.controller?navigator.serviceWorker.controller.scriptURL:null};
})()`;
