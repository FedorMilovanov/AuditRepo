from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="no-preference")
  p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'Abraham.html').resolve().as_uri())
  p.evaluate("document.fonts.ready");p.wait_for_timeout(800)
  for case in ['begin','next','rapid']:
   if case=='rapid':p.select_option('#area',index=2);p.wait_for_timeout(950)
   result=p.evaluate("""key=>new Promise(resolve=>{
    let n=0,samples=0,max=0,stale=0,last=null
    const start=performance.now()
    if(key==='rapid'){
      for(const [i,z] of ['in','in','out','out','in'].entries())setTimeout(()=>main.querySelector('[data-zoom='+z+']').click(),i*95)
    }else document.getElementById(key).click()
    function frame(t){
     const m=camera.getScreenCTM(),box=main.getBoundingClientRect()
     for(const b of document.querySelectorAll('.etch:not([hidden])')){
      const q=data.places.find(a=>a.id===b.dataset.site),r=b.getBoundingClientRect()
      if(r.right<box.left||r.left>box.right||r.bottom<box.top||r.top>box.bottom)continue
      const x=r.x+r.width/2-m.a*q.x-m.e,y=r.y+r.height/2-m.d*q.y-m.f
      samples++;max=Math.max(max,Math.hypot(x,y))
     }
     n++
     if(t-start<1200)requestAnimationFrame(frame);else resolve([n,samples,max])
    }
    requestAnimationFrame(frame)
   })""",case)
   print(w,case,'frames samples maxOffset',result)
   if len(sys.argv)==1:assert result[2]<=(133 if w>600 else 97) and result[1]>0
  p.close()
