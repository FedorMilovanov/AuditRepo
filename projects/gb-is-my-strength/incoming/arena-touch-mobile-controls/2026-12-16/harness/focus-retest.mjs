import { chromium as playwright } from 'playwright';
import Chromium from '@sparticuz/chromium';
import fs from 'node:fs';
const browser=await playwright.launch({executablePath:await Chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const UA='Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36';
const PNG=fs.readFileSync('/tmp/touch-evidence/photo-fixture.png');
async function context(viewport){return browser.newContext({viewport,hasTouch:true,isMobile:true,deviceScaleFactor:2,userAgent:UA,serviceWorkers:'block',reducedMotion:'reduce'});}
async function tap(p,x,y){const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await p.waitForTimeout(30);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach().catch(()=>{});}
async function swipe(p,x0,y0,x1,y1){const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0,id:1}]});for(let i=1;i<=10;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/10,y:y0+(y1-y0)*i/10,id:1}]});await p.waitForTimeout(15);}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach().catch(()=>{});}
async function pinch(p,x,y){const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x-35,y,id:1},{x:x+35,y,id:2}]});for(let i=1;i<=8;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-35-i*10,y,id:1},{x:x+35+i*10,y,id:2}]});await p.waitForTimeout(15);}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach().catch(()=>{});}
const out={};
// Modal: route images to local fixture, start and move on the actual displayed image.
{
 const c=await context({width:390,height:844}),p=await c.newPage();p.on('pageerror',e=>((out.pageErrors??=[]).push(String(e))));
 await p.route(/commons\.wikimedia\.org/,r=>r.fulfill({status:200,contentType:'image/png',body:PNG}));
 await p.goto('http://127.0.0.1:8090/karty/avraam/?place=ur',{waitUntil:'load'});await p.waitForTimeout(1400);
 const tab=await p.evaluate(()=>{let e=[...document.querySelectorAll('.me-tab')].find(x=>/Фото/i.test(x.textContent));e?.scrollIntoView({inline:'center'});if(!e)return null;let r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});if(tab)await tap(p,tab.x,tab.y);await p.waitForTimeout(500);
 const btn=await p.evaluate(()=>{let e=[...document.querySelectorAll('.me-content button')].find(x=>/Загрузить фото/.test(x.textContent));e?.scrollIntoView({block:'center'});if(!e)return null;let r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});if(btn)await tap(p,btn.x,btn.y);await p.waitForTimeout(700);
 const imgpt=await p.evaluate(()=>{let e=document.querySelector('.me-clickable-photo');e?.scrollIntoView({block:'center'});if(!e)return null;let r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});if(imgpt)await tap(p,imgpt.x,imgpt.y);await p.waitForTimeout(700);
 out.modalBefore=await p.evaluate(()=>{let m=document.querySelector('.me-photo-modal'),i=m?.querySelector('.me-photo-modal__img');let r=i?.getBoundingClientRect();return{open:m?.classList.contains('me-photo-modal--open'),imgRect:r&&{x:r.x,y:r.y,w:r.width,h:r.height},imgSrc:i?.src?.slice(-70),imgTransform:i&&getComputedStyle(i).transform}});
 await p.screenshot({path:'/tmp/touch-evidence/map-photo-modal-open-fullsize.png'});
 if(out.modalBefore?.imgRect){let r=out.modalBefore.imgRect;await pinch(p,r.x+r.w/2,r.y+r.h/2);await p.waitForTimeout(300);out.modalAfterPinch=await p.evaluate(()=>{let i=document.querySelector('.me-photo-modal__img'),r=i?.getBoundingClientRect();return{width:r&&r.width,transform:i&&getComputedStyle(i).transform}});await swipe(p,r.x+r.w/2,r.y+r.h/2,r.x+r.w/2,Math.min(830,r.y+r.h/2+310));await p.waitForTimeout(600);}
 out.modalAfterImgSwipe=await p.evaluate(()=>{let m=document.querySelector('.me-photo-modal');return{open:m?.classList.contains('me-photo-modal--open'),className:m?.className}});
 await p.screenshot({path:'/tmp/touch-evidence/map-photo-modal-img-swipe.png'});await c.close();
}
// Landscape initial, marker-tap, and deeplink states.
{
 const c=await context({width:844,height:390}),p=await c.newPage();await p.goto('http://127.0.0.1:8090/karty/avraam/',{waitUntil:'load'});await p.waitForTimeout(1000);
 const measure=()=>p.evaluate(()=>{let e=document.querySelector('.me-panel'),r=e?.getBoundingClientRect();return{cls:e?.className,top:r&&Math.round(r.top),left:r&&Math.round(r.left),width:r&&Math.round(r.width),height:r&&Math.round(r.height),transform:e&&getComputedStyle(e).transform}});
 out.landBefore=await measure();let marker=await p.evaluate(()=>{let e=[...document.querySelectorAll('[data-place-id]')].find(x=>x.dataset.placeId==='ur');if(!e)return null;let r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2}});out.landMarker=marker;if(marker)await tap(p,marker.x,marker.y);await p.waitForTimeout(700);out.landAfterTap=await measure();await p.close();
 const p2=await c.newPage();await p2.goto('http://127.0.0.1:8090/karty/avraam/?place=ur',{waitUntil:'load'});await p2.waitForTimeout(1200);out.landDeepLink=await p2.evaluate(()=>{let e=document.querySelector('.me-panel'),r=e?.getBoundingClientRect();return{cls:e?.className,top:r&&Math.round(r.top),left:r&&Math.round(r.left),width:r&&Math.round(r.width),height:r&&Math.round(r.height),transform:e&&getComputedStyle(e).transform}});await p2.screenshot({path:'/tmp/touch-evidence/map-landscape-deeplink.png'});await c.close();
}
console.log(JSON.stringify(out,null,2));await browser.close();