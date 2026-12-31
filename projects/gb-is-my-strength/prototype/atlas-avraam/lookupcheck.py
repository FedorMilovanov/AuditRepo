from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(390,844),(1440,1010)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.set_default_timeout(4600);p.goto(Path('Abraham.html').resolve().as_uri())
  p.wait_for_timeout(800)
  p.locator('.me-story-chip').nth(1).click()
  q=p.locator('.me-search');q.fill('zzzzzzzz')
  assert p.inner_text('#destinations')=='Ничего не найдено'
  p.evaluate("map.setLayerEnabled('abr',false,false)")
  assert p.locator('#destinations button').count()==0
  q.press('Escape');p.click('#begin');p.click('#next')
  q.fill('хеврон')
  assert p.evaluate("current===1 && !journey.hidden")
  p.click('#next')
  assert p.evaluate("current===2") and q.input_value()==''
  q.fill('хеврон')
  assert 'Мамре' in p.inner_text('#destinations button:first-of-type')
  p.screenshot(path=f'search{w}.png')
  q.press('Enter');p.wait_for_timeout(420)
  assert p.evaluate("current===-1 && journey.hidden && map.layers.abr")
  assert 'Мамре' in p.inner_text('.me-panel--open .me-panel__name')
  p.evaluate('map.close()')
  p.select_option('#area',index=3)
  p.click('#museum');p.click('#cabinet button:first-child');p.click('#reveal')
  p.click('[data-zoom=reset]')
  assert not p.is_visible('#restoreFrame')
  p.select_option('#area',index=0);p.wait_for_timeout(460)
  if w==390:
   p.set_viewport_size(dict(width=844,height=390));p.wait_for_timeout(650)
   assert p.evaluate("camera.viewBox.baseVal.height>=1429"),p.evaluate("camera.getAttribute('viewBox')")
  print(w,'search + reset OK')
