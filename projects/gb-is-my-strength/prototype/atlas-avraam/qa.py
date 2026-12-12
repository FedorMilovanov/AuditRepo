import os
from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import json
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 for width,height in [(1440,1010),(390,844),(320,568),(844,390)]:
  errors=[]
  p=b.new_page(viewport=dict(width=width,height=height),reduced_motion="reduce")
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text[:110]) if m.type in ['error','warning'] else None)
  p.goto(Path('Abraham.html').resolve().as_uri());p.wait_for_timeout(800)
  p.wait_for_function("""document.querySelector('#detailDem')?.getAttribute('href')?.startsWith('data:image/webp')""")
  p.set_default_timeout(2500)
  assert p.locator('#me-markers [data-place-id]').count()==18
  assert p.locator('#me-paths path').count()==0
  assert p.locator('#modern-hydrography path').count()>400
  assert p.locator('#me-waypoints circle').count()==3
  assert p.locator('#me-waypoints path').count()==0
  assert p.evaluate("data.places.flatMap(p=>p.photos||[]).length")==40
  if width==390:
   p.select_option('#area',index=0);p.wait_for_timeout(1750)
   p.screenshot(path='overview.png')
   p.locator('#reader button').nth(2).click()
   p.locator('#reader button').nth(1).click()
   assert p.locator('dialog').first.is_visible()
   p.keyboard.press('Escape')
   p.select_option('#area',index=2);p.wait_for_timeout(1200)
  print(width,p.evaluate('[document.body.scrollWidth,document.body.scrollHeight]'))
  for i in [0,2,1,4,3,6,7,5]:
   p.select_option('#artwork',index=i);p.wait_for_timeout(240)
   assert p.evaluate("document.querySelector('#relief').getAttribute('href')===images[chosen]")
   if width==1440 or i==5:
    name='ABCDEFGH'[i] if width==1440 else str(width)
    p.screenshot(path=name+'.png')
    a=Image.open(name+'.png');a.thumbnail((730,540));a.save('sm'+name+'.png')
  p.locator('#sequence').click()
  assert p.locator('dialog section').count()==8
  p.keyboard.press('Escape')
  for x in json.load(open('route.json'))['places']:
   p.select_option('#sites',x['id'])
   assert p.locator('.me-panel--open .me-panel__name').inner_text()==('Содом · кандидат' if x['id']=='sodom' else 'Вефиль · кандидат' if x['id']=='bethel' else 'Мамре у Хеврона' if x['id']=='hebron' else x['name'])
   if x['id']=='ur' and width==390:
    p.wait_for_timeout(400);p.screenshot(path='ur.png')
   if width==1440:
    for tab in p.locator('.me-tab').all():
     tab.evaluate('(b)=>b.click()')
     if tab.get_attribute('data-tab')=='photos':
      assert p.locator('.me-content article a').count()==len(x['photos'])
      assert p.locator('.me-content article a').evaluate_all('(links)=>links.every(a=>a.href.startsWith("https://"))')
     assert p.locator('.me-content').inner_text().strip(),(x['id'],tab.inner_text())
   p.evaluate('map.close()')
  print('variant count',p.evaluate('Object.values(data.scientific_variants).flat().length'))
  for i in range(5):p.evaluate('i=>map.setStory(data.stories[i].id)',i)
  p.evaluate("map.applyMapTheme('dark')")
  for i in [1,2,3,4,0]:p.select_option('#area',index=i)
  p.wait_for_timeout(700)
  print('errors',errors[:3], 'final',p.locator('.me-canvas svg').first.get_attribute('viewBox'))
  assert not errors
  p.close()
