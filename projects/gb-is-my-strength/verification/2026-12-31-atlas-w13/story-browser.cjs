'use strict';
// node story-browser.cjs /path/to/gb-is-my-strength
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');
const root = path.resolve(process.argv[2] || '.');
const source = name => fs.readFileSync(path.join(root,name),'utf8');
const {chromium} = process.env.PW_MODULE ? require(process.env.PW_MODULE) :
  require(require.resolve('playwright',{paths:[root]}));
(async()=>{
 const options=process.env.CHROMIUM ? {executablePath:process.env.CHROMIUM,
   args:['--disable-gpu','--disable-gpu-compositing','--num-raster-threads=1','--no-sandbox','--disable-dev-shm-usage']} : {};
 const browser=await chromium.launch(options);
 const events=[];
 try{
 for(const [map,story,id] of [['avraam','lot','bethel'],['melachim','judah','jerusalem_kings']]){
  const page=await browser.newPage({viewport:{width:1280,height:800},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(String(e)));
  await page.route('**/*',r=>r.request().resourceType()==='document' ?
    r.fulfill({contentType:'text/html',body:'<main id="stage" style="position:fixed;inset:0"></main>'}) : r.abort());
  await page.goto('http://127.0.0.1/karty/'+map+'/');
  await page.addScriptTag({content:source('karty/_engine/map-engine.js')});
  if(map==='avraam')await page.addScriptTag({content:source('karty/avraam/atlas-edition.js')});
  const route=JSON.parse(source(map==='avraam'?'public/karty/avraam/atlas-w13/route-befe35f89de6b1ee.json':'karty/melachim/route.json'));
  await page.evaluate(({route,story})=>{
    const ed=window.abrahamAtlasEdition;
    if(ed)ed.mapOptions(route,{study:{corpus:{}}});
    window.mapInstance=window.MapEngine.createMap(document.querySelector('#stage'),route,{showIntro:false,photoLoading:'on-demand'});
    window.mapInstance.setStory(story);
  },{route,story});
  for(const mode of ['timeline','dot','tour','main']){
    const result = await page.evaluate(({mode,id})=>{
      const instance=window.mapInstance;
      if(mode==='timeline') document.querySelectorAll('.me-timeline__item')[3].click();
      if(mode==='dot')document.querySelector('.me-stage-dot[data-stage="3"]').click();
      if(mode==='tour'){instance.startTour();instance.stopTour()}
      if(mode==='main'){instance.setStory('main');instance.open(id)}
      const panel=document.querySelector('.me-panel--open');
      const stage=panel?.querySelector('.me-panel__stage')?.textContent;
      const place=new URL(location.href).searchParams.get('place');
      const active=Array.from(document.querySelectorAll('.me-timeline__item')).findIndex(t=>t.classList.contains('me-timeline__item--active'));
      instance.close();
      return {place,stage,active};
    },{mode,id});
    assert.equal(result.place,id,map+' '+mode);
    assert.equal(result.active,mode==='main'?1:3,map+' '+mode);
    assert.ok(result.stage.startsWith(mode==='main'?'Этап 2':'Этап 4'));
    events.push({map,story:mode==='main'?'main':story,mode,...result});
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 } finally {await browser.close()}
 console.log(JSON.stringify(events,null,2));
})().catch(err=>{console.error(err);process.exitCode=1});
