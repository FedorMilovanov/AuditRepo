const {chromium,webkit}=require('playwright-core');
const {createServer}=require('http');
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'../atlas/dist');
const mime={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg'};
const server=createServer((req,res)=>{
 const file=path.resolve(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'')||'index.html');
 if(!file.startsWith(root+path.sep)||!fs.existsSync(file)){res.writeHead(404).end();return}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
async function sample(page,label){
 const d=await page.evaluate(()=>{
  const w=document.documentElement.clientWidth;
  const offenders=[...document.querySelectorAll('body *')].map(el=>{
   const r=el.getBoundingClientRect(),cs=getComputedStyle(el);return {el,r,cs};
  }).filter(({r})=>r.right>w+1&&r.width>0)
  .filter(({el})=>{
    let p=el.parentElement;
    while(p&&p!==document.body){const r=p.getBoundingClientRect(),s=getComputedStyle(p);if(s.overflowX!=='visible'&&r.right<=w+1)return false;p=p.parentElement}
    return true;
  }).map(({el,r,cs})=>({tag:el.tagName,id:el.id,cls:String(el.className).slice(0,96),x:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scroll:el.scrollWidth,client:el.clientWidth,over:cs.overflowX,parent:String(el.parentElement?.className||'').slice(0,80),text:(el.textContent||'').trim().slice(0,55)}))
  .sort((a,b)=>b.right-a.right).slice(0,18);
  const ancestors=[...document.querySelectorAll('body,#root,main,section,header,nav')].map(el=>({el,r:el.getBoundingClientRect(),css:getComputedStyle(el)})).filter(x=>x.el.scrollWidth>x.el.clientWidth+2).map(x=>({tag:x.el.tagName,id:x.el.id,cls:String(x.el.className).slice(0,60),scroll:x.el.scrollWidth,client:x.el.clientWidth,right:Math.round(x.r.right),over:x.css.overflowX})).slice(0,20);
  return {width:w,doc:document.documentElement.scrollWidth,offenders,ancestors}
 });
 console.log('PROBE '+label+' '+JSON.stringify(d));
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
 for(const [name,driver] of [['chromium',chromium],['webkit',webkit]]){
  const browser=await driver.launch({headless:true});
  for(const width of [320,390]){
   const ctx=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,locale:'ru-RU',reducedMotion:'reduce'});
   const page=await ctx.newPage();
   try{
    await page.goto('http://127.0.0.1:'+server.address().port+'/index.html',{waitUntil:'domcontentloaded'});
    await page.locator('h1').first().waitFor({state:'visible'});
    await page.evaluate(async()=>await document.fonts.ready);
    await sample(page,name+'-'+width+'-baseline');
    await page.getByRole('button',{name:'Открыть поиск по именам'}).click();
    await page.locator('#constellation-search-input').fill('Элохим');
    await sample(page,name+'-'+width+'-search');
    await page.evaluate(()=>document.documentElement.style.setProperty('font-size','200%','important'));
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    await sample(page,name+'-'+width+'-search-root200');
    await page.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    const result=await page.evaluate(()=>{
      const selector='h1,h2,h3,h4,h5,p,li,button,summary,input,[data-name-primary-title],[data-name-original],[data-name-translit]';
      const nodes=[...document.querySelectorAll(selector)].filter(el=>el.getBoundingClientRect().width>0);
      nodes.forEach(el=>el.style.setProperty('font-size',parseFloat(getComputedStyle(el).fontSize)*2+'px','important'));
      return nodes.length;
    });
    await sample(page,name+'-'+width+'-search-text200-'+result);
   }catch(e){console.log('ERROR '+name+' '+width+' '+String(e).slice(0,400))}
   finally{await ctx.close()}
  }
  await browser.close();
 }
 }finally{server.close()}
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
