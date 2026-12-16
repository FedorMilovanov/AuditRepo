import { chromium as playwright } from 'playwright';
import Chromium from '@sparticuz/chromium';
const browser=await playwright.launch({executablePath:await Chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const UA='Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/153.0.0.0 Mobile Safari/537.36';
const ORIGIN='http://127.0.0.1:8090';
async function ctx(viewport, mobile=true){return browser.newContext({viewport,hasTouch:mobile,isMobile:mobile,deviceScaleFactor:mobile?2:1,userAgent:UA,serviceWorkers:'block',reducedMotion:'reduce'});}
async function swipe(p,x0,y0,x1,y1,steps=10){const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:x0,y:y0,id:1}]});for(let i=1;i<=steps;i++){await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x0+(x1-x0)*i/steps,y:y0+(y1-y0)*i/steps,id:1}]});await p.waitForTimeout(12);}await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach().catch(()=>{});}
async function tap(p,x,y){const c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await p.waitForTimeout(30);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await c.detach().catch(()=>{});}
const out={};
// Current layout/launch overlap on the page carrying both analytics study and quiz metadata.
{
 const c=await ctx({width:390,height:844}),p=await c.newPage();await p.goto(ORIGIN+'/articles/20-antisovetov-pastoru/',{waitUntil:'load'});await p.waitForTimeout(1200);
 out.studyQuiz=await p.evaluate(()=>{const vis=e=>{if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{tag:e.tagName,id:e.id,cls:String(e.className||'').slice(0,90),hidden:e.hidden,display:s.display,visibility:s.visibility,opacity:s.opacity,rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},text:(e.innerText||e.textContent||'').trim().replace(/\s+/g,' ').slice(0,110)}};const st=document.querySelector('#gbAnalyticsStudy'),ph=document.querySelector('#quizPlaceholder'),launch=document.querySelector('#quizLaunch,.quiz-launch'),details=st?.querySelector('summary');return{url:location.pathname,study:vis(st),studySummary:vis(details),quizPlaceholder:vis(ph),quizLaunch:vis(launch),quizWrapper:vis(document.querySelector('.quiz-wrapper')),studyBtns:[...(st?.querySelectorAll('button')||[])].slice(0,10).map(vis),bodyClass:document.body.className};});
 const summary=await p.evaluate(()=>{const e=document.querySelector('#gbAnalyticsStudy summary');e?.scrollIntoView({block:'center'});if(!e)return null;const r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2};});out.studyTapPoint=summary;if(summary)await tap(p,summary.x,summary.y);await p.waitForTimeout(500);out.studyAfterOpen=await p.evaluate(()=>({detailsOpen:document.querySelector('#gbAnalyticsStudy')?.open,quizLaunchCount:document.querySelectorAll('#quizLaunch,.quiz-launch').length,quizWrapperCount:document.querySelectorAll('.quiz-wrapper').length,studyQuestions:document.querySelectorAll('#gbAnalyticsStudy button').length,summaryText:document.querySelector('#gbAnalyticsStudy summary')?.innerText?.trim(),wrapperText:document.querySelector('#quizPlaceholder')?.innerText?.trim().slice(0,80)}));
 await p.screenshot({path:'/tmp/touch-evidence/20-antisovetov-study-quiz.png'});await c.close();
}
// Nagornaya sidebar theme button at wide viewport, record competing visible theme control.
{
 const c=await ctx({width:1440,height:900},false),p=await c.newPage();await p.goto(ORIGIN+'/nagornaya/chast-2/',{waitUntil:'load'});await p.waitForTimeout(900);
 out.nagTheme1440=await p.evaluate(()=>{const info=e=>{if(!e)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);return{tag:e.tagName,cls:String(e.className||''),id:e.id,display:s.display,visibility:s.visibility,opacity:s.opacity,rect:{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)},aria:e.getAttribute('aria-label'),text:(e.innerText||'').trim().slice(0,40)}};return{body:document.body.className,sidebar:info(document.querySelector('.nag-sidebar-theme-btn')),themeCandidates:[...document.querySelectorAll('.gb-theme-toggle,#themeToggle,[data-fc-action="theme"]')].map(info)};});await c.close();
}
// Mobile atlas panel: horizontal swipe on prose vs gesture beginning at a button.
{
 const c=await ctx({width:390,height:844}),p=await c.newPage();await p.goto(ORIGIN+'/karty/avraam/?place=ur',{waitUntil:'load'});await p.waitForTimeout(1100);
 const state=()=>p.evaluate(()=>{const panel=document.querySelector('.me-panel'),active=document.querySelector('[data-place-id].is-active,[data-place-id][aria-current="true"]');return{url:location.href,panelOpen:panel?.classList.contains('me-panel--open'),activeId:active?.getAttribute('data-place-id')||document.querySelector('[data-active-place]')?.getAttribute('data-active-place')||null,heading:(document.querySelector('.me-panel h2,.me-panel__title')?.textContent||'').trim(),placeTitle:(document.querySelector('.me-panel__header h2')?.textContent||'').trim(),contentScroll:document.querySelector('.me-content')?.scrollTop};});
 out.mapBefore=await state();
 const point=await p.evaluate(()=>{const content=document.querySelector('.me-content');if(!content)return null;const r=content.getBoundingClientRect();return{x:Math.min(r.right-50,330),y:Math.max(r.top+45,Math.min(r.bottom-45,420)),rect:{x:r.x,y:r.y,w:r.width,h:r.height},text:(content.innerText||'').trim().slice(0,100)}});
 out.mapProsePoint=point;if(point)await swipe(p,point.x,point.y,point.x-130,point.y);await p.waitForTimeout(450);out.mapAfterProseSwipe=await state();
 // Reload the same canonical deep link and drag from the close button; a horizontal gesture starting on a control must not be reinterpreted as place navigation.
 await p.goto(ORIGIN+'/karty/avraam/?place=ur',{waitUntil:'load'});await p.waitForTimeout(900);
 const close=await p.evaluate(()=>{const b=document.querySelector('.me-panel__close');if(!b)return null;const r=b.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,aria:b.getAttribute('aria-label')}});out.mapCloseButton=close;
 const before=await state();if(close)await swipe(p,close.x,close.y,close.x+110,close.y);await p.waitForTimeout(400);out.mapAfterButtonSwipe={before,after:await state()};
 await p.screenshot({path:'/tmp/touch-evidence/map-panel-swipe-controls.png'});await c.close();
}
// Hard-text identity projection census previously noted but not fully browser captured.
{
 const c=await ctx({width:390,height:844}),p=await c.newPage();out.hardTexts=[];
 for(const route of ['/hard-texts/genesis-6/','/hard-texts/angely-pod-mrakom-iuda-6-7-2-petra-2/','/articles/sovest-vnutrenniy-sud/']){await p.goto(ORIGIN+route,{waitUntil:'load'});await p.waitForTimeout(450);out.hardTexts.push(await p.evaluate(()=>({route:location.pathname,bodySeries:document.body.getAttribute('data-gbs2-series'),bodyClass:document.body.className,seriesProgress:[...document.querySelectorAll('[data-gbs2-series]')].map(e=>({tag:e.tagName,series:e.getAttribute('data-gbs2-series'),id:e.id,cls:String(e.className||'').slice(0,60)}))})));}
 await c.close();
}
console.log(JSON.stringify(out,null,2));await browser.close();