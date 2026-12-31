from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
srv=ThreadingHTTPServer(("127.0.0.1",8299),partial(SimpleHTTPRequestHandler,directory="../gb/dist"))
Thread(target=srv.serve_forever,daemon=True).start()
import os
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:8299/karty/avraam/'
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
 for w,h in [(1440,1010),(390,844),(1024,768),(739,666),(844,390),(320,568)]:
  p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce')
  p.set_default_timeout(8500)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)[:150]))
  p.on('response',lambda r:errors.append(str(r.status)+r.url[:88]) if r.status>=400 else None)
  p.route('**/*',lambda r:r.continue_() if r.request.url.startswith('http://127.0.0.1') else r.abort())
  p.goto(url,wait_until='domcontentloaded');p.wait_for_timeout(1200)
  print(w,errors,p.evaluate("""[document.querySelector('#stage')?.dataset.mapState,document.querySelector('#stage')?.clientWidth,document.querySelector('#stage')?.clientHeight,document.querySelector('#relief')?.getAttribute('href')?.slice(0,55),performance.getEntriesByType('resource').filter(r=>r.name.includes('atlas-w13')).map(r=>[r.name.split('/').pop(),r.encodedBodySize])]"""),flush=True)
  p.screenshot(path=f'gb{w}.png')
  assert not errors,errors
  assert p.locator('#stage').get_attribute('data-map-state')=='ready'
  assert p.locator('h1').count()==1
  assert p.locator('[data-map-static-projection]').count()==1
  assert p.evaluate("""[...document.querySelectorAll('#atlasNav button,#atlasNav select,.map-search-rail a,.map-search-rail button')].every(e=>{const r=e.getBoundingClientRect();return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})""")
  p.click('#museum');p.click('#originals')
  p.locator('#film div button').nth(7).click()
  p.evaluate('document.querySelector("#glass img").decode()')
  p.locator('#passages .words button').nth(1).click()
  assert p.is_visible('#wordMark')
  p.click('.folioMap')
  p.click('.toFolio')
  p.wait_for_selector('#wordMark')
  p.keyboard.press('Escape');p.wait_for_timeout(300)
  p.keyboard.press('Escape');p.wait_for_timeout(500)
  p.click('#begin')
  assert p.is_visible('#journey')
  assert not errors,errors
  print(w,'museum / manuscript / Shechem / return / travel OK')
  p.close()
 for mode in ('nojs','js','svg','json'):
  p=b.new_page(java_script_enabled=mode!='nojs')
  if mode!='nojs':p.route('**/atlas-w13/*.'+mode+'*',lambda r:r.abort())
  p.goto(url,wait_until='domcontentloaded')
  p.wait_for_selector('[data-map-static-projection]' if mode=='nojs' else '.me-error__retry',timeout=4500)
  print(mode,'fallback OK')
  p.close()
