from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(739,666),(1440,1010),(390,844),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.set_default_timeout(4500)
  errors=[]
  p.on("pageerror",lambda e: errors.append(str(e)))
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.evaluate('document.fonts.ready')
  p.wait_for_timeout(650)
  assert p.evaluate("chosen===7 && document.body.dataset.art==='H'")
  for i in [6,7]:
   p.select_option('#artwork',index=i)
   p.evaluate('Promise.all([images[chosen],detail[chosen]].map(src=>{let im=new Image;im.src=src;return im.decode()}))')
   p.wait_for_timeout(400)
   p.screenshot(path=('graphite' if i==7 else 'amber')+str(w)+'.png')
   assert p.evaluate("document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight+1")
  for i in [1,2,0]:
   p.select_option('#area',index=i);p.wait_for_timeout(460)
   p.screenshot(path=f'silver{w}-{i}.png')
  print(w,errors)
  assert not errors
  p.close()
