from playwright.sync_api import sync_playwright
from pathlib import Path
import os,sys
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(844,390),(1024,768),(1280,720)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'Abraham.html').resolve().as_uri())
  p.set_default_timeout(3000)
  p.evaluate('document.fonts.ready');p.wait_for_timeout(500)
  bar="""()=>{let e=document.querySelector('#ruler i'),r=e.getBoundingClientRect();return [r.width,r.height,r.y,r.bottom,parseFloat(e.style.width)]}"""
  dims=p.evaluate(bar)
  print(w,'scale',dims)
  if len(sys.argv)==1:assert abs(dims[0]-dims[4])<.1 and dims[1]>0 and dims[2]>=0 and dims[3]<=h
  if w in [390,1440]:
   for mode in ['journey','compare']:
    if mode=='journey':p.click('#begin');p.click('#next')
    else:p.select_option('#sites','versions');p.select_option('#reading',index=1)
    p.wait_for_timeout(500)
    state="""()=>[current,!journey.hidden,!tray.hidden,reading.selectedIndex,overlay.children.length,area.selectedIndex,main.dataset.activeStory,map.layers]"""
    before=p.evaluate(state)
    p.click('#museum');p.click('#cabinet button:first-child');p.click('#reveal');p.wait_for_timeout(340)
    p.click('#restoreFrame');p.keyboard.press('Escape');p.wait_for_timeout(350)
    after=p.evaluate(state)
    print(mode,before[:5],after[:5])
    if len(sys.argv)==1:assert before==after
    p.click('#museum');p.click('#filters button:first-child')
    assert p.evaluate("main.classList.contains('bare')&&journey.hidden&&tray.hidden")
    p.click('#museum')
   p.evaluate("map.setLayerEnabled('abr',false,false)")
   p.click('#museum');p.click('#cabinet button:first-child');p.click('#reveal');p.wait_for_timeout(340)
   p.click('#restoreFrame');p.keyboard.press('Escape')
   if len(sys.argv)==1:assert p.evaluate('!map.layers.abr')
  p.close()
