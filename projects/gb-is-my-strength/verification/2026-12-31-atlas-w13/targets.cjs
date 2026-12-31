const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try{
 const page=await browser.newPage({viewport:{width:360,height:640},reducedMotion:'reduce'});
 await page.goto(process.env.AUDIT_BASE+'/karty/avraam/',{waitUntil:'domcontentloaded'});
 await page.waitForSelector('#stage[data-map-state=ready]',{timeout:45000});
 await page.evaluate(()=>document.fonts.ready);
  const all=[];
  for(const height of [320,375,480,481,844])for(const width of [320,340,360,375,390,410,460,480,481,520,560,561,600,640,667,700,701,707,708,720,740,768,800,844,850,851,900,960,961,980,1024,1100,1159,1160,1180,1200,1280,1440]){
   await page.setViewportSize({width,height});
   const issues=await page.evaluate(()=>{
    const z=[];if(document.querySelectorAll('#atlasNav button,#atlasNav select').length!==7)z.push('control count');
    if(document.documentElement.scrollWidth>innerWidth)z.push('horizontal overflow');
    for(const n of document.querySelectorAll('#atlasNav button,#atlasNav select')){
     const r=n.getBoundingClientRect();
     if(!r.width||!r.height){z.push(n.id+':hidden');continue;}
     if(r.width<43.99||r.height<43.99||!n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))z.push(n.id+':'+r.width.toFixed(1)+'x'+r.height);
    }
    return z;
   });
   if(issues.length)all.push([width,height,issues]);
  }
  console.log(JSON.stringify({issues:all.length,examples:all.slice(0,5)}));
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
