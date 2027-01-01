'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const [before,after]=process.argv.slice(2).map(p=>path.resolve(p));
const {chromium}=require(require.resolve('playwright',{paths:[after]}));
const report={routes:[],errors:[]};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:['--disable-gpu','--num-raster-threads=1','--disable-dev-shm-usage']});
 report.browser=b.version();
 try{
 const inputs=require(path.join(after,'scripts/lib/atlas-sheet-inputs.js'));
 const slugs=fs.readdirSync(path.join(after,'karty')).filter(n=>fs.existsSync(path.join(after,'karty',n,'route.json')));
 const data=slugs.map(slug=>({slug,route:inputs.loadSheetInputs(slug).route}));
 const observed=[];
 for(const root of [before,after]){
  const p=await b.newPage({viewport:{width:1366,height:850},reducedMotion:'reduce',offline:true});
  p.on('pageerror',e=>report.errors.push(e.message));
  await p.setContent('<!DOCTYPE html><body style="margin:0"><div id="map" style="height:850px;width:1366px"></div>');
  await p.evaluate(()=>{window.history.replaceState=()=>{};});
  await p.addScriptTag({path:path.join(root,'karty/_engine/map-engine.js')});
  const snapshots=[];
  for(const {slug,route} of data){
   const snapshot=await p.evaluate(({slug,route})=>{
    const host=document.getElementById('map');host.replaceChildren();
    const m=window.MapEngine.createMap(host,route,{showIntro:false,showCompass:false});
    const pick=(sel,attr)=>[...host.querySelectorAll(sel)].map(n=>n.getAttribute(attr));
    const s={slug,paths:pick('#me-paths .me-route-main','d'),points:pick('#me-markers [data-place-id]','data-place-id'),
      areas:pick('#me-regions [role="button"]','data-place-id'),invalid:!!host.querySelector('[d*="NaN"],[transform*="NaN"]')};
    m.destroy();
    return s;
   },{slug,route});
   snapshots.push(snapshot);
  }
  await p.close();observed.push(snapshots);
 }
 for(let i=0;i<slugs.length;i++){
   const a=observed[0][i],z=observed[1][i],slug=slugs[i];
   const same=JSON.stringify(a)===JSON.stringify(z);
   const counts=o=>({paths:o.paths.length,points:o.points.length,areas:o.areas.length,invalid:o.invalid});
   report.routes.push({slug,same,before:counts(a),after:counts(z)});
   if(slug!=='shvatim'&&!same)report.errors.push('diff '+slug);
   if(slug==='shvatim'){assert.equal(z.areas.length,13);assert.equal(z.points.length,5);assert.equal(z.paths.length,0)}
   assert(!z.invalid);
 }
 console.log(JSON.stringify(report,null,2));
 assert.equal(report.routes.length,11);assert.deepEqual(report.errors,[]);
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
