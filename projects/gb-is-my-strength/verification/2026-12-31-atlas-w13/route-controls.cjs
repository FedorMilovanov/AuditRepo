/**
 * Run against a local, complete GB dist server. Set AUDIT_BASE to its URL.
 * Outputs one compact record, with failures attributed to viewport and action.
 */
const {chromium} = require('playwright');
const {readFileSync} = require('node:fs');
const {createHash} = require('node:crypto');
const {join} = require('node:path');
const assert = require('node:assert/strict');

const base = new URL(process.env.AUDIT_BASE || 'http://127.0.0.1:8090');
assert(['127.0.0.1','localhost','[::1]'].includes(base.hostname));
const widths = [320,360,375,390,400,415,480,481,520,560,561,600,601,640,667,700,701,707,708,750,768,844,850,851,900,960,961,1024,1159,1160,1200,1280,1440];
const heights = [320,375,420,421,480,481,500,570,640,641,730,844,966];
const route = '/karty/avraam/';
const packagePath = 'public/karty/avraam/atlas-w13';
const inventory = JSON.parse(readFileSync(join(packagePath,'integrity.json')));
const data = JSON.parse(readFileSync(join(packagePath,Object.keys(inventory).find(f=>f.startsWith('route-')))));
const report = {head:process.env.HEAD_SHA || 'local', route, widths, heights, browser:null,
  hashes:{}, windows:0, steps:0, markerClicks:0, regionalReadings:0, colors:[], errors:[]};
const expectedNames = new Map(data.places.map(p=>[p.id,p.name]));
const dimensions = [[390,844],[320,760],[768,1024],[1366,768],[844,390],[568,320],[320,320],[561,481],[1160,730]];
const measure =
() => {
 const by=s=>document.querySelector(s), rect=n=>n.getBoundingClientRect();
 const names=['#atlasNav','.map-search-rail','.me-search','.me-stories','.me-theme-btn','#ruler','#reader','#overviewTitle','.me-zoom','.me-layers','#restoreFrame','#journey','#compare','footer','#chapters','#versions','#finder'];
 const usable=n=>n&&n.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})&&rect(n).width>0&&rect(n).height>0;
 const readings=[],issues=[],rows={},nodes=[];
 for (const name of names) {
  const n=by(name); if(!usable(n))continue;
  const r=rect(n);
  rows[name]=[r.x,r.y,r.width,r.height].map(Math.round);
  if(name==='#atlasNav')continue;
  if(r.top<-.5||r.bottom>innerHeight+.5||r.left<-.5||r.right>innerWidth+.5)issues.push([name,'bounds']);
  if(name==='#ruler'&&n.closest('#rail')&&r.bottom>rect(by('#rail')).bottom+.5)issues.push([name,'clipped']);
  for(const [prev,b] of nodes){
   const w=Math.min(r.right,b.right)-Math.max(r.left,b.left), h=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
   if(w>1&&h>1)issues.push([name,prev,Math.round(w*h)]);
  }
  nodes.push([name,r]);
 }
 for(const n of document.querySelectorAll('#atlasNav button,#atlasNav select,.map-search-rail>*,:is(#reader,#journey,#chapters) button,.me-zoom button,.me-theme-btn,.me-search,#restoreFrame,#compare select,#compare button,#versions,#finder,.me-layers__summary')) {
  if(!usable(n))continue;
  const r=rect(n),mid=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
  if(!n.contains(mid)||r.width<43.9||r.height<43.9)issues.push([n.id||n.className||n.getAttribute('aria-label')||n.textContent.slice(0,20),'hit',Math.round(r.width),Math.round(r.height)]);
 }
 const nav=[...document.querySelectorAll('#atlasNav button,#atlasNav select')].map(n=>[n.id,Math.round(rect(n).width),n.scrollWidth-n.clientWidth]);
 const t=by('#overviewTitle'),track=by('.me-stories');
 if(usable(t)) {
   const ink=getComputedStyle(t).color,base=getComputedStyle(by('.me-canvas')).backgroundColor;
   const lum=v=>v.match(/[\d.]+/g).slice(0,3).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0)
   const a=lum(ink),b=lum(base),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
   if(ratio<4.5)issues.push(['#overviewTitle','contrast',ratio.toFixed(2)]);
   readings.push({ink,base,ratio})
 }
 if(usable(track)&&track.clientWidth<64)issues.push(['stories','clipped',track.clientWidth]);
 if(!usable(track)&&!by('#stage').dataset.travel&&by('#compare').hidden)issues.push(['stories','hidden'])
 return {rows,issues,nav,readings,stage:[by('#stage').clientWidth,by('#stage').clientHeight],body:[document.documentElement.scrollWidth,document.documentElement.scrollHeight]};
}
;
async function audit() {
  const executablePath = process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined;
  const browser = await chromium.launch({executablePath});
  report.browser=browser.version();
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',locale:'ru-RU',serviceWorkers:'block'});
    page.setDefaultTimeout(15000);
    page.on('pageerror', e => report.errors.push(['page',e.message]));
    await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
    for(const path of ['/karty/_engine/map-engine.js','/karty/avraam/atlas-edition.js',route+'atlas-w13/integrity.json']){
      const res=await page.request.get(new URL(path,base).href);
      assert(res.ok(),path);
      const bytes=await res.body();
      assert.deepEqual(bytes,readFileSync((path.endsWith('.json')?'public':'.')+path));
      report.hashes[path]=createHash('sha256').update(bytes).digest('hex');
    }
    await page.goto(new URL(route,base).href,{waitUntil:'domcontentloaded'});
    await page.waitForSelector('#stage[data-map-state=ready]');
    await page.evaluate(()=>document.fonts.ready);
    const settle=()=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))));
    const problem=(w,h,action,...args)=>report.errors.push([w,h,action,...args]);
    for (const phase of ['initial','journey']){
      if(phase==='journey'){
        await page.setViewportSize({width:390,height:844});
        await page.click('#begin');
      }
      for(const height of heights)for(const width of widths){
        await page.setViewportSize({width,height});
        await settle();
        const m=await page.evaluate(measure);
        if(phase==='initial' && (m.nav.length!==7 || m.nav.some(row=>row[2]>1)))problem(width,height,phase,'nav',m.nav);
        if(!m.rows['#ruler']||m.body[0]>width||m.issues.length)problem(width,height,phase,m.issues);
        report.windows++;
      }
    }
    await page.click('#end');
    await page.setViewportSize({width:390,height:844});
    await page.selectOption('#area',{index:0});
    await page.waitForTimeout(300);
    for(let i=0;i<8;i++){
      await page.selectOption('#artwork',{index:i});
      const m=await page.evaluate(measure);
      if(!m.readings.length||m.issues.length)problem(390,844,'artwork',i,m.issues);
      report.colors.push([i,m.readings[0]?.ratio]);
    }
    for(const [width,height] of dimensions){
      await page.setViewportSize({width,height});
      for(let step=1;step<=19;step++){
        await page.click(step===1?'#begin':'#next');
        await page.waitForTimeout(175);
        const info=await page.evaluate(()=>{
          const b=document.querySelector('[data-stop] .me-marker-dot')?.getBoundingClientRect();
          const stage=document.querySelector('#stage'), rect=stage.getBoundingClientRect();
          const x=b?.x+b?.width/2,y=b?.y+b?.height/2;
          const ref=document.querySelector('#stepRef').textContent;
          return {ref,id:stage.dataset.travel,x,y,inside:b&&x>=rect.left&&x<rect.right&&y>=rect.top&&y<rect.bottom};
        });
        const m=await page.evaluate(measure);
        if(!info.ref.startsWith(step+' / 19')||m.issues.length)problem(width,height,step,info,m.issues);
        report.steps++;
        if(['negev','egypt','hovah'].includes(info.id))continue;
        if(!info.inside){problem(width,height,step,'reference outside frame',info);continue;}
        // Transparent hit circles overlap. Inspect the opened dossier rather than the top DOM circle.
        await page.mouse.click(info.x,info.y);
        await page.waitForTimeout(140);
        const name=await page.evaluate(()=>document.querySelector('.me-panel--open .me-panel__name')?.textContent);
        if(!name||name!==expectedNames.get(info.id))problem(width,height,step,info.id,name);
        report.markerClicks++;
        await page.keyboard.press('Escape');
        await page.waitForTimeout(100);
      }
      await page.click('#end');
      if(await page.evaluate(()=>document.activeElement?.id!=='begin'))problem(width,height,'journey focus');
      await page.selectOption('#sites','versions');
      for(const [id,index] of [['ur',3],['sodom',0],['sodom',2],['zoar',1],['zoar',2]]){
        await page.selectOption('#target',id);
        await page.selectOption('#reading',{index});
        await page.waitForTimeout(125);
        const m=await page.evaluate(measure);
        const label=await page.innerText('#citation');
        if(!label.includes('ориентир в области')||/25\s*км/u.test(label)||m.issues.length)
          problem(width,height,'regional reading',id,index,m.issues,label);
        report.regionalReadings++;
      }
      await page.click('#leave');
      if(await page.evaluate(()=>document.activeElement?.id!=='sites'))problem(width,height,'comparison focus');
    }
  } finally { await browser.close(); }
}
audit().catch(e=>report.errors.push(['fatal',String(e)])).finally(()=>{
  console.log(JSON.stringify(report,null,2));
  if(report.errors.length)process.exitCode=1;
});
