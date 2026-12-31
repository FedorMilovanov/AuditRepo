// Inventory context marker centers under interface controls on the small screen.
// Run in a GB checkout with the same local dist server as touch-drawer.cjs.
const {chromium}=require('playwright');
const {readFileSync}=require('node:fs');
const {createHash}=require('node:crypto');
const assert=require('node:assert/strict');
const base=new URL(process.env.AUDIT_BASE||'http://127.0.0.1:8090');
assert(['127.0.0.1','localhost','[::1]'].includes(base.hostname));
const report={head:process.env.HEAD_SHA,viewport:[384,824],steps:0,occlusions:[],errors:[]};
async function run(){
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
 report.browser=browser.version();
 try{
  const page=await browser.newPage({viewport:{width:384,height:824},isMobile:true,hasTouch:true,locale:'ru-RU',
    colorScheme:'dark',deviceScaleFactor:2.8125,reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(7500);
  page.on('pageerror', e=>report.errors.push(String(e)));
  await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
  const engine=await page.request.get(new URL('/karty/_engine/map-engine.js',base).href);
  assert(engine.ok());
  const bytes=await engine.body();
  assert.deepEqual(bytes,readFileSync('karty/_engine/map-engine.js'));
  report.engine=createHash('sha256').update(bytes).digest('hex');
  await page.goto(new URL('/karty/avraam/',base).href,{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#stage[data-map-state=ready]');
  await page.evaluate(()=>document.fonts.ready);
  const cdp=await page.context().newCDPSession(page);
  async function pan(dx,dy){
    for(const [type,scale] of [['touchStart',0],['touchMove',.5],['touchMove',1],['touchEnd',null]]){
      const touchPoints=scale===null?[]:[{x:128+scale*dx,y:410+scale*dy,id:1}];
      await cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
    }
    await page.waitForTimeout(330);
  }
  async function read(){
   return page.evaluate(()=>{
    const stage=document.querySelector('#stage'),current=stage.dataset.travel;
    const c=stage.getBoundingClientRect(),rows=[];
    for(const dot of stage.querySelectorAll('#me-markers [data-place-id] .me-marker-dot')){
     const f=dot.getBoundingClientRect(),x=f.x+f.width/2,y=f.y+f.height/2;
     if(!f.width||!dot.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||x<c.left||x>=c.right||y<c.top||y>=c.bottom)continue;
     const top=document.elementFromPoint(x,y);
     const control=top?.closest('.me-zoom,.me-theme-btn,.me-search,.me-layers,#ruler,#reader');
     rows.push({current,id:dot.closest('[data-place-id]').dataset.placeId,
        control:control?.id||control?.className||null,x:Math.round(x),y:Math.round(y)});
    }
    return rows;
   });
  }
  const snapshots=[];
  for(let step=1;step<=19;step++){
    await page.tap(step===1?'#begin':'#next');
    await page.waitForTimeout(260);
    assert((await page.innerText('#stepRef')).startsWith(step+' / 19'));
    report.steps++;
    const rows=(await read()).filter(p=>p.control);
    for(const dot of rows){
      report.occlusions.push({step,...dot});
      if(dot.id===dot.current) report.errors.push(['active point',step,dot]);
    }
    if(rows.length)snapshots.push({step,rows});
  }
  // Repeat the tour with a drag towards the center of the unoccupied map.
  await page.tap('#end');
  for(let step=1;step<=19;step++){
    await page.tap(step===1?'#begin':'#next');
    await page.waitForTimeout(300);
    const snap=snapshots.find(s=>s.step===step);
    if(!snap)continue;
    const sign=snap.rows[0].y>400?-1:1;
    await pan(sign>0?-85:70,sign*90);
    const after=await read();
    for(const row of report.occlusions.filter(q=>q.step===step)){
      const match=after.find(q=>q.id===row.id);
      row.clearAfterPan=!!match&&!match.control;
    }
  }
 }finally{await browser.close();}
}
run().catch(e=>report.errors.push(String(e))).finally(()=>{
 console.log(JSON.stringify(report,null,2));
 if(report.errors.length)process.exitCode=1;
});
