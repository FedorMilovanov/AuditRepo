import { chromium as playwright } from "playwright";
import Chromium from "@sparticuz/chromium";
import fs from 'node:fs';
const executablePath=await Chromium.executablePath();const browser=await playwright.launch({executablePath,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const out={};
try{for(const route of ['/','/prigorody/gatchina/','/prigorody/kolpino/','/certificates/','/gallery/','/meringue-roll/']){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,javaScriptEnabled:false});
 const page=await ctx.newPage();await page.goto('http://127.0.0.1:8081'+route,{waitUntil:'load'});await page.waitForTimeout(5000);
 const r=await page.evaluate(()=>{
  const els=[...document.querySelectorAll('body *')].filter(e=>{const c=getComputedStyle(e),r=e.getBoundingClientRect();return c.opacity==='0'&&c.visibility==='visible'&&r.width>50&&r.height>20&&e.children.length<30});
  return {hidden:els.map(e=>({tag:e.tagName,cls:e.className?.toString().slice(0,120),id:e.id,h:Math.round(e.getBoundingClientRect().height),text:(e.innerText||'').trim().slice(0,200),html:e.outerHTML.slice(0,300),anim:getComputedStyle(e).animationName,opacity:getComputedStyle(e).opacity})),bodyText:document.body.innerText,h1:document.querySelector('h1')?.innerText,links:[...document.querySelectorAll('a')].map(a=>a.textContent.trim()).filter(Boolean).slice(0,50)};
 });
 out[route]=r;console.log('\n',route,JSON.stringify(r,null,2));
 const name=route==='/'?'home':route.replaceAll('/','_').replace(/^_+|_+$/g,'');
 await page.screenshot({path:'/tmp/arena-browser/shots/nojs-final-'+name+'.png',fullPage:true});
 await ctx.close();
}}finally{await browser.close()}
fs.writeFileSync('/tmp/arena-browser/nojs-final.json',JSON.stringify(out,null,2));
