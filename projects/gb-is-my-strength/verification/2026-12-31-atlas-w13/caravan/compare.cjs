const fs=require('node:fs'),{chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
 try{
 const p=await b.newPage({viewport:{width:1440,height:738}})
 const shots=['before-pending.png','work-pending.png']
 await p.setContent(`<!doctype html><meta charset=utf-8><style>
 body{background:#0e1c25;color:#faecd3;margin:32px;font:18px Arial}
 small{color:#e8c287;letter-spacing:3.3px;font-size:15px}
 h1{font:normal 45px/1 Georgia,serif;margin:13px 0 25px}
 main{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
 section{position:relative;height:490px;overflow:hidden}
 img{position:absolute;left:-540px;top:-190px;width:1440px}
 b{position:absolute;top:18px;left:18px;padding:8px 14px;background:#0a1c28e0;color:#ffda8b;font-size:16px;letter-spacing:1.6px}
 p{font:20px/1.3 Arial;color:#edeae4;margin:0;padding:10px 0;}
 </style><small>ПУТЬ АВРААМА　 /　 РЕЛЬЕФ</small><h1>Из долины Бекаа к Дамаску</h1>
 <main>${shots.map((f,i)=>'<section><img src="data:image/png;base64,'+fs.readFileSync(f).toString('base64')+'"><b>'+(i?'СТАЛО':'БЫЛО')+'</b></section>').join('')}
 <p>Пока загружается Ермон, виден только обзорный рельеф.</p>
 <p>Склоны видны до появления крупного плана.</p></main>`)
 await p.evaluate(()=>Promise.all([...document.images].map(im=>im.decode())))
 await p.screenshot({path:'transition.jpg',quality:94})
 }finally{await b.close()}
})()
