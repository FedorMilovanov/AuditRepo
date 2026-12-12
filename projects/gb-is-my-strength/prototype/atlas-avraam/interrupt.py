from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(390,844),(1440,1010)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="no-preference")
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.wait_for_timeout(800)
  for action in ['wheel','drag']:
   p.select_option('#area',index=2);p.wait_for_timeout(720)
   p.select_option('#area',index=1);p.wait_for_timeout(100)
   p.mouse.move(w*.57,h*.55)
   if action=='wheel':p.mouse.wheel(0,-270)
   else:
    p.mouse.down();p.mouse.move(w*.48,h*.5,steps=4);p.mouse.up()
   p.wait_for_timeout(60)
   key="camera.getAttribute('viewBox')"
   a=p.evaluate(key)
   p.wait_for_timeout(550)
   assert p.evaluate(key)==a and float(a.split()[2])<1049,a
   print(w,action,'manual preserved',a)
  p.close()
