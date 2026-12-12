from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(390,844),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.set_default_timeout(4500)
  p.goto(Path('Abraham.html').resolve().as_uri());p.wait_for_timeout(760)
  p.select_option('#area',index=1);p.select_option('#area',index=0);p.wait_for_timeout(680)
  p.click('#museum');p.click('#cabinet button:first-child');p.click('#reveal');p.wait_for_timeout(700)
  p.set_viewport_size(dict(width=h,height=w));p.wait_for_timeout(650)
  p.click('#restoreFrame');p.keyboard.press('Escape');p.wait_for_timeout(470)
  v=p.evaluate('camera.getAttribute("viewBox")')
  print(w,v)
  assert p.evaluate("()=>{const v=camera.viewBox.baseVal;return v.x<=.1&&v.y<=.1&&v.x+v.width>=1899.9&&v.y+v.height>=1429.9}")
  p.close()
