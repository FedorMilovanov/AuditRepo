import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for width,height in [(390,844),(1440,1010),(320,568),(844,390)]:
  errors=[]
  p=b.new_page(viewport=dict(width=width,height=height),reduced_motion="reduce")
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(3000)
  p.goto(Path('Abraham.html').resolve().as_uri());p.wait_for_timeout(650)
  p.wait_for_function("""document.querySelector('#detailDem')?.getAttribute('href')?.startsWith('data:image/webp')""")
  p.click('#sequence');p.locator('.start').first.click()
  for i in range(19):
   p.wait_for_timeout(95)
   assert p.evaluate('current')==i
   assert p.evaluate('document.querySelector("#me-waypoints path,#me-paths path")===null')
   assert p.evaluate('document.body.scrollWidth<=innerWidth')
   if i in (0,2,8,12) and width in [390,320,1440]:p.screenshot(path=f'event{width}-{i}.png')
   if i!=18:p.click('#next')
  p.click('#previous');assert p.evaluate('current')==17
  p.click('#end');assert p.locator('#journey').is_hidden()
  assert not errors,errors
  print(width,'19 forward, back and exit OK')
  p.close()
