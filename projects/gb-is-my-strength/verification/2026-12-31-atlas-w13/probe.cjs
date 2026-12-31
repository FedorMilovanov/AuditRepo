const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium }=require('playwright');
const root=path.resolve('dist'), dir=process.argv[2]||'evidence';
fs.mkdirSync(dir,{recursive:true});
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{
 let p = path.resolve(root, '.' + decodeURIComponent(new URL(req.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep))return res.writeHead(404).end();
 if(fs.statSync(p,{throwIfNoEntry:false})?.isDirectory())p=path.join(p,'index.html');
 if(!fs.existsSync(p))return res.writeHead(404).end();
 res.setHeader('content-type',types[path.extname(p)]||'application/octet-stream');
 fs.createReadStream(p).pipe(res);
});
const data=[];
async function audit(browser,base,width,height,reducedMotion){
 const report={width,height,reducedMotion,errors:[]};
 const page=await browser.newPage({viewport:{width,height},reducedMotion,locale:'ru-RU'});
 page.on('pageerror',e=>report.errors.push(e.message));
 page.setDefaultTimeout(4500);
 try{
 await page.route('**/*',r=>r.request().url().startsWith(base) || r.request().url().startsWith('data:') ? r.continue() : r.request().resourceType()==='image'?r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="360" height="180"><rect width="360" height="180" fill="navy"/></svg>'}):r.abort());
 await page.goto(base+'/karty/avraam/',{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForSelector('#stage[data-map-state=ready]',{timeout:14000});
 await page.evaluate(()=>document.fonts.ready);
 await page.waitForTimeout(510);
 const shot=async n=>page.screenshot({path:path.join(dir,n+'-'+width+'x'+height+'.jpg'),quality:80});
 if(reducedMotion!=='reduce')await shot('start');
 report.engine=await page.evaluate(()=>window.MapEngine.version);
 if(height<=501||width===1440){
  await page.locator('#profile').click();
  await page.waitForTimeout(200);
  report.profile=await page.locator('#cross svg').evaluate(svg=>({height:svg.clientHeight,scale:svg.getScreenCTM().d,labels:[...svg.querySelectorAll('text')].map(t=>t.textContent)}));
  await shot('profile');
  await page.keyboard.press('Escape');
 }
 if(height>=501){
  await page.selectOption('#artwork',{index:1});
  report.print=await page.evaluate(()=>{let a=document.body.dataset.art;window.dispatchEvent(new Event('beforeprint'));let b=document.body.dataset.art;window.dispatchEvent(new Event('afterprint'));return [a,b,document.body.dataset.art]});
  await page.selectOption('#artwork',{index:7});
  report.journey=[];
  for(const ctl of ['begin','next','previous']){
    await page.locator('#'+ctl).click();
    await page.waitForTimeout(880);
    report.journey.push(await page.evaluate(()=>{
      const view=document.querySelector('#stage .me-canvas').getBoundingClientRect();
      let dot=document.querySelector('[data-stop] .me-marker-dot')?.getBoundingClientRect();
      const x=Math.round(dot?.x+dot?.width/2),y=Math.round(dot?.y+dot?.height/2);
      return [document.querySelector('#stage').dataset.travel,x,y,x>=view.left&&x<view.right&&y>=view.top&&y<view.bottom];
    }));
    if(ctl==='begin')await shot('ur');
  }
  await page.locator('#end').click();
  report.end=await page.evaluate(()=>[document.getElementById('journey').hidden,document.activeElement?.id]);
  await page.selectOption('#sites','ur');
  await page.locator('.me-tab[data-tab=photos]').click();
  const btn=page.locator('.me-content article').nth(1).locator('button');
  await btn.focus();await page.keyboard.press('Enter');
  const img=page.locator('.me-content article').nth(1).locator('img');
  await img.waitFor({state:'attached'});
  report.photo=await img.evaluate(im=>[im.dataset.photoIndex,document.activeElement?.tagName,document.activeElement?.contains(im)&&document.activeElement?.tagName==='BUTTON']);
  if(report.photo[2]){
    for (const key of ['Enter','Space']){
     await page.keyboard.press(key);
     const modal=page.locator('.me-photo-modal--open .me-photo-modal__img');
     await modal.waitFor();
     report[key]=[(await modal.getAttribute('src'))===(await img.getAttribute('data-src'))];
     await page.keyboard.press('Escape');
     await page.waitForTimeout(260);
     report[key].push(await btn.evaluate(b=>document.activeElement===b));
    }
  }
 }
 }catch(e){report.fail=e.message.slice(0,200);await page.screenshot({path:path.join(dir,'failed-'+width+'-'+height+'.jpg')}).catch(()=>{})}
 finally{data.push(report);console.log(JSON.stringify(report));fs.writeFileSync(path.join(dir,'result.json'),JSON.stringify(data,null,2));await page.close()}
}
server.listen(0,'127.0.0.1',async()=>{
 const base='http://127.0.0.1:'+server.address().port;
 let browser;
 try{
 browser=await chromium.launch();
 for(const [w,h,m] of [[390,844],[320,760],[568,320],[667,375],[390,499],[390,500],[390,501],[1440,900],[390,844,1],[320,760,1],[1440,900,1]])await audit(browser,base,w,h,m?'reduce':'no-preference');
 }catch(e){console.error(e);process.exitCode=1}
 finally{await browser?.close();server.close()}
});
