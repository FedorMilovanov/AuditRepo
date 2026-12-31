from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(844,390),(1024,768)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  err=[]
  p.on('pageerror',lambda e: print(e) or err.append(str(e)))
  p.set_default_timeout(3200)
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.evaluate('document.fonts.ready')
  p.wait_for_timeout(800)
  visible=p.locator('.etch:visible')
  def check():
   print(w,visible.evaluate_all('xs=>xs.map(x=>x.dataset.site)'),p.evaluate('[document.body.scrollWidth,document.body.scrollHeight]'))
   p.screenshot(path=f'atlas{w}.png')
  check()
  if w==1440:assert p.evaluate('Array.from(document.querySelectorAll(".script.water")).slice(0,2).every(t=>t.checkVisibility({opacityProperty:true}) && t.getBoundingClientRect().width>10)')
  assert p.evaluate('document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight+1')
  assert p.evaluate('document.fonts.check("700 16px alegreya","Ёлки") && document.fonts.check("700 24px cormorant-garamond","Кадеш")')
  assert visible.count() or w<=844
  if visible.count():visible.first.click()
  else:p.click('#museum');p.click('#cabinet button:first-child')
  p.wait_for_timeout(300)
  p.screenshot(path=f'case{w}.png')
  p.click('#shelf');p.screenshot(path=f'gallery{w}.png')
  p.click('#filters button:first-child');p.wait_for_timeout(300)
  assert not visible.count()
  p.screenshot(path=f'clean{w}.png')
  p.click('#museum');p.wait_for_timeout(300);assert visible.count()
  p.click('#museum');p.click('#filters button:nth-child(2)');p.click('#dismiss');p.wait_for_timeout(300)
  assert not p.locator('.etch[data-site=ur]').is_visible()
  p.click('#museum');p.click('#filters button:nth-child(2)');p.click('#cabinet button:first-child')
  for i in range(10):
   assert p.locator('#collection a').get_attribute('href').startswith('https://')
   assert p.evaluate("document.querySelector('#collection').scrollWidth<=document.querySelector('#collection').clientWidth+1")
   p.click('#forward')
  p.click('#reveal');p.wait_for_timeout(600)
  p.screenshot(path=f'ur{w}.png')
  assert p.locator('.etch[data-site=ur]').is_visible()
  p.select_option('#area',index=2);p.wait_for_timeout(800)
  p.screenshot(path=f'canaan{w}.png')
  assert not err
  p.close()
