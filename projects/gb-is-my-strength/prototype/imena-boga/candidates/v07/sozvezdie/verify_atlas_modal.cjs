const { chromium }=require('playwright-core');
const path=require('node:path');
const root=path.join(process.env.USERPROFILE,'Downloads','_Arena_Imena_Boga_QA_v07_20261107','projects','gb-is-my-strength','prototype','imena-boga','candidates','v07');
const chrome='C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:chrome});
 const results=[];
 try {
  for(const width of [320,390,768,1440]){
   const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
   const errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const file=path.join(root,'atlas','dist','index.html');
   await page.goto('file:///'+file.replace(/\\/g,'/'),{waitUntil:'load'});
   const trigger=page.locator('button[title*="Нажмите, чтобы открыть глубокий разбор"]');
   await trigger.click();
   const dialog=page.getByRole('dialog',{name:/яХВЕ|ЭЛОХИМ|имя|бог/i});
   if(await dialog.count()!==1)throw Error('Dialog not found');
   await page.waitForTimeout(70);
   const focused=await page.evaluate(()=>({inside:!!document.querySelector('[role="dialog"]')?.contains(document.activeElement),tag:document.activeElement?.tagName}));
   if(!focused.inside)throw Error('Focus not inside dialog: '+JSON.stringify(focused));
   const btn=dialog.getByRole('button',{name:/Перейти в статье/});
   await btn.click(); await page.waitForTimeout(100);
   const near=await page.evaluate(()=>({y:window.scrollY,focus:document.activeElement?.outerHTML?.slice(0,200)}));
   await page.waitForTimeout(550);
   const after=await page.evaluate(()=>({y:window.scrollY,focus:document.activeElement?.outerHTML?.slice(0,200)}));
   const rect=await page.locator('#name-yhwh').first().boundingBox();
   results.push({width,focused,near,after,targetTop:rect?.y,errors});
   await page.close();
  }
 }finally{await browser.close()}
 console.log(JSON.stringify({results},null,2));
})().catch(e=>{console.error(e.stack);process.exitCode=1})