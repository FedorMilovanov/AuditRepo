from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
rows=json.load(open('originals.json'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(739,666),(320,568),(568,320)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion="reduce",offline=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(4500)
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.wait_for_timeout(650)
  p.click('#museum');p.click('#originals')
  p.evaluate('document.querySelector("#glass img").decode()')
  p.wait_for_timeout(220)
  p.screenshot(path=f'folio{w}.png')
  for i,r in enumerate(rows):
   assert p.inner_text('#folioName')==r['title']
   p.evaluate('document.querySelector("#glass img").decode()')
   assert p.evaluate("['#folio','#folio article','#folio section'].every(s=>{const el=document.querySelector(s);return el.scrollWidth<=el.clientWidth+1})"),(w,i)
   assert p.locator('#folio article a').last.get_attribute('href')==r['raw']
   if i in (4,7,11) and w in (1440,390):p.screenshot(path=f'plate{w}-{i}.png')
   if i==0:
    p.click('#enlarge');p.wait_for_timeout(120)
    assert not p.is_visible('#folio article')
    p.click('#enlarge')
   if i==1:
    p.click('#lens button:last-child');p.click('#lens button:last-child')
    assert p.evaluate("document.getElementById('glass').scrollWidth>document.getElementById('glass').clientWidth")
    p.click('#lens button:nth-child(2)')
   p.keyboard.press('ArrowRight')
  assert p.inner_text('#folioName')==rows[0]['title']
  p.keyboard.press('Escape');p.wait_for_timeout(180)
  assert p.evaluate("document.activeElement.id==='originals' && document.querySelector('#collection').open")
  p.click('#cabinet button:first-child');p.locator('.plate .photographs button').first.click()
  assert 'Ура' in p.inner_text('#folioName')
  p.click('#folio header button:last-child');p.click('#dismiss')
  p.select_option('#sites','mari');p.wait_for_timeout(600)
  p.click('#stage .photographs button')
  assert 'Зимри' in p.inner_text('#folioName')
  p.keyboard.press('Escape');p.wait_for_timeout(250)
  assert p.is_visible('.cameo') and not errors,errors
  print(w,h,len(rows),'images, navigation, zoom, focus, museum, dossier OK')
  p.close()
