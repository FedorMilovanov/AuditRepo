from playwright.sync_api import sync_playwright
from pathlib import Path
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 import sys
 for w,h in [(390,844),(320,568),(1440,1010)]:
  if len(sys.argv)>1 and w!=int(sys.argv[1]):continue
  errors=[]
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.set_default_timeout(4500)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text) if 'Blocked form' in m.text else None)
  p.set_content('<style>iframe{position:fixed;inset:0;border:0;width:100%;height:100%}</style><iframe sandbox="allow-scripts"></iframe>')
  p.locator('iframe').evaluate('(el,html)=>el.srcdoc=html',Path('Abraham.html').read_text())
  f=p.frames[-1]
  f.wait_for_selector('#sequence');p.wait_for_timeout(800)
  for s in ['sequence','profile','sequence','citation','twoSites']:
   if s=='citation':f.select_option('#sites','versions')
   f.click('#'+s)
   f.click('dialog[open] [data-close]')
   assert f.locator('dialog[open]').count()==0
  f.click('#leave')
  f.select_option('#sites','ur');p.wait_for_timeout(380)
  assert 'Фарра' in f.evaluate("data.places[0].bible") and len(f.inner_text('.me-panel--open'))>80
  f.evaluate('map.close()')
  f.locator('.me-story-chip').nth(1).click();p.wait_for_timeout(420)
  assert f.locator('.me-story-chip').nth(1).evaluate("e=>e.classList.contains('me-story-chip--active')")
  f.locator('.me-story-chip').first.click();p.wait_for_timeout(470)
  if w<500:
   f.select_option('#area',index=0);p.wait_for_timeout(600)
   f.fill('.me-search','а')
   p.set_viewport_size(dict(width=h,height=w));p.wait_for_timeout(700)
   print(f.evaluate("[main,document.querySelector('#destinations'),document.querySelector('.me-search')].map(e=>[e.getBoundingClientRect().top,e.getBoundingClientRect().bottom,e.style.maxHeight,getComputedStyle(e).boxSizing])"))
   assert f.evaluate("document.querySelector('#destinations').getBoundingClientRect().bottom<=main.getBoundingClientRect().bottom+1")
   f.press('.me-search','Escape')
   assert f.evaluate('camera.viewBox.baseVal.height>=1429')
   f.click('[data-zoom=in]');p.wait_for_timeout(650)
   span=f.evaluate('camera.viewBox.baseVal.width')
   p.set_viewport_size(dict(width=h+6,height=w));p.wait_for_timeout(550)
   assert abs(f.evaluate('camera.viewBox.baseVal.width')-span)<1
  assert not errors,errors
  print(w,'sandbox, dialogs, dossier OK', 'rotation + manual zoom OK' if w<500 else '')
  p.close()
