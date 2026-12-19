from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.set_default_timeout(3400)
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.evaluate("document.fonts.ready")
  p.wait_for_timeout(650)
  view='()=>{let v=camera.viewBox.baseVal;return [v.x,v.y,v.width,v.height,area.selectedIndex]}'
  for j in [0,2]:
   if j:p.select_option('#area',index=1);p.wait_for_timeout(500)
   before=p.evaluate(view)
   p.click('#museum')
   p.locator('#cabinet button').nth(j).click()
   name=p.inner_text('#galleryTitle')
   p.click('#reveal')
   p.wait_for_timeout(500)
   assert p.evaluate(view)!=before
   assert p.locator('.etch.featured:visible').count()
   shown=p.is_visible('#fieldNote')
   if shown:
    assert p.locator('#fieldNote').inner_text().startswith(name)
    p.click('#fieldNote')
    assert name==p.inner_text('#galleryTitle')
    p.click('#dismiss')
   if w>=1400:assert shown
   p.click('#restoreFrame')
   assert p.inner_text('#galleryTitle')==name and p.evaluate('document.activeElement.id')=='reveal'
   delta=max(abs(a-b) for a,b in zip(before,p.evaluate(view)))
   print(w,name,'delta',delta,'caption',shown)
   assert delta<.001
   p.click('#dismiss')
  p.close()
