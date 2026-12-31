import os
from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
 p=b.new_page(viewport=dict(width=390,height=844),reduced_motion="reduce")
 p.set_default_timeout(2600)
 p.on('requestfailed',lambda r: print(r.url[:66],r.failure));p.on('response',lambda r:print(r.status,r.url[:52]));p.on('pageerror',lambda e: print(e))
 p.goto(Path('Abraham.html').resolve().as_uri());p.wait_for_timeout(800)
 for flag in [False, True]:
  p.evaluate("v=>map.setLayerEnabled('wp',v)",flag);p.wait_for_timeout(350)
  print('layer',flag,p.locator('#me-waypoints circle').first.evaluate('el=>el.checkVisibility({opacityProperty:true,visibilityProperty:true})'))
 p.select_option('#sites','ur');p.locator('[data-tab=photos]').click()
 p.route('**/*',lambda route:route.abort())
 button=p.locator('article button').first
 button.click();p.wait_for_timeout(280)
 print(button.inner_text());assert button.inner_text()=='Повторить загрузку'
 p.unroute('**/*')
 p.route('**/*',lambda route: print('fixture') or route.fulfill(content_type='image/png',body=Path('proof.png').read_bytes()))
 button.click();p.wait_for_timeout(700);assert 'недоступно' not in p.locator('article').first.inner_text();assert p.locator('article img').count()>0
 print('Image handler with local fixture OK')
