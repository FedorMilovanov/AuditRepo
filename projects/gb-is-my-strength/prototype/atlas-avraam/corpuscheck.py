from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 url=Path('Abraham.html').resolve().as_uri()
 p=b.new_page(java_script_enabled=False)
 p.goto(url)
 assert p.is_visible('#recovery') and p.locator('#recovery li').count()==8
 p.close()
 for w,h in [(1440,1010),(390,844),(320,568),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  errors=[];p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(3700)
  p.goto(url);p.wait_for_timeout(650)
  assert not p.is_visible('#recovery')
  p.click('#begin');p.wait_for_timeout(600)
  assert p.is_visible('#brief')
  p.screenshot(path=f'caravan{w}.png')
  p.click('#end');p.click('#museum');p.click('#archiveLink')
  assert p.locator('#archive article').count()==9 and p.locator('#archive section>details a').count()==40
  for i in range(p.locator('#archive option').count()):
   p.select_option('#archive select',index=i)
   assert p.locator('#archive section>details a').count()>0
   assert p.evaluate("document.querySelector('#collection').scrollWidth<=document.querySelector('#collection').clientWidth+1")
  p.select_option('#archive select','mari')
  p.screenshot(path=f'archive{w}.png')
  p.click('#openSite');p.wait_for_timeout(450)
  assert p.is_visible('.me-panel--open')
  p.evaluate("map.close()")
  for key in ['salem','urfa','hammam','kadesh','bethel']:
   p.select_option('#sites',key);p.wait_for_timeout(340)
   assert ('Локализация на проверке' if key!='bethel' else 'Координаты стана') in p.inner_text('.me-panel--open'),key
   p.evaluate('map.close()')
  p.evaluate("window.dispatchEvent(new Event('beforeprint'))")
  assert p.evaluate("chosen===5")
  p.evaluate("window.dispatchEvent(new Event('afterprint'))")
  assert p.evaluate("chosen===7")
  print(w,'archive + notes OK',errors)
  assert not errors
  p.close()
