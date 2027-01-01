// Render the same illustration as the reader, without inventing motion on the map.
// Requires Playwright and ffmpeg on PATH. The HTML does not depend on this clip.
const {chromium}=require('playwright')
const {spawn}=require('node:child_process')
const path=require('node:path')
const {once}=require('node:events')
const env=process.env.CHROMIUM ? {executablePath:path.resolve(process.env.CHROMIUM)} : {}
;(async()=>{
 const b=await chromium.launch({...env,args:['--disable-gpu']})
 try {
  const page=await b.newPage({viewport:{width:800,height:240},deviceScaleFactor:2})
  await page.setContent('<style>*{margin:0}canvas{display:block;width:800px;height:240px}</style><canvas id="sheet"></canvas>')
  await page.addScriptTag({path:path.join(__dirname,'moreh.js')})
  const video=spawn('ffmpeg',['-hide_banner','-loglevel','error','-nostdin','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','pipe:0','-an','-vcodec','libx264','-preset','fast','-threads','2','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',process.argv[2]||'GB-Avraam-Motion.mp4'],{stdio:['pipe','ignore','inherit']})
  const done=once(video,'exit')
  try {
   for(let f=0;f<378;f++){
    const jpg=await page.evaluate(t=>{
     const paper=document.querySelector('#sheet')
     drawMoreh(paper,t)
     if(paper.width!==1600||paper.height!==480)throw new Error('Bad dimensions')
     return paper.toDataURL('image/jpeg',.965).split(',')[1]
    },Math.max(0,Math.min(1,(f-9)/336)))
    if(!video.stdin.write(Buffer.from(jpg,'base64')))await once(video.stdin,'drain')
   }
  }finally{video.stdin.end()}
  if((await done)[0]!==0)throw Error('ffmpeg did not finish')
 }finally{await b.close()}
})().catch(err=>{console.error(err.message);process.exitCode=1})
