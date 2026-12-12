from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="no-preference")
  p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'Abraham.html').resolve().as_uri())
  p.set_default_timeout(6000)
  p.evaluate('document.fonts.ready');p.wait_for_timeout(800)
  p.evaluate('map.flyTo(680,937,396,0)');p.wait_for_timeout(550)
  widths=[]
  for t in range(5):
   if t:p.click('[data-zoom=out]');p.wait_for_timeout(550)
   widths.append(p.evaluate("""document.querySelector('.etch[data-site=shechem]').getBoundingClientRect().width"""))
  print(w,'Shechem',widths)
  p.evaluate("window.originalMarker=main.querySelector('#me-markers [data-place-id=ur]')")
  for trial in range(2):
   p.select_option('#area',index=2);p.wait_for_timeout(920)
   result=p.evaluate("""()=>new Promise(resolve=>{
    let before={},last='',jump=0,n=0,motion=0
    const start=performance.now()
    area.selectedIndex=1;area.dispatchEvent(new Event('change'))
    function frame(t){
     const key=camera.getAttribute('viewBox'),m=camera.getScreenCTM(),pos={}
     if(last&&key!==last)motion++
     for(const b of document.querySelectorAll('.etch:not([hidden])')){
      const id=b.dataset.site,q=data.places.find(a=>a.id===id),r=b.getBoundingClientRect()
      const x=r.x+r.width/2-m.a*q.x-m.e,y=r.y+r.height/2-m.d*q.y-m.f
      if(last===key&&before[id])jump=Math.max(jump,Math.hypot(x-before[id][0],y-before[id][1]))
      pos[id]=[x,y]
     }
     before=pos;last=key;n++
     if(t-start<1450)requestAnimationFrame(frame);else resolve([n,motion,jump])
    }
    requestAnimationFrame(frame)
   })""")
   print(w,trial,'frames changes jump',result)
   if len(sys.argv)==1:assert result[2]<1 and result[1]>0
  if len(sys.argv)==1:assert all(a>b>0 for a,b in zip(widths,widths[1:]))
  if len(sys.argv)==1:
   assert p.evaluate("originalMarker && originalMarker===main.querySelector('#me-markers [data-place-id=ur]')")
   p.evaluate("map.setStory(data.stories[1].id)")
   assert p.evaluate("main.dataset.activeStory===data.stories[1].id")
   p.select_option('#area',index=2)
   assert p.evaluate("main.dataset.activeStory==='main'")
  p.close()
