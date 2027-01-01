// Inputs: before/after W13 atlas-edition.js, then the unchanged panorama grids.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {chromium}=require('playwright')
const raw=f=>fs.readFileSync(f,'utf8')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 const frames=[]
 try{
 for(const [k,file] of process.argv.slice(2,4).entries()){
   const p=await b.newPage({viewport:{width:1280,height:720}})
   const source=raw(file)
   const start=source.indexOf(k?'function* makeLandscape':'function drawJourney')
   assert(start>0)
   await p.setContent('<style>canvas{display:block}</style><canvas></canvas>')
   await p.addScriptTag({content:source.slice(start,source.indexOf('function drawMapCompany('))})
   frames.push(await p.evaluate(({data,k})=>{
     const paper=document.querySelector('canvas'),probe=document.createElement('canvas')
     const ctx=probe.getContext('2d',{willReadFrequently:true})
     const sample=(scene,i)=>{
       if(k)drawJourney(paper,scene,data,passageBlend(scene,i,true),false)
       else drawJourney(paper,scene-i,data[i],i)
       ctx.drawImage(paper,0,0,probe.width,probe.height)
       return ctx.getImageData(0,0,probe.width,probe.height).data
     }
     function compare(a,b){
       let sum=0
       for(let j=0;j<a.length;j++)if(j%4!==3)sum+=Math.abs(a[j]-b[j])
       return +(sum/(a.length*.75)).toFixed(3)
     }
     const metrics=[]
     for(const [w,h] of [[1280,553],[390,191]]){
       paper.style.width=w+'px';paper.style.height=h+'px'
       probe.width=w;probe.height=h
       for(let cut=1;cut<=7;cut++){
         const a=sample(cut-1/360,cut-1)
         const b=sample(cut,cut)
         metrics.push({width:w,cut,delta:compare(a,b)})
       }
     }
     return metrics
   },{k,data:JSON.parse(raw(process.argv[4]))}))
   await p.close()
 }
 const table=frames[0].map(({width,cut,delta},i)=>({width,cut,before:delta,after:frames[1][i].delta}))
 console.log(JSON.stringify(table,null,2))
 for(const m of table)assert(m.after>0&&m.after<m.before,'transition did not improve: '+JSON.stringify(m))
 }finally{await b.close()}
})()
