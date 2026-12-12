"""Measure rendered strokes, including transforms, independently of placement math."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.evaluate("document.fonts.ready")
  p.wait_for_timeout(800)
  for region in [-1,1,2,0]:
   if region>=0:p.select_option('#area',index=region);p.wait_for_timeout(720)
   count,bad=p.evaluate("""()=>{
    const visible=x=>x.checkVisibility({opacityProperty:true,visibilityProperty:true})&&!x.closest('[data-label-declutter=hidden],[data-me-layer-hidden="1"]')
    const boxes=[...document.querySelectorAll('.me-place-label,#me-waypoints text,.geo,.script')].filter(visible).map(x=>[x.textContent,x.getBoundingClientRect()])
    const lines=[...document.querySelectorAll('#illuminations>svg>path:nth-child(even)')]
    const errors=[]
    for(const s of lines){
     const m=s.getScreenCTM()
     for(let t=0;t<s.getTotalLength();t+=.5){
      const {x,y}=s.getPointAtLength(t).matrixTransform(m)
      const collision=boxes.find(([name,r])=>x>r.left&&x<r.right&&y>r.top&&y<r.bottom)
      if(collision){errors.push(collision[0]);break}
     }
    }
    return [lines.length,errors]
   }""")
   print(w,region,count,bad)
   assert not bad
  p.close()
