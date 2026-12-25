import fs from 'node:fs/promises';
import path from 'node:path';
import {createRequire} from 'node:module';
import {serve} from './scripts/lib/a04-contract.mjs';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const OUT=path.resolve('reports/reader-targeted-audit-final');
await fs.mkdir(OUT,{recursive:true});
const {server,base}=await serve();
const browser=await chromium.launch({headless:true,executablePath:'/tmp/chromium',args:['--no-sandbox','--no-zygote','--disable-dev-shm-usage']});
const report={head:process.env.AUDIT_HEAD||null,browser:'HeadlessChrome 143.0.7499.0',screenshots:[],mobile:[],desktop:[],readerState:[],quizDrawer:[],nonSeries:[],errors:[]};
const bad=[];
const check=(id,ok,detail={})=>{const row={id,pass:!!ok,detail}; (report.checks??=[]).push(row); if(!ok)bad.push(row); return row};
async function contextPage(width,height,theme,mobile=false){
 const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,colorScheme:theme,reducedMotion:'reduce',serviceWorkers:'block'});
 await context.route(/^https:\/\/mc\.yandex\.(?:ru|com)\//i,r=>r.fulfill({status:200,body:'',contentType:'text/plain'}));
 await context.route(/^https?:\/\/(?!127\.0\.0\.1)/i,r=>r.abort());
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 return {context,page,errors};
}
async function setTheme(page,theme){
 await page.evaluate(theme=>window.GBReaderPreferences?.setTheme?.(theme,{source:'independent-reader-audit'}),theme);
 await page.waitForFunction(theme=>{
  const p=window.GBReaderPreferences?.get?.();
  const actual=p?.theme || (document.documentElement.classList.contains('dark')?'dark':'light');
  return actual===theme;
 },theme,{timeout:7000});
 await page.evaluate(()=>document.fonts?.ready);
}
async function screenshot(page,name){
 const file=path.join(OUT,name+'.jpg');
 const buf=await page.screenshot({path:file,type:'jpeg',quality:62,animations:'disabled'});
 report.screenshots.push({file:path.relative(OUT,file),bytes:buf.length,sha256:(await import('node:crypto')).createHash('sha256').update(buf).digest('hex')});
}
async function gotoReader(page,route,width,theme,panel='closed'){
 const q=new URLSearchParams({ 'reader-pilot':'1',paper:'space' });
 if(panel==='open')q.set('panel','open');
 const response=await page.goto(base+route+'?'+q.toString(),{waitUntil:'domcontentloaded',timeout:40000});
 if(response?.status()!==200)throw new Error(`HTTP ${response?.status()} for ${route}`);
 if(width>=1121) await page.waitForFunction(()=>document.body.classList.contains('np-w57-ready')&&window.__NP_UNIVERSAL_PREVIEW__?.ready&&window.__NP_W57_ANNOTATIONS__?.ready,null,{timeout:15000});
 else await page.waitForSelector('.mobile-top-bar[data-gill-mobile-bar]',{timeout:10000});
 await setTheme(page,theme);
 await page.waitForTimeout(80);
 return response.status();
}
async function desktopMetrics(page,width,height,theme,panel,route){
 const m=await page.evaluate(()=>{
  const rect=e=>{const r=e?.getBoundingClientRect();return r?{x:+r.x.toFixed(2),y:+r.y.toFixed(2),right:+r.right.toFixed(2),bottom:+r.bottom.toFixed(2),width:+r.width.toFixed(2),height:+r.height.toFixed(2)}:null};
  const visible=e=>!!e&&!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
  const rails=[...document.querySelectorAll('.gbs2-world > .gbs-rail[data-reader-integrated-rail="series"]')].filter(visible);
  const research=document.querySelector('#npUResearch');
  const main=document.querySelector('main.np-u-reader-main');
  const article=document.querySelector('article.article-body');
  const play=document.querySelector('.gbs-rail-playwrap .gb-ember');
  const speed=document.querySelector('.gbs-rail-playwrap .gbs-rail-spdbadge');
  const ink=speed?.getBoundingClientRect();
  const rightPanel=rect(research);
  return {
   viewport:{width:innerWidth,height:innerHeight},
   ready:document.body.classList.contains('np-w57-ready'),
   panelFolded:document.body.classList.contains('np-u-hide-right'),
   panelVisible:visible(research),panel:rightPanel,
   seriesRailCount:rails.length,seriesRail:rect(rails[0]),
   main:rect(main),article:rect(article),
   duplicateOutline:visible(document.querySelector('#npUOutline')),
   nativeTopBar:visible(document.querySelector('.mobile-top-bar')),
   nativeBottomBar:visible(document.querySelector('.mobile-bottom-bar')),
   overflow:document.documentElement.scrollWidth-innerWidth,
   play:rect(play),rate:rect(speed),
   readerState:window.ReaderState?.getSnapshot?.()||null,
   dark:document.documentElement.classList.contains('dark'),
   hash:location.hash,
   rateStyle:speed?{font:getComputedStyle(speed).fontFamily,shadow:getComputedStyle(speed).boxShadow,filter:getComputedStyle(speed).filter}:null,
   playStyle:play?{shadow:getComputedStyle(play).boxShadow,filter:getComputedStyle(play).filter,animation:getComputedStyle(play).animationName}:null,
   rateInk:ink?{top:Math.round(ink.top),bottom:Math.round(ink.bottom)}:null,
   quizCount:document.querySelectorAll('#gbAnalyticsStudy').length
  };
 });
 return check(`desktop-${width}x${height}-${theme}-${panel}-${route.includes('kod-da')?'nonseries':'gill'}`,
   m.ready&&m.overflow<=1&&m.seriesRailCount===1&&!m.nativeTopBar&&!m.nativeBottomBar&&
    (panel==='open'?m.panelVisible:!m.panelVisible)&&m.dark===(theme==='dark'),m);
}
async function testReaderState(page,width,height,theme){
 const results=[];
 const navigate=async id=>{
  const link=page.locator(`#gbs2Toc a[href="#${id}"]`).first();
  await link.waitFor({state:'visible',timeout:8000});
  await link.click();
  await page.waitForFunction(id=>window.ReaderState?.getSnapshot?.()?.sectionId===id,id,{timeout:8000});
  return await page.evaluate(id=>({state:window.ReaderState.getSnapshot(),hash:location.hash,
   current:[...document.querySelectorAll('#gbs2Toc a[aria-current="location"]')].map(e=>e.getAttribute('href')),
   target:document.getElementById(id)?.tagName,readingLine:window.ReaderState.getReadingLine?.()}),id);
 };
 const systematics=await navigate('sec-systematics');
 results.push(check(`readerstate-anchor-${width}x${height}-${theme}-systematics`,
  systematics.state?.sectionId==='sec-systematics'&&systematics.hash==='#sec-systematics'&&systematics.current.includes('#sec-systematics'),systematics));
 const hebrew=await navigate('sec-hebrew');
 results.push(check(`readerstate-anchor-${width}x${height}-${theme}-hebrew`,
  hebrew.state?.sectionId==='sec-hebrew'&&hebrew.hash==='#sec-hebrew'&&hebrew.current.includes('#sec-hebrew'),hebrew));
 const y=await page.evaluate(()=>{
  const el=document.getElementById('sec-systematics');
  const target=el.getBoundingClientRect().top+scrollY-window.ReaderState.getReadingLine()+15;
  scrollTo({top:target,behavior:'instant'});return target;
 });
 await page.waitForFunction(({id,y})=>window.ReaderState.getSnapshot()?.sectionId===id&&Math.abs(scrollY-y)<3,
  {id:'sec-systematics',y},{timeout:8000});
 const reverse=await page.evaluate(()=>({state:window.ReaderState.getSnapshot(),hash:location.hash,
  current:[...document.querySelectorAll('#gbs2Toc a[aria-current="location"]')].map(e=>e.getAttribute('href'))}));
 results.push(check(`readerstate-scroll-${width}x${height}-${theme}-reverse`,
  reverse.state?.sectionId==='sec-systematics'&&reverse.current.includes('#sec-systematics'),reverse));
 report.readerState.push(...results);
}
try {
 const mobileWidths=[375,390,414,430];
 for(const width of mobileWidths){
  const {context,page,errors}=await contextPage(width,844,'light',true);
  try{
   await gotoReader(page,'/articles/dzhon-gill-chast-2-uchenyi/',width,'light','closed');
   const geometry=await page.evaluate(()=>{
    const trigger=document.querySelector('.mobile-top-bar .mobile-top-slot .reader-mobile-menu-trigger');
    const label=trigger?.querySelector('span');const icon=trigger?.querySelector('svg');
    const rate=document.querySelector('#mobSpdBadge');const play=document.querySelector('.reader-mobile-play');
    const r=label?.getBoundingClientRect();
    const hit=r&&document.elementFromPoint(r.right-2,r.top+r.height/2)?.closest('button');
    return {viewport:innerWidth,headerHeight:document.querySelector('.mobile-top-bar')?.getBoundingClientRect().height,
     analyticsLabel:label?.textContent?.trim(),labelVisible:!!r&&r.width>0&&getComputedStyle(label).display!=='none',
     labelFull:!!label&&label.scrollWidth<=label.clientWidth+1,analyticsButton:trigger?.getBoundingClientRect().toJSON(),
     labelRect:r?.toJSON(),iconRect:icon?.getBoundingClientRect().toJSON(),rateRect:rate?.getBoundingClientRect().toJSON(),
     playRect:play?.getBoundingClientRect().toJSON(),rateExpanded:rate?.getAttribute('aria-expanded'),
     lastInkHit:hit===trigger,overflow:document.documentElement.scrollWidth-innerWidth};
   });
   check(`mobile-${width}-analytics-label`,geometry.analyticsLabel==='Аналитика'&&geometry.labelVisible&&geometry.labelFull&&geometry.overflow===0,geometry);
   await screenshot(page,`mobile-${width}-light-closed`);
   const x=geometry.labelRect.right-2,y=geometry.labelRect.top+geometry.labelRect.height/2;
   await page.touchscreen.tap(x,y);
   await page.locator('#partTocOverlay[aria-hidden="false"]').waitFor({timeout:5000});
   const speedExpanded=await page.locator('#mobSpdBadge').getAttribute('aria-expanded');
   const tab=page.locator('#gbrMarginaliaTab');
   if(await tab.getAttribute('aria-selected')!=='true')await tab.click();
   await page.locator('#gbrMarginalia:not([hidden])').waitFor({timeout:7000});
   const open=await page.evaluate(()=>({open:document.querySelector('#partTocOverlay')?.getAttribute('aria-hidden')==='false',
     analyticsSelected:document.querySelector('#gbrMarginaliaTab')?.getAttribute('aria-selected')==='true',
     quizInAnalytics:!!document.querySelector('#gbrMarginaliaContent #gbAnalyticsStudy'),
     speedExpanded:document.querySelector('#mobSpdBadge')?.getAttribute('aria-expanded'),
     sheet:document.querySelector('#partTocOverlay .toc-sheet')?.getBoundingClientRect().toJSON(),
     overflow:document.documentElement.scrollWidth-innerWidth}));
   check(`mobile-${width}-real-tap-last-letter-opens-analytics`,open.open&&open.analyticsSelected&&open.speedExpanded==='false'&&speedExpanded==='false'&&open.overflow===0,open);
   await screenshot(page,`mobile-${width}-light-analytics-open`);
   if(width===390){
    const {context:darkContext,page:darkPage,errors:darkErrors}=await contextPage(390,844,'dark',true);
    try{
     await gotoReader(darkPage,'/articles/dzhon-gill-chast-2-uchenyi/',390,'dark','closed');
     await screenshot(darkPage,'mobile-390-dark-closed');
     const b=darkPage.locator('.mobile-top-bar .mobile-top-slot .reader-mobile-menu-trigger');
     const r=await b.locator('span').boundingBox();
     await darkPage.touchscreen.tap(r.x+r.width-2,r.y+r.height/2);
     await darkPage.locator('#partTocOverlay[aria-hidden="false"]').waitFor({timeout:5000});
     if(await darkPage.locator('#gbrMarginaliaTab').getAttribute('aria-selected')!=='true')await darkPage.locator('#gbrMarginaliaTab').click();
     await darkPage.locator('#gbrMarginalia:not([hidden])').waitFor({timeout:7000});
     await screenshot(darkPage,'mobile-390-dark-analytics-open');
     await darkPage.keyboard.press('Escape');
     await darkPage.waitForFunction(()=>!document.querySelector('#partTocOverlay')?.classList.contains('is-open'),null,{timeout:6000});
     await darkPage.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
     const tail=await darkPage.evaluate(()=>{
      const a=document.querySelector('article.article-body');const ps=[...(a?.querySelectorAll('p')||[])].filter(p=>p.textContent.trim().length>30);const p=ps.at(-1);
      if(!p)return null;const range=document.createRange();range.selectNodeContents(p);const rs=[...range.getClientRects()];const r=rs.at(-1);
      const hit=r&&document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
      return{text:p.textContent.trim().slice(-100),rect:r?.toJSON(),scrollY,scrollMax:document.documentElement.scrollHeight-innerHeight,
       visible:!!r&&r.top>=0&&r.bottom<=innerHeight,hitInFinalParagraph:!!(hit&&p.contains(hit)),lock:document.body.classList.contains('reader-scroll-locked')};
     });
     check('mobile-390-dark-after-quiz-close-final-article-content-reachable',!!tail&&tail.visible&&tail.hitInFinalParagraph&&tail.scrollY>=tail.scrollMax-2,tail||{});
     await screenshot(darkPage,'mobile-390-dark-article-tail');
    } finally {await darkContext.close();report.errors.push(...darkErrors)}
   }
  } finally {await context.close();report.errors.push(...errors)}
 }
 const viewports=[[1121,800],[1280,800],[1359,800],[1360,800],[1366,768]];
 for(const [width,height] of viewports){
  const themes=(width===1280||width===1366)?['light','dark']:['light'];
  const panels=(width===1280||width===1366)?['closed','open']:['closed','open'];
  for(const theme of themes)for(const panel of panels){
   const {context,page,errors}=await contextPage(width,height,theme,false);
   try{
    await gotoReader(page,'/articles/dzhon-gill-chast-2-uchenyi/',width,theme,panel);
    const m=await page.evaluate(()=>{
     const visible=e=>!!e&&!!e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden';
     const rect=e=>{const r=e?.getBoundingClientRect();return r?{x:+r.x.toFixed(2),y:+r.y.toFixed(2),right:+r.right.toFixed(2),bottom:+r.bottom.toFixed(2),width:+r.width.toFixed(2),height:+r.height.toFixed(2)}:null;};
     const rails=[...document.querySelectorAll('.gbs2-world > .gbs-rail[data-reader-integrated-rail="series"]')].filter(visible);
     const research=document.querySelector('#npUResearch');
     const play=document.querySelector('.gbs-rail-playwrap .gb-ember');
     const speed=document.querySelector('.gbs-rail-playwrap .gbs-rail-spdbadge');
     return {viewport:{width:innerWidth,height:innerHeight},ready:document.body.classList.contains('np-w57-ready'),
       folded:document.body.classList.contains('np-u-hide-right'),researchVisible:visible(research),research:rect(research),
       rails:rails.length,rail:rect(rails[0]),main:rect(document.querySelector('main.np-u-reader-main')),
       article:rect(document.querySelector('article.article-body')),outline:visible(document.querySelector('#npUOutline')),
       nativeTop:visible(document.querySelector('.mobile-top-bar')),nativeBottom:visible(document.querySelector('.mobile-bottom-bar')),
       overflow:document.documentElement.scrollWidth-innerWidth,readerState:window.ReaderState?.getSnapshot?.()||null,
       dark:document.documentElement.classList.contains('dark'),play:rect(play),speed:rect(speed),
       playStyle:play?{shadow:getComputedStyle(play).boxShadow,filter:getComputedStyle(play).filter,animation:getComputedStyle(play).animationName}:null};
    });
    check(`desktop-${width}x${height}-${theme}-${panel}`,m.ready&&m.rails===1&&!m.nativeTop&&!m.nativeBottom&&m.overflow<=1&&m.dark===(theme==='dark')&&(panel==='open'?m.researchVisible:!m.researchVisible),m);
    await screenshot(page,`desktop-${width}x${height}-${theme}-${panel}`);
    if(panel==='open'&&theme==='light')await testReaderState(page,width,height,theme);
   } finally {await context.close();report.errors.push(...errors)}
  }
 }
 for(const [route,width,height,theme,panel] of [
   ['/articles/kod-da-vinchi/',1280,800,'light','closed'],
   ['/articles/kod-da-vinchi/',1280,800,'light','open'],
   ['/articles/kod-da-vinchi/',1366,768,'dark','closed'],
   ['/articles/kod-da-vinchi/',1366,768,'dark','open']
 ]){
  const {context,page,errors}=await contextPage(width,height,theme,false);
  try{
   await gotoReader(page,route,width,theme,panel);
   const m=await page.evaluate(()=>({title:document.querySelector('main h1')?.innerText.trim(),ready:document.body.classList.contains('np-w57-ready'),
    overflow:document.documentElement.scrollWidth-innerWidth,panelOpen:!document.body.classList.contains('np-u-hide-right'),research:!!document.querySelector('#npUResearch')?.getClientRects().length,
    state:window.ReaderState?.getSnapshot?.()?.sectionId||null}));
   check(`nonseries-${width}x${height}-${theme}-${panel}`,m.ready&&m.overflow<=1&&m.title.includes('Код да Винчи')&&(panel==='open'?m.research:!m.research),m);
   await screenshot(page,`nonseries-${width}x${height}-${theme}-${panel}`);
  } finally {await context.close();report.errors.push(...errors)}
 }
 // The docked quiz drawer must not cover the final article text at short desktop heights.
 for(const [width,height,theme] of [[1440,900,'light'],[1366,768,'dark'],[1440,500,'light'],[1440,400,'dark']]){
  const {context,page,errors}=await contextPage(width,height,theme,false);
  try{
   await gotoReader(page,'/articles/dzhon-gill-chast-2-uchenyi/',width,theme,'open');
   const summary=page.locator('#npUResearch > #gbAnalyticsStudy > summary');
   await summary.waitFor({state:'visible',timeout:10000});
   await summary.click();await page.locator('#gbAnalyticsStudy[open]').waitFor({timeout:5000});
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
   await page.waitForTimeout(80);
   const tail=await page.evaluate(()=>{
    const article=document.querySelector('article.article-body');
    const ps=[...(article?.querySelectorAll('p')||[])].filter(p=>p.textContent.trim().length>30&&!p.closest('[hidden],[inert]'));
    const p=ps.at(-1);if(!p)return null;
    const range=document.createRange();range.selectNodeContents(p);const rows=[...range.getClientRects()];const r=rows.at(-1);
    const x=r?(r.left+r.right)/2:0,y=r?(r.top+r.bottom)/2:0,hit=r?document.elementFromPoint(x,y):null;
    const drawer=document.querySelector('#gbAnalyticsStudy[open] .gb-analytics-study__inner')?.getBoundingClientRect();
    const intersects=!!r&&!!drawer&&r.left<drawer.right&&r.right>drawer.left&&r.top<drawer.bottom&&r.bottom>drawer.top;
    return{lastText:p.textContent.trim().slice(-120),rect:r?.toJSON(),scrollY,scrollMax:document.documentElement.scrollHeight-innerHeight,
     visible:!!r&&r.top>=0&&r.bottom<=innerHeight,hitInFinalArticle:!!(hit&&p.contains(hit)),
     overlapsQuizDrawer:intersects,quizOpen:!!document.querySelector('#gbAnalyticsStudy[open]'),
     research:document.querySelector('#npUResearch')?.getBoundingClientRect().toJSON(),drawer:drawer?.toJSON()};
   });
   const ok=!!tail&&tail.visible&&tail.hitInFinalArticle&&!tail.overlapsQuizDrawer&&tail.quizOpen&&tail.scrollY>=tail.scrollMax-2;
   check(`quiz-open-final-article-${width}x${height}-${theme}`,ok,tail||{});
   await screenshot(page,`quiz-open-final-article-${width}x${height}-${theme}`);
  } finally {await context.close();report.errors.push(...errors)}
 }
 // On native mobile, Analytics is an intentional modal sheet; Escape must restore article scrolling and tail reachability.
 {
  const {context,page,errors}=await contextPage(390,500,'dark',true);
  try{
   await gotoReader(page,'/articles/dzhon-gill-chast-2-uchenyi/',390,'dark','closed');
   await page.locator('.mobile-top-bar [data-gill-marginalia-open]').click();
   await page.locator('#partTocOverlay[aria-hidden="false"]').waitFor({timeout:6000});
   if(await page.locator('#gbrMarginaliaTab').getAttribute('aria-selected')!=='true')await page.locator('#gbrMarginaliaTab').click();
   await page.locator('#gbrMarginalia:not([hidden])').waitFor({timeout:6000});
   await page.locator('#gbAnalyticsStudy:not([hidden]) > summary').click();
   await page.locator('#gbAnalyticsStudy[open]').waitFor({timeout:5000});
   const modalOpen=await page.evaluate(()=>({open:document.querySelector('#partTocOverlay')?.getAttribute('aria-hidden')==='false',
     overflow:document.documentElement.scrollWidth-innerWidth,bodyOverflow:getComputedStyle(document.body).overflow}));
   await page.keyboard.press('Escape');
   await page.waitForFunction(()=>!document.querySelector('#partTocOverlay')?.classList.contains('is-open'),null,{timeout:7000});
   await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await page.waitForTimeout(100);
   const tail=await page.evaluate(()=>{
    const a=document.querySelector('article.article-body'),ps=[...(a?.querySelectorAll('p')||[])].filter(p=>p.textContent.trim().length>30),p=ps.at(-1);
    if(!p)return null;const range=document.createRange();range.selectNodeContents(p);const rs=[...range.getClientRects()],r=rs.at(-1),hit=r&&document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    return {text:p.textContent.trim().slice(-100),rect:r?.toJSON(),scrollY,scrollMax:document.documentElement.scrollHeight-innerHeight,
     visible:!!r&&r.top>=0&&r.bottom<=innerHeight,hitInFinalArticle:!!(hit&&p.contains(hit)),modalClosed:!document.querySelector('#partTocOverlay')?.classList.contains('is-open')};
   });
   check('native-mobile-quiz-modal-escape-then-final-article-reachable',modalOpen.open&&!!tail&&tail.visible&&tail.hitInFinalArticle&&tail.modalClosed, {modalOpen,tail});
   await screenshot(page,'mobile-390x500-dark-final-article-after-quiz-close');
  } finally {await context.close();report.errors.push(...errors)}
 }
} catch(e){report.errors.push(String(e.stack||e));bad.push({id:'harness-exception',pass:false,detail:String(e).slice(0,2000)});}
finally{await browser.close().catch(()=>{});await new Promise(resolve=>server.close(resolve));}
report.summary={checks:report.checks?.length||0,failures:bad.length,screenshotCount:report.screenshots.length};
report.failed=bad;
await fs.writeFile(path.join(OUT,'summary.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
process.exitCode=bad.length?1:0;
