const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try{
  for(const [width,height] of [[320,760],[360,640],[390,844],[768,1024],[1440,900]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await page.goto(process.env.AUDIT_BASE+'/karty/avraam/',{waitUntil:'domcontentloaded'});
   await page.waitForSelector('#stage[data-map-state=ready]');
   await page.evaluate(()=>document.fonts.ready);
   await page.waitForTimeout(500);
   const report=await page.evaluate(()=>{
    const dimensions=n=>{const b=n.getBoundingClientRect();return [Math.round(b.width),Math.round(b.height)]};
    const nav=Array.from(document.querySelectorAll('#atlasNav button,#atlasNav select')).map(el=>[el.id||el.getAttribute('aria-label'),...dimensions(el)]).filter(a=>a[1]&&a[2]);
    const chips=[...document.querySelectorAll('.me-story-chip')];
    const hit=chips.map(c=>{const b=c.getBoundingClientRect();return c.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))});
    return {nav,canvas:dimensions(document.querySelector('.me-canvas')),overflow:document.documentElement.scrollWidth-innerWidth,stories:[chips.length,hit.filter(Boolean).length],zoom:dimensions(document.querySelector('[data-zoom="in"]')),markers:document.querySelectorAll('#me-markers [data-place-id]').length};
   });
   console.log(JSON.stringify({width,height,...report}));
   await page.close();
  }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
