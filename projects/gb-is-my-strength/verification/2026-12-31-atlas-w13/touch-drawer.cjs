// Run from the GB root against a local dist server with AUDIT_BASE set.
const { chromium } = require('playwright');
const { readFileSync } = require('node:fs');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');

async function run() {
  const base = new URL(process.env.AUDIT_BASE || 'http://127.0.0.1:8090');
  assert(['127.0.0.1','localhost','[::1]'].includes(base.hostname));
  const root = 'public/karty/avraam/atlas-w13/';
  const inventory = JSON.parse(readFileSync(root+'integrity.json'));
  const route = JSON.parse(readFileSync(root+Object.keys(inventory).find(n=>n.startsWith('route-'))));
  const names = new Map(route.places.map(place => [place.id, place.name]));
  const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || undefined});
  const result = {head:process.env.HEAD_SHA, browser:browser.version(), runs:[], errors:[]};
  try {
    for (const [width,height,deviceScaleFactor,colorScheme] of [
      [384,824,2.8125,'dark'], [412,915,2.625,'light'], [768,1024,2,'dark']
    ]) {
      const row = {width,height,deviceScaleFactor,colorScheme,steps:0,turns:0,taps:0,frames:0,escape:0,closeButton:0};
      result.runs.push(row);
      const page = await browser.newPage({viewport:{width,height}, deviceScaleFactor, colorScheme,
        hasTouch:true,isMobile:true,reducedMotion:'no-preference',locale:'ru-RU',serviceWorkers:'block'});
      page.setDefaultTimeout(7500);
      page.on('pageerror', e => result.errors.push([width,'page',e.message]));
      await page.route('**/*',r=>new URL(r.request().url()).origin===base.origin?r.continue():r.abort());
      const engine = await page.request.get(new URL('/karty/_engine/map-engine.js',base).href);
      assert(engine.ok());
      const bytes = await engine.body();
      assert.deepEqual(bytes,readFileSync('karty/_engine/map-engine.js'));
      result.engine = createHash('sha256').update(bytes).digest('hex');
      await page.goto(new URL('/karty/avraam/',base).href,{waitUntil:'domcontentloaded'});
      await page.waitForSelector('#stage[data-map-state=ready]');
      await page.evaluate(() => document.fonts.ready);
      await page.evaluate(() => {
        const container = document.getElementById('stage');
        container.addEventListener('scroll', () => {
          if (container.scrollTop || container.scrollLeft) container.dataset.testDrift = [container.scrollLeft,container.scrollTop].join(',');
        });
      });
      const measure = async (step,phase) => {
        const status = await page.evaluate(() => {
          const stage=document.querySelector('#stage'), r=stage.getBoundingClientRect();
          const canvas=stage.querySelector('.me-canvas').getBoundingClientRect();
          const search=stage.querySelector('.me-search').getBoundingClientRect();
          return [stage.scrollTop,stage.scrollLeft,Math.round(canvas.top-r.top),Math.round(canvas.bottom-r.bottom),
            search.top<r.top,document.documentElement.scrollWidth>innerWidth,stage.dataset.testDrift];
        });
        row.frames++;
        if(status.some(Boolean))result.errors.push([width,step,phase,status]);
      };
      for(let step=1;step<=19;step++){
        if([4,13,16].includes(step)){await page.setViewportSize({width:height,height:width});row.turns++;}
        if([9,14,18].includes(step)){await page.setViewportSize({width,height});row.turns++;}
        await page.tap(step===1?'#begin':'#next');
        await page.waitForTimeout(730);
        await measure(step,'route');
        assert((await page.innerText('#stepRef')).startsWith(step+' / 19'));
        row.steps++;
        const point=await page.evaluate(()=>{
          const r=document.querySelector('[data-stop] .me-marker-dot')?.getBoundingClientRect();
          return {id:document.querySelector('#stage').dataset.travel,x:r?.x+r?.width/2,y:r?.y+r?.height/2};
        });
        if(['negev','egypt','hovah'].includes(point.id))continue;
        await page.touchscreen.tap(point.x,point.y);
        await page.waitForSelector('.me-panel--open .me-panel__name');
        await page.waitForTimeout(440);
        await measure(step,'open');
        const name=await page.textContent('.me-panel--open .me-panel__name');
        if(name!==names.get(point.id))result.errors.push([width,step,point.id,name]);
        row.taps++;
        if(row.taps%2===1){
          await page.tap('.me-panel--open .me-panel__close');
          row.closeButton++;
        }else{
          await page.keyboard.press('Escape');
          row.escape++;
        }
        await page.waitForTimeout(435);
        await measure(step,'return');
        assert.equal(await page.locator('.me-panel--open').count(),0);
      }
      await page.tap('#end');
      assert.equal(await page.evaluate(()=>document.activeElement?.id),'begin');
      await page.close();
    }
  } catch(e) { result.errors.push(['fatal',String(e)]); }
  finally {await browser.close();}
  console.log(JSON.stringify(result,null,2));
  if(result.errors.length)process.exitCode=1;
}
run().catch(e=>{console.error(e);process.exitCode=1;});
