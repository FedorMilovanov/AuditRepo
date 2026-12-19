from playwright.sync_api import sync_playwright
from pathlib import Path
import os,json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(320,568),(739,666),(568,320)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce',offline=True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.set_default_timeout(3900)
  p.goto(Path('Abraham.html').resolve().as_uri())
  p.wait_for_timeout(650)
  p.click('#museum');p.click('#originals')
  for i,n in [(6,3),(7,4),(8,2),(9,2),(10,1)]:
   p.locator('#film div button').nth(i).click()
   p.evaluate('document.querySelector("#glass img").decode()');p.wait_for_timeout(90)
   assert p.locator('.words button').count()==n
   for j in range(n):
    p.locator('.words button').nth(j).click()
    p.wait_for_timeout(70)
    mark=p.locator('#wordMark').bounding_box();glass=p.locator('#glass').bounding_box()
    if w==1440:
     p.screenshot(path=f'word{i}-{j}.png',clip=dict(x=mark['x']-18,y=mark['y']-18,width=mark['width']+36,height=mark['height']+36))
    if i==7 and j==1:p.screenshot(path=f'cross{w}.png')
    assert all(glass[a]-1<=mark[a] and mark[a]+mark[d]<=glass[a]+glass[d]+1 for a,d in [('x','width'),('y','height')]),(w,i,j,mark,glass)
    assert p.evaluate("document.querySelector('#folio article').scrollWidth<=document.querySelector('#folio article').clientWidth+1")
  p.locator('#film div button').nth(7).click()
  p.locator('.words button').nth(1).click()
  p.click('.folioMap')
  p.wait_for_timeout(600)
  assert p.is_visible('.toFolio')
  p.click('.toFolio');p.wait_for_timeout(300)
  assert p.is_visible('#wordMark') and p.inner_text('.words [aria-pressed=true]')=='Сихем'
  p.click('#lens button:nth-child(2)');assert not p.is_visible('#wordMark')
  p.keyboard.press('Escape');p.wait_for_timeout(180)
  assert p.is_visible('.toFolio') and not errors,errors
  print(w,'12 anchors + dossier round trip OK')
  p.close()
