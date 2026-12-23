import { chromium as playwright } from 'playwright';
import Chromium from '@sparticuz/chromium';
const browser=await playwright.launch({executablePath:await Chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36',serviceWorkers:'block',reducedMotion:'reduce'});
const p=await c.newPage(), errors=[];p.on('pageerror',e=>errors.push(String(e)));
await p.goto('http://127.0.0.1:8090/baptisty-rossii/noch-na-kure/',{waitUntil:'load'});await p.waitForTimeout(700);await p.evaluate(()=>window.scrollTo(0,500));await p.waitForTimeout(250);
const start=await p.evaluate(()=>{const el=document.querySelector('article p, main p'),r=el.getBoundingClientRect();return{x:80,y:Math.min(650,Math.max(150,r.top+30))}});
const cards=await p.evaluate(()=>[...document.querySelectorAll('.gbs2-next-card[href]')].map(a=>({href:a.getAttribute('href'),text:a.innerText.trim().replace(/\s+/g,' ').slice(0,90)})));
const client=await c.newCDPSession(p);await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:start.x,y:start.y,id:1}]});for(let i=1;i<=7;i++){await client.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start.x+i*40,y:start.y,id:1}]});await p.waitForTimeout(12);}
const peek=await p.evaluate(()=>{const e=document.querySelector('.gbs2-peek');return e?{text:e.innerText.trim().replace(/\s+/g,' '),cls:e.className,style:e.getAttribute('style')}:null});
await p.screenshot({path:'/tmp/touch-evidence/noch-na-kure-wrong-prev-peek.png'});
await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await p.waitForTimeout(900);
const result={start,cards,peek,finalUrl:p.url(),errors};console.log(JSON.stringify(result,null,2));await client.detach().catch(()=>{});await browser.close();