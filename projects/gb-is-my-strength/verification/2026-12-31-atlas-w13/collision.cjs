const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch();
 try{
 for(const [width,height]of [[320,800],[321,800],[340,800],[350,800],[360,740],[360,800],[1024,768]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  await page.goto(process.env.AUDIT_BASE+'/karty/avraam/',{waitUntil:'domcontentloaded'});
  await page.waitForSelector('#stage[data-map-state=ready]');
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(600);
  if(width<700){await page.selectOption('#area',{index:0});await page.waitForTimeout(300)}
  const data=await page.evaluate(()=>{
   const labels=[...document.querySelectorAll('svg text')].filter(n=>['Урук','Ниппур','Вавилон'].includes(n.textContent));
   return labels.map(n=>{
    const g=n.closest('g'),r=n.getBoundingClientRect();
    return {name:n.textContent,box:[r.x,r.y,r.width,r.height].map(Math.round),decision:g.dataset.labelDeclutter,opacity:getComputedStyle(n).opacity,visible:n.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})};
   })
  });
  console.log(JSON.stringify({width,height,data}));
  await page.close();
 }
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
