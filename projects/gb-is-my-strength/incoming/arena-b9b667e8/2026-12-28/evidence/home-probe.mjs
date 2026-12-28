import {chromium} from 'playwright';
import Chromium from '@sparticuz/chromium';
import fs from 'node:fs';
const BASE=process.env.BASE_URL || 'http://127.0.0.1:4173';
const OUT=process.env.OUT_DIR || '/tmp/gb-current';
const browser=await chromium.launch({executablePath:await Chromium.executablePath(),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const rows=[];
try {
for (const width of [320,328,340,360,380,381,390]) for (const theme of ['light','dark']) for (const fonts of ['normal','blocked']) {
 const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block'});
 await context.addInitScript((theme)=>{localStorage.setItem('theme',theme)},theme);
 await context.route('**/*',r=>{const url=new URL(r.request().url()); if(url.origin!==new URL(BASE).origin || (fonts==='blocked'&&r.request().resourceType()==='font')) return r.abort();return r.continue()});
 const page=await context.newPage();let errors=[];page.on('pageerror',e=>errors.push(e.message));
 try {
  const response=await page.goto(BASE+'/',{waitUntil:'load',timeout:20000});await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(300);
  const state=await page.evaluate(()=>{const el=s=>document.querySelector(s),box=e=>{let r=e.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};let brand=el('.h-nav-logo'),inner=el('.h-navbar__inner'),controls=el('.mobile-controls'),spans=[...brand.querySelectorAll('span')],buttons=[...controls.querySelectorAll('button')].filter(e=>e.getClientRects().length);return {htmlClass:document.documentElement.className,theme:localStorage.getItem('theme'),docW:document.documentElement.scrollWidth,viewport:innerWidth,text:brand.innerText.replace(/\s+/g,' ').trim(),brand:box(brand),inner:box(inner),brandClient:brand.clientWidth,brandScroll:brand.scrollWidth,parts:spans.map(e=>({text:e.innerText,box:box(e),client:e.clientWidth,scroll:e.scrollWidth,display:getComputedStyle(e).display})),controls:box(controls),buttons:buttons.map(e=>({id:e.id,...box(e)}))}});
  const pass=response.status()===200 && state.brandScroll<=state.brandClient+1 && state.docW<=width+1 && state.brand.right<=state.controls.x+1 && state.brand.y>=state.inner.y-1 && state.brand.bottom<=state.inner.bottom+1 && state.parts.length===3 && state.parts.every(x=>x.display!=='none'&&x.client>0&&x.scroll<=x.client+1&&x.box.x>=state.brand.x-1&&x.box.right<=state.brand.right+1&&x.box.y>=state.brand.y-1&&x.box.bottom<=state.brand.bottom+1) && state.buttons.length===3 && state.buttons.every(x=>x.w>=43.5&&x.h>=43.5);
  if(width===320 && fonts==='normal')await page.screenshot({path:`${OUT}/home-320-${theme}.png`});
  let menu=null;
  if([320,390].includes(width)&&fonts==='normal') {await page.locator('#hMobileMenuBtn').click({timeout:4000});await page.waitForTimeout(200);let opened=await page.locator('#hMobileMenuBtn').getAttribute('aria-expanded');await page.keyboard.press('Escape');await page.waitForTimeout(200); menu={opened,closed:await page.locator('#hMobileMenuBtn').getAttribute('aria-expanded'),focus:await page.evaluate(()=>document.activeElement?.id)};}
  rows.push({width,theme,fonts,status:response.status(),pass,state,menu,errors});
 }catch(e){rows.push({width,theme,fonts,error:String(e),errors})}finally{await context.close()}
}
}finally{await browser.close();fs.writeFileSync(`${OUT}/home-probe.json`,JSON.stringify({browser:'Chromium 153 via @sparticuz/chromium',rows},null,2));}
console.log(JSON.stringify({profiles:rows.length,pass:rows.filter(x=>x.pass).length,failed:rows.filter(x=>!x.pass).map(x=>({width:x.width,theme:x.theme,fonts:x.fonts,error:x.error,brand:x.state?.brand,parts:x.state?.parts,controls:x.state?.buttons,menu:x.menu})),menus:rows.filter(x=>x.menu).map(x=>({width:x.width,theme:x.theme,menu:x.menu})),errors:rows.flatMap(x=>x.errors)},null,2));
