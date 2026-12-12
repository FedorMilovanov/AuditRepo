import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import math
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for width,height in [(1440,1010),(390,844),(320,568),(844,390)]:
  errors=[]
  p=b.new_page(viewport=dict(width=width,height=height),reduced_motion="reduce")
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.set_default_timeout(4000)
  p.wait_for_function("document.querySelector('#detailDem')?.getAttribute('href')?.startsWith('data:image/webp')")
  p.wait_for_timeout(650)
  p.click('#profile')
  p.wait_for_timeout(250)
  assert '924,8' in p.inner_text('#cross h3')
  assert p.evaluate("Object.keys(profiles).length")==153
  p.screenshot(path=f'distance{width}.png')
  p.select_option('#from','shechem');p.select_option('#to','hebron')
  p.locator('#cross input').focus();p.keyboard.press('End')
  txt=p.inner_text('#cross output');p.click('#swap')
  assert txt.split('·')[1]==p.inner_text('#cross output').split('·')[1]
  assert p.evaluate("cross.scrollWidth===cross.clientWidth")
  p.keyboard.press('Escape')
  if width==1440:
   p.locator('#chapters button').nth(3).click()
   p.wait_for_timeout(420)
   assert p.evaluate("current===8 && document.querySelectorAll('#chapters [aria-current=true]').length===1")
   p.screenshot(path='mamre.png')
   assert p.evaluate('finder.getBoundingClientRect().bottom<=innerHeight && finder.getBoundingClientRect().height>0')
   p.click('#finder');assert p.locator('#journey').is_hidden()
   p.locator('#chapters button').nth(3).click()
   p.click('#end')
   for i in [1,2,3,4,0]:
    p.select_option('#area',index=i);p.wait_for_timeout(220)
    lat,span,px,km=p.evaluate("[+document.querySelector('#ruler').dataset.latitude,camera.viewBox.baseVal.width,parseFloat(document.querySelector('#ruler i').style.width),parseFloat(document.querySelector('#ruler output').textContent)]")
    from pyproj import Geod
    d=Geod(ellps='WGS84').inv(30,lat,30+px/p.locator('main').bounding_box()['width']*span*23/1900,lat)[2]/1000
    assert abs(d/km-1)<.001
  print(width,'profile, reverse, keyboard, layout OK',errors)
  assert not errors
  p.close()
