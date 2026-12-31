// From the GB checkout after the production-like build. The prior version
// runs in the same shell and fonts. Only its CSS and two JS files differ.
// Point AUDIT_BASE at a loopback server whose root is dist.
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');
const root = new URL(process.env.AUDIT_BASE || 'http://127.0.0.1:8090');
assert(['127.0.0.1','localhost','[::1]'].includes(root.hostname));
const prior = 'c4d1e08d8d2638641c55868dac03f48ae998b578';
const report = {head:process.env.HEAD_SHA,prior,profiles:[],taps:[],errors:[]};
const folder = 'public/karty/avraam/atlas-w13/';
const inventory = JSON.parse(readFileSync(folder+'integrity.json'));
const asset = prefix => Object.keys(inventory).find(n=>n.startsWith(prefix));
const names = new Map(JSON.parse(readFileSync(folder+asset('route-'))).places.map(p=>[p.id,p.name]));
const engine = 'karty/_engine/map-engine.js', edition = 'karty/avraam/atlas-edition.js';
const oldCss = folder+'atlas-fea1400ffb661820.css';
const old = file => execFileSync('git',['show',(process.env.PRIOR_REF||prior)+':'+file],{cwd:process.env.PRIOR_CHECKOUT||'.'});
const substitute = new Map([['/'+engine, old(engine)], ['/'+edition, old(edition)],
  ['/'+folder.slice(7)+asset('atlas-'), old(oldCss)]]);
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
assert.equal(sha(substitute.get('/'+engine)),'e030bb6b86fbc0ffb11894bfb0ae4a43737883caeb6c2ea948f2141d063ad27d');
async function snapshot(page) {
  return page.evaluate(() => {
    const stage = document.querySelector('#stage'), rect = stage.querySelector('.me-canvas').getBoundingClientRect();
    const seen = el=>el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true});
    const inBox = (r,x,y)=>x>=r.left && x<r.right && y>=r.top && y<r.bottom;
    const selectors = '.me-zoom,.me-layers,.me-search,.me-theme-btn,[data-map-reserve]';
    const boxes = [...stage.querySelectorAll(selectors)].filter(seen).map(el=>el.getBoundingClientRect());
    const rows = {};
    for (const dot of stage.querySelectorAll('#me-markers [data-place-id] .me-marker-dot')) {
      const r=dot.getBoundingClientRect(), x=r.x+r.width/2, y=r.y+r.height/2;
      if (!r.width || !seen(dot) || !inBox(rect,x,y)) continue;
      const hit = document.elementFromPoint(x,y)?.closest(selectors);
      rows[dot.closest('[data-place-id]').dataset.placeId] = {
        x,y,covered:boxes.some(b=>inBox(b,x,y)),hit:hit?.id||hit?.className||null
      };
    }
    return {travel:stage.dataset.travel, rows, step:document.querySelector('#stepRef').textContent};
  });
}
async function inspect(browser,width,height,previous,targets){
  const page=await browser.newPage({viewport:{width,height},hasTouch:true,isMobile:width<1000,
    deviceScaleFactor:width===384?2.8125:1,reducedMotion:'reduce',locale:'ru-RU',serviceWorkers:'block'});
  page.setDefaultTimeout(12000);
  page.on('pageerror',err=>report.errors.push([width,height,String(err)]));
  await page.route('**/*',r=>{
    const url=new URL(r.request().url());
    if(url.origin!==root.origin)return r.abort();
    if(previous&&substitute.has(url.pathname))return r.fulfill({body:substitute.get(url.pathname),
      contentType:url.pathname.endsWith('.css')?'text/css':'text/javascript'});
    return r.continue();
  });
  const result=[];
  try {
    await page.goto(new URL('/karty/avraam/',root).href,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#stage[data-map-state=ready]');
    await page.evaluate(()=>document.fonts.ready);
    for(let i=1;i<=19;i++){
      await page.tap(i===1?'#begin':'#next');
      await page.waitForTimeout(255);
      const frame=await snapshot(page);
      assert(frame.step.startsWith(i+' / 19'),frame.step);
      result.push(frame);
    }
    if(!previous&&width===384){
      await page.tap('#end');
      for(let i=1;i<=19;i++){
        await page.tap(i===1?'#begin':'#next');
        await page.waitForTimeout(270);
        const ids=Object.keys(targets[i-1].rows).filter(id=>targets[i-1].rows[id].hit);
        if(i===13)ids.push('sodom');
        for(const [index,id] of ids.entries()){
          if(index){
            await page.tap('#previous');
            await page.tap('#next');
            await page.waitForTimeout(300);
          }
          const pt=(await snapshot(page)).rows[id];
          if(!pt||pt.covered||pt.hit){report.errors.push([i,'inaccessible',id]);continue;}
          await page.touchscreen.tap(pt.x,pt.y);
          await page.waitForSelector('.me-panel--open .me-panel__name');
          const name=await page.textContent('.me-panel--open .me-panel__name');
          report.taps.push([i,id,name]);
          if(name!==names.get(id))report.errors.push([i,'wrong dossier',id,name]);
          await page.tap('.me-panel--open .me-panel__close');
          await page.waitForTimeout(350);
          assert.equal(await page.locator('.me-panel--open').count(),0);
        }
      }
    }
  } finally {await page.close();}
  return result;
}
async function run(){
 const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
 report.browser=browser.version();
 try{
  const c=await browser.newContext();
  report.hashes={};
  for(const path of substitute.keys()){
    const response=await c.request.get(new URL(path,root).href);
    assert(response.ok(),path);
    const bytes=await response.body(),file=(path.endsWith('.css')?'public':'')+path;
    assert.equal(sha(bytes),sha(readFileSync(file.replace(/^\//,''))),file);
    report.hashes[path]=sha(bytes);
  }
  await c.close();
  const sizes=[[384,824],[320,640],[360,800],[390,844],[412,915],[432,768],[320,568],[560,810],
      [708,481],[768,1024],[844,390],[800,360],[1024,768],[1440,900]];
  for(const [w,h] of sizes.slice(0,Number(process.env.PROFILES)||sizes.length)){
    const before=await inspect(browser,w,h,true),after=await inspect(browser,w,h,false,before);
    const row={width:w,height:h,steps:after.length,before:0,after:0,hitBefore:0,hitAfter:0,coveredBefore:0,coveredAfter:0,lost:[]};
    report.profiles.push(row);
    for(let i=0;i<after.length;i++){
      const a=before[i],b=after[i];
      assert.equal(a.travel,b.travel);
      for(const id of Object.keys(a.rows)){
        row.before++;
        if(a.rows[id].hit)row.hitBefore++;
        if(a.rows[id].covered)row.coveredBefore++;
        if(!b.rows[id])row.lost.push([i+1,id]);
      }
      for(const [id,p] of Object.entries(b.rows)){
        row.after++;
        if(p.hit)row.hitAfter++;
        if(p.covered)row.coveredAfter++;
        if(p.covered||p.hit)report.errors.push([w,h,i+1,'occlusion',id,p]);
      }
    }
    if(row.lost.length)report.errors.push([w,h,'lost',row.lost]);
    if(!after[12].rows.sodom)report.errors.push([w,h,'invisible candidate']);
    console.error(JSON.stringify(row));
  }
 }finally{await browser.close();}
}
run().catch(e=>report.errors.push(['fatal',String(e)])).finally(()=>{
  console.log(JSON.stringify(report,null,2));
  if(report.errors.length)process.exitCode=1;
});
