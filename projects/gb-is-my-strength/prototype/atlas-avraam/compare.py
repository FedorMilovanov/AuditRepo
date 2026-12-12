import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(844,390)]:
  errors=[]
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce")
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(4000)
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.wait_for_function("document.querySelector('#relief')?.getAttribute('href')?.startsWith('data:image/webp')")
  p.wait_for_timeout(650)
  if w==1440:p.screenshot(path='cedar.png')
  p.select_option('#sites','versions')
  n=0
  for key in p.locator('#target option').evaluate_all('xs=>xs.map(x=>x.value)'):
   p.select_option('#target',key)
   for i in range(p.locator('#reading option').count()):
    p.select_option('#reading',index=i)
    assert p.evaluate('Object.hasOwn(namesRu,alternatives.find(p=>p.id===target.value).readings[reading.selectedIndex].label)')
    assert p.evaluate("alternatives.find(p=>p.id===target.value).readings[reading.selectedIndex].sources.every(s=>s.ref && s.level)")
    if key=='sodom' and i==2:
     p.click('#citation');assert 'north-of-the-dead-sea' in p.inner_text('#evidence');p.keyboard.press('Escape')
     p.wait_for_timeout(400);p.screenshot(path=f'sodom{w}.png')
    coords=p.locator('#locators ellipse').last.bounding_box()
    assert coords and 0<coords['x']+16<w and 0<coords['y']+16<h,(key,i,coords)
    assert p.evaluate('document.body.scrollWidth<=innerWidth && document.body.scrollHeight<=innerHeight+1'),(key,w,p.evaluate('[document.body.scrollWidth,document.body.scrollHeight]'))
    n+=1
  p.click('#begin')
  assert p.locator('#compare').is_hidden() and p.locator('#locators ellipse').count()==0
  assert n==31
  p.select_option("#sites","versions");p.select_option("#area",index=3)
  assert p.locator("#compare").is_hidden() and p.evaluate("area.selectedIndex===3")
  assert not errors,errors
  print(w,n,'localizations OK')
  p.close()
