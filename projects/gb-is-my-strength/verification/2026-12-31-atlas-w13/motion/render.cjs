const fs=require('node:fs'),path=require('node:path')
const {chromium}=require('playwright')
const {spawn}=require('node:child_process'),{once}=require('node:events')
const grids=JSON.parse(fs.readFileSync(process.argv[2]))
const file=process.argv[3],fps=30,n=12*fps
const pkg=path.resolve(process.argv[4],'public/karty/avraam/atlas-w13')
const fonts=fs.readFileSync(path.join(pkg,fs.readdirSync(pkg).find(f=>f.endsWith('.css'))),'utf-8').match(/@font-face\s*\{[^}]+\}/g).join('\n')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:['--disable-gpu']})
 const enc=spawn('ffmpeg',['-hide_banner','-nostats','-loglevel','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','pipe:0','-an','-vf','scale=out_color_matrix=bt709:in_range=pc:out_range=tv','-vcodec','libx264','-preset','veryfast','-threads','3','-crf','18','-pix_fmt','yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709','-movflags','+faststart',file],{stdio:['pipe','ignore','inherit']})
 const end=once(enc,'exit')
 try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 await p.setContent('<style>'+fonts+' body{margin:0}#scene{width:1280px;height:553px}</style><canvas id="scene"></canvas><canvas id="film" width="1280" height="720"></canvas>')
 const edition=fs.readFileSync(path.join(process.argv[4],'karty/avraam/atlas-edition.js'),'utf8')
 await p.addScriptTag({content:edition.slice(edition.indexOf('function* makeLandscape'),edition.indexOf('function drawMapCompany('))})
 const chapters=edition.split('const leaves=')[1].split('const links=')[0]
 await p.addScriptTag({content:'window.leaves='+chapters.trim()})
 await p.evaluate(async arr=>{
   await Promise.all([document.fonts.load('600 40px alegreya','Путь Авраама'),document.fonts.load('400 24px alegreya','Ур и Евфрат'),document.fonts.load('400 18px pt-sans','БЫТИЕ 12:31')])
   const c=film.getContext('2d',{alpha:false}),width=1280
   function text(s,x,y,font,col){c.font=font;c.fillStyle=col;c.fillText(s,x,y)}
   window.render=(i,t)=>{
     const [id,short,title,ref,place,story]=leaves[i]
     const blend=passageBlend(i+t,i,true)
     drawJourney(scene,i+t,arr,blend,true)
     c.fillStyle='#0e1c25';c.fillRect(0,0,width,720)
     c.drawImage(scene,0,0,width,553)
     const grad=c.createLinearGradient(0,0,0,87)
     grad.addColorStop(0,'#0e1c25d0');grad.addColorStop(1,'#0e1c2500')
     c.fillStyle=grad;c.fillRect(0,0,width,87)
     c.fillStyle='#d5a35b';c.fillRect(44,59,38,2)
     const fade=Math.min(1,Math.min(i>0?t/.038:1,i<7?(1-t)/.038:1))
     c.globalAlpha=fade*fade*(3-2*fade)
     c.letterSpacing='2.5px'
     text('ПУТЬ АВРААМА     /     0'+(i+1)+'   —   08',44,42,'400 18px pt-sans','#fae6be')
     c.letterSpacing='1.5px';c.textAlign='right'
     text(place.toUpperCase(),1235,42,'400 18px pt-sans','#fff0d4')
     c.textAlign='left'
     text(ref.toUpperCase(),46,597,'400 18px pt-sans','#ebba76')
     c.letterSpacing='0px'
     text(title,44,647,'600 43px alegreya','#ffefd2')
     text('Художественная панорама',46,686,'400 17px pt-sans','#a6b8bf')
     c.fillStyle='#725e42';c.fillRect(410,587,1,92)
     c.font='400 25px alegreya'
     const lines=['']
     for(const word of story.split(' ')){
       const line=lines[lines.length-1],s=(line?line+' ':'')+word
       if(c.measureText(s).width>770)lines.push(word)
       else lines[lines.length-1]=s
     }
     if(lines.length>4)throw Error('wrap')
     lines.forEach((s,j)=>text(s,450,639+32*(j-(lines.length-1)/2),'400 25px alegreya','#f5eee2'))
     c.globalAlpha=1
     for(let k=0;k<8;k++){
       c.fillStyle='#455461';c.fillRect(0+k*160,716,158,4)
       c.fillStyle='#edbd70';c.fillRect(k*160,716,k<i?158:k>i?0:158*t,4)
     }
     return film.toDataURL('image/jpeg',.945).split(',')[1]
   }
 },grids)
 for(let i=0;i<8;i++){
   for(let j=0;j<n;j++){
     const bytes=Buffer.from(await p.evaluate(([i,t])=>render(i,t),[i,i===7&&j===n-1?1:j/n]),'base64')
     if(j===0||j===n-1||j===169||j===n-12||j===n-6)fs.writeFileSync('plate-'+i+'-'+j+'.jpg',bytes)
     if(!enc.stdin.write(bytes))await once(enc.stdin,'drain')
   }
   console.log(i+1,'of 8')
 }
 }finally{enc.stdin.end();await b.close()}
 const [code]=await end
 if(code!==0)throw Error('encode '+code)
})()
