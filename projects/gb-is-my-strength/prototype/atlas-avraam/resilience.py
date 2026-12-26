from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 print(b.version)
 for w,h in [(390,844),(1440,1010)]:
  errors=[]
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(3900)
  p.goto(Path('Abraham.html').resolve().as_uri());p.wait_for_timeout(800)
  p.select_option('#area',index=0);p.wait_for_timeout(500)
  for height in [300,h]:
   p.set_viewport_size(dict(width=w,height=height));p.wait_for_timeout(620)
   assert p.evaluate("camera.viewBox.baseVal.height>=1429"),p.evaluate("camera.getAttribute('viewBox')")
  p.click('#museum');p.click('#cabinet button:first-child');p.click('#reveal');p.wait_for_timeout(800)
  p.focus('#fieldNote')
  for height in [h+1,h]:
   p.set_viewport_size(dict(width=w,height=height));p.wait_for_timeout(520)
   assert p.evaluate("document.activeElement.id==='fieldNote'")
  p.keyboard.press('Enter');p.click('#shelf');p.click('#archiveLink')
  p.select_option('#archive select','sodom');p.click('.scopeNote button')
  assert p.input_value('#archive select')=='hammam'
  assert 'отзыв' in p.inner_text('#archive section').lower()
  p.select_option('#archive select','all')
  p.click('#archive section>details>summary')
  p.locator('#archive section>details a').last.focus()
  p.wait_for_timeout(400)
  assert p.is_visible('#dismiss') and p.locator('#dismiss').bounding_box()['y']>=0
  p.click('#dismiss');p.click('#profile');p.wait_for_timeout(400)
  for i in [0,128,256]:
   err=p.evaluate("""i=>{slider.value=i;slider.oninput();let r=slider.getBoundingClientRect();return Math.abs(document.querySelector('#cursor').getBoundingClientRect().left-r.left-10-i*(r.width-20)/256)}""",i)
   assert err<1,(w,i,err)
  p.keyboard.press('Escape')
  p.select_option('#sites','versions');p.click('#twoSites')
  p.locator('#altitude').click(position=dict(x=10,y=60))
  assert int(p.input_value('#duet input'))<2
  p.locator('#duet input').press('End')
  assert p.input_value('#duet input')=='256'
  assert not errors,errors
  print(w,'overview, fieldNote, archive, cursor, chart OK')
  p.close()
